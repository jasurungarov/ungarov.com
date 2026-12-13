import { randomUUID } from "node:crypto";
import { ListObjectsV2Command, PutObjectCommand } from "@aws-sdk/client-s3";
import sharp from "sharp";
import { mediaFile } from "../../../../lib/media-paths";
import { AuthorizationError, authorize } from "../../../../lib/auth";
import { sameOrigin } from "../../../../lib/request-security";
import { fixtureMode, storage } from "../../../../lib/store";

export const runtime = "nodejs";

const maxImageBytes = 4_000_000;
const maxRequestBytes = maxImageBytes + 16_000;
const allowedFormats = {
  "image/jpeg": "jpeg",
  "image/png": "png",
  "image/webp": "webp",
} as const;
const pngSignature = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);

function imageFormat(data: Buffer) {
  if (data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return "jpeg";
  if (data.subarray(0, 8).equals(pngSignature)) return "png";
  if (
    data.toString("ascii", 0, 4) === "RIFF" &&
    data.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "webp";
  }
  return null;
}

export async function POST(req: Request) {
  try {
    await authorize();
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return Response.json(
        { error: error.status === 401 ? "unauthorized" : "forbidden" },
        { status: error.status },
      );
    }
    return Response.json(
      { error: "authentication_unavailable" },
      { status: 503 },
    );
  }

  if (!sameOrigin(req))
    return Response.json({ error: "forbidden" }, { status: 403 });
  if (fixtureMode())
    return Response.json({ error: "storage_unavailable" }, { status: 503 });
  const contentType = req.headers.get("content-type");
  if (!contentType?.toLowerCase().startsWith("multipart/form-data;")) {
    return Response.json({ error: "unsupported_media_type" }, { status: 415 });
  }
  if (Number(req.headers.get("content-length") ?? 0) > maxRequestBytes) {
    return Response.json({ error: "too_large" }, { status: 413 });
  }
  if (!req.body)
    return Response.json({ error: "invalid_image" }, { status: 400 });

  let body: Buffer;
  try {
    const reader = req.body.getReader();
    const parts: Uint8Array[] = [];
    let size = 0;
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.length;
        if (size > maxRequestBytes) {
          await reader.cancel();
          return Response.json({ error: "too_large" }, { status: 413 });
        }
        parts.push(value);
      }
    } finally {
      reader.releaseLock();
    }

    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const part of parts) {
      bytes.set(part, offset);
      offset += part.length;
    }

    const data = await new Response(bytes, {
      headers: { "Content-Type": contentType },
    }).formData();
    const file = data.get("file");
    if (!(file instanceof File) || data.getAll("file").length !== 1) {
      return Response.json({ error: "invalid_image" }, { status: 400 });
    }
    if (file.size > maxImageBytes) {
      return Response.json({ error: "too_large" }, { status: 413 });
    }
    if (!Object.hasOwn(allowedFormats, file.type)) {
      return Response.json({ error: "invalid_image" }, { status: 400 });
    }

    const input = Buffer.from(await file.arrayBuffer());
    const format = allowedFormats[file.type as keyof typeof allowedFormats];
    if (imageFormat(input) !== format) {
      return Response.json({ error: "invalid_image" }, { status: 400 });
    }

    const image = sharp(input, {
      limitInputPixels: 16_000_000,
      animated: false,
    });
    const meta = await image.metadata();
    if (meta.format !== format || (meta.pages ?? 1) > 1) {
      return Response.json({ error: "invalid_image" }, { status: 400 });
    }
    body = await image
      .rotate()
      .resize({
        width: 2400,
        height: 2400,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 85 })
      .toBuffer();
    if (body.byteLength > maxImageBytes) {
      return Response.json({ error: "too_large" }, { status: 413 });
    }
  } catch {
    return Response.json({ error: "invalid_image" }, { status: 400 });
  }

  const filename = `${randomUUID()}.webp`;
  try {
    const { client, bucket } = storage();
    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: `portfolio/media/${filename}`,
        Body: body,
        ContentType: "image/webp",
        CacheControl: "private, no-store",
        IfNoneMatch: "*",
      }),
      { abortSignal: AbortSignal.timeout(8000) },
    );
    return Response.json(
      { path: `/api/media/${filename}` },
      {
        status: 201,
        headers: { "Cache-Control": "private, no-store" },
      },
    );
  } catch {
    return Response.json({ error: "storage_unavailable" }, { status: 503 });
  }
}

export async function GET(req: Request) {
  const headers = { "Cache-Control": "private, no-store" };
  try {
    await authorize();
  } catch (error) {
    return Response.json({ error: "unauthorized" }, { status: error instanceof AuthorizationError ? error.status : 503, headers });
  }
  if (fixtureMode()) return Response.json({ paths: [], next: null }, { headers });
  try {
    const cursor = new URL(req.url).searchParams.get("cursor") || undefined;
    if (cursor && cursor.length > 4096) return Response.json({ error: "invalid_cursor" }, { status: 400, headers });
    const { client, bucket } = storage();
    const prefix = "portfolio/media/";
    const result = await client.send(new ListObjectsV2Command({
      Bucket: bucket, Prefix: prefix, MaxKeys: 60, ContinuationToken: cursor,
    }), { abortSignal: AbortSignal.timeout(8000) });
    const paths = (result.Contents ?? []).flatMap((object) => {
      const name = object.Key?.slice(prefix.length) ?? "";
      return mediaFile.test(name) ? ["/api/media/" + name] : [];
    });
    return Response.json({ paths, next: result.NextContinuationToken ?? null }, { headers });
  } catch {
    return Response.json({ error: "storage_unavailable" }, { status: 503, headers });
  }
}
