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

function inRoute(path: string, route: string) {
  return path === route || path.startsWith(`${route}/`);
}

function authLocale(req: NextRequest): Locale {
  const value = req.nextUrl.searchParams.get("lang") ?? "en";
  return isLocale(value) ? value : "en";
}

function withLocale(req: NextRequest, locale: Locale) {
  const headers = new Headers(req.headers);
  headers.set("x-portfolio-locale", locale);
  return NextResponse.next({ request: { headers } });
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

  return withLocale(req, locale);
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
