import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { dictionaries } from "../../lib/i18n";

const fixture = `http://127.0.0.1:${Number(process.env.CMS_FIXTURE_PORT ?? 4175)}`;

async function rowAction(page: Page, title: string, action: "Edit" | "Delete") {
  await page
    .getByRole("button", { name: "Entry actions · " + title, exact: true })
    .click();
  await page.getByRole("menuitem", { name: action, exact: true }).click();
}

test("isolated CMS: create, search, filter, edit, preview, unsaved changes and confirm deletion", async ({
  page,
}) => {
  await page.goto(fixture);
  await page.getByRole("button", { name: "Articles 1", exact: true }).click();
  await page
    .getByRole("searchbox", { name: "Search entries" })
    .fill("nonexistent");
  await expect(page.getByText("No entries match these filters.")).toBeVisible();
  await page.getByRole("searchbox", { name: "Search entries" }).clear();
  await page.getByRole("tab", { name: "Draft", exact: true }).click();
  await expect(page.getByText("No entries match these filters.")).toBeVisible();
  await page.getByRole("tab", { name: "All entries", exact: true }).click();
  await page.getByRole("button", { name: "New entry", exact: true }).click();
  await page.getByLabel("URL slug", { exact: true }).fill("new-isolated-note");
  await page.getByLabel("Title", { exact: true }).fill("A new isolated note");
  await page
    .getByLabel("Summary", { exact: true })
    .fill("A synthetic summary for an isolated test.");
  await page
    .getByLabel("Content (Markdown)", { exact: true })
    .fill("## A preview heading\n\nA safe paragraph.");
  await page.getByLabel("Published", { exact: true }).check();
  await page.locator(".editor-preview summary").click();
  await expect(page.locator(".editor-preview h2")).toHaveText(
    "A preview heading",
  );
  await page.getByRole("button", { name: "Save changes", exact: true }).click();
  await expect(page.locator(".admin-status")).toHaveText("Changes saved.");
  await expect(
    page.getByRole("rowheader", { name: /A new isolated note/ }),
  ).toBeVisible();

  await rowAction(page, "A new isolated note", "Edit");
  await page
    .getByLabel("Title", { exact: true })
    .fill("An updated isolated note");
  await page.getByRole("button", { name: "Save changes", exact: true }).click();
  await expect(
    page.getByRole("rowheader", { name: /An updated isolated note/ }),
  ).toBeVisible();
  await rowAction(page, "An updated isolated note", "Delete");
  const alert = page.getByRole("alertdialog");
  await expect(alert).toBeVisible();
  await expect(
    alert.getByRole("button", { name: "Cancel", exact: true }),
  ).toBeFocused();
  await alert.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(
    page.getByRole("rowheader", { name: /An updated isolated note/ }),
  ).toBeVisible();
  await rowAction(page, "An updated isolated note", "Delete");
  await alert.getByRole("button", { name: "Delete", exact: true }).click();
  await expect(
    page.getByRole("rowheader", { name: /An updated isolated note/ }),
  ).toHaveCount(0);

  await page.getByRole("button", { name: "New entry", exact: true }).click();
  await page.getByLabel("Title", { exact: true }).fill("Unsaved note");
  page.once("dialog", (dialog) => dialog.dismiss());
  await page.getByRole("button", { name: "Overview", exact: true }).click();
  await expect(page.locator(".editor-form")).toBeVisible();
  const beforeUnload = page.waitForEvent("dialog");
  const switching = page.locator(".admin-sidebar select").selectOption("uz");
  const warning = await beforeUnload;
  await warning.dismiss();
  await switching;
  expect(warning.type()).toBe("beforeunload");
  await expect(page.getByLabel("Title", { exact: true })).toHaveValue(
    "Unsaved note",
  );
});

test("admin language switch refreshes the document and localizes recovery", async ({
  page,
}) => {
  await page.goto(fixture);
  await page.locator(".admin-sidebar select").selectOption("uz");
  await expect(page).toHaveURL(fixture + "/admin?lang=uz");
  await expect(page.locator("html")).toHaveAttribute("lang", "uz");
  await expect(page.locator(".admin-sidebar select")).toHaveValue("uz");
  await page.setViewportSize({ width: 375, height: 800 });
  await page.locator(".workspace-mobile-toggle").click();
  await page.locator(".workspace-mobile-nav select").selectOption("ky");
  await expect(page.locator("html")).toHaveAttribute("lang", "ky");
  await expect(page.locator(".workspace-mobile-nav")).toHaveCount(0);
  await page.goto(fixture + "/admin?lang=ru&screen=error");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    dictionaries.ru.error,
  );
  await expect(page.getByRole("link")).toHaveAttribute("href", "/ru");
});

test("isolated CMS: mobile menu, theme switch, responsive layout and accessibility", async ({
  page,
}) => {
  test.setTimeout(90_000);
  for (const locale of ["en", "uz", "ru", "ky"]) {
    for (const theme of ["light", "dark"]) {
      await page.goto(fixture + "/?lang=" + locale);
      await page.evaluate(
        (value) => localStorage.setItem("theme", value),
        theme,
      );
      await page.reload();
      await expect(page.locator("main#main .admin-topbar")).toHaveCount(1);
      await expect(
        page.locator(".site-header, .shell-dock, .site-footer"),
      ).toHaveCount(0);
      await expect(page.locator(".admin-topbar [aria-pressed]")).toHaveCount(1);
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await page.evaluate(() => document.fonts.ready);
      for (const width of [
        320, 360, 375, 390, 430, 768, 960, 1024, 1440, 1920,
      ]) {
        await page.setViewportSize({ width, height: 900 });
        await expect(page.locator(".workspace-mobile-toggle")).toBeVisible({
          visible: width <= 960,
        });
        await expect(page.locator(".admin-sidebar")).toBeVisible({
          visible: width > 960,
        });
        const aligned = await page.locator(".admin-topbar").evaluate((bar) => {
          const title = bar.querySelector("h1")!.getBoundingClientRect();
          return Array.from(
            bar.querySelectorAll("button, a, .admin-user-menu"),
          ).every((control) => {
            const box = control.getBoundingClientRect();
            return (
              !box.width ||
              ((box.right <= title.left || box.left >= title.right) &&
                Math.abs(
                  (box.top + box.bottom - title.top - title.bottom) / 2,
                ) <= 1)
            );
          });
        });
        expect(aligned, locale + " header " + width).toBe(true);
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth > innerWidth + 1,
          ),
          locale + " " + theme + " " + width,
        ).toBe(false);
        if (locale === "en" && [390, 1440].includes(width)) {
          await page.screenshot({
            path: ".qa/immersive/admin-" + theme + "-" + width + ".png",
            fullPage: true,
          });
          if (width === 390) {
            await page
              .getByRole("button", {
                name: "Workspace navigation",
                exact: true,
              })
              .click();
            await expect(page.getByRole("dialog")).toBeVisible();
            await expect(
              page
                .getByRole("dialog")
                .getByRole("link", { name: "View website" }),
            ).toBeVisible();
            await expect(
              page
                .getByRole("dialog")
                .getByRole("button", { name: "Sign out" }),
            ).toBeVisible();
            await page.screenshot({
              path: ".qa/immersive/admin-menu-" + theme + "-" + width + ".png",
              fullPage: true,
            });
            await page.keyboard.press("Escape");
            await expect(page.getByRole("dialog")).toHaveCount(0);
            await expect(
              page.locator(".workspace-mobile-toggle"),
            ).toBeFocused();
            await page.locator(".workspace-mobile-toggle").click();
            await page
              .getByRole("dialog")
              .getByRole("button", { name: "Articles 1" })
              .click();
            await expect(page.getByRole("dialog")).toHaveCount(0);
            await expect(page.locator(".entry-table")).toBeVisible();
          } else {
            await page
              .getByRole("button", { name: "Articles 1", exact: true })
              .click();
            await page.screenshot({
              path:
                ".qa/immersive/admin-entries-" + theme + "-" + width + ".png",
              fullPage: true,
            });
          }
        }
      }
      const result = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(result.violations.map((violation) => violation.id)).toEqual([]);
    }
  }
  await page.goto(fixture);
  await page.getByRole("button", { name: "Switch color theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});
