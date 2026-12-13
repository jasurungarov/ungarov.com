import { ClerkProvider, SignIn } from "@clerk/nextjs";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  CircleAlert,
  LockKeyhole,
  PanelsTopLeft,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { authPath, authenticationAvailable } from "@/lib/auth-config";
import { clerkLocalization } from "@/lib/clerk-localization";
import { dictionaries } from "@/lib/i18n";
import { isLocale, localizedPath, type Locale } from "@/lib/routes";

type SignInPageProps = { searchParams: Promise<{ lang?: string }> };

const unavailable: Record<Locale, string> = {
  en: "Sign-in is currently unavailable.",
  uz: "Hozir tizimga kirib bo‘lmaydi.",
  ru: "Вход сейчас недоступен.",
  ky: "Учурда кирүү мүмкүн эмес.",
};

export async function generateMetadata({
  searchParams,
}: SignInPageProps): Promise<Metadata> {
  const lang = (await searchParams).lang ?? "en";
  const locale = isLocale(lang) ? lang : "en";
  return {
    title: dictionaries[locale].signIn,
    robots: { index: false, follow: false },
  };
}

export default async function Page({ searchParams }: SignInPageProps) {
  const lang = (await searchParams).lang ?? "en";
  const locale = isLocale(lang) ? lang : "en";
  const d = dictionaries[locale];
  const [title, emphasis] = d.authTitle.split("\n");

  return (
    <section className="wrap signature-auth">
      <div className="signature-auth-intro">
        <div className="auth-brand">
          <span>
            <PanelsTopLeft size={18} aria-hidden="true" />
          </span>
          <strong>Ungarov.uz</strong>
        </div>
        <p className="auth-kicker">
          <ShieldCheck size={17} aria-hidden="true" />
          {d.private}
        </p>
        <h1>
          {title} <em>{emphasis}</em>
        </h1>
        <p className="auth-summary">{d.authIntro}</p>
        <Button asChild variant="ghost" className="auth-return">
          <Link href={localizedPath(locale)}>
            <ArrowLeft size={16} aria-hidden="true" />
            {d.backHome}
          </Link>
        </Button>
        <div className="auth-art" aria-hidden="true">
          <Image
            src="/art/security.webp"
            alt=""
            fill
            sizes="(max-width: 820px) 76vw, 45vw"
          />
        </div>
      </div>
      <div className="signature-auth-widget">
        <span className="auth-widget-icon">
          <LockKeyhole size={24} aria-hidden="true" />
        </span>
        {authenticationAvailable() ? (
          <ClerkProvider dynamic localization={clerkLocalization(locale)}>
            <SignIn
              routing="path"
              path="/sign-in"
              forceRedirectUrl={authPath("/admin", locale)}
              appearance={{
                variables: {
                  colorPrimary: "var(--primary)",
                  colorPrimaryForeground: "var(--primary-foreground)",
                  colorBackground: "var(--surface)",
                  colorForeground: "var(--foreground)",
                  colorMutedForeground: "var(--muted-foreground)",
                  colorInput: "var(--background)",
                  colorInputForeground: "var(--foreground)",
                  colorBorder: "var(--border)",
                  colorDanger: "var(--danger)",
                  borderRadius: "var(--radius)",
                  fontFamily: '"Inter Variable", sans-serif',
                },
                elements: {
                  rootBox: { width: "100%" },
                  cardBox: {
                    width: "100%",
                    boxShadow: "none",
                    border: "1px solid var(--border)",
                  },
                  card: { boxShadow: "none", width: "100%" },
                  footerAction: { display: "none" },
                },
              }}
            />
          </ClerkProvider>
        ) : (
          <div className="auth-unavailable">
            <h2>{d.signIn}</h2>
            <div role="status">
              <CircleAlert size={17} aria-hidden="true" />
              <p>{unavailable[locale]}</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
