import { getRequestConfig } from "next-intl/server";
import { cookies } from "next/headers";

export const locales = ["hi", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "hi";

export default getRequestConfig(async () => {
  const cookieLocale = cookies().get("gs_locale")?.value;
  const locale = (locales as readonly string[]).includes(cookieLocale ?? "")
    ? (cookieLocale as Locale)
    : defaultLocale;

  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
  };
});
