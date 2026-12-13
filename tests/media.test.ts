import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { GET as publicMedia } from "../app/api/media/[filename]/route";
import { GET as adminPreview } from "../app/api/admin/media/[filename]/route";
import { previewMedia, referencedMedia } from "../lib/media-paths";

const filename = "11111111-2222-3333-4444-555555555555.webp";
const path = "/api/media/" + filename;
const args = { params: Promise.resolve({ filename }) };
const request = new Request("http://localhost" + path);
const sample = {
  kind: "article",
  slug: "sample",
  title: "Sample",
  summary: "Description",
  body: "## Heading",
  image: path,
  published: false,
};

test("media visibility follows the current published references, including Markdown, without public caching", async (t) => {
  Object.assign(process.env, {
    R2_ACCOUNT_ID: "isolated-test",
    R2_ACCESS_KEY_ID: "test",
    R2_SECRET_ACCESS_KEY: "test",
    R2_BUCKET: "test-only",
    PORTFOLIO_TEST_MODE: "0",
  });
  let entries = [sample];
  let offline = false;
  let reads = 0;
  t.mock.method(
    S3Client.prototype,
    "send",
    async (command: GetObjectCommand) => {
      if (offline) throw new Error("Storage unavailable");
      if (command.input.Key === "portfolio/entries.json")
        return {
          ETag: "version",
          Body: { transformToString: async () => JSON.stringify(entries) },
        };
      assert.equal(command.input.Key, "portfolio/media/" + filename);
      reads++;
      return {
        ContentType: "image/webp",
        ContentLength: 5,
        Body: { transformToWebStream: () => new Response("image").body },
      };
    },
  );
  assert.equal((await publicMedia(request, args)).status, 404);
  entries = [];
  assert.equal((await publicMedia(request, args)).status, 404);
  assert.equal(reads, 0);
  entries = [{ ...sample, published: true }];
  const published = await publicMedia(request, args);
  assert.equal(published.status, 200);
  assert.equal(published.headers.get("cache-control"), "private, no-store");
  assert.equal(await published.text(), "image");
  entries = [
    { ...sample, image: "", published: true, body: "![Example](" + path + ")" },
  ];
  assert.equal((await publicMedia(request, args)).status, 200);
  entries = [sample];
  assert.equal((await publicMedia(request, args)).status, 404);
  offline = true;
  assert.equal((await publicMedia(request, args)).status, 503);
  assert.equal(reads, 2);
});

test("private preview requires authentication and code examples do not count as references", async () => {
  process.env.PORTFOLIO_TEST_MODE = "1";
  delete process.env.VERCEL;
  assert.equal(previewMedia(path), "/api/admin/media/" + filename);
  assert.equal((await adminPreview(request, args)).status, 401);
  const link = "[example](" + path + ")";
  assert.ok(referencedMedia({ image: "", body: link }).has(path));
  for (const body of [path, "`" + link + "`", "```\n!" + link + "\n```"]) {
    assert.equal(referencedMedia({ image: "", body }).size, 0);
  }
});

test("offline inventory preserves draft references and reports missing and unused files without removal", async (t) => {
  const backup = await mkdtemp(join(".qa", "backup-test-"));
  t.after(() => rm(backup, { recursive: true, force: true }));
  const media = join(backup, "media");
  await mkdir(media);
  await writeFile(join(media, filename), "draft");
  await writeFile(join(media, "deadcafe.jpg"), "unused");
  await writeFile(
    join(backup, "entries.json"),
    JSON.stringify([
      sample,
      {
        ...sample,
        published: true,
        image: "",
        body: "![missing](/api/media/aaa.png)",
      },
    ]),
  );
  const result = spawnSync(
    process.execPath,
    ["scripts/media-inventory.mjs", backup],
    { encoding: "utf8" },
  );
  assert.equal(result.status, 2);
  assert.deepEqual(JSON.parse(result.stdout), {
    candidateOrphans: ["deadcafe.jpg"],
    missing: ["aaa.png"],
    unrecognizedCount: 0,
  });
  assert.equal((await readdir(media)).length, 2);
});
