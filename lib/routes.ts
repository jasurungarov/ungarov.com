export const locales = ["en", "uz", "ru", "ky"] as const;
export type Locale = (typeof locales)[number];

export function isLocale(value: string): value is Locale {
  return locales.includes(value as Locale);
}

export function localizedPath(locale: Locale, path = "") {
  const prefix = locale === "en" ? "" : `/${locale}`;
  const suffix = path === "/" ? "" : path;
  return `${prefix}${suffix}` || "/";
}

export function publicRoute(segments: string[] = []): {
  locale: Locale;
  path: string[];
} {
  const first = segments[0];
  return isLocale(first) && first !== "en"
    ? { locale: first, path: segments.slice(1) }
    : { locale: "en", path: segments };
}

export function usesLocaleQuery(pathname: string) {
  return ["/admin", "/sign-in", "/unauthorized"].some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function localeFromPath(pathname: string, lang?: string | null): Locale {
  if (lang && usesLocaleQuery(pathname) && isLocale(lang)) return lang;
  const first = pathname.split("/", 2)[1];
  return isLocale(first) ? first : "en";
}

// Stored rich text can contain old or unprefixed public links. Leave files and APIs alone.
export function contentHref(
  locale: Locale,
  href: string,
  pages: readonly string[],
) {
  if (!href.startsWith("/")) return href;
  const pathname = href.split(/[?#]/, 1)[0];
  const segments = pathname.slice(1).split("/");
  if (segments[0] === "localized" && isLocale(segments[1])) segments.shift();
  if (isLocale(segments[0])) segments.shift();
  if (segments[0] ? !pages.includes(segments[0]) : segments.length > 1)
    return href;
  return (
    localizedPath(locale, "/" + segments.join("/")) +
    href.slice(pathname.length)
  );
}
