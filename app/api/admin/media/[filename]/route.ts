import { authorize, AuthorizationError } from "../../../../../lib/auth";
import { serveMedia } from "../../../../../lib/media";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ filename: string }> },
) {
  try {
    await authorize();
  } catch (error) {
    return new Response(null, {
      status: error instanceof AuthorizationError ? error.status : 503,
      headers: { "Cache-Control": "private, no-store" },
    });
  }
  return serveMedia((await params).filename, "admin");
}
