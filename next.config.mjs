const config = {
  poweredByHeader: false,
  images: { qualities: [75, 90, 94] },
  experimental: { authInterrupts: true },
  htmlLimitedBots: /.*/,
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
          {
            key: "Content-Security-Policy",
            value:
              "base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self' https://*.clerk.accounts.dev https://*.clerk.com",
          },
        ],
      },
    ];
  },
  async redirects() {
    const localized = "/:locale(uz|ru|ky)";
    return [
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
