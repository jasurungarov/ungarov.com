import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { dictionaries } from "../../lib/i18n";
import { contact } from "../../lib/professional";
const sections = [
  "",
  "about",
  "projects",
  "ventures",
  "experience",
  "education",
  "writing",
  "resume",
  "contact",
];
const slugs = [
  "interact",
  "ansor-edu",
  "crm-system",
  "advisor",
  "testpro",
  "academy-lms",
  "agency-platform",
];
for (const locale of ["en", "uz", "ru", "ky"]) {
  test(`${locale}: public routes, detail pages, metadata and language`, async ({
    page,
  }) => {
    const base = locale === "en" ? "" : "/" + locale;
    for (const path of [
      ...sections,
      ...slugs.map((s) => "projects/" + s),
      "writing/test-engineering-note",
    ]) {
      const route = base + (path ? "/" + path : "") || "/";
      const response = await page.goto(route);
      expect(response?.request().redirectedFrom()).toBeNull();
      await expect(page.locator('a[href^="/localized/"]')).toHaveCount(0);
      const canonicalPath = path.startsWith("writing/") ? "/" + path : route;
      const canonical = await page
        .locator('link[rel="canonical"]')
        .getAttribute("href");
      expect(new URL(canonical!).origin).toBe("https://www.ungarov.uz");
      expect(new URL(canonical!).pathname).toBe(canonicalPath);
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
        "content",
        canonical!,
      );
      expect(response?.status(), path).toBe(200);
      await expect(page.locator("main h1")).toHaveCount(1);
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      if (!path || path === "projects") {
        const repositories = page.locator(".repository-callout a");
        await expect(repositories).toHaveAttribute(
          "href",
          "https://github.com/jasurungarov?tab=repositories",
        );
        await expect(repositories.locator("svg").first()).toBeVisible();
      }
      if (path === "projects") {
        await expect(page.locator(".project-list article")).toHaveCount(
          slugs.length,
        );
      }
      if (path.startsWith("projects/")) {
        await expect(page.locator(".case-body .prose h2")).toHaveCount(3);
        await expect(
          page.locator(".case-body .project-attribution"),
        ).toBeVisible();
        await expect(page.locator(".case-image img")).toBeVisible();
      }
      if (!path) {
        await expect(page.locator("html")).toHaveAttribute(
          "data-theme",
          "dark",
        );
        const hero = page.locator(".founder-hero");
        await expect(hero.getByRole("heading", { level: 1 })).toContainText(
          "Jasur Ungarov",
        );
        await expect(
          hero.getByRole("heading", { name: "Bytwise Agency", exact: true }),
        ).toBeVisible();
        await expect(
          hero.getByRole("heading", { name: "Ungarov Academy", exact: true }),
        ).toBeVisible();
        await expect(
          hero.locator('a[href="https://bytwise.asia"]'),
        ).toBeVisible();
        await expect(
          hero.locator('a[href="https://ungarovacademy.uz"]'),
        ).toBeVisible();
        await expect(
          hero.getByRole("heading", { name: "InTeract", exact: true }),
        ).toHaveCount(0);
        const positions = await page.evaluate(() =>
          [".founder-hero", ".showcase-grid"].map(
            (selector) =>
              document.querySelector(selector)?.getBoundingClientRect().top ??
              0,
          ),
        );
        expect(positions[0]).toBeLessThan(positions[1]);
      }
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
      await expect(page.locator('meta[name="description"]')).toHaveCount(1);
      await expect(
        page.locator('meta[name="robots"][content*="noindex"]'),
      ).toHaveCount(0);
      const broken = await page.locator("img").evaluateAll((images) =>
        images
          .filter(
            (image): image is HTMLImageElement =>
              image instanceof HTMLImageElement,
          )
          .filter((image) => image.complete && image.naturalWidth === 0)
          .map((i) => i.src),
      );
      expect(broken, path).toEqual([]);
    }
  });
}
test("404 status, drafts, redirects and authorization boundaries", async ({
  request,
  page,
}) => {
  for (const path of [
    "/missing-page",
    "/projects/not-real",
    "/writing/not-real",
    "/writing/private-test-draft",
    "/uz/projects/not-real",
    "/ru/writing/private-test-draft",
    "/localized/zz",
    "/ky/about/nope",
  ]) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(404);
  }
  for (const [path, to] of [
    ["/blog", "/writing"],
    ["/projects/bytwise", "/ventures#bytwise"],
    ["/projects/virtual-kutubxona", "/projects?category=education"],
    ["/uz/projects/al-muamalat", "/uz/projects?category=business-software"],
    ["/localized/uz/projects/ansor-edu", "/uz/projects/ansor-edu"],
    ["/localized/ky", "/ky"],
    ["/localized/en/about", "/about"],
    ["/localized/en?ref=portfolio", "/?ref=portfolio"],
    ["/en", "/"],
    [
      "/localized/ru/projects?category=education&page=1",
      "/ru/projects?category=education&page=1",
    ],
    ["/en/resume", "/resume"],
    ["/ky/blog/test-engineering-note", "/ky/writing/test-engineering-note"],
    ["/uz/projects/bytwise", "/uz/ventures#bytwise"],
  ]) {
    const r = await request.get(path, { maxRedirects: 0 });
    expect(r.status()).toBe(308);
    expect(r.headers().location).toBe(to);
  }
  const r = await request.get("/admin", { maxRedirects: 0 });
  expect([302, 307]).toContain(r.status());
  expect(r.headers().location).toContain("/sign-in");
  expect((await request.post("/api/admin/media")).status()).toBe(401);
  const localized = await request.get("/admin?lang=uz", { maxRedirects: 0 });
  expect(localized.headers().location).toContain("/sign-in?lang=uz");
  expect((await page.goto("/sign-in?lang=uz"))?.status()).toBe(200);
  await expect(page.locator("html")).toHaveAttribute("lang", "uz");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
  await expect(page.getByRole("status")).toContainText(
    "Hozir tizimga kirib bo‘lmaydi.",
  );
  for (const { width, theme } of [
    { width: 1440, theme: "light" },
    { width: 390, theme: "dark" },
  ]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate((theme) => localStorage.setItem("theme", theme), theme);
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    await expect(
      page.locator(
        ".site-header, .site-footer, .shell-dock, .shell-mobile-sheet",
      ),
    ).toHaveCount(0);
    await page.screenshot({
      path: `.qa/immersive/sign-in-${theme}-${width}.png`,
      fullPage: true,
    });
  }
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/sign-in/);
  await expect(
    page.locator(
      ".site-header, .site-footer, .shell-dock, .shell-mobile-sheet",
    ),
  ).toHaveCount(0);
  await page.goto("/unauthorized");
  await expect(
    page.locator(
      ".site-header, .site-footer, .shell-dock, .shell-mobile-sheet",
    ),
  ).toHaveCount(0);
  await page.goto("/writing/test-engineering-note");
  await expect(page.locator("pre code")).toContainText("const safe = true;");
  await expect(page.locator(".prose h2")).toHaveText("A test heading");
  await page.evaluate(() => localStorage.setItem("theme", "dark"));
  const missing = await page.goto("/ky/not-a-real-page");
  expect(missing?.status()).toBe(404);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("main section")).toHaveAttribute("lang", "ky");
  await page.getByRole("button", { name: dictionaries.ky.theme }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});
test("responsive overflow, assets and theme quality across eight widths", async ({
  page,
}) => {
  test.setTimeout(300000);
  const paths = [
    "/",
    "/about",
    "/projects",
    "/ventures",
    "/experience",
    "/education",
    "/writing",
    "/resume",
    "/contact",
    "/projects/interact",
    "/writing/test-engineering-note",
    "/ru",
    "/ky/contact",
  ];
  const errors: string[] = [];
  const missingRoute = "/ky/not-a-real-page";
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (
      message.type() === "error" &&
      !(
        message.location().url.endsWith(missingRoute) &&
        message.text().includes("404")
      )
    ) {
      errors.push(message.text());
    }
  });
  page.on("response", (response) => {
    const url = new URL(response.url());
    if (
      response.status() >= 400 &&
      url.hostname === "127.0.0.1" &&
      !(response.status() === 404 && url.pathname === missingRoute)
    ) {
      errors.push(`${response.status()} ${response.url()}`);
    }
  });
  await page.goto("/");
  for (const theme of ["light", "dark"]) {
    await page.evaluate((theme) => localStorage.setItem("theme", theme), theme);
    for (const width of [320, 375, 390, 768, 1024, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      for (const path of paths) {
        await page.goto(path);
        await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
        await page.evaluate(() => document.fonts.ready);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth + 1,
        );
        expect(overflow, `${theme} ${width} ${path}`).toBe(false);
      }
      if ([390, 768, 1440].includes(width)) {
        for (const path of [
          "/",
          "/about",
          "/projects",
          "/ventures",
          "/experience",
          "/education",
          "/writing",
          "/resume",
          "/contact",
          "/projects/interact",
          "/writing/test-engineering-note",
          "/sign-in",
          "/unauthorized",
          missingRoute,
        ]) {
          await page.goto(path);
          await expect(page.locator("html")).toHaveAttribute(
            "data-theme",
            theme,
          );
          // Full-page captures include sections below the browser's lazy-loading threshold.
          await page.evaluate(async () => {
            await document.fonts.ready;
            await Promise.all(
              Array.from(document.images, (image) => {
                image.loading = "eager";
                return image.decode();
              }),
            );
          });
          await page.screenshot({
            path: `.qa/immersive/${theme}-${width}-${path === "/" ? "home" : path.slice(1).replaceAll("/", "-")}.png`,
            animations: "disabled",
            fullPage: true,
          });
        }
      }
    }
  }
  expect(errors).toEqual([]);
});
test("accessible navigation, theme and locale switching preserve case-study paths", async ({
  page,
}) => {
  await page.goto("/projects/ansor-edu");
  await page.getByRole("combobox", { name: "Language" }).selectOption("uz");
  await expect(page).toHaveURL(/\/uz\/projects\/ansor-edu$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "uz");
  const footer = page.locator(".shell-footer");
  await expect(footer).toContainText(dictionaries.uz.role);
  await expect(footer).toContainText(dictionaries.uz.location);
  await expect(footer).toContainText("UNGAROV.UZ");
  for (const href of [
    contact.github,
    contact.telegram,
    "mailto:" + contact.email,
    "https://bytwise.asia",
    "https://ungarovacademy.uz",
    ...sections.slice(1).map((path) => "/uz/" + path),
  ]) {
    await expect(footer.locator(`a[href="${href}"]`)).toHaveAccessibleName(
      /\S/,
    );
  }
  await expect(page.locator(".skip")).toHaveText("Asosiy mazmunga o‘tish");
  await page.getByRole("combobox", { name: "Til" }).selectOption("ru");
  await expect(page).toHaveURL(/\/ru\/projects\/ansor-edu$/);
  await page.getByRole("button", { name: "Сменить цветовую тему" }).click();
  const theme = await page.locator("html").getAttribute("data-theme");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", theme!);
  await page.setViewportSize({ width: 375, height: 812 });
  const dock = page.locator(".shell-dock");
  const more = dock.getByRole("button");
  const sheet = page.getByRole("dialog");
  await expect(dock.locator('[aria-current="location"]')).toHaveAttribute(
    "href",
    "/ru/projects",
  );
  await more.press("Enter");
  await expect(sheet).toHaveAccessibleName(/\S/);
  await expect(sheet.getByRole("link")).toHaveText(
    dictionaries.ru.nav.slice(3),
  );
  await expect(sheet.locator(":focus")).toHaveCount(1);
  await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();
  await expect(more).toBeFocused();
  await more.click();
  await expect(sheet).toBeVisible();
  await page.mouse.click(8, 100);
  await expect(sheet).toBeHidden();
  await more.click();
  await sheet.getByRole("link", { name: "Контакты", exact: true }).click();
  await expect(page).toHaveURL(/\/ru\/contact$/);
  await expect(sheet).toBeHidden();
  await expect(more).toHaveAttribute("aria-current", "location");
  await dock.locator('a[href="/ru/ventures"]').click();
  await expect(page).toHaveURL(/\/ru\/ventures$/);
  await expect(dock.locator('[aria-current="page"]')).toHaveAttribute(
    "href",
    "/ru/ventures",
  );
});
test("mobile dock and footer fit localized screens and switch at the header breakpoint", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const dock = page.locator(".shell-dock");
  const primary = page.locator(".shell-primary");
  const top = page.locator('.shell-footer a[href="#top"]');
  for (const path of ["/", "/uz", "/ru", "/ky"]) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [
      320, 360, 375, 390, 430, 768, 960, 961, 1024, 1440, 1920,
    ]) {
      await page.setViewportSize({ width, height: 844 });
      await expect(dock).toBeVisible({ visible: width <= 960 });
      await expect(primary).toBeVisible({ visible: width > 960 });
      if (width > 960) continue;
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      const controls = dock.locator("a, button");
      await expect(controls).toHaveCount(5);
      const fits = await controls.evaluateAll((items) =>
        items.every(
          (item) =>
            item.clientWidth >= 44 &&
            item.clientHeight >= 44 &&
            item.scrollWidth <= item.clientWidth + 1 &&
            item.scrollHeight <= item.clientHeight + 1 &&
            item.textContent?.trim() &&
            item.querySelector("svg"),
        ),
      );
      expect(fits, `${path} at ${width}px`).toBeTruthy();
    }
    await page.setViewportSize({ width: 320, height: 700 });
    await expect(dock.locator('[aria-current="page"]')).toHaveAttribute(
      "href",
      path,
    );
    if (path === "/") {
      await expect(dock.locator("a, button")).toHaveText([
        "Home",
        "About",
        "Projects",
        "Ventures",
        "More",
      ]);
    }
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(top).toBeInViewport({ ratio: 1 });
    const bottom = await top.evaluate(
      (link) => link.getBoundingClientRect().bottom,
    );
    expect(bottom).toBeLessThanOrEqual((await dock.boundingBox())!.y);
    await top.click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  }
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/uz/contact");
  const message = page.locator("#contact-message");
  await page.locator("#contact-email").focus();
  // Start with the first line visible and the bottom of the field behind the dock.
  await message.evaluate((field) =>
    window.scrollBy(0, field.getBoundingClientRect().top - 435),
  );
  await page.keyboard.press("Tab");
  await expect(message).toBeFocused();
  const fieldBottom = await message.evaluate(
    (field) => field.getBoundingClientRect().bottom,
  );
  expect(fieldBottom).toBeLessThan((await dock.boundingBox())!.y);
});
test("localized project filters and article fallback preserve search intent", async ({
  page,
}) => {
  await page.goto("/projects");
  await page
    .locator(".filter-bar")
    .getByRole("link", { name: "Education", exact: true })
    .click();
  await expect(page).toHaveURL(/category=education$/);
  await expect(page.locator(".project-list article")).toHaveCount(4);
  await page.getByRole("combobox", { name: "Language" }).selectOption("ky");
  await expect(page).toHaveURL(/\/ky\/projects\?category=education$/);
  await expect(page.locator(".project-list article")).toHaveCount(4);
  await expect(
    page.locator('.filter-bar [aria-current="page"]'),
  ).toHaveAccessibleName("Билим берүү");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/ky/writing/test-engineering-note");
  const more = page.locator(".shell-dock").getByRole("button");
  await expect(more).toHaveAttribute("aria-current", "location");
  await more.click();
  await expect(
    page.locator('.shell-mobile-sheet [aria-current="location"]'),
  ).toHaveAttribute("href", "/ky/writing");
  await page.getByRole("dialog").getByRole("button").click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://www.ungarov.uz/writing/test-engineering-note",
  );
  await expect(page.locator('link[hreflang="ky"]')).toHaveCount(0);
  await expect(page.locator("article h1")).toHaveAttribute("lang", "en");
});
test("contact success and failure states use mocked delivery; API rejects unsafe requests", async ({
  page,
  request,
}) => {
  await page.goto("/contact");
  await page.route("**/api/contact", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: '{"code":"sent"}',
    }),
  );
  await page.getByLabel("Your name").fill("Test Sender");
  await page.getByLabel("Email", { exact: true }).fill("test@example.com");
  await page
    .getByLabel("What do you have in mind?")
    .fill("An isolated browser test message.");
  await page.getByRole("button", { name: "Send message", exact: true }).click();
  await expect(page.getByRole("status")).toContainText(
    "Your message has been sent",
  );
  await page.locator("form.contact-form").screenshot({
    path: ".qa/immersive/contact-success-mocked.png",
  });
  await page.route("**/api/contact", (route) =>
    route.fulfill({
      status: 502,
      contentType: "application/json",
      body: '{"code":"delivery_failed"}',
    }),
  );
  await page.getByLabel("Your name").fill("Test Sender");
  await page.getByLabel("Email", { exact: true }).fill("test@example.com");
  await page
    .getByLabel("What do you have in mind?")
    .fill("Another isolated browser test.");
  await page.getByRole("button", { name: "Send message", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("could not be sent");
  expect((await request.post("/api/contact", { data: {} })).status()).toBe(403);
  expect(
    (
      await request.post("/api/contact", {
        headers: { origin: "http://127.0.0.1:3000" },
        data: {},
      })
    ).status(),
  ).toBe(400);
  const fixture = await request.post("/api/contact", {
    headers: { origin: "http://127.0.0.1:3000" },
    data: {
      name: "Test Sender",
      email: "test@example.com",
      message: "A safe local-only integration test.",
      website: "",
      startedAt: Date.now() - 5000,
    },
  });
  expect(fixture.status()).toBe(503);
});
test("contact form prevents duplicate requests and only confirms verified delivery", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/uz/contact");
  const form = page.locator("form.contact-form");
  const d = dictionaries.uz;
  const submit = form.locator('button[type="submit"]');
  const status = form.getByRole("status");
  let sends = 0;
  let finish!: () => void;
  const gate = new Promise<void>((resolve) => {
    finish = resolve;
  });
  await page.route("**/api/contact", async (route) => {
    sends++;
    await gate;
    await route.fulfill({ status: 504, json: { code: "delivery_timeout" } });
  });
  await form.locator('[name="name"]').fill("Test Sender");
  await form.locator('[name="email"]').fill("test@example.com");
  const message = form.locator('[name="message"]');
  await message.fill("Isolated contact verification.");
  await submit.click();
  await expect(submit).toBeDisabled();
  await expect(submit).toHaveText(d.sending);
  await form.dispatchEvent("submit");
  finish();
  await expect(status).toHaveText(d.sendTimeout);
  await expect(message).toHaveValue("Isolated contact verification.");
  expect(sends).toBe(1);
  await form.screenshot({
    path: ".qa/immersive/contact-timeout-uz-mocked.png",
  });
  for (const [http, copy] of [
    [429, d.rate],
    [503, d.sendUnavailable],
    [200, d.sendError],
  ] as const) {
    await page.route(
      "**/api/contact",
      (route) => route.fulfill({ status: http, json: { code: "not_sent" } }),
      { times: 1 },
    );
    await submit.click();
    await expect(status).toHaveText(copy);
  }
});
test("WCAG automated checks for public interfaces in both themes", async ({
  page,
}) => {
  test.setTimeout(180000);
  await page.goto("/");
  const desktop = page.viewportSize()!;
  for (const theme of ["light", "dark"]) {
    await page.setViewportSize(desktop);
    await page.evaluate((theme) => localStorage.setItem("theme", theme), theme);
    for (const path of [
      "/",
      "/projects",
      "/ventures",
      "/contact",
      "/resume",
      "/writing/test-engineering-note",
      "/ru/about",
      "/ky/contact",
    ]) {
      await page.goto(path);
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      const result = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(
        result.violations.map((v) => ({
          id: v.id,
          impact: v.impact,
          nodes: v.nodes.map((n) => n.target),
        })),
        theme + path,
      ).toEqual([]);
    }
    await page.setViewportSize({ width: 320, height: 800 });
    for (const scope of [".shell-dock", ".shell-mobile-sheet"]) {
      if (scope === ".shell-mobile-sheet") {
        await page.locator(".shell-dock").getByRole("button").click();
      }
      await expect(page.locator(scope)).toBeVisible();
      const result = await new AxeBuilder({ page })
        .include(scope)
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(result.violations, theme + scope).toEqual([]);
    }
    await page.keyboard.press("Escape");
  }
});
test("SEO endpoints, real CV, security headers and internal links", async ({
  page,
  request,
}) => {
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  const xml = await sitemap.text();
  expect(xml).not.toContain("/localized/");
  expect(xml).toContain("/ky/education");
  expect(xml).toContain('hreflang="x-default"');
  expect(xml).toContain("/projects/interact");
  expect(xml).not.toContain("/ky/writing/test-engineering-note");
  expect(xml).not.toContain("private-test-draft");
  expect(xml).not.toContain("/admin");
  expect((await request.get("/robots.txt")).status()).toBe(200);
  const cv = await request.get("/jasur-ungarov-cv-2026-ru.pdf");
  expect(cv.status()).toBe(200);
  expect((await cv.body()).subarray(0, 4).toString()).toBe("%PDF");
  const home = await request.get("/");
  expect(home.headers()["x-content-type-options"]).toBe("nosniff");
  await page.goto("/");
  const links = await page
    .locator('a[href^="/"]')
    .evaluateAll((elements) => [
      ...new Set(elements.map((e) => e.getAttribute("href")!)),
    ]);
  for (const href of links) {
    const response = await request.get(href);
    expect(response.status(), href).toBeLessThan(400);
  }
  await page.goto("/resume");
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".site-header")).toBeHidden();
  await expect(page.locator(".shell-dock")).toBeHidden();
  await expect(page.locator(".resume-contact")).toBeVisible();
  await page.pdf({ path: ".qa/resume-print.pdf", preferCSSPageSize: true });
});

test("isolated rendering of the public error state retains its retry action", async ({
  page,
}) => {
  const route = "http://127.0.0.1:4175/?screen=error&lang=ru";
  await page.goto(route);
  for (const theme of ["light", "dark"]) {
    await page.evaluate((theme) => localStorage.setItem("theme", theme), theme);
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.reload();
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        dictionaries.ru.error.replace(/\n/g, " "),
      );
      await page.screenshot({
        path: `.qa/immersive/${theme}-${width}-error.png`,
        fullPage: true,
      });
    }
  }
  await page.getByRole("button", { name: dictionaries.ru.retry }).click();
  await expect(page.getByRole("status")).toHaveText(dictionaries.ru.retry);
});
