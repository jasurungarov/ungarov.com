import { z } from "zod";

// Keep the sender on one line and allow ordinary line breaks only in the body.
const printable = (s: string) => !/\p{Cc}/u.test(s.replace(/[\r\n\t]/g, ""));
export const contactSchema = z.strictObject({
  name: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[^\p{Cc}\p{Zl}\p{Zp}]+$/u),
  email: z.string().trim().email().max(254),
  message: z.string().trim().min(10).max(3000).refine(printable),
  website: z.literal(""),
  startedAt: z.int().positive(),
});
export class RateLimit {
  private hits = new Map<string, { count: number; until: number }>();
  constructor(
    private limit = 5,
    private window = 600000,
  ) {}
  allow(key: string, now = Date.now()) {
    for (const [k, v] of this.hits) if (v.until <= now) this.hits.delete(k);
    const hit = this.hits.get(key);
    if (hit) {
      if (hit.count >= this.limit) return false;
      hit.count++;
      return true;
    }
    if (this.hits.size >= 1000) return false;
    this.hits.set(key, { count: 1, until: now + this.window });
    return true;
  }
}
export async function limitedJson(
  req: Request,
  max = 16000,
  signal = req.signal,
): Promise<unknown> {
  signal.throwIfAborted();
  if (Number(req.headers.get("content-length") || 0) > max)
    throw new Error("too_large");
  if (!req.body) throw new Error("invalid");
  const reader = req.body.getReader();
  // Closing a slow upload must not wait for the remote sender.
  const cancel = () => void reader.cancel().catch(() => {});
  signal.addEventListener("abort", cancel, { once: true });
  const parts: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      signal.throwIfAborted();
      if (done) break;
      size += value.byteLength;
      if (size > max) {
        cancel();
        throw new Error("too_large");
      }
      parts.push(value);
    }
  } finally {
    signal.removeEventListener("abort", cancel);
    reader.releaseLock();
  }
  const buffer = new Uint8Array(size);
  let offset = 0;
  for (const part of parts) {
    buffer.set(part, offset);
    offset += part.byteLength;
  }
  return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(buffer));
}
