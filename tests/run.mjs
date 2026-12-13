import { mkdirSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { build } from "esbuild";

const entries = readdirSync(new URL("./", import.meta.url))
  .filter((name) => name.endsWith(".test.ts"))
  .map((name) => `tests/${name}`);

const qaDirectory = resolve(".qa");
mkdirSync(qaDirectory, { recursive: true });
const output = mkdtempSync(join(qaDirectory, "unit-"));

try {
  await build({
    entryPoints: entries,
    outdir: output,
    bundle: true,
    packages: "external",
    // Stub the external identity provider only in this isolated unit bundle.
    alias: { "@clerk/nextjs/server": resolve("tests/clerk-session.ts") },
    platform: "node",
    format: "cjs",
    target: "node20",
    outExtension: { ".js": ".cjs" },
  });
  const files = readdirSync(output).map((file) => join(output, file));
  const result = spawnSync(
    process.execPath,
    ["--conditions=react-server", "--test", ...files],
    { stdio: "inherit" },
  );
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} finally {
  if (dirname(output) === qaDirectory)
    rmSync(output, { recursive: true, force: true });
}
