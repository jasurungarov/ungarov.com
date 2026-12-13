import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Compass } from "lucide-react";
import { Button } from "../../components/ui/button";
import { dictionaries } from "../../lib/i18n";
import { localizedPath } from "../../lib/routes";
import { requestLocale } from "../../lib/request-locale";
import "../components/public-interior.css";
export default async function NotFound() {
  const locale = await requestLocale();
  const d = dictionaries[locale];
  return (
    <section className="wrap system-page interior-state" lang={locale}>
      <div className="state-panel">
        <div className="state-art" aria-hidden="true">
          <Image
            src="/art/hero.webp"
            fill
            alt=""
            sizes="(max-width: 650px) 88vw, 36vw"
          />
        </div>
        <span className="state-icon">
          <Compass size={22} aria-hidden="true" />
        </span>
        <p className="eyebrow">404 / UNGAROV.UZ</p>
        <h1>{d.notFound}</h1>
        <p>{d.notFoundText}</p>
        <div className="actions">
          <Button asChild>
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
