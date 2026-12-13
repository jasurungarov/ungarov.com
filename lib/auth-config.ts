import "server-only";
import type { Locale } from "./routes";

export function authenticationAvailable() {
  const localFixture =
    process.env.PORTFOLIO_TEST_MODE === "1" && !process.env.VERCEL;
  return (
    !localFixture &&
    Boolean(
      process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
      process.env.CLERK_SECRET_KEY,
    )
  );
}

export function isAdminUser(userId: string | null) {
  return Boolean(
    userId && process.env.ADMIN_USER_ID && userId === process.env.ADMIN_USER_ID,
  );
}

export function authPath(
  path: "/sign-in" | "/admin" | "/unauthorized",
  locale: Locale,
) {
  return locale === "en" ? path : `${path}?lang=${locale}`;
}
