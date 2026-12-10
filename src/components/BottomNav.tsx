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
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={`flex min-h-[60px] flex-1 flex-col items-center justify-center text-sm leading-tight no-underline ${
            pathname?.startsWith(item.href) ? "text-[var(--pr)]" : "text-[var(--ink)]"
          }`}
        >
          <span>{item.emoji}</span>
          {t(item.key)}
        </Link>
      ))}
    </nav>
  );
}
