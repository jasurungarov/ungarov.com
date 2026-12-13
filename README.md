# Ungarov.uz

Jasur Ungarov’s portfolio and founder site, with a content workspace for projects, articles, ventures, experience, education, profile, and resume. The public site supports English, Uzbek, Russian, and Kyrgyz, with light and dark themes. Space Grotesk is the display font. Inter handles body text and Cyrillic glyphs.

The site opens in midnight, with mint accents, violet lighting and an optional light theme. Theme choices persist across visits. Tailwind CSS v4 maps the tokens in `app/signature-tokens.css` to the shadcn/ui controls in `components/ui`. The studio illustrations live in `public/art`. The homepage pairs the original portrait with the two founder ventures. Lucide supplies control icons, Simple Icons supplies technology marks, and Motion handles the optional homepage entrance.

## Routing and interface

The public route group in `app/(public)` renders every public page through `[[...path]]`. English uses the root path. Uzbek, Russian and Kyrgyz use `/uz`, `/ru` and `/ky`. Use `localizedPath` from `lib/routes.ts` when linking between pages. The same helper supplies metadata, language alternates, structured data and sitemap entries. Older `/localized/{locale}` links redirect permanently. Middleware sets the request language and protects the workspace and its API.

Only the public layout mounts the marketing navigation and footer. The authentication group in `app/(auth)` and the workspace in `app/admin` have independent layouts. Both keep their existing URLs. The workspace uses its own account controls. The site's shared CSS tokens map to Tailwind utilities and reusable controls. Illustration compositing, specialized interaction states and print rules stay in the component stylesheets.

## Run locally

Use Node.js 22 and install the locked dependencies with `npm ci`. For a local preview using synthetic content and with R2 and Telegram disabled, start Next.js in fixture mode.

```powershell
$env:PORTFOLIO_TEST_MODE = "1"
npm run dev
```

On macOS or Linux, run `PORTFOLIO_TEST_MODE=1 npm run dev`. Open [the local site](http://localhost:3000). The fixture article is available at `/writing/test-engineering-note`. The isolated CMS browser harness runs separately with `node tests/admin-server.mjs` at [127.0.0.1:4175](http://127.0.0.1:4175).

For an integration preview, unset `PORTFOLIO_TEST_MODE` and use `.env.local` based on `.env.example`. Use a staging Clerk instance, a separate R2 bucket, and a test Telegram bot and chat. `ADMIN_USER_ID` is the exact Clerk user ID permitted to use `/admin`. `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` may appear in the browser. Keep the Clerk secret, R2 credentials, and Telegram values in the server environment.

## Verify

```sh
npm run check
npm audit --audit-level=high
npm run build
npx playwright install chromium
npm run test:e2e
```

The Playwright suite starts the built site on port `3000` and the isolated CMS harness on port `4175`. The site runs with fixture mode enabled and the integration keys cleared. To use fixture servers you started yourself, set `PLAYWRIGHT_REUSE_SERVER=1`. Setup checks that both servers are serving their fixtures before exercising the UI. On Windows the suite also detects Google Chrome at its default installation path. Set `PLAYWRIGHT_CHROME_PATH` to use a different Chrome or Chromium binary.

`npm run check` includes TypeScript, ESLint, and unit tests for content mutations, schemas, contact validation, and mocked storage. Playwright covers public routes, language and theme changes, the founder hierarchy, signed-out access, contact behavior, CMS editing with mocked actions, layout overflow, accessibility, and metadata. Public, system, and CMS screenshots are saved in `.qa/immersive/`. The HTML test report is in `playwright-report/`.

## Content and deployment

Built-in content draws on the owner’s 2026 CV and the repository audit. The canonical origin is `https://www.ungarov.uz`. CMS records are keyed by content type, slug, and locale. The editor shows the matching built-in version alongside saved overrides for review. English content can serve as a labeled fallback when there is no published translation. Detail-page canonicals and the sitemap distinguish published translations from fallback views.

The CMS continues to use `portfolio/entries.json` in R2. The schema fills defaults for older entries, and writes use conditional requests. JPEG, PNG, and WebP uploads up to 4 MB are normalized to WebP, stored under `portfolio/media/`, and served at `/api/media/`. Treat uploaded media as public assets as soon as they are uploaded.

See the [release checklist](docs/production-checklist.md) for safe migration, integration checks, remaining content gaps, and production setup.
