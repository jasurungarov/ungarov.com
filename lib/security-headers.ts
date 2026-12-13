// Keep this module compatible with the Edge runtime. No provider hosts are
// necessary on public pages. Clerk mounts only in the account/workspace layouts.
export function documentPolicy(nonce: string, withClerk: boolean, dev: boolean) {
  const clerk = withClerk
    ? " https://clerk.ungarov.uz https://*.clerk.accounts.dev https://*.clerk.com"
    : "";
  const challenge = "https://challenges.cloudflare.com https://*.protect.clerk.com";
  return [
    "default-src 'self'",
    "base-uri 'none'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'" + clerk,
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}${clerk}${withClerk ? " " + challenge : ""}`,
    "script-src-attr 'none'",
    // Radix positioning, Next Image and Clerk rely on inline styles.
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self' data:",
    "img-src 'self' data: blob:" + (withClerk ? " https://img.clerk.com" : ""),
    "connect-src 'self'" + clerk +
      (withClerk ? " https://*.protect.clerk.com:* https://challenges.cloudflare.com" : "") +
      (dev ? " ws: wss:" : ""),
    "frame-src " + (withClerk ? challenge + clerk : "'none'"),
    "worker-src 'self' blob:",
    "manifest-src 'self'",
  ].join("; ");
}
