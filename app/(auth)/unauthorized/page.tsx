import type { Metadata } from "next";
import { ForbiddenScreen } from "../../forbidden";
import { requestLocale } from "../../../lib/request-locale";
import { dictionaries } from "../../../lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: dictionaries[await requestLocale()].denied,
    robots: { index: false, follow: false },
  };
}

export default function UnauthorizedPage() {
  return <ForbiddenScreen />;
}
