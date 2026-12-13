import { ClerkProvider, SignOutButton } from "@clerk/nextjs";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, LockKeyhole, LogOut } from "lucide-react";
import { Button } from "../components/ui/button";
import { authPath, authenticationAvailable } from "../lib/auth-config";
import { clerkLocalization } from "../lib/clerk-localization";
import { dictionaries } from "../lib/i18n";
import { localizedPath } from "../lib/routes";
import { requestLocale } from "../lib/request-locale";
import "./components/public-interior.css";

export async function ForbiddenScreen({
  showSignOut = false,
}: {
  showSignOut?: boolean;
}) {
  const locale = await requestLocale();
  const d = dictionaries[locale];

  return (
    <section className="wrap system-page interior-state">
      <div className="state-panel">
        <div className="state-art" aria-hidden="true">
          <Image
            src="/art/security.webp"
            fill
            alt=""
            sizes="(max-width: 650px) 88vw, 36vw"
          />
        </div>
        <span className="state-icon">
          <LockKeyhole size={22} aria-hidden="true" />
        </span>
        <p className="eyebrow">403 / {d.private}</p>
        <h1>{d.denied}</h1>
        <p>{d.deniedText}</p>
        <div className="actions">
          <Button asChild>
            <Link href={localizedPath(locale)}>
              <ArrowLeft size={16} aria-hidden="true" />
              {d.backHome}
            </Link>
          </Button>
          {showSignOut && authenticationAvailable() && (
            <ClerkProvider dynamic localization={clerkLocalization(locale)}>
              <SignOutButton redirectUrl={authPath("/sign-in", locale)}>
                <Button variant="outline">
                  <LogOut size={16} aria-hidden="true" />
                  {d.signOut}
                </Button>
              </SignOutButton>
            </ClerkProvider>
          )}
        </div>
      </div>
    </section>
  );
}

export default function Forbidden() {
  return <ForbiddenScreen showSignOut />;
}
