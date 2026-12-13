import type { Entry } from "./schema";

export const mediaFile =
  /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\.(webp|png|jpg)$/;
const prefix = "/api/media/";

export function isCmsMedia(path?: string): boolean {
  return (
    !!path?.startsWith(prefix) && mediaFile.test(path.slice(prefix.length))
  );
}

export function previewMedia(path: string) {
  return isCmsMedia(path)
    ? "/api/admin/media/" + path.slice(prefix.length)
    : path;
}

export function markdownImage(line: string) {
  const image = line.match(/^!\[([^\]]+)\]\(([^)]+)\)$/);
  if (!image) return;
  const [, alt, src] = image;
  if (isCmsMedia(src) || /^\/images\/[a-z0-9-]+\.(?:png|jpg|webp)$/.test(src))
    return { alt, src };
}

// Paths used only as code examples or plain text are not publication grants.
export function referencedMedia(entry: Pick<Entry, "image" | "body">) {
  const paths = new Set<string>();
  if (isCmsMedia(entry.image)) paths.add(entry.image);
  let fenced = false;
  for (const line of entry.body.replace(/\r/g, "").split("\n")) {
    if (line.startsWith("```")) {
      fenced = !fenced;
      continue;
    }
    if (fenced || !line.includes(prefix)) continue;
    const image = markdownImage(line);
    if (image) {
      if (isCmsMedia(image.src)) paths.add(image.src);
      continue;
    }
    const text = line.replace(/`[^`]+`/g, "");
    for (const [, , href] of text.matchAll(/\[([^\]]+)\]\(([^\s)]+)\)/g)) {
      if (isCmsMedia(href)) paths.add(href);
    }
  }
  return paths;
}
