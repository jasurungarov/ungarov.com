import { requestLocale } from "../../lib/request-locale";
import { SiteFooter } from "../components/site-footer";
import Navigation from "../navigation";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await requestLocale();
  return (
    <>
      <Navigation locale={locale} />
      <main id="main">{children}</main>
      <SiteFooter locale={locale} />
    </>
  );
}
