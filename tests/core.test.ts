import test from "node:test";
import assert from "node:assert/strict";
import { contactSchema, limitedJson, RateLimit } from "../lib/contact";
import { entrySchema, entriesSchema, entryKey } from "../lib/schema";
import {
  contentHref,
  locales,
  localeFromPath,
  localizedPath,
  publicRoute,
} from "../lib/routes";
import { dictionaries } from "../lib/i18n";
import { revision, upsert, deleteEntry } from "../lib/mutations";
import { sameOrigin } from "../lib/request-security";
const entry = entrySchema.parse({
  kind: "project",
  slug: "a-project",
  title: "A project",
  summary: "A summary",
  body: "Text",
  published: true,
});
test("legacy records retain their content and receive safe defaults", () => {
  assert.equal(entry.locale, "en");
  assert.deepEqual(entry.tags, []);
  assert.equal(entry.body, "Text");
});
test("unsafe URLs, image paths and slugs are rejected", () => {
  for (const change of [
    { url: "javascript:alert(1)" },
    { url: "//example.com" },
    { image: "/../../.env.local" },
    { image: "https://evil.test/a.svg" },
    { slug: "../admin" },
  ])
    assert.equal(entrySchema.safeParse({ ...entry, ...change }).success, false);
});
test("storage rejects duplicate composite keys while preserving translations", () => {
  assert.equal(entriesSchema.safeParse([entry, entry]).success, false);
  assert.equal(
    entriesSchema.safeParse([entry, { ...entry, locale: "uz" }]).success,
    true,
  );
});
test("create/update/delete enforce versions and preserve unrelated records", () => {
  const translation = { ...entry, locale: "uz" as const };
  let records = upsert([translation], entry, "");
  assert.equal(records.length, 2);
  assert.throws(() => upsert(records, entry, ""), /duplicate/);
  assert.throws(() => upsert(records, entry, "outdated"), /conflict/);
  records = upsert(records, { ...entry, title: "Changed" }, revision(entry));
  assert.equal(records[0].locale, "uz");
  assert.throws(
    () => deleteEntry(records, entryKey(entry), revision(entry)),
    /conflict/,
  );
  records = deleteEntry(records, entryKey(entry), revision(records[1]));
  assert.deepEqual(records, [translation]);
});
test("all dictionaries have exactly the same keys and navigation counts", () => {
  for (const d of Object.values(dictionaries)) {
    assert.deepEqual(
      Object.keys(d).sort(),
      Object.keys(dictionaries.en).sort(),
    );
    assert.equal(d.nav.length, 8);
    assert.equal(d.kinds.length, 7);
    for (const value of Object.values(d))
      assert.ok(
        typeof value === "string"
          ? value.length > 0
          : value.every((v) => v.length > 0),
      );
  }
});
test("localized links preserve detail paths", () => {
  assert.equal(
    localizedPath("uz", "/projects/ansor-edu"),
    "/uz/projects/ansor-edu",
  );
  assert.equal(localizedPath("en", "/"), "/");
  for (const locale of locales) {
    for (const path of [
      [],
      ["education"],
      ["writing", "test"],
      ["projects", "interact"],
    ]) {
      const href = localizedPath(locale, "/" + path.join("/"));
      assert.equal(localeFromPath(href), locale);
      assert.deepEqual(publicRoute(href.split("/").filter(Boolean)), {
        locale,
        path,
      });
    }
  }
  assert.equal(
    contentHref("ru", "/localized/uz/projects?category=education#top", [
      "projects",
    ]),
    "/ru/projects?category=education#top",
  );
  for (const href of [
    "/api/media/img.webp",
    "/admin",
    "/sign-in",
    "/resume.pdf",
    "https://example.com",
  ]) {
    assert.equal(contentHref("ky", href, ["resume"]), href);
  }
});
test("same-origin checks use the browser-visible host behind Next's internal hostname", () => {
  assert.equal(
    sameOrigin(
      new Request("http://localhost:3000/api/contact", {
        headers: { host: "127.0.0.1:3000", origin: "http://127.0.0.1:3000" },
      }),
    ),
    true,
  );
  assert.equal(
    sameOrigin(
      new Request("http://localhost:3000/api/contact", {
        headers: { host: "127.0.0.1:3000", origin: "http://evil.example" },
      }),
    ),
    false,
  );
  assert.equal(
    sameOrigin(new Request("https://ungarov.com/api/contact")),
    false,
  );
});
test("rate limit is independent per key and expires", () => {
  const limiter = new RateLimit(2, 100);
  assert.equal(limiter.allow("a", 0), true);
  assert.equal(limiter.allow("a", 1), true);
  assert.equal(limiter.allow("a", 2), false);
  assert.equal(limiter.allow("b", 2), true);
  assert.equal(limiter.allow("a", 101), true);
});
test("contact validation rejects short messages and honeypot submissions", () => {
  const valid = {
    name: "Tester",
    email: "test@example.com",
    message: "An isolated test message.",
    website: "",
    startedAt: Date.now() - 3000,
  };
  assert.ok(contactSchema.safeParse(valid).success);
  assert.equal(
    contactSchema.safeParse({ ...valid, website: "bot" }).success,
    false,
  );
  assert.equal(
    contactSchema.safeParse({ ...valid, message: "Hi" }).success,
    false,
  );
});
test("request parser enforces size for declared and chunked payloads", async () => {
  assert.deepEqual(
    await limitedJson(
      new Request("https://example.com", {
        method: "POST",
        body: '{"ok":true}',
      }),
    ),
    { ok: true },
  );
  await assert.rejects(
    limitedJson(
      new Request("https://example.com", {
        method: "POST",
        body: "x".repeat(20),
      }),
      10,
    ),
    /too_large/,
  );
  await assert.rejects(
    limitedJson(
      new Request("https://example.com", {
        method: "POST",
        body: "{}",
        headers: { "content-length": "200" },
      }),
      10,
    ),
    /too_large/,
  );
});
