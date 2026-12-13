import type { Metadata } from "next";
import { getContent, publicDetail } from "./content";
import { dictionaries, navPaths } from "./i18n";
import { locales, localizedPath, type Locale } from "./routes";

export const origin = "https://www.ungarov.uz";
const openGraphLocales = { en: "en_US", uz: "uz_UZ", ru: "ru_RU", ky: "ky_KG" };

export function languageAlternates(
  path: string,
  publishedLocales: readonly Locale[],
) {
  const languages: Record<string, string> = Object.fromEntries(
    publishedLocales.map((locale) => [
      locale,
      origin + localizedPath(locale, path),
    ]),
  );
  if (languages.en) languages["x-default"] = languages.en;
  return languages;
}

export async function pageMetadata(
  locale: Locale,
  path: string[],
): Promise<Metadata> {
  const d = dictionaries[locale];
  const section = path[0] ?? "home";
  const navIndex = navPaths.indexOf(section);
  const slug = path[1];
  if (
    path.length > 2 ||
    (path.length > 0 && navIndex < 0) ||
    (slug && section !== "projects" && section !== "writing")
  ) {
    const { notFound } = await import("next/navigation");
    notFound();
  }

  if (section !== "contact" && (await getContent()).unavailable)
    return {
      title: d.error,
      description: d.unavailable,
      robots: { index: false, follow: false },
    };
  let title = path.length ? d.nav[navIndex] : `Jasur Ungarov — ${d.role}`;
  const descriptions = new Map([
    ["home", d.intro],
    ["about", d.aboutIntro],
    ["projects", d.projectsIntro],
    ["ventures", d.venturesIntro],
    ["experience", d.experienceIntro],
    ["education", d.educationIntro],
    ["writing", d.writingIntro],
    ["resume", d.resumeIntro + ". " + d.intro],
    ["contact", d.contactIntro],
  ]);
  let description = descriptions.get(section) ?? d.intro;
  let actualLocale = locale;
  let publishedLocales: readonly Locale[] = locales;
  let image = "/opengraph-image";
  let publishedTime: string | undefined;
  let modifiedTime: string | undefined;
  if (slug) {
    const detail = await publicDetail(
      section === "projects" ? "project" : "article",
      slug,
      locale,
    );
    if (!detail.entry) {
      const { notFound } = await import("next/navigation");
      return notFound();
    }
    const entry = detail.entry;
    title = entry.title;
    description = entry.summary;
    actualLocale = entry.locale;
    publishedLocales = detail.locales;
    image = entry.image || image;
    publishedTime = entry.date || undefined;
    modifiedTime = entry.updatedAt;
  }

  const suffix = path.length ? `/${path.join("/")}` : "";
  const canonical = origin + localizedPath(actualLocale, suffix);
  const openGraph = {
    title,
    description,
    url: canonical,
    siteName: "Jasur Ungarov",
    locale: openGraphLocales[actualLocale],
    alternateLocale: publishedLocales
      .filter((language) => language !== actualLocale)
      .map((language) => openGraphLocales[language]),
    images: [{ url: image, alt: title }],
  };
  return {
    title: path.length ? title : { absolute: title },
    description,
    alternates: {
      canonical,
      languages: languageAlternates(suffix, publishedLocales),
    },
    openGraph:
      section === "writing" && slug
        ? { ...openGraph, type: "article", publishedTime, modifiedTime }
        : { ...openGraph, type: "website" },
    twitter: {
      title,
      description,
      card: "summary_large_image",
      images: [{ url: image, alt: title }],
    },
  };
}
