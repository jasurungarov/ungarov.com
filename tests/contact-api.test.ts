import test from "node:test";
import assert from "node:assert/strict";
import {
  S3Client,
  GetObjectCommand,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { POST } from "../app/api/contact/route";
import { reserveContact, reserveShared } from "../lib/contact-throttle";
import { limitedJson } from "../lib/contact";
import type { storage } from "../lib/store";

test("contact API rejects malformed input and refuses delivery in isolated mode", async () => {
  process.env.PORTFOLIO_TEST_MODE = "1";
  delete process.env.VERCEL;
  delete process.env.TELEGRAM_BOT_TOKEN;
  delete process.env.TELEGRAM_CHAT_ID;
  const origin = "http://localhost:3000";
  const send = (overrides: Record<string, unknown>) =>
    POST(
      new Request(origin + "/api/contact", {
        method: "POST",
        headers: { origin, "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify({
          name: "Test user",
          email: "test@example.com",
          message: "Test message only",
          website: "",
          startedAt: Date.now() - 2500,
          ...overrides,
        }),
      }),
    );
  for (const body of [
    { website: "bot" },
    { name: "Test\nSender" },
    { email: "badmail" },
    { message: "Short" },
    { message: "Invalid\u0000character" },
    { extra: true },
    { startedAt: Date.now() + 60000 },
  ]) {
    assert.equal((await send(body)).status, 400);
  }
  const fast = await send({ startedAt: Date.now() });
  assert.equal(fast.status, 429);
  assert.equal(fast.headers.get("retry-after"), "1");
  const disabled = await send({});
  assert.equal(disabled.status, 503);
  assert.deepEqual(await disabled.json(), { code: "unavailable" });
});

test("cross-site fetch metadata and stalled bodies stop before delivery", async () => {
  const origin = "https://example.com";
  const request = (site: string, signal?: AbortSignal) =>
    new Request(origin + "/api/contact", {
      method: "POST",
      headers: {
        origin,
        "sec-fetch-site": site,
        "content-type": "application/json",
      },
      body: "{}",
      signal,
    });
  assert.equal((await POST(request("cross-site"))).status, 403);
  assert.equal(
    (await POST(request("same-origin", AbortSignal.abort()))).status,
    408,
  );

  const ctl = new AbortController();
  let cancelled = false;
  const stream = new ReadableStream<Uint8Array>({
    cancel() {
      cancelled = true;
      return new Promise<void>(() => {});
    },
  });
  const upload: RequestInit & { duplex: "half" } = {
    method: "POST",
    body: stream,
    duplex: "half",
  };
  const body = limitedJson(new Request(origin, upload), 16000, ctl.signal);
  ctl.abort();
  await assert.rejects(body, { name: "AbortError" });
  assert.equal(cancelled, true);
});

test("production needs a shared limiter and only verified edge protection permits a capped fallback", async (t) => {
  process.env.VERCEL = "1";
  delete process.env.R2_BUCKET;
  delete process.env.CONTACT_EDGE_RATE_LIMITED;
  t.after(() => {
    delete process.env.VERCEL;
    delete process.env.CONTACT_EDGE_RATE_LIMITED;
  });
  const warnings: unknown[][] = [];
  t.mock.method(console, "warn", (...args: unknown[]) => warnings.push(args));
  const sender = (suffix: number) =>
    new Request("https://example.com/api/contact", {
      headers: { "x-vercel-forwarded-for": "192.0.2." + suffix },
    });
  const offline = () => {
    throw new Error("private provider failure");
  };
  const reserve = (
    id: number,
    message: string,
    source: typeof storage = offline,
  ) =>
    reserveContact(
      sender(id),
      "fixture",
      "sender@example.com",
      message,
      undefined,
      source,
    );
  await assert.rejects(reserve(1, "first request"), /private provider failure/);
  assert.equal(warnings.length, 0);
  process.env.CONTACT_EDGE_RATE_LIMITED = "1";
  assert.equal(await reserve(2, "second request"), 0);
  assert.equal(await reserve(2, "second request"), 60);
  assert.equal(await reserve(2, "third request"), 60);
  assert.deepEqual(warnings[0], [
    "Contact shared limiter unavailable",
    { protection: "edge" },
  ]);
  assert.equal(
    JSON.stringify(warnings).includes("private provider failure"),
    false,
  );

  const provider = {
    client: new S3Client({ region: "auto" }),
    bucket: "fixture",
  };
  let failed = false;
  t.mock.method(provider.client, "send", async (command: GetObjectCommand) => {
    if (failed) throw new Error("offline");
    const hits = Array.from({ length: 500 }, (_, i) => ({
      ip: "other",
      fingerprint: String(i),
      time: Date.now(),
    }));
    assert.ok(command instanceof GetObjectCommand);
    return {
      ETag: "current",
      Body: { transformToString: async () => JSON.stringify(hits) },
    };
  });
  // A full shared shard is a hard quota rejection, not a storage failure.
  assert.equal(await reserve(3, "fourth request", () => provider), 600);
  failed = true;
  assert.equal(await reserve(4, "fifth request", () => provider), 0);
  await assert.rejects(
    reserveContact(
      sender(5),
      "fixture",
      "sender@example.com",
      "cancelled",
      AbortSignal.abort(),
      offline,
    ),
    { name: "AbortError" },
  );
});

test("aborting a stalled R2 body cannot trigger a later conditional write", async (t) => {
  const provider = {
    client: new S3Client({ region: "auto" }),
    bucket: "fixture",
  };
  const ctl = new AbortController();
  let writes = 0;
  let release!: (value: string) => void;
  const text = new Promise<string>((resolve) => {
    release = resolve;
  });
  t.mock.method(
    provider.client,
    "send",
    async (command: GetObjectCommand | PutObjectCommand) => {
      if (command instanceof PutObjectCommand) writes++;
      return {
        ETag: "v1",
        Body: {
          transformToString: () => {
            ctl.abort();
            return text;
          },
        },
      };
    },
  );
  await assert.rejects(
    reserveShared(
      { ip: "abc", fingerprint: "test", time: 700000 },
      provider,
      ctl.signal,
    ),
    { name: "AbortError" },
  );
  release("[]");
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(writes, 0);
});

test("shared throttling uses separate, conditional objects and rejects duplicates after conflicts", async (t) => {
  const hit = { ip: "abc", fingerprint: "f", time: 700000 };
  const provider = {
    client: new S3Client({ region: "auto" }),
    bucket: "fixture",
  };
  let writes = 0;
  let reads = 0;
  t.mock.method(
    provider.client,
    "send",
    async (command: GetObjectCommand | PutObjectCommand) => {
      assert.equal(command.input.Key, "private/contact/a.json");
      if (command instanceof GetObjectCommand) {
        reads++;
        if (reads === 1)
          throw Object.assign(new Error(), { name: "NoSuchKey" });
        return {
          ETag: "v2",
          Body: { transformToString: async () => JSON.stringify([hit]) },
        };
      }
      writes++;
      if (writes === 1) {
        assert.equal(command.input.IfNoneMatch, "*");
        throw { $metadata: { httpStatusCode: 412 } };
      }
      assert.equal(command.input.IfMatch, "v2");
      assert.deepEqual(JSON.parse(String(command.input.Body)), [
        { ...hit, time: 1400000 },
      ]);
      return {};
    },
  );
  assert.equal(await reserveShared(hit, provider), 60);
  assert.equal(writes, 1);
  assert.equal(await reserveShared({ ...hit, time: 1400000 }, provider), 0);
  assert.equal(writes, 2);
});

test("shared throttling protects the current sender without writing after invalid reads", async (t) => {
  const hit = { ip: "def", fingerprint: "msg", time: 700000 };
  const provider = {
    client: new S3Client({ region: "auto" }),
    bucket: "fixture",
  };
  let corrupt = false;
  t.mock.method(
    provider.client,
    "send",
    async (command: GetObjectCommand | PutObjectCommand) => {
      assert.ok(command instanceof GetObjectCommand);
      const data = Array.from({ length: 5 }, (_, i) => ({
        ...hit,
        fingerprint: String(i),
      }));
      return {
        ETag: "v1",
        Body: {
          transformToString: async () =>
            corrupt ? "{}" : JSON.stringify(data),
        },
      };
    },
  );
  assert.equal(await reserveShared(hit, provider), 600);
  corrupt = true;
  await assert.rejects(() => reserveShared(hit, provider));
});
