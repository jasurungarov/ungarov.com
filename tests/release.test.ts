import assert from "node:assert/strict";
import { test } from "node:test";
import { GET as sitemap } from "../app/sitemap.xml/route";
import robots from "../app/robots";
import { pageMetadata } from "../lib/seo";
import { documentPolicy } from "../lib/security-headers";

test("CMS failure cannot generate a partial sitemap or index an unverified detail", async () => {
  delete process.env.VERCEL_ENV;
  delete process.env.R2_BUCKET;
  delete process.env.PORTFOLIO_TEST_MODE;
  const response = await sitemap();
  assert.equal(response.status, 503);
  assert.equal(response.headers.get("Retry-After"), "60");
  assert.equal(await response.text(), "");
  const meta = await pageMetadata("uz", ["projects","interact"]);
  assert.deepEqual(meta.robots, {index:false, follow:false});
  assert.equal(meta.alternates, undefined);
  const contact = await pageMetadata("uz", ["contact"]);
  assert.equal(contact.alternates?.canonical, "https://www.ungarov.uz/uz/contact");
});

test("preview disallows crawling and never returns the production sitemap", async () => {
  process.env.VERCEL_ENV = "preview";
  assert.deepEqual(robots().rules, {userAgent:"*",disallow:"/"});
  assert.equal((await sitemap()).status, 404);
});

test("production scripts are nonce-bound and third-party frames limited to authentication", () => {
  const publicPolicy = documentPolicy("example", false, false);
  const scriptPolicy = publicPolicy.split("; ").find((v)=>v.startsWith("script-src "));
  assert.match(scriptPolicy ?? "", /'nonce-example' 'strict-dynamic'/);
  assert.doesNotMatch(scriptPolicy ?? "", /unsafe-eval|unsafe-inline/);
  assert.doesNotMatch(publicPolicy, /clerk|cloudflare/);
  assert.match(publicPolicy, /frame-ancestors 'none'/);
  const clerk = documentPolicy("challenge", true, false);
  assert.match(clerk, /challenges\.cloudflare\.com/);
  assert.match(clerk, /protect\.clerk\.com:\*/);
  assert.doesNotMatch(clerk, /unsafe-eval/);
});
