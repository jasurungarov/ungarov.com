import Link from "next/link";
import Image from "next/image";
import { isCmsMedia } from "../../lib/media-paths";
import {
  ArrowUpRight,
  ExternalLink,
  FolderCode,
  GraduationCap,
  Layers3,
  ListFilter,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { projectCategoryKey, projectCategoryLabel } from "../../lib/content";
import { dictionaries } from "../../lib/i18n";
import { projectAttribution } from "../../lib/portfolio";
import { localizedPath, type Locale } from "../../lib/routes";
import type { Entry } from "../../lib/schema";
import { TechnologyIcon } from "./technology-icon";
import { Tags, TranslationNotice } from "./entry-details";

function ProjectRow({ entry, locale }: { entry: Entry; locale: Locale }) {
  const d = dictionaries[locale];
  const slugPath = localizedPath(locale, `/projects/${entry.slug}`);
  const attribution = projectAttribution(entry, locale);
  const category = projectCategoryKey(entry.category);
  const Icon =
    category === "education"
      ? GraduationCap
      : category === "business-software"
        ? Layers3
        : FolderCode;
  return (
    <article className="project-catalog-item grid min-w-0 grid-cols-[minmax(2.4rem,14%)_minmax(0,1fr)] items-start gap-x-[clamp(0.9rem,3vw,2.8rem)] gap-y-2 border-b border-border px-2 py-[clamp(1rem,2.8vw,2rem)] first:border-t wide:grid-cols-[clamp(3.5rem,8vw,6rem)_minmax(0,1fr)_auto] wide:items-center">
      <div className="project-catalog-symbol aspect-[1.18] w-full overflow-hidden">
        {entry.image ? (
          <Image
            src={entry.image}
            unoptimized={isCmsMedia(entry.image)}
            alt=""
            width={180}
            height={120}
            className="size-full object-cover"
            sizes="(max-width: 650px) 14vw, (max-width: 1200px) 8vw, 96px"
          />
        ) : (
          <Icon size={23} aria-hidden="true" />
        )}
      </div>
      <div className="project-catalog-content">
        <p className="eyebrow">
          {entry.category
            ? projectCategoryLabel(entry.category, locale)
            : d.project}
        </p>
        <h3 lang={entry.locale}>
          <Link href={slugPath}>{entry.title}</Link>
        </h3>
        <p lang={entry.locale}>{entry.summary}</p>
        {attribution && <p className="project-attribution">{attribution}</p>}
        <TranslationNotice entry={entry} locale={locale} />
        <Tags items={entry.tags} />
      </div>
      <div className="col-start-2 -ml-2.5 justify-self-start wide:col-auto wide:ml-0 wide:justify-self-end">
        <Button asChild variant="ghost">
          <Link href={slugPath} aria-label={`${d.details}: ${entry.title}`}>
            {d.details}
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </Button>
        <div className="project-endpoints flex items-center gap-1 px-2">
          {entry.url && (
            <Button asChild size="icon" variant="ghost">
              <a href={entry.url} aria-label={`${d.visit}: ${entry.title}`}>
                <ExternalLink size={16} aria-hidden="true" />
              </a>
            </Button>
          )}
          {entry.repository && (
            <Button asChild size="icon" variant="ghost">
              <a
                href={entry.repository}
                aria-label={`${d.repository}: ${entry.title}`}
              >
                <TechnologyIcon name="GitHub" monochrome />
              </a>
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}

export function ProjectCatalog({
  entries,
  locale,
  filter,
}: {
  entries: Entry[];
  locale: Locale;
  filter?: string | string[];
}) {
  const d = dictionaries[locale];
  const href = localizedPath(locale, "/projects");
  const categories = new Map([["", d.all]]);
  for (const { category } of entries) {
    if (category)
      categories.set(
        projectCategoryKey(category),
        projectCategoryLabel(category, locale),
      );
  }
  const category = typeof filter === "string" ? projectCategoryKey(filter) : "";
  const shown = category
    ? entries.filter((entry) => projectCategoryKey(entry.category) === category)
    : entries;
  return (
    <>
      <nav
        className="filter-bar mb-6 flex flex-wrap items-center gap-2 border-b border-border pb-4"
        aria-label={d.filter}
      >
        <ListFilter
          className="mr-2 text-primary"
          size={18}
          aria-hidden="true"
        />
        {[...categories].map(([key, label]) => (
          <Button
            asChild
            key={key}
            variant="ghost"
            className="rounded-lg border border-transparent px-3 text-xs font-medium hover:border-border aria-[current=page]:border-primary aria-[current=page]:bg-card aria-[current=page]:text-primary wide:text-[0.8125rem]"
          >
            <Link
              href={href + (key ? "?category=" + encodeURIComponent(key) : "")}
              aria-current={category === key ? "page" : undefined}
            >
              {label}
              {!key && (
                <span className="text-[0.6875rem] text-muted-foreground">
                  {entries.length}
                </span>
              )}
            </Link>
          </Button>
        ))}
      </nav>
      <div className="project-list grid grid-cols-1">
        {shown.map((e) => (
          <ProjectRow key={e.slug} entry={e} locale={locale} />
        ))}
        {!shown.length && <p className="empty-state">{d.noMatches}</p>}
      </div>
    </>
  );
}
