import { spawn, type ChildProcess } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
const fixtureURL = "http://127.0.0.1:3000/writing/test-engineering-note";
const adminURL = "http://127.0.0.1:4175/";

const fixtureEnv = {
  ...process.env,
  PORTFOLIO_TEST_MODE: "1",
  VERCEL: "",
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "",
  CLERK_SECRET_KEY: "",
  ADMIN_USER_ID: "",
  R2_ACCOUNT_ID: "",
  R2_ACCESS_KEY_ID: "",
  R2_SECRET_ACCESS_KEY: "",
  R2_BUCKET: "",
  TELEGRAM_BOT_TOKEN: "",
  TELEGRAM_CHAT_ID: "",
};

async function checkPage(url: string, marker: string) {
  const response = await fetch(url, {
    redirect: "error",
    signal: AbortSignal.timeout(1000),
  });
  return response.ok && (await response.text()).includes(marker);
}

export default async function verifyFixture() {
  const children: ChildProcess[] = [];
  let startupError: Error | undefined;
  function start(args: string[]) {
    const child = spawn(process.execPath, args, {
      env: fixtureEnv,
      stdio: "inherit",
      windowsHide: true,
    });
    child.once("error", (error) => {
      startupError = error;
    });
    children.push(child);
  }
  function stop() {
    for (const child of children) {
      if (child.exitCode === null && child.signalCode === null) child.kill();
    }
  }
  try {
    if (process.env.PLAYWRIGHT_REUSE_SERVER !== "1") {
      start([
        "node_modules/next/dist/bin/next",
        "start",
        "--hostname",
        "127.0.0.1",
        "--port",
        "3000",
      ]);
      start(["tests/admin-server.mjs"]);
    }
    const deadline = Date.now() + 30_000;
    while (Date.now() < deadline) {
      if (startupError) throw startupError;
      if (children.some((child) => child.exitCode !== null))
        throw new Error("A fixture server exited before it was ready.");
      const [article, admin] = await Promise.allSettled([
        checkPage(fixtureURL, "An isolated article for browser verification."),
        checkPage(adminURL, "Isolated CMS verification"),
      ]);
      if (
        article.status === "fulfilled" &&
        article.value &&
        admin.status === "fulfilled" &&
        admin.value
      )
        return stop;
      await delay(250);
    }
    throw new Error(
      "Playwright requires the isolated portfolio and CMS fixtures on ports 3000 and 4175. Run the production build before the suite.",
    );
  } catch (error) {
    stop();
    throw error;
  }
}
