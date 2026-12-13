// Read an offline backup only. Never delete objects or read storage credentials.
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const [folder] = process.argv.slice(2);
if (!folder || process.argv.length !== 3) {
  console.error("Usage: node scripts/media-inventory.mjs <portfolio-backup>");
  process.exitCode = 1;
} else {
  try {
    const catalog = JSON.parse(
      await readFile(join(folder, "entries.json"), "utf8"),
    );
    if (
      !Array.isArray(catalog) ||
      catalog.some(
        (entry) =>
          !entry ||
          typeof entry.published !== "boolean" ||
          typeof entry.body !== "string",
      )
    )
      throw new Error();
    // Conservative by design. Include drafts, examples, links and legacy fields,
    // even when a reference would not be enough to grant public media access.
    const names = new Set(
      Array.from(
        JSON.stringify(catalog).matchAll(
          /\/api\/media\/([a-f0-9-]+\.(?:webp|png|jpg))/g,
        ),
        (m) => m[1],
      ),
    );
    const files = await readdir(join(folder, "media"), { withFileTypes: true });
    const media = new Set(
      files
        .filter(
          (f) => f.isFile() && /^[a-f0-9-]+\.(?:webp|png|jpg)$/.test(f.name),
        )
        .map((f) => f.name),
    );
    const report = {
      candidateOrphans: [...media].filter((name) => !names.has(name)),
      missing: [...names].filter((name) => !media.has(name)),
      unrecognizedCount: files.length - media.size,
    };
    console.log(JSON.stringify(report, null, 2));
    if (report.missing.length || report.unrecognizedCount) process.exitCode = 2;
  } catch {
    console.error(
      "Backup inventory unavailable. Check entries.json and media/.",
    );
    process.exitCode = 1;
  }
}
