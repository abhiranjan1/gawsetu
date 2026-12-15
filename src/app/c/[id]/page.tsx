"use client";

import { Suspense, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useLocale } from "next-intl";
import { AppHeader } from "@/components/AppHeader";
import { BottomNav } from "@/components/BottomNav";
import { ListingCard } from "@/components/ListingCard";
import { useCategories } from "@/lib/categories";
import { useUserLocation } from "@/lib/useUserLocation";
import { useNearbyListings } from "@/lib/useNearbyListings";
import { VILLAGES } from "@/lib/villages";

const RADIUS_OPTIONS = [5, 10, 25, 50];

export default function CategoryResultsPage() {
  return (
    <Suspense fallback={null}>
      <CategoryResults />
    </Suspense>
  );
}

function CategoryResults() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const locale = useLocale();
  const { categories, loading: categoriesLoading } = useCategories();
  const { location, villageId, chooseVillage, useMyLocation, gpsError } = useUserLocation();

  const initialRadius = Number(searchParams.get("r")) || 10;
  const [radiusKm, setRadiusKm] = useState(initialRadius);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [homeServiceOnly, setHomeServiceOnly] = useState(false);

  const category = categories.find((c) => c.id === id);
  const subCategories = categories.filter((c) => c.parentId === id);

  const { listings, loading } = useNearbyListings(location, radiusKm, id, {
    availableOnly,
    homeServiceOnly,
  });

  function nextRadius() {
    const bigger = RADIUS_OPTIONS.find((r) => r > radiusKm);
    setRadiusKm(bigger ?? 50);
  }

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-[560px] p-[14px]">
        {categoriesLoading && <p className="text-[var(--mu)]">…</p>}
        {!categoriesLoading && !category && <p className="text-[var(--mu)]">Category not found.</p>}

        {category && (
          <>
            <h2 className="flex items-center gap-2 text-xl font-semibold">
              <span className="text-2xl">{category.icon}</span>
              {locale === "hi" ? category.nameHi : category.nameEn}
            </h2>

            {subCategories.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {subCategories.map((sc) => (
                  <button
                    key={sc.id}
                    onClick={() => router.push(`/c/${sc.id}?r=${radiusKm}`)}
                    className="rounded-full bg-[var(--ch)] px-4 py-2 text-sm"
                  >
                    {locale === "hi" ? sc.nameHi : sc.nameEn}
                  </button>
                ))}
              </div>
            )}

            <div className="mt-3 flex items-center gap-2 text-sm">
              <select value={villageId} onChange={(e) => chooseVillage(e.target.value)} className="flex-1">
                {VILLAGES.map((v) => (
                  <option key={v.id} value={v.id}>
                    {locale === "hi" ? v.nameHi : v.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {RADIUS_OPTIONS.map((r) => (
                <button
                  key={r}
                  onClick={() => setRadiusKm(r)}
                  className={`rounded-full px-4 py-2 text-sm ${
                    r === radiusKm ? "bg-[var(--pr)] text-[var(--pi)]" : "bg-[var(--ch)]"
                  }`}
                >
                  {r} km
                </button>
              ))}
              <button onClick={useMyLocation} className="rounded-full bg-[var(--ch)] px-4 py-2 text-sm">
                📍 My location
              </button>
            </div>
            {gpsError && <p className="mt-1 text-xs text-red-600">{gpsError}</p>}

            <div className="mt-2 flex flex-wrap gap-2">
              <button
                onClick={() => setAvailableOnly((v) => !v)}
                className={`rounded-full px-4 py-2 text-sm ${availableOnly ? "bg-[var(--pr)] text-[var(--pi)]" : "bg-[var(--ch)]"}`}
              >
                Available today
              </button>
              <button
                onClick={() => setHomeServiceOnly((v) => !v)}
                className={`rounded-full px-4 py-2 text-sm ${homeServiceOnly ? "bg-[var(--pr)] text-[var(--pi)]" : "bg-[var(--ch)]"}`}
              >
                Home service
              </button>
            </div>

            {loading && <p className="mt-4 text-[var(--mu)]">…</p>}

            {!loading && listings.length === 0 && (
              <div className="mt-4 rounded-xl border border-[var(--ln)] bg-[var(--cd)] p-3">
                <p>No one found within this distance.</p>
                <button onClick={nextRadius} className="mt-2 w-full bg-[var(--pr)] font-semibold text-[var(--pi)]">
                  Try a larger distance
                </button>
              </div>
            )}

            {listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} category={category} />
            ))}
          </>
        )}
      </main>
      <BottomNav />
    </>
  );
}
