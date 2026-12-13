import { ArrowUpRight } from "lucide-react";
import { Button } from "../../components/ui/button";
import { contact } from "../../lib/professional";
import { type Locale } from "../../lib/routes";
import { TechnologyIcon } from "./technology-icon";
import "./repository-callout.css";

const copy = {
  en: [
    "Explore more projects, experiments, and open-source work on my GitHub profile.",
    "View all repositories",
  ],
  uz: [
    "Boshqa loyihalarim, tajribalarim va ochiq kodli ishlanmalarim bilan GitHub profilim orqali tanishishingiz mumkin.",
    "Barcha repozitoriylarni ko‘rish",
  ],
  ru: [
    "В моём профиле на GitHub вы найдёте другие проекты, эксперименты и разработки с открытым исходным кодом.",
    "Посмотреть все репозитории",
  ],
  ky: [
    "Башка долбоорлорумду, эксперименттеримди жана ачык коддуу иштеп чыгууларымды GitHub профилимден көрө аласыз.",
    "Бардык репозиторийлерди көрүү",
  ],
} satisfies Record<Locale, [string, string]>;

export function RepositoryCallout({ locale }: { locale: Locale }) {
  const [description, label] = copy[locale];
  return (
    <div className="repository-callout">
      <p>{description}</p>
      <Button asChild variant="outline">
        <a href={contact.github + "?tab=repositories"}>
          <TechnologyIcon name="GitHub" monochrome />
          {label}
          <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </Button>
    </div>
  );
}
