import { getContent, publishedDetailGroups } from "../../lib/content";
import { navPaths } from "../../lib/i18n";
import { locales, localizedPath, type Locale } from "../../lib/routes";
import { languageAlternates, origin } from "../../lib/seo";

// Next's metadata file cannot return Retry-After. A temporary 503 lets a
// crawler retry without replacing the last good index with a partial sitemap.
const headers = { "Cache-Control": "no-store" };

type Translation = { locale: Locale; date?: string; updatedAt?: string };

function sitemapGroup(path: string, translations: readonly Translation[]) {
  // Paths are assembled only from static routes and schema-validated slugs.
  const languages = languageAlternates(path, translations.map((t) => t.locale));
  const links = Object.entries(languages)
    .map(([lang, url]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${url}" />`)
    .join("");
  return translations.map(({ locale, date, updatedAt }) => {
    const modified = updatedAt || date;
    return `<url><loc>${origin + localizedPath(locale, path)}</loc>${links}${modified ? "<lastmod>" + modified + "</lastmod>" : ""}</url>`;
  });
}

export async function GET() {
  if (process.env.VERCEL_ENV === "preview")
    return new Response(null, { status: 404, headers: { ...headers, "X-Robots-Tag": "noindex" } });
  const state = await getContent();
  if (state.unavailable)
    return new Response(null, { status: 503, headers: { ...headers, "Retry-After": "60" } });
  const translations = locales.map((locale) => ({locale}));
  const main = ["", ...navPaths.map((path) => "/" + path)]
    .flatMap((path) => sitemapGroup(path, translations));
  const details = (await publishedDetailGroups(state))
    .flatMap(({path, published}) => sitemapGroup(path, published));
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...main, ...details, "</urlset>",
  ].join("\n");
  return new Response(body, {headers: {...headers, "Content-Type": "application/xml; charset=utf-8"}});
}
