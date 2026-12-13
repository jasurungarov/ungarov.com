import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { dictionaries, navPaths } from "../../lib/i18n";
import { getContent, publicDetail, publicEntries } from "../../lib/content";
import { type Entry } from "../../lib/schema";
import { localizedPath, type Locale } from "../../lib/routes";
import {
  contact,
  profession,
  skillGroups,
  spokenLanguages,
} from "../../lib/professional";
import { origin } from "../../lib/seo";
import { isCmsMedia } from "../../lib/media-paths";
import Prose, { proseHeadings } from "./prose";
import PrintButton from "./print-button";
import ContactForm from "../contact/form";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpenText,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  Clock3,
  Code2,
  Download,
  ExternalLink,
  FileText,
  FolderCode,
  GraduationCap,
  House,
  Layers3,
  Mail,
  MapPin,
  Phone,
  Network,
  PanelTop,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { Tags, TranslationNotice } from "./entry-details";
import { ProjectCatalog } from "./project-catalog";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../../components/ui/breadcrumb";
import { SignatureHome } from "./signature-home";
import { FounderImage } from "./founder-image";
import { RepositoryCallout } from "./repository-callout";
import { projectAttribution, ventureStudies } from "../../lib/portfolio";
import { TechnologyIcon } from "./technology-icon";
import "./public-interior.css";

const pageIcons: Record<string, LucideIcon> = {
  about: UserRound,
  projects: FolderCode,
  ventures: Building2,
  experience: BriefcaseBusiness,
  education: GraduationCap,
  writing: BookOpenText,
  resume: FileText,
  contact: Mail,
};

const interiorLabels = {
  en: { articleContents: "In this article", founderRoles: "Founder roles" },
  uz: {
    articleContents: "Maqola mazmuni",
    founderRoles: "Asoschilik faoliyati",
  },
  ru: { articleContents: "В этой статье", founderRoles: "Роли основателя" },
  ky: {
    articleContents: "Макаланын мазмуну",
    founderRoles: "Негиздөөчү катары",
  },
};

function StructuredData({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

const headingArt: Partial<Record<string, string>> = {
  projects: "engineering",
  experience: "agency",
  education: "academy",
  writing: "hero",
};

function PageHeading({
  label,
  title,
  intro,
  introLanguage,
  section,
}: {
  label: string;
  title: string;
  intro?: string;
  introLanguage?: Locale;
  section: string;
}) {
  const Icon = pageIcons[section];
  const art = headingArt[section];
  const [firstLine, ...emphasis] = title.split("\n");
  return (
    <header
      className={`page-heading${art ? " illustrated-heading grid items-center overflow-hidden" : ""}`}
    >
      {art && (
        <div
          className="heading-scene relative order-last mx-auto aspect-[3/2]"
          aria-hidden="true"
        >
          <Image
            src={`/art/${art}.webp`}
            alt=""
            fill
            priority
            quality={90}
            sizes="(max-width: 650px) min(56vw, 224px), (max-width: 1150px) 42vw, 480px"
          />
        </div>
      )}
      <div className="heading-copy">
        <p className="eyebrow">
          {Icon && <Icon size={16} aria-hidden="true" />}
          {label}
        </p>
        <h1>
          {firstLine}
          {emphasis.length > 0 && (
            <>
              {" "}
              <em>{emphasis.join(" ")}</em>
            </>
          )}
        </h1>
        {intro && (
          <p className="lead" lang={introLanguage}>
            {intro}
          </p>
        )}
      </div>
    </header>
  );
}
function Venture({
  entry,
  locale,
  study,
}: {
  entry: Entry;
  locale: Locale;
  study?: Entry;
}) {
  const d = dictionaries[locale];
  const academy = entry.slug === "ungarov-academy";
  const bytwise = entry.slug === "bytwise";
  return (
    <article
      className={`venture-editorial ${academy ? "venture-editorial-academy" : "venture-editorial-bytwise"}`}
      id={entry.slug}
    >
      {(academy || bytwise) && (
        <div className="venture-stage" aria-hidden="true">
          <Image
            alt=""
            src={academy ? "/art/academy.webp" : "/art/agency.webp"}
            fill
            priority={bytwise}
            quality={90}
            sizes="(max-width: 650px) 62vw, (max-width: 1400px) 30vw, 420px"
          />
        </div>
      )}
      <div className="venture-editorial-top">
        <span className="eyebrow">{d.founder}</span>
        <span className="meta" lang={entry.locale}>
          {entry.category}
        </span>
      </div>
      <div className="venture-editorial-identity">
        {(academy || bytwise) && (
          <Image
            className="venture-editorial-logo"
            src={academy ? "/brand/academy.svg" : "/brand/bytwise.png"}
            alt=""
            width={60}
            height={60}
          />
        )}
        <h2 lang={entry.locale}>{entry.title}</h2>
      </div>
      <p lang={entry.locale}>{entry.summary}</p>
      {entry.body && (
        <div lang={entry.locale}>
          <Prose locale={locale} body={entry.body} />
        </div>
      )}
      {entry.locale !== locale && (
        <div>
          <TranslationNotice entry={entry} locale={locale} />
        </div>
      )}
      {study && (
        <Link
          className="text-link"
          href={localizedPath(locale, `/projects/${study.slug}`)}
        >
          {d.details}
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      )}
      {entry.url && (
        <a className="venture-editorial-link" href={entry.url}>
          <span>
            {d.visit} <ArrowUpRight aria-hidden="true" size={17} />
          </span>
          <span className="meta">
            {entry.url.replace("https://", "").replace(/\/$/, "")}
          </span>
        </a>
      )}
    </article>
  );
}
function Timeline({
  entries,
  locale,
  academic = false,
}: {
  entries: Entry[];
  locale: Locale;
  academic?: boolean;
}) {
  const d = dictionaries[locale];
  const Icon = academic ? GraduationCap : BriefcaseBusiness;
  return (
    <div className="timeline">
      {entries.map((e) => (
        <article className="timeline-item" key={e.slug}>
          <div className="meta" lang={e.locale}>
            <span className="timeline-icon">
              <Icon size={18} aria-hidden="true" />
            </span>
            {e.period && <span>{e.period}</span>}
          </div>
          <div>
            <h3 lang={e.locale}>{e.title}</h3>
            <p lang={e.locale}>{e.summary}</p>
            {e.body && (
              <div lang={e.locale}>
                <Prose locale={locale} body={e.body} />
              </div>
            )}
            <TranslationNotice entry={e} locale={locale} />
            <Tags items={e.tags} />
            {e.url && (
              <a className="text-link" href={e.url}>
                {academic && e.slug === "arabaev"
                  ? profession.diploma[locale]
                  : d.visit}
                <ArrowUpRight aria-hidden="true" size={16} />
              </a>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
function ContactBand({ locale }: { locale: Locale }) {
  const d = dictionaries[locale];
  return (
    <section className="wrap signature-contact">
      <div className="contact-scene" aria-hidden="true">
        <Image
          src="/art/contact.webp"
          alt=""
          fill
          sizes="(max-width: 650px) 24vw, (max-width: 1400px) 25vw, 336px"
        />
      </div>
      <div>
        <h2>{d.together.replace(/\n/g, " ")}</h2>
        <p>{d.togetherText}</p>
      </div>
      <Button asChild>
        <Link href={localizedPath(locale, "/contact")}>
          {d.contact}
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </Button>
    </section>
  );
}

function Breadcrumbs({
  locale,
  section,
  entry,
}: {
  locale: Locale;
  section: string;
  entry?: Entry;
}) {
  const d = dictionaries[locale];
  const home = localizedPath(locale);
  const parent = localizedPath(locale, `/${section}`);
  const label = d.nav[navPaths.indexOf(section)];
  const items = [
    { name: d.home, item: origin + home },
    { name: label, item: origin + parent },
  ];
  if (entry)
    items.push({
      name: entry.title,
      item: origin + localizedPath(entry.locale, `/${section}/${entry.slug}`),
    });
  return (
    <>
      <Breadcrumb
        className="breadcrumbs mb-[clamp(1rem,2.7vw,2.15rem)]"
        aria-label={d.explore}
      >
        <BreadcrumbList className="min-h-[34px] gap-2 text-xs">
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href={home} className="flex items-center gap-1.5">
                <House size={15} aria-hidden="true" /> {d.home}
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            {entry ? (
              <BreadcrumbLink asChild>
                <Link href={parent}>{label}</Link>
              </BreadcrumbLink>
            ) : (
              <BreadcrumbPage>{label}</BreadcrumbPage>
            )}
          </BreadcrumbItem>
          {entry && (
            <>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage lang={entry.locale}>
                  {entry.title}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </>
          )}
        </BreadcrumbList>
      </Breadcrumb>
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: items.map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            ...item,
          })),
        }}
      />
    </>
  );
}

export default async function PublicPage({
  locale = "en",
  path = [],
  query = {},
}: {
  locale?: Locale;
  path?: string[];
  query?: Record<string, string | string[] | undefined>;
}) {
  const d = dictionaries[locale];
  const section = path[0] ?? "home";
  if (
    path.length > 2 ||
    (path.length > 0 && !navPaths.includes(section)) ||
    (path.length === 2 && !["projects", "writing"].includes(section))
  )
    notFound();
  const to = (value: string) => localizedPath(locale, value);
  // Contact is independent of editorial content, even during an R2 outage.
  if (section !== "contact" && (await getContent()).unavailable) {
    return (
      <section className="wrap public-page">
        <h1>{d.error}</h1>
        <p className="storage-notice" role="status">{d.unavailable}</p>
        <Button asChild><Link href={to("/contact")}>{d.contact}</Link></Button>
      </section>
    );
  }
  if (section === "home") {
    const [projects, ventures, experience, profiles, education] =
      await Promise.all([
        publicEntries("project", locale),
        publicEntries("venture", locale),
        publicEntries("experience", locale),
        publicEntries("profile", locale),
        publicEntries("education", locale),
      ]);
    const profile = profiles.find((e) => e.slug === "profile");
    return (
      <>
        <StructuredData
          data={{
            "@context": "https://schema.org",
            "@type": "Person",
            name: "Jasur Ungarov",
            url: origin + to("/"),
            jobTitle: profession.role[locale],
            description: profile?.summary ?? d.intro,
            address: {
              "@type": "PostalAddress",
              addressLocality: "Bishkek",
              addressCountry: "KG",
            },
            knowsLanguage: ["uz", "ky", "tr", "en", "ru"],
            image: origin + (profile?.image || "/images/jasur-about-1090.webp"),
            email: contact.email,
            knowsAbout: ["React", "Next.js", "TypeScript"],
            affiliation: ventures.map(({ title, url }) => ({
              "@type": "Organization",
              name: title,
              url: url || undefined,
              founder: {
                "@type": "Person",
                name: "Jasur Ungarov",
                url: origin + to("/"),
              },
            })),
            sameAs: [contact.github, contact.telegram],
          }}
        />
        <StructuredData
          data={{
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: "Jasur Ungarov",
            url: origin + to("/"),
            inLanguage: ["en", "uz", "ru", "ky"],
          }}
        />
        <SignatureHome
          locale={locale}
          profile={profile}
          projects={projects}
          ventures={ventures}
          experience={experience}
          education={education}
        />
        <ContactBand locale={locale} />
      </>
    );
  }
  if (path[1]) {
    const article = section === "writing";
    const { entry } = await publicDetail(
      article ? "article" : "project",
      path[1],
      locale,
    );
    if (!entry) notFound();
    const attribution = article ? undefined : projectAttribution(entry, locale);
    const headings = article ? proseHeadings(entry.body) : [];
    const showOutline = headings.length >= 3;
    const related = article
      ? undefined
      : (await publicEntries("project", locale)).find(
          (project) => project.slug !== entry.slug,
        );
    return (
      <>
        <article
          className={`wrap detail-page ${article ? "article-page" : "case-study"}`}
        >
          <Breadcrumbs locale={locale} section={section} entry={entry} />
          <div className="detail-heading">
            {!entry.image && (
              <div className="detail-scene" aria-hidden="true">
                <Image
                  src={article ? "/art/hero.webp" : "/art/engineering.webp"}
                  alt=""
                  fill
                  quality={90}
                  sizes={
                    article
                      ? "(max-width: 650px) 1px, (max-width: 970px) 29vw, 284px"
                      : "(max-width: 650px) 1px, (max-width: 1350px) 29vw, 397px"
                  }
                />
              </div>
            )}
            <p
              className="eyebrow"
              lang={entry.category ? entry.locale : undefined}
            >
              {article ? (
                <BookOpenText size={16} aria-hidden="true" />
              ) : (
                <FolderCode size={16} aria-hidden="true" />
              )}
              {entry.category || (article ? d.nav[5] : d.project)}
            </p>
            <h1 lang={entry.locale}>{entry.title}</h1>
            <p className="lead" lang={entry.locale}>
              {entry.summary}
            </p>
            <TranslationNotice entry={entry} locale={locale} />
            {article ? (
              <div className="article-meta">
                <span>
                  <UserRound size={15} aria-hidden="true" />
                  Jasur Ungarov
                </span>
                {entry.date && (
                  <time dateTime={entry.date}>
                    <CalendarDays size={15} aria-hidden="true" />
                    {new Intl.DateTimeFormat(locale, {
                      dateStyle: "long",
                      timeZone: "UTC",
                    }).format(new Date(entry.date))}
                  </time>
                )}
                <span>
                  <Clock3 size={15} aria-hidden="true" />
                  {Math.max(
                    1,
                    Math.ceil(entry.body.split(/\s+/).length / 200),
                  )}{" "}
                  {d.minute}
                </span>
              </div>
            ) : (
              (entry.url || entry.repository) && (
                <div className="actions">
                  {entry.url && (
                    <Button asChild>
                      <a href={entry.url}>
                        {d.visit}
                        <ExternalLink size={17} aria-hidden="true" />
                      </a>
                    </Button>
                  )}
                  {entry.repository && (
                    <Button asChild variant="outline">
                      <a href={entry.repository}>
                        <Code2 size={17} aria-hidden="true" />
                        {d.repository}
                      </a>
                    </Button>
                  )}
                </div>
              )
            )}
          </div>
          {entry.image && (
            <figure className="case-image">
              <Image
                src={entry.image}
                unoptimized={isCmsMedia(entry.image)}
                alt={entry.title}
                width={1440}
                height={900}
                sizes="(max-width: 1280px) 94vw, 1200px"
                priority
              />
            </figure>
          )}
          {article ? (
            <>
              <div
                className={`reading-layout${showOutline ? " has-outline" : ""}`}
              >
                {showOutline && (
                  <nav
                    className="article-outline"
                    aria-label={interiorLabels[locale].articleContents}
                  >
                    <p>{interiorLabels[locale].articleContents}</p>
                    <ul>
                      {headings.map(({ id, title, level }) => (
                        <li key={id} data-depth={level}>
                          <a href={`#${id}`} lang={entry.locale}>
                            {title}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </nav>
                )}
                <div className="reading-body" lang={entry.locale}>
                  <Prose
                    locale={locale}
                    body={entry.body}
                    anchorHeadings={showOutline}
                  />
                </div>
              </div>
              <StructuredData
                data={{
                  "@context": "https://schema.org",
                  "@type": "BlogPosting",
                  headline: entry.title,
                  description: entry.summary,
                  author: {
                    "@type": "Person",
                    name: "Jasur Ungarov",
                    url: origin + localizedPath(entry.locale),
                  },
                  ...(entry.date ? { datePublished: entry.date } : {}),
                  ...(entry.updatedAt ? { dateModified: entry.updatedAt } : {}),
                  inLanguage: entry.locale,
                  mainEntityOfPage:
                    origin +
                    localizedPath(entry.locale, "/writing/" + entry.slug),
                }}
              />
            </>
          ) : (
            <div className="case-body">
              <aside>
                {attribution && (
                  <p className="project-attribution">{attribution}</p>
                )}
                <h2>
                  <FolderCode size={16} aria-hidden="true" />
                  {d.scope}
                </h2>
                <p lang={entry.category ? entry.locale : undefined}>
                  {entry.category || d.project}
                </p>
                {entry.tags.length > 0 && (
                  <>
                    <h2>
                      <Code2 size={16} aria-hidden="true" />
                      {d.technologies}
                    </h2>
                    <Tags items={entry.tags} />
                  </>
                )}
              </aside>
              <div>
                {entry.body ? (
                  <div lang={entry.locale}>
                    <Prose locale={locale} body={entry.body} />
                  </div>
                ) : (
                  <>
                    <h2>{d.overview}</h2>
                    <p className="lead" lang={entry.locale}>
                      {entry.summary}
                    </p>
                  </>
                )}
                {!entry.body && <p className="content-note">{d.sourceNote}</p>}
              </div>
            </div>
          )}
          <div className="detail-bottom">
            <Link
              className="text-link"
              href={to(article ? "/writing" : "/projects")}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              {article ? d.backWriting : d.backProjects}
            </Link>
            {related && (
              <Link
                className="text-link"
                href={to("/projects/" + related.slug)}
              >
                {d.next}: <span lang={related.locale}>{related.title}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            )}
          </div>
        </article>
      </>
    );
  }
  let content: React.ReactNode;
  if (section === "about") {
    const profiles = await publicEntries("profile", locale);
    const profile = profiles.find((e) => e.slug === "profile");
    content = (
      <>
        <div className="about-layout">
          <div>
            <PageHeading
              section={section}
              label={d.nav[0]}
              title={d.aboutTitle}
              intro={profile?.summary ?? d.aboutIntro}
              introLanguage={profile?.locale}
            />
            <TranslationNotice entry={profile} locale={locale} />
            {profile?.body ? (
              <div lang={profile.locale}>
                <Prose locale={locale} body={profile.body} />
              </div>
            ) : (
              <p className="about-body">{d.aboutBody}</p>
            )}
            <p className="about-body">{profession.availability[locale]}</p>
            <Button asChild variant="outline">
              <Link href={to("/resume")}>
                <FileText size={16} aria-hidden="true" />
                {d.nav[6]}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </Button>
          </div>
          <figure className="about-photo">
            <div className="about-portrait-frame">
              <FounderImage src={profile?.image} variant="about" />
            </div>
            <figcaption>
              <span>
                <strong>Jasur Ungarov</strong>
                <span>{d.role}</span>
              </span>
              <span>
                <MapPin size={16} aria-hidden="true" />
                {d.location}
              </span>
            </figcaption>
          </figure>
        </div>
        <section className="section philosophy">
          <h2>{d.philosophy}</h2>
          <div className="philosophy-grid">
            {d.philosophyItems.map((item, i) => {
              const Icon = [PanelTop, Network, Layers3][i] ?? Layers3;
              return (
                <article key={item}>
                  <Icon size={21} aria-hidden="true" />
                  <h3>{item}</h3>
                  <p>{d.philosophyDescriptions[i]}</p>
                </article>
              );
            })}
          </div>
        </section>
      </>
    );
  } else if (section === "projects") {
    const entries = await publicEntries("project", locale);
    content = (
      <>
        <PageHeading
          section={section}
          label={d.selected}
          title={d.projectsTitle}
          intro={d.projectsIntro}
        />
        <ProjectCatalog
          entries={entries}
          locale={locale}
          filter={query.category}
        />
        <RepositoryCallout locale={locale} />
      </>
    );
  } else if (section === "ventures") {
    const [entries, studies] = await Promise.all([
      publicEntries("venture", locale),
      publicEntries("project", locale),
    ]);
    content = (
      <>
        <PageHeading
          section={section}
          label={d.venturesLabel}
          title={d.venturesTitle}
          intro={d.venturesIntro}
        />
        <div className="venture-editorial-list">
          {entries.map((e) => (
            <Venture
              key={e.slug}
              entry={e}
              locale={locale}
              study={studies.find(
                (study) => study.slug === ventureStudies.get(e.slug),
              )}
            />
          ))}
        </div>
      </>
    );
  } else if (section === "experience" || section === "education") {
    const entries = await publicEntries(section, locale);
    const ventures =
      section === "experience" ? await publicEntries("venture", locale) : [];
    content = (
      <>
        <PageHeading
          section={section}
          label={section === "experience" ? d.nav[3] : d.nav[4]}
          title={
            section === "experience" ? d.experienceTitle : d.educationTitle
          }
          intro={
            section === "experience" ? d.experienceIntro : d.educationIntro
          }
        />
        <div className="experience-records">
          <Timeline
            entries={entries}
            locale={locale}
            academic={section === "education"}
          />
          {ventures.length > 0 && (
            <div className="founder-roles">
              <h2>
                <Building2 size={20} aria-hidden="true" />
                {interiorLabels[locale].founderRoles}
              </h2>
              {ventures.map((e) => (
                <article key={e.slug}>
                  <p className="eyebrow">{d.founder}</p>
                  <h3 lang={e.locale}>{e.title}</h3>
                  <p lang={e.locale}>{e.summary}</p>
                  <TranslationNotice entry={e} locale={locale} />
                  {e.url && (
                    <a className="text-link" href={e.url}>
                      {d.visit}
                      <ArrowUpRight aria-hidden="true" size={16} />
                    </a>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </>
    );
  } else if (section === "writing") {
    const entries = (await publicEntries("article", locale)).sort((a, b) =>
      (b.date || b.updatedAt || "").localeCompare(a.date || a.updatedAt || ""),
    );
    const page = Math.max(1, Math.floor(Number(query.page) || 1));
    const pageSize = 10;
    const shown = entries.slice((page - 1) * pageSize, page * pageSize);
    if (entries.length > 0 && page > Math.ceil(entries.length / pageSize))
      notFound();
    content = (
      <>
        <PageHeading
          section={section}
          label={d.nav[5]}
          title={d.writingTitle}
          intro={d.writingIntro}
        />
        {entries.length ? (
          <>
            <div className="article-list">
              {shown.map((e) => (
                <article key={e.slug}>
                  <div className="meta">
                    <span lang={e.category ? e.locale : undefined}>
                      {e.category || d.nav[5]}
                    </span>
                    {e.date && (
                      <time dateTime={e.date}>
                        {new Intl.DateTimeFormat(locale, {
                          dateStyle: "medium",
                          timeZone: "UTC",
                        }).format(new Date(e.date))}
                      </time>
                    )}
                  </div>
                  <div>
                    <h2 lang={e.locale}>
                      <Link href={to("/writing/" + e.slug)}>{e.title}</Link>
                    </h2>
                    <p lang={e.locale}>{e.summary}</p>
                    <TranslationNotice entry={e} locale={locale} />
                  </div>
                  <Link
                    className="text-link"
                    href={to("/writing/" + e.slug)}
                    aria-label={`${d.read}: ${e.title}`}
                  >
                    {d.read}
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </article>
              ))}
            </div>
            <nav
              className="pagination flex justify-between gap-5 pt-[1.875rem]"
              aria-label={d.nav[5]}
            >
              {page > 1 && (
                <Link href={to("/writing") + "?page=" + (page - 1)}>
                  {d.previous}
                </Link>
              )}
              {page * pageSize < entries.length && (
                <Link href={to("/writing") + "?page=" + (page + 1)}>
                  {d.next}
                </Link>
              )}
            </nav>
          </>
        ) : (
          <div className="writing-empty">
            <span className="editorial-symbol">
              <BookOpenText size={36} aria-hidden="true" />
            </span>
            <div>
              <h2>{d.emptyWriting}</h2>
              <p>{d.emptyWritingText}</p>
              <Link className="text-link" href={to("/projects")}>
                {d.work}
              </Link>
            </div>
          </div>
        )}
      </>
    );
  } else if (section === "resume") {
    const [experience, education, profiles, resumes, ventures, projects] =
      await Promise.all([
        publicEntries("experience", locale),
        publicEntries("education", locale),
        publicEntries("profile", locale),
        publicEntries("resume", locale),
        publicEntries("venture", locale),
        publicEntries("project", locale),
      ]);
    const profile = profiles.find((e) => e.slug === "profile");
    const resume = resumes.find((e) => e.slug === "resume");
    const founderCases = new Set(
      ventures.map((venture) => ventureStudies.get(venture.slug)),
    );
    const selectedProjects = projects.filter(
      (entry) => !founderCases.has(entry.slug),
    );
    content = (
      <div className="resume">
        <PageHeading
          section={section}
          label={d.nav[6]}
          title={d.resumeTitle}
          intro={d.resumeIntro}
        />
        <div className="actions print-hidden">
          <Button asChild>
            <a href={contact.cv} download>
              <Download size={17} aria-hidden="true" />
              {d.download}
            </a>
          </Button>
          <PrintButton label={d.print} />
        </div>
        <p className="meta print-hidden">{d.downloadNote}</p>
        <div className="resume-contact">
          <a href={"mailto:" + contact.email}>
            <Mail size={16} aria-hidden="true" />
            {contact.email}
          </a>
          <span>
            <MapPin size={16} aria-hidden="true" />
            {d.location}
          </span>
          <a href={contact.github}>
            <TechnologyIcon name="GitHub" monochrome />
            github.com/jasurungarov
          </a>

          <a href={contact.telegram}>
            <TechnologyIcon name="Telegram" monochrome />
            @jasur_ungarov
          </a>
          <a href={"tel:" + contact.phone.replaceAll(" ", "")}>
            <Phone size={16} aria-hidden="true" />
            {contact.phone}
          </a>
        </div>
        <section className="resume-section">
          <h2>{d.profile}</h2>
          <div>
            <p lang={resume?.locale ?? profile?.locale}>
              {resume?.summary || profile?.summary || d.aboutIntro}
            </p>
            <TranslationNotice entry={resume ?? profile} locale={locale} />
            {resume?.body && (
              <div lang={resume.locale}>
                <Prose locale={locale} body={resume.body} />
              </div>
            )}
            <p>{profession.availability[locale]}</p>
          </div>
        </section>
        <section className="resume-section">
          <h2>{d.nav[3]}</h2>
          <Timeline entries={experience} locale={locale} />
        </section>
        <section className="resume-section">
          <h2>{d.academic}</h2>
          <Timeline entries={education} locale={locale} academic />
        </section>
        <section className="resume-section">
          <h2>{profession.languagesTitle[locale]}</h2>
          <dl className="resume-languages">
            {spokenLanguages.map(([name, level]) => (
              <div key={name.en}>
                <dt>{name[locale]}</dt>
                <dd>{level[locale]}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="resume-section" id="skills">
          <h2>{d.skills}</h2>
          <div>
            {skillGroups.map(({ label, tools }) => (
              <article key={label.en}>
                <h3>{label[locale]}</h3>
                <Tags items={tools} locale={locale} />
              </article>
            ))}
          </div>
        </section>
        <section className="resume-section">
          <h2>{interiorLabels[locale].founderRoles}</h2>
          <div>
            {ventures.map((entry) => (
              <article key={entry.slug} lang={entry.locale}>
                <h3>
                  <Link href={to("/ventures") + "#" + entry.slug}>
                    {entry.title}
                  </Link>
                </h3>
                <p>{entry.summary}</p>
                <TranslationNotice entry={entry} locale={locale} />
              </article>
            ))}
          </div>
        </section>
        <section className="resume-section">
          <h2>{d.selected}</h2>
          <div>
            {selectedProjects.map((entry) => (
              <article key={entry.slug} lang={entry.locale}>
                <h3>
                  <Link href={to("/projects/" + entry.slug)}>
                    {entry.title}
                  </Link>
                </h3>
                <p>{entry.summary}</p>
                <TranslationNotice entry={entry} locale={locale} />
              </article>
            ))}
          </div>
        </section>
      </div>
    );
  } else if (section === "contact") {
    content = (
      <div className="contact-layout">
        <PageHeading
          section={section}
          label={d.nav[7]}
          title={d.contactTitle}
          intro={d.contactIntro}
        />
        <div className="contact-info">
          <div className="contact-illustration" aria-hidden="true">
            <Image
              src="/art/contact.webp"
              alt=""
              fill
              priority
              quality={90}
              sizes="(max-width: 850px) 204px, (max-width: 1400px) 24vw, 336px"
            />
          </div>
          <p className="eyebrow">{d.direct}</p>
          <a className="contact-email" href={"mailto:" + contact.email}>
            {contact.email} <ArrowUpRight size={18} aria-hidden="true" />
          </a>
          <p>
            <MapPin size={17} aria-hidden="true" />
            {d.location}
          </p>
          <p>
            <Phone size={17} aria-hidden="true" />
            <a href={"tel:" + contact.phone.replaceAll(" ", "")}>
              {contact.phone}
            </a>
          </p>
          <div className="contact-socials">
            <a href={contact.github}>
              <TechnologyIcon name="GitHub" monochrome />
              GitHub
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
            <a href={contact.telegram}>
              <TechnologyIcon name="Telegram" monochrome />
              Telegram
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
        </div>
        <ContactForm locale={locale} />
      </div>
    );
  } else notFound();
  return (
    <>
      <div className={`wrap public-page page-${section}`}>
        <Breadcrumbs locale={locale} section={section} />
        {content}
      </div>
      {!["contact", "resume", "writing"].includes(section) && (
        <ContactBand locale={locale} />
      )}
    </>
  );
}
