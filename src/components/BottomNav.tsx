"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

const items = [
  { href: "/home", key: "home", emoji: "🏠" },
  { href: "/add", key: "add", emoji: "➕" },
  { href: "/mine", key: "mine", emoji: "🗂️" },
  { href: "/profile", key: "profile", emoji: "👤" },
] as const;

export function BottomNav() {
  const t = useTranslations("nav");
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-[8] flex border-t border-[var(--ln)] bg-[var(--cd)] pb-[env(safe-area-inset-bottom,0px)]">
      {items.map((item) => {
        const active = pathname?.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex min-h-[64px] flex-1 flex-col items-center justify-center gap-0.5 text-[13px] font-medium leading-tight no-underline ${
              active ? "text-[var(--pr)]" : "text-[var(--ink)]"
            }`}
          >
            <span className="text-2xl leading-none">{item.emoji}</span>
            {t(item.key)}
          </Link>
        );
      })}
    </nav>
  );
}
