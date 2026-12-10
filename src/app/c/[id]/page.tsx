"use client";

import { useParams } from "next/navigation";
import { useLocale } from "next-intl";
import { BottomNav } from "@/components/BottomNav";
import { useCategories } from "@/lib/categories";

export default function CategoryPage() {
  const { id } = useParams<{ id: string }>();
  const locale = useLocale();
  const { categories, loading } = useCategories();

  const category = categories.find((c) => c.id === id);
  const subCategories = categories.filter((c) => c.parentId === id);

  return (
    <>
      <main className="mx-auto max-w-[560px] p-[14px]">
        {loading && <p className="text-[var(--mu)]">…</p>}
        {!loading && !category && (
          <p className="text-[var(--mu)]">Category not found.</p>
        )}
        {category && (
          <>
            <h2 className="flex items-center gap-2 text-xl font-semibold">
              <span className="text-2xl">{category.icon}</span>
              {locale === "hi" ? category.nameHi : category.nameEn}
            </h2>

            {subCategories.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {subCategories.map((sc) => (
                  <a
                    key={sc.id}
                    href={`/c/${sc.id}`}
                    className="rounded-full bg-[var(--ch)] px-4 py-2 text-sm no-underline"
                  >
                    {locale === "hi" ? sc.nameHi : sc.nameEn}
                  </a>
                ))}
              </div>
            )}

            <p className="mt-6 text-sm text-[var(--mu)]">
              Nearby sellers in this category, sorted by distance, arrive with
              Stage 4 (radius + voice search).
            </p>
          </>
        )}
      </main>
      <BottomNav />
    </>
  );
}
