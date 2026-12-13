import { clerkMiddleware } from "@clerk/nextjs/server";
import {
  NextResponse,
  type NextFetchEvent,
  type NextRequest,
} from "next/server";
import {
  authenticationAvailable,
  authPath,
  isAdminUser,
} from "./lib/auth-config";
import { isLocale, localeFromPath, type Locale } from "./lib/routes";
import { documentPolicy } from "./lib/security-headers";

function inRoute(path: string, route: string) {
  return path === route || path.startsWith(`${route}/`);
}

function authLocale(req: NextRequest): Locale {
  const value = req.nextUrl.searchParams.get("lang") ?? "en";
  return isLocale(value) ? value : "en";
}

function withLocale(req: NextRequest, locale: Locale, withClerk = false) {
  const headers = new Headers(req.headers);
  headers.set("x-portfolio-locale", locale);
  if (inRoute(req.nextUrl.pathname, "/api"))
    return NextResponse.next({ request: { headers } });
  const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(18))));
  const policy = documentPolicy(nonce, withClerk, process.env.NODE_ENV === "development");
  // Next reads the request policy to nonce its own bootstrap and streamed scripts.
  headers.set("x-nonce", nonce);
  headers.set("Content-Security-Policy", policy);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", policy);
  if (process.env.VERCEL_ENV === "preview")
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  return response;
}

function requireSignIn(req: NextRequest, locale: Locale) {
  if (inRoute(req.nextUrl.pathname, "/api/admin") || req.method === "POST") {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  return NextResponse.redirect(new URL(authPath("/sign-in", locale), req.url));
}

const protect = clerkMiddleware(async (auth, req) => {
  const path = req.nextUrl.pathname;
  const locale = authLocale(req);
  const adminPage = inRoute(path, "/admin");
  const adminApi = inRoute(path, "/api/admin");

  if (adminPage || adminApi) {
    const { userId } = await auth();
    if (!userId) return requireSignIn(req, locale);
    if ((adminApi || req.method === "POST") && !isAdminUser(userId)) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }
  }

  return withLocale(req, locale, true);
});

export default function middleware(req: NextRequest, event: NextFetchEvent) {
  const path = req.nextUrl.pathname;
  const protectedRoute = inRoute(path, "/admin") || inRoute(path, "/api/admin");
  const signIn = inRoute(path, "/sign-in");

  if (protectedRoute || signIn) {
    if (authenticationAvailable()) return protect(req, event);
    const locale = authLocale(req);
    return protectedRoute
      ? requireSignIn(req, locale)
      : withLocale(req, locale);
  }
  if (path === "/unauthorized") return withLocale(req, authLocale(req));

  return withLocale(req, localeFromPath(path));
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/admin/:path*",
    "/sign-in/:path*",
    "/((?!api/|_next/|favicon.ico|.*\\.(?:svg|png|jpg|webp|avif|pdf|woff2)$).*)",
  ],
};
