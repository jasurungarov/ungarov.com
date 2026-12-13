import Link from "next/link";
import { ArrowRight, ArrowUp, ArrowUpRight, Mail, MapPin } from "lucide-react";
import { dictionaries, navPaths } from "../../lib/i18n";
import { contact } from "../../lib/professional";
import { localizedPath, type Locale } from "../../lib/routes";
import { TechnologyIcon } from "./technology-icon";
import { Wordmark } from "./wordmark";

export function SiteFooter({ locale }: { locale: Locale }) {
  const d = dictionaries[locale];
  const home = localizedPath(locale);
  const links = navPaths.map((path, index) => (
    <Link key={path} href={localizedPath(locale, "/" + path)}>
      {d.nav[index]}
    </Link>
  ));
  const email = d.email + " · " + contact.email;

  return (
    <footer className="site-footer shell-footer">
      <div className="wrap shell-footer-content">
        <div className="shell-footer-brand">
          <Link className="shell-brand-link" href={home}>
            <Wordmark />
          </Link>
          <p>{d.role}</p>
          <p className="shell-footer-location">
            <MapPin size={15} aria-hidden="true" />
            {d.location}
          </p>
          <div className="shell-footer-socials">
            <a href={contact.github} aria-label="GitHub" title="GitHub">
              <TechnologyIcon name="GitHub" monochrome />
            </a>
            <a href={contact.telegram} aria-label="Telegram" title="Telegram">
              <TechnologyIcon name="Telegram" monochrome />
            </a>
            <a
              href={"mailto:" + contact.email}
              aria-label={email}
              title={email}
            >
              <Mail size={18} aria-hidden="true" />
            </a>
          </div>
        </div>
        <nav className="shell-footer-column" aria-labelledby="footer-nav">
          <h2 id="footer-nav">{d.footerNavigation}</h2>
          <Link href={home}>{d.home}</Link>
          {links.slice(0, 3)}
        </nav>
        <nav
          className="shell-footer-column"
          aria-labelledby="footer-professional"
        >
          <h2 id="footer-professional">{d.professional}</h2>
          {links.slice(3, 7)}
        </nav>
        <div className="shell-footer-column shell-footer-businesses">
          <h2>{d.businesses}</h2>
          <a href="https://bytwise.asia">
            Bytwise Agency <ArrowUpRight size={15} aria-hidden="true" />
          </a>
          <a href="https://ungarovacademy.uz">
            Ungarov Academy <ArrowUpRight size={15} aria-hidden="true" />
          </a>
          <Link
            className="shell-footer-contact"
            href={localizedPath(locale, "/contact")}
          >
            {d.nav[7]} <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
      <div className="wrap shell-footer-bottom">
        <span>© {new Date().getUTCFullYear()} Jasur Ungarov</span>
        <span className="shell-footer-domain">UNGAROV.UZ</span>
        <a href="#top">
          {d.top} <ArrowUp size={16} aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}
