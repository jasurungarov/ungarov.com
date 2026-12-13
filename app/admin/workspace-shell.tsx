"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, Menu, PanelsTopLeft, X } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../../components/ui/breadcrumb";
import { Button } from "../../components/ui/button";
import { NativeSelect } from "../../components/ui/native-select";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "../../components/ui/sheet";
import { dictionaries } from "../../lib/i18n";
import { localizedPath, locales, type Locale } from "../../lib/routes";
import { WorkspaceTheme } from "./control";
import { workspaceCopy } from "./workspace-copy";

type WorkspaceShellProps = {
  locale: Locale;
  pageTitle: string;
  userMenu: ReactNode;
  signOut: ReactNode;
  navigation: (close: () => void) => ReactNode;
  children: ReactNode;
  busy: boolean;
};

export function WorkspaceShell({
  locale,
  pageTitle,
  userMenu,
  signOut,
  navigation,
  children,
  busy,
}: WorkspaceShellProps) {
  const d = dictionaries[locale];
  const copy = workspaceCopy[locale];
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 961px)");
    const dismiss = () => {
      if (desktop.matches) setOpen(false);
    };
    desktop.addEventListener("change", dismiss);
    return () => desktop.removeEventListener("change", dismiss);
  }, []);

  const viewSite = (
    <Button
      asChild
      variant="ghost"
      className="admin-website justify-start px-2"
    >
      <Link href={localizedPath(locale)}>
        {d.viewSite}
        <ArrowUpRight size={16} aria-hidden="true" />
      </Link>
    </Button>
  );
  const sidebarContent = (
    <>
      {navigation(() => setOpen(false))}
      <div className="mt-4 grid min-w-0 gap-2 border-t border-border pt-3">
        <label className="flex min-w-0 items-center justify-between gap-2 ps-2 text-sm text-muted-foreground">
          {d.language}
          <NativeSelect
            value={locale}
            disabled={busy}
            className="text-sm font-semibold"
            onChange={(event) => {
              // Refresh the root language and skip link. The workspace's
              // beforeunload handler protects unsaved changes on navigation.
              window.location.assign("/admin?lang=" + event.target.value);
            }}
          >
            {locales.map((language) => (
              <option value={language} key={language}>
                {language.toUpperCase()}
              </option>
            ))}
          </NativeSelect>
        </label>
        <div className="min-[961px]:hidden">{viewSite}</div>
        {signOut}
      </div>
    </>
  );
  return (
    <>
      <header className="admin-topbar">
        <div className="wrap admin-bar-inner">
          <div className="flex min-w-0 items-center gap-1 min-[961px]:gap-3">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="workspace-mobile-toggle min-[961px]:hidden"
                  aria-label={copy.navigation}
                >
                  <Menu size={21} aria-hidden="true" />
                </Button>
              </SheetTrigger>
              <SheetContent
                className="workspace-mobile-nav"
                aria-describedby={undefined}
              >
                <div className="mb-3 flex items-center justify-between gap-2 ps-2">
                  <SheetTitle className="text-lg font-semibold">
                    {d.admin}
                  </SheetTitle>
                  <SheetClose asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={copy.close}
                    >
                      <X size={18} aria-hidden="true" />
                    </Button>
                  </SheetClose>
                </div>
                {sidebarContent}
              </SheetContent>
            </Sheet>
            <span className="admin-brand-tag hidden size-10 place-items-center rounded-xl text-primary min-[961px]:grid">
              <PanelsTopLeft size={20} aria-hidden="true" />
            </span>
            <h1 className="whitespace-nowrap font-display text-lg font-bold tracking-tight min-[961px]:text-xl">
              Ungarov<span className="text-primary">.uz</span>
              <span className="sr-only"> · {d.admin}</span>
            </h1>
          </div>
          <Breadcrumb
            className="hidden min-w-0 min-[961px]:block"
            aria-label={d.admin}
          >
            <BreadcrumbList className="text-[13px]">
              <BreadcrumbItem>{d.admin}</BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{pageTitle}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <div className="flex shrink-0 items-center justify-end min-[961px]:gap-2">
            <div className="hidden min-[961px]:block">{viewSite}</div>
            <WorkspaceTheme label={copy.theme} />
            <div className="admin-user-menu grid size-11 place-items-center">
              {userMenu}
            </div>
          </div>
        </div>
      </header>
      <div className="wrap workspace">
        <aside className="admin-sidebar hidden min-[961px]:block">
          <p className="mb-3 px-2 pt-2 text-xs font-semibold uppercase tracking-[0.08em]">
            {copy.content}
          </p>
          {sidebarContent}
        </aside>
        <div className="min-w-0 [overflow-wrap:anywhere]">{children}</div>
      </div>
    </>
  );
}
