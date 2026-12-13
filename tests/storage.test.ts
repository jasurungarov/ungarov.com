import test from "node:test";
import assert from "node:assert/strict";
import {
  S3Client,
  GetObjectCommand,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { mutateEntries, readEntries } from "../lib/store";
import { entrySchema } from "../lib/schema";
test("R2 mutation retries conditional conflicts against fresh data", async (t) => {
  Object.assign(process.env, {
    R2_ACCOUNT_ID: "isolated-test",
    R2_ACCESS_KEY_ID: "test",
    R2_SECRET_ACCESS_KEY: "test",
    R2_BUCKET: "test-only",
    PORTFOLIO_TEST_MODE: "0",
  });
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
test("first object creation uses If-None-Match and read failures cannot overwrite data", async (t) => {
  let put = 0;
  t.mock.method(
    S3Client.prototype,
    "send",
    async (command: GetObjectCommand | PutObjectCommand) => {
      if (command instanceof GetObjectCommand)
        throw Object.assign(new Error("missing"), { name: "NoSuchKey" });
      put++;
      assert.equal(command.input.IfNoneMatch, "*");
      return {};
    },
  );
  await mutateEntries(() => []);
  assert.equal(put, 1);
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
test("malformed remote content is rejected rather than silently discarded", async (t) => {
  t.mock.method(S3Client.prototype, "send", async () => ({
    ETag: "v1",
    Body: { transformToString: async () => '{"invalid":true}' },
  }));
  await assert.rejects(readEntries());
});
