"use client";

import { Globe2, ChevronDown } from "lucide-react";
import { usePathname } from "next/navigation";
import { dictionaries } from "../lib/i18n";
import {
  locales,
  localizedPath,
  usesLocaleQuery,
  type Locale,
} from "../lib/routes";

export default function Language({ locale }: { locale: Locale }) {
  const path = usePathname();
  const suffix = locale === "en" ? path : path.slice(locale.length + 1);
  return (
    <div className="shell-locale">
      <Globe2 className="shell-locale-globe" aria-hidden="true" size={15} />
      <select
        aria-label={dictionaries[locale].language}
        value={locale}
        onChange={(event) => {
          const next = event.target.value as Locale;
          const privateRoute = usesLocaleQuery(path);
          const params = new URLSearchParams(window.location.search);
          if (privateRoute) params.set("lang", next);
          const query = params.toString();
          window.location.assign(
            (privateRoute ? path : localizedPath(next, suffix)) +
              (query ? `?${query}` : "") +
              window.location.hash,
          );
        }}
      >
        {locales.map((language) => (
          <option key={language} value={language}>
            {language.toUpperCase()}
          </option>
        ))}
      </select>
      <ChevronDown
        className="shell-locale-arrow"
        aria-hidden="true"
        size={13}
      />
    </div>
  );
}
