import { serveMedia } from "../../../../lib/media";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ filename: string }> },
) {
  return serveMedia((await params).filename, "public");
}
