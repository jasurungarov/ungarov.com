"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useSearchParams } from "next/navigation";
import { ArrowLeft, CircleAlert, RotateCcw } from "lucide-react";
import { Button } from "../components/ui/button";
import { dictionaries } from "../lib/i18n";
import { localeFromPath, localizedPath } from "../lib/routes";
import "./components/public-interior.css";
export default function ErrorPage({ reset }: { reset: () => void }) {
  const locale = localeFromPath(usePathname(), useSearchParams().get("lang"));
  const d = dictionaries[locale];
  return (
    <section className="wrap system-page interior-state">
      <div className="state-panel">
        <div className="state-art" aria-hidden="true">
          <Image
            src="/art/engineering.webp"
            fill
            alt=""
            sizes="(max-width: 650px) 88vw, 36vw"
          />
        </div>
        <span className="state-icon">
          <CircleAlert size={22} aria-hidden="true" />
        </span>
        <p className="eyebrow">UNGAROV.UZ</p>
        <h1>{d.error}</h1>
        <p>{d.errorText}</p>
        <div className="actions">
          <Button type="button" onClick={reset}>
            <RotateCcw size={16} aria-hidden="true" />
            {d.retry}
          </Button>
          <Button asChild variant="outline">
            <Link href={localizedPath(locale)}>
              <ArrowLeft size={16} aria-hidden="true" />
              {d.backHome}
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
