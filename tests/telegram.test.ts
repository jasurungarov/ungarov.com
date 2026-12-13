import test from "node:test";
import assert from "node:assert/strict";
import { deliverTelegramMessage } from "../lib/telegram";

const credentials = { token: "fixture-token", chatId: "42" };
const message = {
  name: "Fixture sender",
  email: "test@example.com",
  message: "Synthetic <b>text</b>",
};

test("Telegram delivery uses plain text and verifies the matching message receipt", async () => {
  const sent = await deliverTelegramMessage(
    credentials,
    message,
    async (token, body, signal) => {
      assert.equal(token, credentials.token);
      assert.deepEqual(JSON.parse(body), {
        chat_id: credentials.chatId,
        text: "Fixture sender\n\ntest@example.com\n\nSynthetic <b>text</b>",
        link_preview_options: { is_disabled: true },
      });
      assert.ok(signal);
      return {
        status: 200,
        data: { ok: true, result: { message_id: 1, chat: { id: 42 } } },
      };
    },
  );
  assert.deepEqual(sent, { ok: true });
  for (const data of [
    { ok: true },
    { ok: true, result: { message_id: 1, chat: { id: 75 } } },
    null,
  ]) {
    const outcome = await deliverTelegramMessage(
      credentials,
      message,
      async () => ({ status: 200, data }),
    );
    assert.deepEqual(outcome, {
      ok: false,
      reason: "invalid_response",
      upstream: 200,
    });
  }
});

test("Telegram failures are classified without returning payloads or retrying", async () => {
  for (const [status, reason] of [
    [401, "credentials"],
    [403, "permissions"],
    [404, "credentials"],
    [504, "timeout"],
    [502, "rejected"],
  ] as const) {
    let count = 0;
    const outcome = await deliverTelegramMessage(
      credentials,
      message,
      async () => {
        count++;
        return {
          status,
          data: {
            ok: false,
            error_code: status,
            description: "Private details must never be logged",
          },
        };
      },
    );
    assert.equal(count, 1);
    assert.deepEqual(outcome, { ok: false, reason, upstream: status });
  }
  assert.deepEqual(
    await deliverTelegramMessage(credentials, message, async () => ({
      status: 400,
      data: {
        ok: false,
        error_code: 400,
        description: "Bad Request: chat not found",
      },
    })),
    { ok: false, reason: "destination", upstream: 400 },
  );
  assert.deepEqual(
    await deliverTelegramMessage(credentials, message, async () => ({
      status: 429,
      data: { ok: false, error_code: 429, parameters: { retry_after: 22 } },
    })),
    { ok: false, reason: "throttled", upstream: 429, retryAfter: 22 },
  );
  for (const [name, reason] of [
    ["TimeoutError", "timeout"],
    ["Error", "network"],
  ]) {
    const outcome = await deliverTelegramMessage(
      credentials,
      message,
      async () => {
        throw Object.assign(new Error(credentials.token), { name });
      },
    );
    assert.deepEqual(outcome, { ok: false, reason });
  }
});

test("Telegram confirms channel usernames and rejects missing or mismatched receipts", async () => {
  for (const username of [undefined, "other", "Test_Channel"]) {
    const result = await deliverTelegramMessage(
      { ...credentials, chatId: "@test_channel" },
      message,
      async () => ({
        status: 200,
        data: {
          ok: true,
          result: { message_id: 12, chat: { id: -12, username } },
        },
      }),
    );
    assert.equal(result.ok, username === "Test_Channel");
  }
});

test("a shared deadline bounds Telegram and an ambiguous send is never retried", async () => {
  const ctl = new AbortController();
  let attempts = 0;
  const stalled = async () => {
    attempts++;
    ctl.abort();
    return new Promise<never>(() => {});
  };
  const timeout = { ok: false, reason: "timeout" };
  assert.deepEqual(
    await deliverTelegramMessage(credentials, message, stalled, ctl.signal),
    timeout,
  );
  assert.deepEqual(
    await deliverTelegramMessage(credentials, message, stalled, ctl.signal),
    timeout,
  );
  assert.equal(attempts, 1);
});
