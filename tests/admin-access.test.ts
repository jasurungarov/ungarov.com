import { test } from "node:test";
import assert from "node:assert/strict";
import { save, remove } from "../app/admin/actions";
import { POST as upload } from "../app/api/admin/media/route";
import { GET as download } from "../app/api/media/[filename]/route";
import { GET as preview } from "../app/api/admin/media/[filename]/route";
import { assertAdminSession, AuthorizationError } from "../lib/auth";

test("the server rejects absent, unlisted and unconfigured Clerk identities", () => {
  process.env.ADMIN_USER_ID = "unit-owner";
  assert.throws(() => assertAdminSession(null), { status: 401 });
  assert.throws(() => assertAdminSession("unit-guest"), { status: 403 });
  assert.throws(() => assertAdminSession("unit-owner-extra"), { status: 403 });
  assert.doesNotThrow(() => assertAdminSession("unit-owner"));
  delete process.env.ADMIN_USER_ID;
  assert.throws(() => assertAdminSession("unit-owner"), { status: 403 });
});

test("CMS save, publish, delete and upload reject anonymous calls before input processing", async () => {
  process.env.PORTFOLIO_TEST_MODE = "1";
  delete process.env.VERCEL;
  const denied = (reason: unknown) =>
    reason instanceof AuthorizationError && reason.status === 401;
  const form = new FormData();
  await assert.rejects(save(form), denied);
  form.set("published", "on");
  await assert.rejects(save(form), denied);
  await assert.rejects(remove(form), denied);
  const result = await upload(
    new Request("http://localhost/api/admin/media", { method: "POST" }),
  );
  assert.equal(result.status, 401);
  assert.deepEqual(await result.json(), { error: "unauthorized" });
});

test("public images cannot request private CMS objects", async () => {
  process.env.PORTFOLIO_TEST_MODE = "0";
  delete process.env.R2_ACCOUNT_ID;
  for (const filename of [
    "entries.json",
    "portfolio/entries.json",
    "private.webp",
  ]) {
    const response = await download(new Request("http://localhost/api/media"), {
      params: Promise.resolve({ filename }),
    });
    assert.equal(response.status, 404);
  }
});

test("a signed-in non-owner cannot save, publish, delete, upload or read a private preview", async () => {
  process.env.PORTFOLIO_TEST_MODE = "0";
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = "unit-public";
  process.env.CLERK_SECRET_KEY = "unit-private";
  process.env.ADMIN_USER_ID = "unit-owner";
  const denied = (reason: unknown) =>
    reason instanceof AuthorizationError && reason.status === 403;
  const form = new FormData();
  await assert.rejects(save(form), denied);
  form.set("published", "on");
  await assert.rejects(save(form), denied);
  await assert.rejects(remove(form), denied);
  const req = new Request("https://example.org/api/admin/media", {method: "POST"});
  assert.equal((await upload(req)).status, 403);
  const result = await preview(req, {params: Promise.resolve({filename: "draft.webp"})});
  assert.equal(result.status, 403);
  assert.match(result.headers.get("cache-control") ?? "", /no-store/);
});
