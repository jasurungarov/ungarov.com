import "server-only";
import { createHmac } from "node:crypto";
import { GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { z } from "zod";
import { RateLimit } from "./contact";
import { storage } from "./store";

const windowMs = 600000;
const duplicateMs = 60000;
const maxPerWindow = 5;
const bySender = new RateLimit(maxPerWindow, windowMs);
const duplicates = new RateLimit(1, duplicateMs);
const reservations = z
  .array(z.object({ ip: z.string(), fingerprint: z.string(), time: z.int() }))
  .max(500);

type Reservation = z.infer<typeof reservations>[number];

// Conditional writes coordinate concurrent Vercel instances. 16 bounded,
// private objects are kept separate from media and CMS content. Values are
// keyed digests and timestamps only. No addresses or submitted text are stored.
export async function reserveShared(
  hit: Reservation,
  { client, bucket }: ReturnType<typeof storage>,
) {
  const target = {
    Bucket: bucket,
    Key: "private/contact/" + hit.ip[0] + ".json",
  };
  const options = { abortSignal: AbortSignal.timeout(4000) };
  for (let attempt = 0; attempt < 3; attempt++) {
    let etag: string | undefined;
    let hits: Reservation[] = [];
    try {
      const prior = await client.send(new GetObjectCommand(target), options);
      if (!prior.ETag || !prior.Body || (prior.ContentLength ?? 0) > 128000)
        throw new Error("Invalid rate state");
      etag = prior.ETag;
      hits = reservations
        .parse(JSON.parse(await prior.Body.transformToString()))
        .filter((item) => item.time > hit.time - windowMs);
    } catch (error) {
      if (!(error instanceof Error && error.name === "NoSuchKey")) throw error;
    }
    const sender = hits.filter((item) => item.ip === hit.ip);
    if (
      sender.some(
        (item) =>
          item.fingerprint === hit.fingerprint &&
          item.time > hit.time - duplicateMs,
      )
    )
      return duplicateMs / 1000;
    if (sender.length >= maxPerWindow || hits.length >= 500)
      return windowMs / 1000;
    try {
      await client.send(
        new PutObjectCommand({
          ...target,
          Body: JSON.stringify([...hits, hit]),
          ContentType: "application/json",
          CacheControl: "private, no-store",
          ...(etag ? { IfMatch: etag } : { IfNoneMatch: "*" }),
        }),
        options,
      );
      return 0;
    } catch (error) {
      const status = (error as { $metadata?: { httpStatusCode?: number } })
        .$metadata?.httpStatusCode;
      if (status !== 409 && status !== 412) throw error;
    }
  }
  throw new Error("Rate state unavailable");
}

export async function reserveContact(
  req: Request,
  secret: string,
  email: string,
  message: string,
) {
  // Only trust Vercel's forwarded address on Vercel.
  const ip = process.env.VERCEL
    ? req.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() ||
      "unknown"
    : "local";
  const digest = (text: string) =>
    createHmac("sha256", secret).update(text).digest("hex");
  const hit = {
    ip: digest("contact.ip:" + ip),
    fingerprint: digest(JSON.stringify([email.toLowerCase(), message])),
    time: Date.now(),
  };
  if (!bySender.allow(hit.ip, hit.time)) return windowMs / 1000;
  if (!duplicates.allow(hit.fingerprint, hit.time)) return duplicateMs / 1000;
  if (process.env.VERCEL && process.env.R2_BUCKET)
    return reserveShared(hit, storage());
  return 0;
}
