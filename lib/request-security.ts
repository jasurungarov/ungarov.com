export function sameOrigin(req: Request) {
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return false;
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

// SDK cancellation is cooperative. Bound the whole operation, including reads
// of response streams, and also pass the signal to the actual transport.
export async function withinDeadline<T>(
  signal: AbortSignal,
  operation: () => Promise<T>,
): Promise<T> {
  signal.throwIfAborted();
  let onAbort: (() => void) | undefined;
  const expired = new Promise<never>((_, reject) => {
    onAbort = () => reject(signal.reason);
    signal.addEventListener("abort", onAbort, { once: true });
  });
  try {
    return await Promise.race([expired, operation()]);
  } finally {
    if (onAbort) signal.removeEventListener("abort", onAbort);
  }
}
