# Release checklist

## Verify locally and in staging

- Run the commands in the [README](../README.md#verify). Review the public site in both themes at 320, 360, 375, 390, 430, 768, 960, 1024, 1440 and 1920 CSS px. Review the CMS and keyboard navigation at desktop and mobile widths.
- Check canonical links, language alternates, `/sitemap.xml`, `/robots.txt`, old-route redirects, and HTTP 404 responses on the final domain. The site uses `https://www.ungarov.uz` for canonical URLs. Preview URLs are for verification.
- Create a preview with a separate Clerk instance, R2 bucket, Telegram bot, and chat. Verify the full Clerk sign-in and sign-out flow and a signed-in non-admin account before inviting the owner to review the preview. The automated suite covers the signed-out boundary and an isolated CMS UI without a live Clerk session.
- Exercise each CMS content type with synthetic entries. Save a draft, publish a translation, edit it in two tabs, then remove it. Check that stale edits report a conflict, drafts stay out of public views, and published changes appear on the site and in metadata. Verify upload and rendering of JPEG, PNG, and WebP through the deployed function.
- Check that the old `/localized/uz/projects?category=education` URL returns a 308 to `/uz/projects?category=education`. Purge obsolete reverse redirects from external caches at cutover. A browser with the previous permanent redirect cached can require a clean session.
- Verify contact delivery with a single labeled test in staging. Fixture mode disables Telegram sends. A delivery timeout leaves the result unknown, so check the receiving chat before retrying.
- Verify that the Vercel deployment has conditional read/write access to the private contact rate-limit prefix in its R2 bucket. Keep that prefix private. It contains keyed digests and timestamps. Local development uses process-local limits. Production fails closed if shared storage is unavailable unless independently verified edge protection is explicitly enabled. See [contact operations](contact-operations.md).
- Measure load behavior and Core Web Vitals on the deployed site. Local browser layout and accessibility checks cover specific routes and interactions. Collect field data to assess real-user performance.

## Preserve R2 data

The R2 key `portfolio/entries.json` is unchanged. Earlier project and article records are read with an English locale and defaults for the new optional fields. No conversion is needed to start reading them. A CMS save serializes the validated records with the new fields.

Before switching a preview to any existing content, copy or export `portfolio/entries.json` to an access-controlled backup and validate the copy in the staging bucket. Confirm the R2 credentials can read and conditionally write the staging object. The code compares ETags on write and retries while preserving newer records. The edit form also checks the version of the specific entry it opened.

An entry with the same type, slug, and locale replaces its built-in version. A saved draft hides that locale's built-in version and fallback. Deleting the override can reveal the built-in version again. Uploaded media stays in its separate R2 prefix when an entry is deleted. Review media references before performing any manual cleanup.

Use a staging bucket to test first-write, concurrent edit, restore, and rollback procedures. Copy only reviewed content into production during an approved release. Back up the current production object before making any change to it.

## Confirm content and configuration

- Compare saved overrides in each language with the portfolio defaults shown inside the editor. Review legacy experience entries such as `personal-projects` and any custom resume text against the 2026 CV. Reconcile differences on staging through the existing editor, preserving intentional custom copy and drafts.
- Check the current CV download at `/jasur-ungarov-cv-2026-ru.pdf`, the diploma link, project covers, and public destinations. Keep private repositories out of project links.
- Provide the environment values from `.env.example` in the deployment environment. Restrict the R2 credential to the intended bucket and keep all private keys and bot values server-side. Never share `.env.local` or copy values to a review artifact.
- The historic Git tree contains a tracked Telegram environment file. Rotate the exposed bot credential before production use and review whether any active bot uses it. Rotation is an owner-controlled operation.
- Use Node.js 22 for deployment. Apply the production environment only after preview review and owner approval.
