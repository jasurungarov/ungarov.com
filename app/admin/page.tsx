import { ClerkProvider, SignOutButton, UserButton } from "@clerk/nextjs";
import type { Metadata } from "next";
import Link from "next/link";
import { LogOut, RefreshCcw } from "lucide-react";
import { forbidden, redirect } from "next/navigation";
import { Suspense } from "react";
import { Button } from "../../components/ui/button";
import { authenticatedUser } from "../../lib/auth";
import { authPath, isAdminUser } from "../../lib/auth-config";
import { clerkLocalization } from "../../lib/clerk-localization";
import { defaults } from "../../lib/content";
import { dictionaries } from "../../lib/i18n";
import { revision } from "../../lib/mutations";
import { isLocale, localizedPath, type Locale } from "../../lib/routes";
import { readEntries } from "../../lib/store";
import Workspace from "./workspace";
import { Skeleton } from "../../components/ui/skeleton";

export const dynamic = "force-dynamic";
type AdminPageProps = { searchParams: Promise<{ lang?: string }> };

export async function generateMetadata({
  searchParams,
}: AdminPageProps): Promise<Metadata> {
  const lang = (await searchParams).lang ?? "en";
  const locale = isLocale(lang) ? lang : "en";
  return {
    title: dictionaries[locale].admin,
    robots: { index: false, follow: false },
  };
}

export default async function Admin({ searchParams }: AdminPageProps) {
  const lang = (await searchParams).lang ?? "en";
  const locale = isLocale(lang) ? lang : "en";
  const userId = await authenticatedUser();
  if (!userId) redirect(authPath("/sign-in", locale));
  if (!isAdminUser(userId)) forbidden();

  return (
    <Suspense fallback={<AdminLoading locale={locale} />}>
      <AdminContent locale={locale} />
    </Suspense>
  );
}

function AdminLoading({ locale }: { locale: Locale }) {
  return (
    <section className="wrap system-page" role="status" aria-busy="true">
      <p className="eyebrow">UNGAROV.UZ</p>
      <p>{dictionaries[locale].loading}</p>
      <div className="grid max-w-xl grid-cols-3 gap-3">
        <Skeleton className="col-span-3 h-14" />
        <Skeleton className="h-24" />
        <Skeleton className="h-24" />
        <Skeleton className="h-24" />
      </div>
    </section>
  );
}

async function AdminContent({ locale }: { locale: Locale }) {
  const d = dictionaries[locale];
  let entries;
  try {
    entries = await readEntries();
  } catch {
    return (
      <section className="wrap system-page">
        <p className="eyebrow">{d.admin}</p>
        <h1>{d.error}</h1>
        <p>{d.unavailable}</p>
        <Button asChild>
          <Link href={authPath("/admin", locale)}>
            <RefreshCcw size={16} aria-hidden="true" />
            {d.retry}
          </Link>
        </Button>
      </section>
    );
  }

  const records = entries.map((entry) => ({
    ...entry,
    revision: revision(entry),
  }));
  return (
    <ClerkProvider
      dynamic
      localization={clerkLocalization(locale)}
      afterSignOutUrl={localizedPath(locale)}
    >
      <Workspace
        key={locale}
        userMenu={
          <UserButton
            appearance={{
              elements: {
                userButtonTrigger: {
                  width: "44px",
                  height: "44px",
                  justifyContent: "center",
                },
                avatarBox: { width: "34px", height: "34px" },
                userButtonPopoverCard: { maxWidth: "calc(100vw - 1rem)" },
              },
            }}
          />
        }
        signOut={
          <SignOutButton redirectUrl={localizedPath(locale)}>
            <Button
              type="button"
              variant="ghost"
              className="w-full justify-start px-2"
            >
              <LogOut size={16} aria-hidden="true" />
              {d.signOut}
            </Button>
          </SignOutButton>
        }
        entries={records}
        defaults={defaults(locale)}
        locale={locale}
      />
    </ClerkProvider>
  );
}
