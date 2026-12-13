import { TooltipProvider } from "../../components/ui/tooltip";
import { dictionaries } from "../../lib/i18n";
import { requestLocale } from "../../lib/request-locale";
import Language from "../language";
import Theme from "../theme";
import "./sign-in.css";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await requestLocale();
  return (
    <main id="main" className="min-h-dvh pb-6">
      <div className="wrap flex items-center justify-end gap-1 pt-3">
        <Language locale={locale} />
        <TooltipProvider>
          <Theme label={dictionaries[locale].theme} />
        </TooltipProvider>
      </div>
      {children}
    </main>
  );
}
