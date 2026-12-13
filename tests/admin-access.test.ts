import { test } from "node:test";
import assert from "node:assert/strict";
import { save, remove } from "../app/admin/actions";
import { POST as upload } from "../app/api/admin/media/route";
import { GET as download } from "../app/api/media/[filename]/route";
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
