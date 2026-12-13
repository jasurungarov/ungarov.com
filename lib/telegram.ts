import "server-only";
import { request } from "node:https";
import { z } from "zod";
import { withinDeadline } from "./request-security";

type Message = { name: string; email: string; message: string };
const config = z.object({
  token: z
    .string()
    .trim()
    .regex(/^\d+:[A-Za-z0-9_-]+$/),
  chatId: z
    .string()
    .trim()
    .regex(/^(?:-?[1-9]\d*|@[A-Za-z0-9_]+)$/),
});
type Credentials = z.infer<typeof config>;

export function telegramCredentials() {
  return config.safeParse({
    token: process.env.TELEGRAM_BOT_TOKEN,
    chatId: process.env.TELEGRAM_CHAT_ID,
  }).data;
}

const responseSchema = z.object({
  ok: z.boolean(),
  result: z
    .object({
      message_id: z.int().positive(),
      chat: z.object({ id: z.int(), username: z.string().optional() }),
    })
    .optional(),
  error_code: z.int().optional(),
  parameters: z
    .object({ retry_after: z.int().positive().optional() })
    .optional(),
});

type Delivery =
  | { ok: true }
  | {
      ok: false;
      reason:
        | "timeout"
        | "network"
        | "rejected"
        | "invalid_response"
        | "credentials"
        | "destination"
        | "permissions"
        | "throttled";
      upstream?: number;
      retryAfter?: number;
    };

type Transport = (
  token: string,
  body: string,
  signal: AbortSignal,
) => Promise<{ status: number; data: unknown }>;

// Keep the secret URL out of Next's instrumented fetch layer. One deadline covers
// DNS, TCP, TLS, the request and the entire response. Never replay a POST.
const sendMessage: Transport = (token, body, signal) =>
  new Promise((resolve, reject) => {
    const req = request(
      {
        hostname: "api.telegram.org",
        path: "/bot" + token + "/sendMessage",
        method: "POST",
        signal,
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(body),
        },
      },
      (response) => {
        let text = "";
        response.setEncoding("utf8");
        response.on("data", (chunk: string) => {
          if (text.length + chunk.length > 65536) {
            response.destroy(new Error("Invalid upstream response"));
            return;
          }
          text += chunk;
        });
        response.on("error", reject);
        response.on("end", () => {
          let data: unknown = null;
          try {
            data = JSON.parse(text);
          } catch {
            /* Gateways can return HTML. */
          }
          resolve({ status: response.statusCode ?? 0, data });
        });
      },
    );
    req.on("error", reject);
    req.end(body);
  });

export async function deliverTelegramMessage(
  { token, chatId }: Credentials,
  message: Message,
  send: Transport = sendMessage,
  deadline?: AbortSignal,
): Promise<Delivery> {
  const timeout = AbortSignal.timeout(20000);
  const signal = deadline ? AbortSignal.any([deadline, timeout]) : timeout;
  try {
    const { status, data } = await withinDeadline(signal, () =>
      send(
        token,
        JSON.stringify({
          chat_id: chatId,
          text: [message.name, message.email, message.message].join("\n\n"),
          link_preview_options: { is_disabled: true },
        }),
        signal,
      ),
    );
    const payload = responseSchema.safeParse(data).data;
    if (
      status === 200 &&
      payload?.ok &&
      payload.result &&
      (chatId.startsWith("@")
        ? payload.result.chat.username?.toLowerCase() ===
          chatId.slice(1).toLowerCase()
        : String(payload.result.chat.id) === chatId)
    )
      return { ok: true };
    const upstream = payload?.error_code ?? status;
    if (upstream === 429)
      return {
        ok: false,
        reason: "throttled",
        upstream,
        retryAfter: payload?.parameters?.retry_after ?? 60,
      };
    if (upstream === 401 || upstream === 404)
      return { ok: false, reason: "credentials", upstream };
    if (upstream === 403) return { ok: false, reason: "permissions", upstream };
    if (
      upstream === 400 &&
      typeof data === "object" &&
      data !== null &&
      "description" in data &&
      data.description === "Bad Request: chat not found"
    )
      return { ok: false, reason: "destination", upstream };
    if (upstream === 408 || upstream === 504)
      return { ok: false, reason: "timeout", upstream };
    return {
      ok: false,
      reason: payload?.ok === false ? "rejected" : "invalid_response",
      upstream,
    };
  } catch (error) {
    const timeout =
      signal.aborted ||
      (error instanceof Error &&
        (error.name === "TimeoutError" ||
          ("code" in error && error.code === "ETIMEDOUT")));
    return { ok: false, reason: timeout ? "timeout" : "network" };
  }
}
