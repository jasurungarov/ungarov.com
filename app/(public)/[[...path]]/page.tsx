import { publicRoute } from "../../../lib/routes";
import { pageMetadata } from "../../../lib/seo";
import PublicPage from "../../components/public-page";

export const dynamic = "force-dynamic";
type Props = {
  params: Promise<{ path?: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props) {
  const { locale, path } = publicRoute((await params).path);
  return pageMetadata(locale, path);
}

export default async function Page({ params, searchParams }: Props) {
  const route = publicRoute((await params).path);
  return <PublicPage {...route} query={await searchParams} />;
}
