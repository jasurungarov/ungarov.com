import Image from "next/image";
import type { ReactNode } from "react";
import { navPaths } from "../../lib/i18n";
import { contentHref, type Locale } from "../../lib/routes";
import { isSafeHttps } from "../../lib/schema";
import { isCmsMedia, markdownImage, previewMedia } from "../../lib/media-paths";

const markdownHeading = /^(#{1,4})\s+(.+)$/;

export function proseHeadings(body: string) {
  const headings: { id: string; title: string; level: number; line: number }[] =
    [];
  let inCodeBlock = false;

  body
    .replace(/\r/g, "")
    .split("\n")
    .forEach((line, index) => {
      if (line.startsWith("```")) inCodeBlock = !inCodeBlock;
      const match = inCodeBlock ? null : line.match(markdownHeading);
      if (match) {
        const title = match[2]
          .replace(/\[([^\]]+)\]\([^\s)]+\)/g, "$1")
          .replace(/\*\*|`/g, "");
        headings.push({
          id: `section-${headings.length + 1}`,
          title,
          level: Math.max(2, match[1].length),
          line: index,
        });
      }
    });

  return headings;
}

function inlineNodes(
  value: string,
  locale: Locale,
  adminPreview: boolean,
): ReactNode[] {
  return value
    .split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^\s)]+\))/g)
    .map((part, i) => {
      if (part.startsWith("**"))
        return <strong key={i}>{part.slice(2, -2)}</strong>;
      if (part.startsWith("`")) return <code key={i}>{part.slice(1, -1)}</code>;
      const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (
        link &&
        (isSafeHttps(link[2]) || /^\/(?![\/\\])[^\\\p{Cc}]*$/u.test(link[2]))
      )
        return (
          <a
            key={i}
            href={contentHref(
              locale,
              adminPreview ? previewMedia(link[2]) : link[2],
              navPaths,
            )}
            rel="noopener noreferrer"
          >
            {link[1]}
          </a>
        );
      return part;
    });
}
export default function Prose({
  body,
  locale = "en",
  anchorHeadings = false,
  adminPreview = false,
}: {
  body: string;
  locale?: Locale;
  anchorHeadings?: boolean;
  adminPreview?: boolean;
}) {
  const inline = (value: string) => inlineNodes(value, locale, adminPreview);
  const lines = body.replace(/\r/g, "").split("\n");
  const headings = new Map(
    proseHeadings(body).map((heading) => [heading.line, heading]),
  );
  const blocks: ReactNode[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    if (line.startsWith("```")) {
      const code: string[] = [];
      const language = line.slice(3).trim();
      while (++i < lines.length && !lines[i].startsWith("```"))
        code.push(lines[i]);
      blocks.push(
        <pre key={i}>
          <code data-language={language}>{code.join("\n")}</code>
        </pre>,
      );
      continue;
    }
    const heading = headings.get(i);
    if (heading) {
      const Tag =
        heading.level === 2 ? "h2" : heading.level === 3 ? "h3" : "h4";
      blocks.push(
        <Tag key={i} id={anchorHeadings ? heading.id : undefined}>
          {inline(line.replace(markdownHeading, "$2"))}
        </Tag>,
      );
      continue;
    }
    if (/^>\s?/.test(line)) {
      const quotation = [line.replace(/^>\s?/, "")];
      while (i + 1 < lines.length && /^>\s?/.test(lines[i + 1]))
        quotation.push(lines[++i].replace(/^>\s?/, ""));
      blocks.push(
        <blockquote key={i}>{inline(quotation.join(" "))}</blockquote>,
      );
      continue;
    }
    const img = markdownImage(line);
    if (img) {
      blocks.push(
        <figure key={i}>
          <Image
            src={adminPreview ? previewMedia(img.src) : img.src}
            unoptimized={isCmsMedia(img.src)}
            alt={img.alt}
            width={1200}
            height={750}
            sizes="(max-width: 768px) 90vw, 720px"
          />
          <figcaption>{img.alt}</figcaption>
        </figure>,
      );
      continue;
    }
    if (/^[-*]\s/.test(line)) {
      const items: string[] = [line.slice(2)];
      while (i + 1 < lines.length && /^[-*]\s/.test(lines[i + 1]))
        items.push(lines[++i].slice(2));
      blocks.push(
        <ul key={i}>
          {items.map((item, j) => (
            <li key={j}>{inline(item)}</li>
          ))}
        </ul>,
      );
      continue;
    }
    const paragraph = [line];
    while (
      i + 1 < lines.length &&
      lines[i + 1].trim() &&
      !/^(#|```|[-*]\s|!\[|>)/.test(lines[i + 1])
    )
      paragraph.push(lines[++i]);
    blocks.push(<p key={i}>{inline(paragraph.join(" "))}</p>);
  }
  return <div className="prose">{blocks}</div>;
}
