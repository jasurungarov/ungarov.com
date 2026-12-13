import "server-only";
import { headers } from "next/headers";
import { isLocale, type Locale } from "./routes";

export async function requestLocale(): Promise<Locale> {
  const value = (await headers()).get("x-portfolio-locale") ?? "";
  return isLocale(value) ? value : "en";
}

export async function requestNonce() {
  return (await headers()).get("x-nonce") ?? undefined;
}
