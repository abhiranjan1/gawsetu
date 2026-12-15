"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";

function setLocaleCookie(locale: "hi" | "en") {
  document.cookie = `gs_locale=${locale};path=/;max-age=31536000`;
  window.location.reload();
}

export function AppHeader() {
  const locale = useLocale();
  const t = useTranslations("app");

  return (
    <header className="sticky top-0 z-[9] flex items-center justify-between bg-[var(--hd)] px-4 py-3 pt-[calc(env(safe-area-inset-top,0px)+12px)]">
      <Link href="/home" className="flex items-center gap-2 no-underline">
        <span className="text-2xl leading-none">🌿</span>
        <span className="text-lg font-bold leading-none text-[var(--hdInk)]">
          {t("name")}
        </span>
      </Link>
      <button
        onClick={() => setLocaleCookie(locale === "hi" ? "en" : "hi")}
        aria-label={locale === "hi" ? "Switch to English" : "हिंदी में बदलें"}
        className="flex h-11 min-h-0 w-11 flex-none items-center justify-center rounded-xl border-0 bg-[var(--hdBtn)] p-0 text-sm font-bold text-[var(--hdInk)]"
      >
        {locale === "hi" ? "EN" : "हिं"}
      </button>
    </header>
  );
}
