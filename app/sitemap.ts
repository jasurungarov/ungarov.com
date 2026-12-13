import type { MetadataRoute } from "next";
import { getContent, publishedDetailGroups } from "../lib/content";
import { navPaths } from "../lib/i18n";
import { locales, localizedPath } from "../lib/routes";
import { languageAlternates, origin } from "../lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const state = await getContent();
  if (state.unavailable)
    throw new Error(
      "Cannot generate a complete sitemap while content storage is unavailable",
    );

  const main = ["", ...navPaths.map((path) => `/${path}`)].flatMap((path) => {
    const languages = languageAlternates(path, locales);
    return locales.map((locale) => ({
      url: origin + localizedPath(locale, path),
      alternates: { languages },
    }));
  });
  const groups = await publishedDetailGroups();
  const details = groups.flatMap(({ path, published }) => {
    const languages = languageAlternates(
      path,
      published.map((entry) => entry.locale),
    );
    return published.map((entry) => ({
      url: origin + localizedPath(entry.locale, path),
      lastModified: entry.updatedAt || entry.date || undefined,
      alternates: { languages },
    }));
  });
  return [...main, ...details];
}
