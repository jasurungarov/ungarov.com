export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    const source = new URL(origin);
    const target = new URL(req.url);
    const host = req.headers.get("host") ?? target.host;
    const protocol = process.env.VERCEL ? "https:" : target.protocol;
    return (
      source.origin === origin &&
      source.host === host &&
      source.protocol === protocol
    );
  } catch {
    return false;
  }
}
