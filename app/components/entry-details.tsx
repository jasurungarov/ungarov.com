import { Badge } from "../../components/ui/badge";
import { dictionaries } from "../../lib/i18n";
import { skillNames } from "../../lib/professional";
import type { Locale } from "../../lib/routes";
import type { Entry } from "../../lib/schema";
import { TechnologyIcon } from "./technology-icon";

export function Tags({ items, locale }: { items: string[]; locale?: Locale }) {
  return items.length ? (
    <ul className="tags mt-[1.125rem] flex flex-wrap gap-[7px]">
      {[...new Set(items)].map((t) => (
        <Badge
          key={t}
          variant="outline"
          asChild
          className="max-w-full gap-1.5 rounded-[5px] bg-background py-[3px] text-[0.6875rem] font-normal leading-[1.7] text-muted-foreground [overflow-wrap:anywhere] [&_svg]:size-[13px] [&_svg]:text-primary"
        >
          <li>
            <TechnologyIcon name={t} />
            {locale ? (skillNames[t]?.[locale] ?? t) : t}
          </li>
        </Badge>
      ))}
    </ul>
  ) : null;
}

export function TranslationNotice({
  entry,
  locale,
}: {
  entry?: Entry;
  locale: Locale;
}) {
  if (!entry || entry.locale === locale) return null;
  return <p className="translation-notice">{dictionaries[locale].fallback}</p>;
}
