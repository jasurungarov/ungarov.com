"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  ChevronDown,
  ChevronRight,
  CodeXml,
  FileText,
  GraduationCap,
  House,
  Layers,
  LayoutGrid,
  Mail,
  Newspaper,
  UserRound,
  X,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "../components/ui/sheet";
import { Button } from "../components/ui/button";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "../components/ui/navigation-menu";
import { TooltipProvider } from "../components/ui/tooltip";
import { dictionaries, navPaths } from "../lib/i18n";
import { localizedPath, type Locale } from "../lib/routes";
import Theme from "./theme";
import Language from "./language";
import { Wordmark } from "./components/wordmark";

const primary = [0, 1, 2, 5];
const secondary = [3, 4, 6];
const icons = [
  UserRound,
  CodeXml,
  Layers,
  BriefcaseBusiness,
  GraduationCap,
  Newspaper,
  FileText,
  Mail,
];

export default function Navigation({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const d = dictionaries[locale];
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 12);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const pages: NavigationPage[] = navPaths.map((path, index) => {
    const href = localizedPath(locale, "/" + path);
    return {
      href,
      label: d.nav[index],
      Icon: icons[index],
      current:
        pathname === href
          ? "page"
          : pathname.startsWith(href + "/")
            ? "location"
            : undefined,
    };
  });

  return (
    <>
      <header
        className="site-header signature-header"
        data-scrolled={scrolled || undefined}
      >
        <TooltipProvider delayDuration={350}>
          <nav className="wrap shell-navigation" aria-label={d.explore}>
            <Link href={localizedPath(locale)} className="shell-brand-link">
              <Wordmark />
            </Link>
            <NavigationMenu asChild>
              <div className="shell-primary">
                <NavigationMenuList className="shell-primary-list">
                  {primary.map((index) => (
                    <NavigationMenuItem key={navPaths[index]}>
                      <NavigationMenuLink
                        asChild
                        active={pages[index].current === "page"}
                      >
                        <Link
                          href={pages[index].href}
                          data-shell-link
                          aria-current={pages[index].current}
                        >
                          {pages[index].label}
                        </Link>
                      </NavigationMenuLink>
                    </NavigationMenuItem>
                  ))}
                  <NavigationMenuItem>
                    <DropdownMenu key={pathname} modal={false}>
                      <DropdownMenuTrigger
                        className="shell-more"
                        data-active={
                          secondary.some((index) => pages[index].current) ||
                          undefined
                        }
                      >
                        {d.explore}
                        <ChevronDown aria-hidden="true" size={15} />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {secondary.map((index) => {
                          const { Icon, href, current, label } = pages[index];
                          return (
                            <DropdownMenuItem asChild key={navPaths[index]}>
                              <Link href={href} aria-current={current}>
                                <Icon size={17} aria-hidden="true" />
                                {label}
                                {current && (
                                  <ChevronRight
                                    className="shell-dropdown-tail"
                                    aria-hidden="true"
                                    size={15}
                                  />
                                )}
                              </Link>
                            </DropdownMenuItem>
                          );
                        })}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </NavigationMenuItem>
                </NavigationMenuList>
              </div>
            </NavigationMenu>
            <div className="shell-controls">
              <Language locale={locale} />
              <Theme label={d.theme} />
              <Button asChild className="shell-contact">
                <Link href={pages[7].href} aria-current={pages[7].current}>
                  {pages[7].label}
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </nav>
        </TooltipProvider>
      </header>
      <MobileNavigation
        key={pathname}
        locale={locale}
        pages={pages}
        homeActive={pathname === localizedPath(locale)}
      />
    </>
  );
}

type NavigationPage = {
  href: string;
  label: string;
  Icon: typeof House;
  current?: "location" | "page";
};

function MobileNavigation({
  locale,
  pages,
  homeActive,
}: {
  locale: Locale;
  pages: NavigationPage[];
  homeActive: boolean;
}) {
  const d = dictionaries[locale];
  const home: NavigationPage = {
    href: localizedPath(locale),
    Icon: House,
    label: d.home,
    current: homeActive ? "page" : undefined,
  };
  const more = pages.slice(3);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 960px)");
    // The dialog is portalled outside the dock, so CSS alone cannot close it.
    const closeOnDesktop = () => {
      if (!mobile.matches) setOpen(false);
    };
    // Browsers may scroll only the caret into view, leaving the field behind the dock.
    const revealField = ({ target }: FocusEvent) => {
      if (
        mobile.matches &&
        target instanceof HTMLElement &&
        target.matches("main :is(input, textarea, select)")
      ) {
        target.scrollIntoView({ block: "nearest", behavior: "instant" });
      }
    };
    mobile.addEventListener("change", closeOnDesktop);
    document.addEventListener("focusin", revealField);
    return () => {
      mobile.removeEventListener("change", closeOnDesktop);
      document.removeEventListener("focusin", revealField);
    };
  }, []);

  return (
    <nav className="shell-dock" aria-label={d.mainNavigation}>
      {[home, ...pages.slice(0, 3)].map(({ Icon, href, current }, index) => (
        <Link key={href} href={href} aria-current={current}>
          <Icon size={21} aria-hidden="true" />
          <span>{d.dock[index]}</span>
        </Link>
      ))}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          aria-current={
            more.some((page) => page.current) ? "location" : undefined
          }
        >
          <LayoutGrid size={21} aria-hidden="true" />
          <span>{d.dock[4]}</span>
        </SheetTrigger>
        <SheetContent className="shell-mobile-sheet">
          <div className="shell-sheet-top">
            <SheetTitle>{d.moreTitle}</SheetTitle>
            <SheetClose className="shell-icon" aria-label={d.close}>
              <X size={20} aria-hidden="true" />
            </SheetClose>
          </div>
          <SheetDescription className="sr-only">
            {d.moreDescription}
          </SheetDescription>
          <nav className="shell-sheet-links" aria-label={d.moreTitle}>
            {more.map(({ href, current, Icon, label }) => (
              <SheetClose asChild key={href}>
                <Link href={href} aria-current={current}>
                  <span>
                    <Icon aria-hidden="true" size={18} />
                  </span>
                  {label}
                  <ChevronRight aria-hidden="true" size={16} />
                </Link>
              </SheetClose>
            ))}
          </nav>
        </SheetContent>
      </Sheet>
    </nav>
  );
}
