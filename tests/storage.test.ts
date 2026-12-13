import test from "node:test";
import assert from "node:assert/strict";
import {
  S3Client,
  GetObjectCommand,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { mutateEntries, readEntries } from "../lib/store";
import { entrySchema, isSafeHttps } from "../lib/schema";
import { revision, upsert } from "../lib/mutations";
import {
  getContent,
  publishedDetailGroups,
  ContentUnavailableError,
  publicDetail,
} from "../lib/content";

const record = {
  kind: "project",
  slug: "interact",
  title: "Sample",
  summary: "Sample summary",
  body: "Sample body",
  published: true,
};
function snapshot(entries: unknown[], etag: string) {
  return {
    ETag: etag,
    Body: { transformToString: async () => JSON.stringify(entries) },
  };
}
test.beforeEach(() => {
  Object.assign(process.env, {
    R2_ACCOUNT_ID: "isolated-test",
    R2_ACCESS_KEY_ID: "test",
    R2_SECRET_ACCESS_KEY: "test",
    R2_BUCKET: "test-only",
    PORTFOLIO_TEST_MODE: "0",
  });
});

test("R2 mutation retries conditional conflicts against fresh data", async (t) => {
  const a = entrySchema.parse({
    kind: "project",
    slug: "a",
    title: "A",
    summary: "A",
    body: "",
    published: true,
  });
  const b = { ...a, slug: "b", title: "B" };
  let reads = 0;
  let writes = 0;
  const versions: string[] = [];
  t.mock.method(
    S3Client.prototype,
    "send",
    async (command: GetObjectCommand | PutObjectCommand) => {
      if (command instanceof GetObjectCommand) {
        reads++;
        return {
          ETag: `v${reads}`,
          Body: {
            transformToString: async () =>
              JSON.stringify(reads === 1 ? [a] : [a, b]),
          },
        };
      }
      writes++;
      assert.ok(command instanceof PutObjectCommand);
      versions.push(command.input.IfMatch ?? "");
      if (writes === 1) throw { $metadata: { httpStatusCode: 412 } };
      const body = JSON.parse(String(command.input.Body));
      assert.equal(body.length, 3);
      assert.equal(body[1].slug, "b");
      return {};
    },
  );
  await mutateEntries((entries) => [...entries, { ...a, slug: "c" }]);
  assert.equal(reads, 2);
  assert.deepEqual(versions, ["v1", "v2"]);
});
test("missing and failed reads cannot reinitialize an existing portfolio", async (t) => {
  let put = 0;
  t.mock.method(
    S3Client.prototype,
    "send",
    async (command: GetObjectCommand | PutObjectCommand) => {
      if (command instanceof GetObjectCommand)
        throw Object.assign(new Error("missing"), { name: "NoSuchKey" });
      put++;
      return {};
    },
  );
  await assert.rejects(readEntries(), /missing/);
  await assert.rejects(
    mutateEntries(() => []),
    /missing/,
  );
  assert.equal(put, 0);
  t.mock.restoreAll();
  t.mock.method(
    S3Client.prototype,
    "send",
    async (command: GetObjectCommand | PutObjectCommand) => {
      assert.ok(command instanceof GetObjectCommand);
      throw new Error("Storage failed");
    },
  );
  await assert.rejects(
    mutateEntries(() => []),
    /Storage failed/,
  );
});

test("missing configuration blocks defaults and draft discovery", async (t) => {
  delete process.env.R2_BUCKET;
  t.mock.method(console, "error", () => {});
  await assert.rejects(readEntries(), /Storage unavailable/);
  const state = await getContent();
  assert.equal(state.unavailable, true);
  await assert.rejects(publishedDetailGroups(state), ContentUnavailableError);
  await assert.rejects(
    publicDetail("project", "interact", "en"),
    ContentUnavailableError,
  );
});

test("read-through revalidation requires R2 confirmation and never serves stale data on failure", async (t) => {
  let reads = 0;
  t.mock.method(
    S3Client.prototype,
    "send",
    async (command: GetObjectCommand) => {
      reads++;
      if (reads === 1) return snapshot([record], "publication");
      assert.equal(command.input.IfNoneMatch, "publication");
      if (reads === 2) throw { $metadata: { httpStatusCode: 304 } };
      if (reads === 3) throw new Error("Offline");
      return snapshot([{ ...record, published: false }], "hidden");
    },
  );
  assert.equal((await readEntries())[0].published, true);
  assert.equal((await readEntries())[0].published, true);
  await assert.rejects(readEntries(), /Offline/);
  assert.equal((await readEntries())[0].published, false);
  assert.equal(reads, 4);
});

test("an explicit draft suppresses its localized default and fallback in detail and sitemap", async (t) => {
  t.mock.method(S3Client.prototype, "send", async () =>
    snapshot([{ ...record, locale: "uz", published: false }], "draft"),
  );
  const detail = await publicDetail("project", record.slug, "uz");
  assert.equal(detail.entry, undefined);
  assert.ok(detail.locales.includes("en"));
  assert.ok(!detail.locales.includes("uz"));
  const group = (await publishedDetailGroups()).find(
    (g) => g.path === "/projects/interact",
  );
  assert.ok(group);
  assert.ok(!group.published.some((e) => e.locale === "uz"));
});

test("conflicting changes to the same entry cannot be overwritten on retry", async (t) => {
  const source = entrySchema.parse(record);
  let writes = 0;
  t.mock.method(
    S3Client.prototype,
    "send",
    async (command: GetObjectCommand | PutObjectCommand) => {
      if (command instanceof GetObjectCommand)
        return writes
          ? snapshot([{ ...record, title: "Concurrent editor" }], "v2")
          : snapshot([record], "v1");
      writes++;
      throw { $metadata: { httpStatusCode: 409 } };
    },
  );
  await assert.rejects(
    mutateEntries((entries) =>
      upsert(entries, { ...source, title: "My edit" }, revision(source)),
    ),
    /conflict/,
  );
  assert.equal(writes, 1);
});

test("legacy extension fields survive a save without entering the view model", async (t) => {
  t.mock.method(
    S3Client.prototype,
    "send",
    async (command: GetObjectCommand | PutObjectCommand) => {
      if (command instanceof GetObjectCommand)
        return snapshot([{ ...record, legacyField: "keep" }], "v1");
      const result = JSON.parse(String(command.input.Body));
      assert.equal(result[0].legacyField, "keep");
      assert.equal(result[0].locale, "en");
      assert.equal(result[0].title, "Updated");
      assert.equal(command.input.IfMatch, "v1");
      return {};
    },
  );
  await mutateEntries(([entry]) => {
    assert.ok(!("legacyField" in entry));
    return [{ ...entry, title: "Updated" }];
  });
});

test("CMS links require valid HTTPS URLs without credentials or ambiguous delimiters", () => {
  for (const href of [
    "https://name:pw@example.test",
    "https:///example.test",
    "https://examp\nle.test",
    "http://example.test",
    "//example.test",
    "javascript:void(0)",
  ]) {
    assert.equal(isSafeHttps(href), false);
    assert.equal(
      entrySchema.safeParse({ ...record, url: href }).success,
      false,
    );
  }
  assert.ok(isSafeHttps("https://example.test/about?id=42"));
});
test("malformed remote content is rejected rather than silently discarded", async (t) => {
  t.mock.method(S3Client.prototype, "send", async () => ({
    ETag: "v1",
    Body: { transformToString: async () => '{"invalid":true}' },
  }));
  await assert.rejects(readEntries());
});
