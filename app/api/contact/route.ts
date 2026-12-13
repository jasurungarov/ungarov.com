import { contactSchema, limitedJson } from "../../../lib/contact";
import { reserveContact } from "../../../lib/contact-throttle";
import { fixtureMode } from "../../../lib/store";
import { sameOrigin } from "../../../lib/request-security";
import {
  deliverTelegramMessage,
  telegramCredentials,
} from "../../../lib/telegram";

export const runtime = "nodejs";
export const maxDuration = 30;

const result = (code: string, status: number, retryAfter?: number) =>
  Response.json(
    { code },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
        ...(retryAfter ? { "Retry-After": String(retryAfter) } : {}),
      },
    },
  );

export async function POST(req: Request) {
  // Leave four seconds for application/platform overhead. All work observes
  // the same deadline, including request parsing and R2 conflict retries.
  const deadline = AbortSignal.any([req.signal, AbortSignal.timeout(26000)]);
  if (!sameOrigin(req)) return result("forbidden", 403);
  if (
    req.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
    "application/json"
  ) {
    return result("invalid", 415);
  }
  let raw: unknown;
  const upload = AbortSignal.any([deadline, AbortSignal.timeout(3000)]);
  try {
    raw = await limitedJson(req, 16000, upload);
  } catch (error) {
    if (upload.aborted) return result("request_timeout", 408);
    return error instanceof Error && error.message === "too_large"
      ? result("too_large", 413)
      : result("invalid", 400);
  }
  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) return result("invalid", 400);
  const { name, email, message, startedAt } = parsed.data;
  const elapsed = Date.now() - startedAt;
  if (elapsed < 0 || elapsed > 86400000) return result("invalid", 400);
  if (elapsed < 750) return result("too_fast", 429, 1);
  if (fixtureMode()) return result("unavailable", 503);
  const credentials = telegramCredentials();
  if (!credentials) {
    console.warn("Contact delivery unavailable", { reason: "configuration" });
    return result("unavailable", 503);
  }
  try {
    const wait = await reserveContact(
      req,
      credentials.token,
      email,
      message,
      deadline,
    );
    if (wait) return result("rate_limited", 429, wait);
  } catch {
    if (deadline.aborted) return result("request_timeout", 408);
    console.warn("Contact delivery unavailable", { reason: "rate_store" });
    return result("unavailable", 503);
  }
  const started = Date.now();
  const delivery = await deliverTelegramMessage(
    credentials,
    { name, email, message },
    undefined,
    deadline,
  );
  if (delivery.ok) return result("sent", 200);

  // Only log allowlisted diagnostics. URLs, exceptions and provider messages
  // can contain the bot token, destination or the submitted contact details.
  console.warn("Contact delivery failed", {
    reason: delivery.reason,
    upstream: delivery.upstream,
    elapsedMs: Date.now() - started,
  });
  switch (delivery.reason) {
    case "throttled":
      return result("rate_limited", 429, delivery.retryAfter);
    case "credentials":
    case "permissions":
    case "destination":
      return result("unavailable", 503);
    case "timeout":
      return result("delivery_timeout", 504);
    case "network":
    case "invalid_response":
      return result("delivery_unconfirmed", 502);
    default:
      return result("delivery_failed", 502);
  }
}
