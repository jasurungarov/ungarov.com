import { z } from "zod";
import { locales } from "./routes";
import { isCmsMedia } from "./media-paths";
export const kinds = [
  "project",
  "article",
  "venture",
  "experience",
  "education",
  "profile",
  "resume",
] as const;
export function isSafeHttps(value: string) {
  if (
    value.length > 2048 ||
    !/^https:\/\/[^/]/i.test(value) ||
    /[\s\\\p{Cc}]/u.test(value)
  )
    return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}
const safeUrl = z
  .string()
  .refine((value) => !value || isSafeHttps(value), "HTTPS required");
export const entrySchema = z.object({
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .max(100),
  title: z.string().trim().min(1).max(150),
  summary: z.string().trim().min(1).max(1000),
  body: z.string().max(50000),
  kind: z.enum(kinds),
  published: z.boolean(),
  locale: z.enum(locales).default("en"),
  category: z.string().max(100).default(""),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  url: safeUrl.default(""),
  repository: safeUrl.default(""),
  image: z
    .string()
    .max(500)
    .refine(
      (v) =>
        !v ||
        isCmsMedia(v) ||
        /^\/images\/[a-z0-9-]+\.(png|jpg|webp|avif)$/.test(v),
    )
    .default(""),
  period: z.string().max(100).default(""),
  date: z
    .string()
    .refine(
      (value) => !value || z.iso.date().safeParse(value).success,
      "Invalid date",
    )
    .default(""),
  updatedAt: z.iso.datetime().optional(),
});
export type Entry = z.infer<typeof entrySchema>;
export const entriesSchema = z
  .array(entrySchema)
  .max(2000)
  .superRefine((items, ctx) => {
    const seen = new Set<string>();
    for (const item of items) {
      const key = entryKey(item);
      if (seen.has(key))
        ctx.addIssue({ code: "custom", message: "Duplicate content key" });
      seen.add(key);
    }
  });
export function entryKey(entry: Pick<Entry, "kind" | "slug" | "locale">) {
  return `${entry.kind}:${entry.slug}:${entry.locale}`;
}
