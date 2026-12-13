# CMS storage operations

## Deployment checks

Use a separate private R2 bucket for each environment. Keep public bucket access and direct delivery domains disabled. The server needs permission to read and conditionally write its content and media objects. Never use production credentials for a fixture or CI run.

Check that `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` and `R2_BUCKET` belong to the same environment. Confirm `portfolio/entries.json` exists and contains the expected JSON array, including drafts. A missing file, invalid data, missing version or unavailable storage blocks the catalog. Only a confirmed, intentionally empty new installation should be initialized with `[]` through a conditional create (`If-None-Match: *`). A missing catalog in an established installation calls for recovery from backup.

Old article and project records without a locale are read as English. The editor supplies defaults for missing optional fields. Additional fields from older records remain on disk. Before deploying, validate a private copy in staging by opening each existing record and checking published pages, drafts and media in all supported languages. Confirm the staging bucket supports conditional reads and writes. Saving a stale revision must fail without losing newer edits.

## Public visibility

Each request checks the R2 version before reusing parsed data. Content and metadata in the same render share a snapshot. A conditional write retries only after a version conflict and checks the edited entry's revision again. An ambiguous write failure requires a refresh and inspection before resubmitting.

Uploaded media initially remains private. Use the authenticated admin preview link to review a new upload. Copy the displayed public path into a cover field or Markdown image. Only paths referenced by published records are available from the public route. A path shared by a published record and a draft remains public until every published reference is removed.

At cutover, purge previously cached public media responses and old optimized image variants. Verify an unpublished staging file returns 404 and its preview requires the authorized administrator. Previously downloaded or browser-cached copies cannot be recalled. Use a fresh upload for sensitive replacements.

## Backup and inventory

1. Pause CMS changes and uploads. Record the environment, deployment revision, UTC timestamp and catalog ETag.
2. Use a read-only storage account to copy the exact bytes of `portfolio/entries.json` and all files under `portfolio/media/` into a private encrypted backup. Capture object keys, content types, sizes, ETags and SHA-256 checksums separately. Do not include contact throttling state or credentials.
3. Recheck the source ETag and media inventory. If they changed during export, repeat the backup. Verify checksums and keep the verified backup separately from the working tree.
4. On a local copy, run the following command. The directory must contain `entries.json` and a `media/` folder.

```sh
node scripts/media-inventory.mjs "<private-backup-folder>"
```

The script reads local files only and emits filenames for private review. Exit code 1 means an unusable backup. Exit code 2 means missing or unrecognized files need investigation. It treats every matching path as a possible dependency, including drafts and code examples. It never removes files.

Review orphan candidates against recent uploads, saved drafts, legacy links, active deployments and every retained rollback snapshot. Retain any uncertain files. Repeat the inventory on a fresh backup before any separately authorized manual cleanup. Keep orphan cleanup outside deployment and rollback.

## Restore and rollback

1. First restore to an isolated bucket. Verify the backup's checksums and validate all records with the release being restored. Check that no draft or private object becomes visible. Confirm published covers, Markdown images, locale fallback and sitemap output.
2. Before an authorized production recovery, stop writes, take another verified backup and compare the live ETag with the approved recovery point. Resolve any intervening edits before proceeding.
3. Restore missing media first with conditional creates, original content types and private cache settings. Stop on any same-key checksum mismatch. Restore the verified catalog last using `If-Match` against the freshly checked live ETag. Use a conditional create only after verifying the object is genuinely missing. If a condition fails, stop and reconcile.
4. Verify the restored ETag, checksums and application behavior before reopening edits. Preserve newer media and both backups. For an application-only rollback, leave the R2 objects intact and verify the previous build can safely read them before switching traffic.
