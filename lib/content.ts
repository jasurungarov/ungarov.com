import "server-only";
import { cvRecords } from "./cv-records";
import { cache } from "react";
import type { Entry } from "./schema";
import { portfolioEntries } from "./portfolio";
import { locales, localizedPath, type Locale } from "./routes";
import { readEntries } from "./store";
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
export class ContentUnavailableError extends Error {
  constructor() {
    super("Content storage unavailable");
  }
}

// Request scope only. Stale-while-revalidate could expose a newly hidden entry.
export const getContent = cache(async () => {
  try {
    return { entries: await readEntries(), unavailable: false };
  } catch {
    console.error("Content storage unavailable");
    return { entries: [] as Entry[], unavailable: true };
  }
});
type Content = Awaited<ReturnType<typeof getContent>>;

// Only the bundled translations are immutable. Rebuild the overlay for every
// confirmed R2 snapshot so an override or draft never affects another request.
let builtIns: Entry[] | undefined;
function buildCatalog({ entries, unavailable }: Content) {
  if (unavailable) throw new ContentUnavailableError();
  builtIns ??= locales.flatMap(defaults);
  const records = new Map<string, Map<Locale, Entry>>();
  for (const entry of [...builtIns, ...entries]) {
    const key = `${entry.kind}:${entry.slug}`;
    const translations = records.get(key) ?? new Map<Locale, Entry>();
    translations.set(entry.locale, entry);
    records.set(key, translations);
  }
  return records;
}
const contentCatalog = cache(async () => buildCatalog(await getContent()));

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
    const { permanentRedirect } = await import("next/navigation");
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

export async function publishedDetailGroups(state?: Content) {
  const catalog = state ? buildCatalog(state) : await contentCatalog();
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
