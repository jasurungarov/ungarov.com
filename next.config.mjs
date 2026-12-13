const config = {
  poweredByHeader: false,
  images: {
    qualities: [75, 90, 94],
    // The optimizer must never serve a cached copy of unpublished CMS media.
    localPatterns: ["/hero-rasm.png", "/art/**", "/brand/**", "/images/**"].map(
      (pathname) => ({ pathname, search: "" }),
    ),
  },
  experimental: { authInterrupts: true },
  serverExternalPackages: ["@aws-sdk/client-s3"],
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains",
          },
          ...(process.env.VERCEL_ENV === "preview"
            ? [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }]
            : []),
        ],
      },
    ];
  },
  async redirects() {
    const localized = "/:locale(uz|ru|ky)";
    return [
      { source: "/interact.png", destination: "/images/interact.png", permanent: true },
      { source: "/photo_2025-05-06_08-15-39.jpg", destination: "/images/jasur-ungarov.jpg", permanent: true },
      ...["/localized/en", "/en"].flatMap((prefix) => [
        { source: prefix, destination: "/", permanent: true },
        { source: prefix + "/:path+", destination: "/:path+", permanent: true },
      ]),
      {
        source: "/localized" + localized + "/:path*",
        destination: "/:locale/:path*",
        permanent: true,
      },
      ...["", localized].flatMap((prefix) => {
        const target = prefix ? "/:locale" : "";
        return [
          {
            source: prefix + "/home",
            destination: target || "/",
            permanent: true,
          },
          {
            source: prefix + "/blog/:path*",
            destination: target + "/writing/:path*",
            permanent: true,
          },
          ...["bytwise", "ungarov-academy"].map((slug) => ({
            source: prefix + "/projects/" + slug,
            destination: target + "/ventures#" + slug,
            permanent: true,
          })),
        ];
      }),
    ];
  },
};
export default config;
