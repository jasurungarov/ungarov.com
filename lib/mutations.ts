import { createHash } from "node:crypto";
import { entryKey, type Entry } from "./schema";
export function revision(entry: Entry) {
  return createHash("sha256").update(JSON.stringify(entry)).digest("hex");
}
export function upsert(entries: Entry[], entry: Entry, expected: string) {
  const existing = entries.find((e) => entryKey(e) === entryKey(entry));
  if (!expected && existing) throw new Error("duplicate");
  if (expected && (!existing || revision(existing) !== expected))
    throw new Error("conflict");
  return [...entries.filter((e) => entryKey(e) !== entryKey(entry)), entry];
}
export function deleteEntry(entries: Entry[], key: string, expected: string) {
  const existing = entries.find((e) => entryKey(e) === key);
  if (!existing || revision(existing) !== expected) throw new Error("conflict");
  return entries.filter((e) => entryKey(e) !== key);
}
