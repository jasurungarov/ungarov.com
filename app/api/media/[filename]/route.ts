import { GetObjectCommand } from "@aws-sdk/client-s3";
import { fixtureMode, storage } from "../../../../lib/store";

const allowedTypes = {
  webp: "image/webp",
  png: "image/png",
  jpg: "image/jpeg",
} as const;
const publicId =
  /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\.(webp|png|jpg)$/;
const maxImageBytes = 4_000_000;

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ filename: string }> },
) {
  const { filename } = await params;
  const id = publicId.exec(filename);
  if (!id || fixtureMode()) return new Response(null, { status: 404 });

  try {
    const { client, bucket } = storage();
    const result = await client.send(
      new GetObjectCommand({
        Bucket: bucket,
        Key: `portfolio/media/${filename}`,
      }),
    );
    const type = allowedTypes[id[1] as keyof typeof allowedTypes];
    if (
      !result.Body ||
      !result.ContentLength ||
      result.ContentLength > maxImageBytes ||
      result.ContentType !== type
    ) {
      return new Response(null, { status: 404 });
    }

    return new Response(result.Body.transformToWebStream(), {
      headers: {
        "Content-Type": type,
        "Content-Length": String(result.ContentLength),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    const missing = error instanceof Error && error.name === "NoSuchKey";
    return new Response(null, { status: missing ? 404 : 503 });
  }
}
