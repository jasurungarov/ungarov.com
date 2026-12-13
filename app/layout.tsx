import type { Metadata } from "next";
import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/space-grotesk/wght.css";
import "./globals.css";
import "./signature-shell.css";
import { profession } from "../lib/professional";
import { origin } from "../lib/seo";
import { dictionaries } from "../lib/i18n";
import { requestLocale, requestNonce } from "../lib/request-locale";
export const metadata: Metadata = {
  metadataBase: new URL(origin),
  ...(process.env.VERCEL_ENV === "preview" && {
    robots: {index: false, follow: false},
  }),
  title: {
    default: "Jasur Ungarov — " + profession.role.en,
    template: "%s | Jasur Ungarov",
  },
  description: profession.summary.en,
  openGraph: {
    type: "website",
    siteName: "Jasur Ungarov",
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image" },
};
const themeScript = `try{document.documentElement.dataset.theme=localStorage.getItem('theme')==='light'?'light':'dark'}catch{document.documentElement.dataset.theme='dark'}`;
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await requestLocale();
  const d = dictionaries[locale];
  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <script
          nonce={await requestNonce()}
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: themeScript }}
        />
      </head>
      <body id="top">
        <a className="skip" href="#main">
          {d.skip}
        </a>
        {children}
      </body>
    </html>
  );
}
