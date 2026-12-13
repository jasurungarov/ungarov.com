import { origin } from "../lib/seo";
import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  if (process.env.VERCEL_ENV === "preview") {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/sign-in", "/unauthorized", "/api/"],
    },
    sitemap: new URL("/sitemap.xml", origin).href,
  };
}
