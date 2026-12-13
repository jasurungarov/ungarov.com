"use server";
import { upsert, deleteEntry } from "../../lib/mutations";
import { revalidatePath } from "next/cache";
import { authorize } from "../../lib/auth";
import { entrySchema } from "../../lib/schema";
import { mutateEntries } from "../../lib/store";
export type ActionResult = {
  ok: boolean;
  fields?: string[];
  error?: "conflict" | "duplicate" | "actionError";
};
export async function save(form: FormData): Promise<ActionResult> {
  await authorize();
  const parsed = entrySchema.safeParse({
    slug: form.get("slug"),
    title: form.get("title"),
    summary: form.get("summary"),
    body: form.get("body"),
    kind: form.get("kind"),
    locale: form.get("locale"),
    published: form.get("published") === "on",
    category: form.get("category"),
    tags: String(form.get("tags") ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    url: form.get("url"),
    repository: form.get("repository"),
    image: form.get("image"),
    period: form.get("period"),
    date: form.get("date"),
    updatedAt: new Date().toISOString(),
  });
  if (!parsed.success) return { ok: false, error: "actionError", fields: [...new Set(parsed.error.issues.map((issue) => String(issue.path[0])))] };
  const entry = parsed.data;
  if (
    (entry.kind === "profile" || entry.kind === "resume") &&
    entry.slug !== entry.kind
  )
    return { ok: false, error: "actionError", fields: ["slug"] };
  if (
    entry.published &&
    ((entry.kind === "venture" && !entry.url) ||
      (entry.kind === "article" && entry.body.trim().length < 10))
  )
    return { ok: false, error: "actionError", fields: [entry.kind === "venture" ? "url" : "body"] };
  const expected = String(form.get("revision") ?? "");
  try {
    await mutateEntries((entries) => upsert(entries, entry, expected));
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error &&
        (error.message === "conflict" || error.message === "duplicate")
          ? error.message
          : "actionError",
    };
  }
}
export async function remove(form: FormData): Promise<ActionResult> {
  await authorize();
  const key = String(form.get("key") ?? "");
  const expected = String(form.get("revision") ?? "");
  try {
    await mutateEntries((entries) => deleteEntry(entries, key, expected));
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error && error.message === "conflict"
          ? "conflict"
          : "actionError",
    };
  }
}
