"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useAuth } from "@/components/AuthProvider";
import { BottomNav } from "@/components/BottomNav";
import { useCategories } from "@/lib/categories";

export default function HomePage() {
  const t = useTranslations("app");
  const locale = useLocale();
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const { categories, loading: categoriesLoading } = useCategories();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  if (loading || !user) return null;

  return (
    <>
      <main className="mx-auto max-w-[560px] p-[14px]">
        <p className="text-[var(--mu)]">{t("tagline")}</p>

        <div className="mt-4 grid grid-cols-3 gap-[10px]">
          {categoriesLoading && (
            <p className="col-span-3 text-sm text-[var(--mu)]">…</p>
          )}
          {!categoriesLoading && categories.length === 0 && (
            <p className="col-span-3 text-sm text-[var(--mu)]">
              No categories yet — run{" "}
              <code>node scripts/seed-categories.mjs</code> against your
              Firebase project (see README).
            </p>
          )}
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/c/${c.id}`}
              className="flex h-auto flex-col items-center gap-[2px] rounded-xl border border-[var(--ln)] bg-[var(--cd)] p-3 text-center text-[15px] leading-tight text-[var(--ink)] no-underline"
            >
              <span className="text-3xl">{c.icon}</span>
              <span>{locale === "hi" ? c.nameHi : c.nameEn}</span>
              <small className="text-[var(--mu)]">
                {locale === "hi" ? c.nameEn : c.nameHi}
              </small>
            </Link>
          ))}
        </div>

        <p className="mt-6 text-sm text-[var(--mu)]">
          Radius search, voice search and results come in Stage 4 — tapping a
          category for now just shows its name and sub-categories.
        </p>
        <button onClick={logout} className="mt-6">
          Log out
        </button>
      </main>
      <BottomNav />
    </>
  );
}
