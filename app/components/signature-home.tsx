import Link from "next/link";
import Image from "next/image";
import { isCmsMedia } from "../../lib/media-paths";
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  CodeXml,
  Database,
  ExternalLink,
  FileText,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { Card } from "../../components/ui/card";
import { contact, profession } from "../../lib/professional";
import { dictionaries } from "../../lib/i18n";
import { localizedPath, type Locale } from "../../lib/routes";
import type { Entry } from "../../lib/schema";
import { HeroMotion } from "./hero-motion";
import { FounderImage, isFounderPhoto } from "./founder-image";
import { RepositoryCallout } from "./repository-callout";
import { projectAttribution } from "../../lib/portfolio";
import { TechnologyIcon } from "./technology-icon";
import "./signature-home.css";

const intro: Record<Locale, { resume: string; networks: string }> = {
  en: {
    resume: "View resume",
    networks: "Professional profiles",
  },
  uz: {
    resume: "Rezyumeni ko‘rish",
    networks: "Kasbiy profillar",
  },
  ru: {
    resume: "Смотреть резюме",
    networks: "Профессиональные профили",
  },
  ky: {
    resume: "Резюмени көрүү",
    networks: "Кесиптик профилдер",
  },
};

const projectPriority = ["ansor-edu", "crm-system"];
const expertiseGroups = [
  { icon: CodeXml, tools: ["React", "Next.js", "TypeScript"] },
  { icon: Database, tools: ["Node.js", "MongoDB", "Zod"] },
  { icon: Layers, tools: ["Git", "GitHub"] },
];

function TranslationNote({ entry, locale }: { entry?: Entry; locale: Locale }) {
  return entry && entry.locale !== locale ? (
    <p className="translation-notice">{dictionaries[locale].fallback}</p>
  ) : null;
}

function TechnologyList({ tags }: { tags: string[] }) {
  return tags.length > 0 ? (
    <ul className="signature-tech-list">
      {[...new Set(tags)].map((tag) => (
        <li key={tag}>
          <span className="tech-symbol">
            <TechnologyIcon name={tag} />
          </span>
          {tag}
        </li>
      ))}
    </ul>
  ) : null;
}

function FounderVenture({ entry, locale }: { entry: Entry; locale: Locale }) {
  const d = dictionaries[locale];
  const academy = entry.slug === "ungarov-academy";
  const agency = entry.slug === "bytwise";
  const art = academy ? "academy" : agency ? "agency" : undefined;
  const logo = academy
    ? "/brand/academy.svg"
    : agency
      ? "/brand/bytwise.png"
      : undefined;

  return (
    <article
      className="founder-card"
      data-venture={art}
      id={`founder-${entry.slug}`}
    >
      {art && (
        <div className="founder-sculpture" aria-hidden="true">
          <Image
            src={`/art/${art}.webp`}
            alt=""
            fill
            unoptimized
            sizes="(max-width: 660px) 48vw, 260px"
          />
        </div>
      )}
      <div className="founder-card-copy">
        <div className="founder-brand">
          {logo && (
            <span className="founder-mark">
              <Image src={logo} alt="" width={38} height={38} unoptimized />
            </span>
          )}
          <span className="founder-role">{d.founder}</span>
        </div>
        <h3 lang={entry.locale}>{entry.title}</h3>
        <span className="founder-category" lang={entry.locale}>
          {entry.category}
        </span>
        <p lang={entry.locale}>{entry.summary}</p>
        <TranslationNote entry={entry} locale={locale} />
        {entry.url && (
          <a
            className="founder-site"
            href={entry.url}
            aria-label={`${d.visit}: ${entry.title}`}
          >
            {d.visit}
            <ArrowUpRight aria-hidden="true" size={16} />
          </a>
        )}
      </div>
    </article>
  );
}

function FounderPortrait({ src }: { src?: string }) {
  const original = isFounderPhoto(src);
  return (
    <figure
      className="signature-portrait"
      data-original={original || undefined}
    >
      <div className="portrait-environment" aria-hidden="true">
        <Image
          src="/art/hero.webp"
          fill
          alt=""
          priority
          unoptimized
          sizes="(max-width: 700px) 100vw, 54vw"
        />
      </div>
      <div className="portrait-subject">
        <FounderImage src={src} variant="hero" />
      </div>
    </figure>
  );
}

function ShowcaseProject({
  entry,
  locale,
  primary,
}: {
  entry: Entry;
  locale: Locale;
  primary: boolean;
}) {
  const d = dictionaries[locale];
  const href = localizedPath(locale, `/projects/${entry.slug}`);
  const attribution = projectAttribution(entry, locale);

  return (
    <Card asChild className="gap-0 py-0 shadow-none">
      <article className="showcase-card" data-priority={primary || undefined}>
        <div className="showcase-content">
          <div className="showcase-heading">
            <div>
              <span
                className="showcase-category"
                lang={entry.category ? entry.locale : undefined}
              >
                {entry.category || d.project}
              </span>
              <h3 lang={entry.locale}>
                <Link href={href}>{entry.title}</Link>
              </h3>
            </div>
            {entry.image && (
              <Link
                href={href}
                className="showcase-image"
                aria-label={`${d.details}: ${entry.title}`}
              >
                <Image
                  src={entry.image}
                  unoptimized={isCmsMedia(entry.image)}
                  alt=""
                  fill
                  sizes="(max-width: 760px) 120px, 180px"
                />
              </Link>
            )}
          </div>
          <p lang={entry.locale}>{entry.summary}</p>
          {attribution && <p className="project-attribution">{attribution}</p>}
          <TranslationNote entry={entry} locale={locale} />
          <TechnologyList tags={entry.tags} />
          <div className="showcase-actions">
            <Link
              className="signature-link"
              href={href}
              aria-label={`${d.details}: ${entry.title}`}
            >
              {d.details}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            {entry.url && (
              <a
                className="showcase-external"
                href={entry.url}
                aria-label={`${d.visit}: ${entry.title}`}
              >
                <ExternalLink size={16} aria-hidden="true" />
              </a>
            )}
            {entry.repository && (
              <a
                className="showcase-external"
                href={entry.repository}
                aria-label={`${d.repository}: ${entry.title}`}
              >
                <TechnologyIcon name="GitHub" monochrome />
              </a>
            )}
          </div>
        </div>
      </article>
    </Card>
  );
}

export function SignatureHome({
  locale,
  profile,
  projects,
  ventures,
  experience,
  education,
}: {
  locale: Locale;
  profile?: Entry;
  projects: Entry[];
  ventures: Entry[];
  experience: Entry[];
  education: Entry[];
}) {
  const d = dictionaries[locale];
  const copy = intro[locale];
  const to = (path: string) => localizedPath(locale, path);
  const showcase = [
    ...projectPriority.flatMap(
      (slug) => projects.find((project) => project.slug === slug) ?? [],
    ),
    ...projects.filter((project) => !projectPriority.includes(project.slug)),
  ].slice(0, 5);

  return (
    <div className="signature-home">
      <section className="founder-hero" aria-labelledby="founder-name">
        <div className="hero-atmosphere">
          <div className="wrap hero-signature-stage">
            <div className="hero-signature-panel">
              <HeroMotion>
                <div className="hero-role">
                  <span aria-hidden="true" />
                  {d.role}
                </div>
                <h1 id="founder-name" translate="no">
                  Jasur <span>Ungarov</span>
                </h1>
                <p className="hero-signature-intro" lang={profile?.locale}>
                  {profile?.summary ?? profession.introduction[locale]}
                </p>
                <TranslationNote entry={profile} locale={locale} />
                <div className="hero-signature-actions">
                  <Button asChild size="lg">
                    <Link href={to("/projects")}>
                      {d.work}
                      <ArrowRight aria-hidden="true" size={17} />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="hero-resume"
                  >
                    <Link href={to("/resume")}>
                      <FileText aria-hidden="true" size={17} />
                      {copy.resume}
                    </Link>
                  </Button>
                </div>
                <div className="hero-signature-details">
                  <span>
                    <MapPin aria-hidden="true" size={16} />
                    {d.location}
                  </span>
                  <nav aria-label={copy.networks}>
                    <a href={contact.github} aria-label="GitHub">
                      <TechnologyIcon name="GitHub" monochrome />
                    </a>
                    <a href={contact.telegram} aria-label="Telegram">
                      <TechnologyIcon name="Telegram" monochrome />
                    </a>
                    <Link href={to("/contact")} aria-label={d.nav[7]}>
                      <Mail size={16} aria-hidden="true" />
                    </Link>
                  </nav>
                </div>
              </HeroMotion>
            </div>
            <FounderPortrait src={profile?.image} />
          </div>
        </div>
        {ventures.length > 0 && (
          <div className="wrap founder-ventures">
            <div className="founder-heading">
              <h2>{d.venturesLabel}</h2>
              <Link className="signature-link" href={to("/ventures")}>
                {d.allVentures}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <div className="founder-card-grid">
              {ventures.map((venture) => (
                <FounderVenture
                  key={venture.slug}
                  entry={venture}
                  locale={locale}
                />
              ))}
            </div>
          </div>
        )}
      </section>

      {showcase.length > 0 && (
        <section
          className="wrap signature-section"
          aria-labelledby="showcase-title"
        >
          <div className="signature-section-head">
            <div>
              <h2 id="showcase-title">{d.selected}</h2>
              <p>{d.projectsIntro}</p>
            </div>
            <Link className="signature-link" href={to("/projects")}>
              {d.allProjects}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="showcase-grid">
            {showcase.map((entry) => (
              <ShowcaseProject
                key={entry.slug}
                entry={entry}
                locale={locale}
                primary={projectPriority.includes(entry.slug)}
              />
            ))}
          </div>
          <RepositoryCallout locale={locale} />
        </section>
      )}

      <section
        className="signature-expertise-band"
        aria-labelledby="expertise-title"
      >
        <div className="wrap signature-section signature-expertise">
          <div className="signature-expertise-intro">
            <p className="eyebrow">{d.expertise}</p>
            <h2 id="expertise-title">
              <Link href={to("/resume") + "#skills"}>{d.skills}</Link>
            </h2>
            <div className="expertise-sculpture" aria-hidden="true">
              <Image
                src="/art/engineering.webp"
                fill
                alt=""
                unoptimized
                sizes="(max-width: 700px) 30vw, 320px"
              />
            </div>
          </div>
          <div className="signature-expertise-grid">
            {expertiseGroups.map(({ icon: Icon, tools }, index) => (
              <article key={d.expertiseItems[index]}>
                <span className="expertise-icon">
                  <Icon aria-hidden="true" size={22} />
                </span>
                <h3>{d.expertiseItems[index]}</h3>
                <p>{d.expertiseDescriptions[index]}</p>
                <TechnologyList tags={tools} />
              </article>
            ))}
          </div>
        </div>
      </section>

      {(experience.length > 0 || education.length > 0) && (
        <section
          className="wrap signature-section"
          aria-labelledby="professional-title"
        >
          <div className="signature-section-head">
            <h2 id="professional-title">{d.journey}</h2>
          </div>
          <div className="signature-background-grid">
            {[
              {
                entries: experience,
                label: d.nav[3],
                icon: BriefcaseBusiness,
                path: "/experience",
              },
              {
                entries: education,
                label: d.nav[4],
                icon: GraduationCap,
                path: "/education",
              },
            ]
              .filter((group) => group.entries.length > 0)
              .map(({ entries, label, icon: Icon, path }) => (
                <section className="signature-background" key={path}>
                  <h3>
                    <Icon aria-hidden="true" size={20} />
                    {label}
                  </h3>
                  <ul>
                    {entries.slice(0, 2).map((entry) => (
                      <li key={entry.slug}>
                        <div lang={entry.locale}>
                          {entry.title}
                          {entry.period && <span>{entry.period}</span>}
                        </div>
                        <TranslationNote entry={entry} locale={locale} />
                      </li>
                    ))}
                  </ul>
                  <Link className="signature-link" href={to(path)}>
                    {label}
                    <ArrowRight aria-hidden="true" size={16} />
                  </Link>
                </section>
              ))}
          </div>
        </section>
      )}
    </div>
  );
}
