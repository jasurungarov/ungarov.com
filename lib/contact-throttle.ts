import "server-only";
import { createHmac } from "node:crypto";
import { GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { z } from "zod";
import { RateLimit } from "./contact";
import { withinDeadline } from "./request-security";
import { storage } from "./store";

const windowMs = 600000;
const duplicateMs = 60000;
const maxPerWindow = 5;
const bySender = new RateLimit(maxPerWindow, windowMs);
const duplicates = new RateLimit(1, duplicateMs);
const degradedSenders = new RateLimit(1, duplicateMs);
const degradedTotal = new RateLimit(30, duplicateMs);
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
  abortSignal = AbortSignal.timeout(3000),
) {
  const target = {
    Bucket: bucket,
    Key: "private/contact/" + hit.ip[0] + ".json",
  };
  const options = { abortSignal };
  for (let attempt = 0; attempt < 3; attempt++) {
    let etag: string | undefined;
    let hits: Reservation[] = [];
    try {
      const prior = await withinDeadline(abortSignal, () =>
        client.send(new GetObjectCommand(target), options),
      );
      if (!prior.ETag || !prior.Body || (prior.ContentLength ?? 0) > 128000)
        throw new Error("Invalid rate state");
      etag = prior.ETag;
      const body = prior.Body;
      const raw = await withinDeadline(abortSignal, () =>
        body.transformToString(),
      );
      if (Buffer.byteLength(raw) > 128000)
        throw new Error("Invalid rate state");
      hits = reservations
        .parse(JSON.parse(raw))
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
      await withinDeadline(abortSignal, () =>
        client.send(
          new PutObjectCommand({
            ...target,
            Body: JSON.stringify([...hits, hit]),
            ContentType: "application/json",
            CacheControl: "private, no-store",
            ...(etag ? { IfMatch: etag } : { IfNoneMatch: "*" }),
          }),
          options,
        ),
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
  deadline = req.signal,
  getStorage = storage,
) {
  deadline.throwIfAborted();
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
  if (!process.env.VERCEL && process.env.NODE_ENV !== "production") return 0;

  // A production request always attempts the shared limiter. A missing bucket
  // is an outage too. A known quota rejection is final, even with edge rules.
  const budget = AbortSignal.any([deadline, AbortSignal.timeout(3000)]);
  try {
    return await reserveShared(hit, getStorage(), budget);
  } catch (error) {
    if (deadline.aborted || process.env.CONTACT_EDGE_RATE_LIMITED !== "1")
      throw error;
    // Opt-in only after an independent, always-on edge rule has been verified
    // for every ingress. See docs/contact-operations.md.
    console.warn("Contact shared limiter unavailable", { protection: "edge" });
    if (
      !degradedSenders.allow(hit.ip, hit.time) ||
      !degradedTotal.allow("all", hit.time)
    )
      return duplicateMs / 1000;
    return 0;
  }
}
