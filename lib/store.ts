import "server-only";
import {
  S3Client,
  GetObjectCommand,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { entriesSchema, type Entry } from "./schema";
const contentKey = "portfolio/entries.json";
const maxContentBytes = 8_000_000;
let client: S3Client | undefined;
export function storage() {
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET } =
    process.env;
  if (
    !R2_ACCOUNT_ID ||
    !R2_ACCESS_KEY_ID ||
    !R2_SECRET_ACCESS_KEY ||
    !R2_BUCKET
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
export async function readSnapshot(): Promise<{
  entries: Entry[];
  etag?: string;
}> {
  if (fixtureMode()) {
    const { fixtureEntries } = await import("../tests/fixtures");
    return { entries: entriesSchema.parse(fixtureEntries), etag: "fixture" };
  }
  if (!process.env.R2_BUCKET) return { entries: [] };
  const { client, bucket } = storage();
  try {
    const response = await client.send(
      new GetObjectCommand({ Bucket: bucket, Key: contentKey }),
    );
    if (!response.Body || (response.ContentLength ?? 0) > maxContentBytes)
      throw new Error("Invalid content size");
    const raw = await response.Body.transformToString();
    if (Buffer.byteLength(raw) > maxContentBytes)
      throw new Error("Invalid content size");
    if (!response.ETag) throw new Error("Storage version unavailable");
    return {
      entries: entriesSchema.parse(JSON.parse(raw)),
      etag: response.ETag,
    };
  } catch (error) {
    if (error instanceof Error && error.name === "NoSuchKey")
      return { entries: [] };
    throw error;
  }
}
export async function readEntries() {
  return (await readSnapshot()).entries;
}
// Conditional writes preserve the existing object and retry against fresh data.
export async function mutateEntries(change: (entries: Entry[]) => Entry[]) {
  if (fixtureMode()) throw new Error("Fixture storage is read-only");
  const { client, bucket } = storage();
  for (let attempt = 0; attempt < 4; attempt++) {
    const { entries, etag } = await readSnapshot();
    const body = JSON.stringify(entriesSchema.parse(change(entries)));
    if (Buffer.byteLength(body) > maxContentBytes)
      throw new Error("Invalid content size");
    try {
      await client.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: contentKey,
          Body: body,
          ContentType: "application/json",
          ...(etag ? { IfMatch: etag } : { IfNoneMatch: "*" }),
        }),
      );
      return;
    } catch (error) {
      const status = (error as { $metadata?: { httpStatusCode?: number } })
        .$metadata?.httpStatusCode;
      if (status !== 412 && status !== 409) throw error;
    }
  }
  throw new Error("Concurrent update; reload and retry");
}
