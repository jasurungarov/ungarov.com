import "server-only";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { mediaFile, referencedMedia } from "./media-paths";
import { fixtureMode, readEntries, storage } from "./store";
import type { Entry } from "./schema";

const allowedTypes = {
  webp: "image/webp",
  png: "image/png",
  jpg: "image/jpeg",
} as const;
const maxImageBytes = 4_000_000;
const headers = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
};

const publishedPaths = new WeakMap<Entry[], Set<string>>();

function mediaIndex(entries: Entry[]) {
  const prior = publishedPaths.get(entries);
  if (prior) return prior;
  const paths = new Set<string>();
  for (const entry of entries) {
    if (!entry.published) continue;
    for (const path of referencedMedia(entry)) paths.add(path);
  }
  publishedPaths.set(entries, paths);
  return paths;
}

export async function serveMedia(filename: string, scope: "public" | "admin") {
  const id = mediaFile.exec(filename);
  const missing = () => new Response(null, { status: 404, headers });
  if (!id || fixtureMode()) return missing();

  if (scope === "public") {
    const path = "/api/media/" + filename;
    try {
      if (!mediaIndex(await readEntries()).has(path)) return missing();
    } catch {
      return new Response(null, { status: 503, headers });
    }
  }
  try {
    const { client, bucket } = storage();
    const result = await client.send(
      new GetObjectCommand({
        Bucket: bucket,
        Key: `portfolio/media/${filename}`,
      }),
      { abortSignal: AbortSignal.timeout(8000) },
    );
    const type = allowedTypes[id[1] as keyof typeof allowedTypes];
    if (
      !result.Body ||
      !result.ContentLength ||
      result.ContentLength > maxImageBytes ||
      result.ContentType !== type
    ) {
      await result.Body?.transformToWebStream().cancel();
      return missing();
    }

    return new Response(result.Body.transformToWebStream(), {
      headers: {
        "Content-Type": type,
        "Content-Length": String(result.ContentLength),
        ...headers,
      },
    });
  } catch (error) {
    const missing = error instanceof Error && error.name === "NoSuchKey";
    return new Response(null, { status: missing ? 404 : 503, headers });
  }
}
