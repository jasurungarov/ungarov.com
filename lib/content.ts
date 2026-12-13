import "server-only";
import { cvRecords } from "./cv-records";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { permanentRedirect } from "next/navigation";
import type { Entry } from "./schema";
import { portfolioEntries } from "./portfolio";
import { locales, localizedPath, type Locale } from "./routes";
import { fixtureMode, readEntries } from "./store";
type Words = [string, string, string, string];
const text = (locale: Locale, words: Words) => words[locales.indexOf(locale)];

const projectCategories = {
  communication: ["Communication", "Muloqot", "Коммуникации", "Байланыш"],
  education: ["Education", "Ta’lim", "Образование", "Билим берүү"],
  "business-software": [
    "Business software",
    "Biznes dasturlari",
    "Деловое ПО",
    "Бизнес программалары",
  ],
} satisfies Record<string, Words>;

export function projectCategoryKey(category: string) {
  return (
    Object.entries(projectCategories).find(
      ([key, labels]) => category === key || labels.includes(category),
    )?.[0] ?? category
  );
}

export function projectCategoryLabel(category: string, locale: Locale) {
  const key = projectCategoryKey(category);
  const labels = Object.entries(projectCategories).find(
    ([id]) => id === key,
  )?.[1];
  return labels ? text(locale, labels) : category;
}

export function defaults(locale: Locale): Entry[] {
  return [
    ...portfolioEntries(locale, projectCategoryLabel),
    ...cvRecords(locale),
  ];
}
const cachedEntries = unstable_cache(readEntries, ["portfolio-content-v3"], {
  tags: ["portfolio-content"],
  revalidate: 60,
});
export const getContent = cache(async () => {
  try {
    return {
      entries: await (fixtureMode() ? readEntries() : cachedEntries()),
      unavailable: false,
    };
  } catch {
    console.error(
      "Content storage could not be read; displaying verified portfolio defaults.",
    );
    return { entries: [] as Entry[], unavailable: true };
  }
});
const contentCatalog = cache(async () => {
  const { entries } = await getContent();
  const records = new Map<string, Map<Locale, Entry>>();
  for (const entry of [...locales.flatMap(defaults), ...entries]) {
    const key = `${entry.kind}:${entry.slug}`;
    const translations = records.get(key) ?? new Map<Locale, Entry>();
    translations.set(entry.locale, entry);
    records.set(key, translations);
  }
  return records;
});

function resolveContent(
  translations: Map<Locale, Entry> | undefined,
  locale: Locale,
) {
  // A locale-specific draft intentionally hides that translation and its fallback.
  const entry = translations?.get(locale) ?? translations?.get("en");
  return entry?.published ? entry : undefined;
}

export async function publicEntries(kind: Entry["kind"], locale: Locale) {
  const catalog = await contentCatalog();
  return [...catalog.entries()].flatMap(([key, translations]) => {
    if (!key.startsWith(`${kind}:`)) return [];
    const entry = resolveContent(translations, locale);
    return entry ? [entry] : [];
  });
}

export const detailRoutes = {
  project: "projects",
  article: "writing",
} as const;
export type DetailKind = keyof typeof detailRoutes;

const retiredProjectCategories = new Map([
  ["virtual-kutubxona", "education"],
  ["al-muamalat", "business-software"],
]);

export async function publicDetail(
  kind: DetailKind,
  slug: string,
  locale: Locale,
) {
  const translations = (await contentCatalog()).get(`${kind}:${slug}`);
  const retiredCategory =
    kind === "project" && retiredProjectCategories.get(slug);
  if (!translations && retiredCategory) {
    permanentRedirect(
      localizedPath(locale, `/projects?category=${retiredCategory}`),
    );
  }
  return {
    entry: resolveContent(translations, locale),
    locales: locales.filter(
      (language) => translations?.get(language)?.published,
    ),
  };
}

export async function publishedDetailGroups() {
  const catalog = await contentCatalog();
  return [...catalog.values()].flatMap((translations) => {
    const published = [...translations.values()].filter(
      (entry) => entry.published,
    );
    const entry = published[0];
    if (!entry || (entry.kind !== "project" && entry.kind !== "article"))
      return [];
    return [{ path: `/${detailRoutes[entry.kind]}/${entry.slug}`, published }];
  });
}
