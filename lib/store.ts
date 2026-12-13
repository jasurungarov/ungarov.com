import "server-only";
import {
  S3Client,
  GetObjectCommand,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { entriesSchema, entryKey, type Entry } from "./schema";
import { withinDeadline } from "./request-security";
const contentKey = "portfolio/entries.json";
const maxContentBytes = 8_000_000;
let client: S3Client | undefined;
export function storage() {
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET } =
    process.env;
  if (
    !R2_ACCOUNT_ID ||
    !/^[a-z0-9-]{1,63}$/i.test(R2_ACCOUNT_ID) ||
    !R2_ACCESS_KEY_ID?.trim() ||
    !R2_SECRET_ACCESS_KEY?.trim() ||
    !R2_BUCKET ||
    !/^[a-z0-9-]{1,63}$/i.test(R2_BUCKET)
  )
    throw new Error("Storage unavailable");
  client ??= new S3Client({
    region: "auto",
    endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: R2_ACCESS_KEY_ID,
      secretAccessKey: R2_SECRET_ACCESS_KEY,
    },
    maxAttempts: 2,
    requestHandler: { connectionTimeout: 3000, requestTimeout: 8000 },
  });
  return { client, bucket: R2_BUCKET };
}
export function fixtureMode() {
  return process.env.PORTFOLIO_TEST_MODE === "1" && !process.env.VERCEL;
}
type Snapshot = {
  entries: Entry[];
  etag: string;
  original: Map<string, Record<string, unknown>>;
};

// A previous response saves bytes and parsing, never a publication decision.
// R2 must confirm its ETag on every request, including after a failed write.
let last: { bucket: string; snapshot: Snapshot } | undefined;
async function readSnapshot(signal: AbortSignal): Promise<Snapshot> {
  if (fixtureMode()) {
    const { fixtureEntries } = await import("../tests/fixtures");
    return {
      entries: entriesSchema.parse(fixtureEntries),
      etag: "fixture",
      original: new Map(),
    };
  }
  const { client, bucket } = storage();
  const prior = last?.bucket === bucket ? last.snapshot : undefined;
  try {
    const response = await withinDeadline(signal, () =>
      client.send(
        new GetObjectCommand({
          Bucket: bucket,
          Key: contentKey,
          IfNoneMatch: prior?.etag,
        }),
        { abortSignal: signal },
      ),
    );
    const stream = response.Body;
    if (!stream || (response.ContentLength ?? 0) > maxContentBytes) {
      await stream?.transformToWebStream().cancel();
      throw new Error("Invalid content size");
    }
    const raw = await withinDeadline(signal, () => stream.transformToString());
    if (Buffer.byteLength(raw) > maxContentBytes)
      throw new Error("Invalid content size");
    if (!response.ETag) throw new Error("Storage version unavailable");
    const parsed = JSON.parse(raw);
    const entries = entriesSchema.parse(parsed);
    // Keep unknown legacy fields on disk, never in the public or admin views.
    const original = new Map<string, Record<string, unknown>>(
      entries.map((entry, index) => [entryKey(entry), parsed[index]]),
    );
    const snapshot = { entries, etag: response.ETag, original };
    last = { bucket, snapshot };
    return snapshot;
  } catch (error) {
    if (
      prior &&
      (error as { $metadata?: { httpStatusCode?: number } })?.$metadata
        ?.httpStatusCode === 304
    )
      return prior;
    // Never re-create an unexpectedly missing catalog from built-in content.
    throw error;
  }
}
export async function readEntries() {
  return (await readSnapshot(AbortSignal.timeout(8000))).entries;
}
// Conditional writes preserve the existing object and retry against fresh data.
export async function mutateEntries(change: (entries: Entry[]) => Entry[]) {
  if (fixtureMode()) throw new Error("Fixture storage is read-only");
  const { client, bucket } = storage();
  const signal = AbortSignal.timeout(12000);
  for (let attempt = 0; attempt < 4; attempt++) {
    const { entries, etag, original } = await readSnapshot(signal);
    const next = entriesSchema.parse(change(structuredClone(entries)));
    const body = JSON.stringify(
      next.map((entry) => ({
        ...original.get(entryKey(entry)),
        ...entry,
      })),
    );
    if (Buffer.byteLength(body) > maxContentBytes)
      throw new Error("Invalid content size");
    try {
      await withinDeadline(signal, () =>
        client.send(
          new PutObjectCommand({
            Bucket: bucket,
            Key: contentKey,
            Body: body,
            ContentType: "application/json",
            CacheControl: "private, no-store",
            IfMatch: etag,
          }),
          { abortSignal: signal },
        ),
      );
      last = undefined;
      return;
    } catch (error) {
      const status = (error as { $metadata?: { httpStatusCode?: number } })
        .$metadata?.httpStatusCode;
      if (status !== 412 && status !== 409) throw error;
    }
  }
  throw new Error("conflict");
}
