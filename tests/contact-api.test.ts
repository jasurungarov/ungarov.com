import test from "node:test";
import assert from "node:assert/strict";
import {
  S3Client,
  GetObjectCommand,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { POST } from "../app/api/contact/route";
import { reserveShared } from "../lib/contact-throttle";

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
