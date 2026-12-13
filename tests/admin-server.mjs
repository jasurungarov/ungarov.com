import { build } from "esbuild";
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import postcss from "postcss";
import tailwind from "@tailwindcss/postcss";
await mkdir(".qa", { recursive: true });
const globalStyles = await postcss([tailwind()]).process(
  await readFile("app/globals.css", "utf8"),
  { from: resolve("app/globals.css") },
);
const mockActions = `
export async function save(form){
 const {entrySchema,entryKey}=await import('./lib/schema.ts');
 const entry=entrySchema.parse({...Object.fromEntries(form),published:form.get('published')==='on',tags:String(form.get('tags')).split(',').map(x=>x.trim()).filter(Boolean)});
 window.fixtureRecords=[...window.fixtureRecords.filter(e=>entryKey(e)!==entryKey(entry)),{...entry,revision:String(Date.now())}];return {ok:true};
}
export async function remove(form){const {entryKey}=await import('./lib/schema.ts');window.fixtureRecords=window.fixtureRecords.filter(e=>entryKey(e)!==form.get('key'));return {ok:true};}
`;
await build({
  entryPoints: ["tests/admin-harness.tsx"],
  outfile: ".qa/admin-bundle.js",
  bundle: true,
  platform: "browser",
  format: "iife",
  jsx: "automatic",
  loader: { ".css": "empty" },
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [
    {
      name: "isolated-cms",
      setup(builder) {
        builder.onResolve({ filter: /^next\/navigation$/ }, () => ({
          path: "navigation",
          namespace: "mock",
        }));
        builder.onResolve({ filter: /^next\/image$/ }, () => ({
          path: "image",
          namespace: "mock",
        }));
        builder.onResolve({ filter: /^next\/link$/ }, () => ({
          path: "link",
          namespace: "mock",
        }));
        builder.onResolve({ filter: /^\.\/actions$/ }, (args) =>
          args.importer.endsWith("workspace.tsx")
            ? { path: "actions", namespace: "mock" }
            : undefined,
        );
        builder.onLoad({ filter: /.*/, namespace: "mock" }, (args) => ({
          resolveDir: process.cwd(),
          loader: "js",
          contents:
            args.path === "navigation"
              ? "export const useRouter=()=>({refresh(){window.dispatchEvent(new Event('refresh'))}});export const useSearchParams=()=>new URLSearchParams(location.search);export const usePathname=()=>{if(location.pathname==='/admin')return '/admin';const lang=useSearchParams().get('lang');return lang&&lang!=='en'?'/'+lang:'/'};"
              : args.path === "image"
                ? "import React from 'react';export default function Image({fill,priority,...props}){return React.createElement('img',props)}"
                : args.path === "link"
                  ? "import React from 'react';export default function Link(props){return React.createElement('a',props)}"
                  : mockActions,
        }));
      },
    },
  ],
});
const files = {
  "/bundle.js": ".qa/admin-bundle.js",
  "/admin.css": "app/admin/admin.css",
  "/signature-shell.css": "app/signature-shell.css",
  "/public-interior.css": "app/components/public-interior.css",
  ...Object.fromEntries(
    ["hero", "security", "engineering", "contact", "agency", "academy"].map(
      (name) => [`/art/${name}.webp`, `public/art/${name}.webp`],
    ),
  ),
};
const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    let file = files[url.pathname];
    if (url.pathname === "/app.css") {
      res.setHeader("Content-Type", "text/css");
      res.end(globalStyles.css);
      return;
    }
    if (url.pathname.startsWith("/fonts/")) {
      const [, , family, ...rest] = url.pathname.split("/");
      const pkg =
        family === "inter"
          ? "inter"
          : family === "space"
            ? "space-grotesk"
            : null;
      if (pkg && rest.every((p) => /^[a-zA-Z0-9_.-]+$/.test(p)))
        file = `node_modules/@fontsource-variable/${pkg}/${rest.join("/")}`;
    }
    if (file) {
      res.setHeader(
        "Content-Type",
        file.endsWith(".css")
          ? "text/css"
          : file.endsWith(".webp")
            ? "image/webp"
            : file.endsWith(".woff2")
              ? "font/woff2"
              : "text/javascript",
      );
      res.end(await readFile(resolve(file)));
      return;
    }
    if (url.pathname !== "/" && url.pathname !== "/admin") {
      res.writeHead(404).end();
      return;
    }
    const lang = ["en", "uz", "ru", "ky"].includes(url.searchParams.get("lang"))
      ? url.searchParams.get("lang")
      : "en";
    const errorStyles =
      url.searchParams.get("screen") === "error"
        ? '<link rel="stylesheet" href="/public-interior.css">'
        : "";
    res.setHeader("Content-Type", "text/html");
    res.end(
      `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Isolated CMS verification</title><link rel="icon" href="data:,"><link rel="stylesheet" href="/fonts/inter/wght.css"><link rel="stylesheet" href="/fonts/space/wght.css"><link rel="stylesheet" href="/app.css"><link rel="stylesheet" href="/signature-shell.css"><link rel="stylesheet" href="/admin.css">${errorStyles}<script>document.documentElement.dataset.theme=localStorage.getItem('theme')==='light'?'light':'dark'</script></head><body><div id="root"></div><script src="/bundle.js"></script></body></html>`,
    );
  } catch {
    res.writeHead(404).end();
  }
});
const port = Number(process.env.CMS_FIXTURE_PORT ?? 4175);
server.listen(port, "127.0.0.1", () =>
  console.log(`Isolated CMS fixture: http://127.0.0.1:${port}`),
);
for (const event of ["SIGINT", "SIGTERM"])
  process.on(event, () => server.close(() => process.exit(0)));
