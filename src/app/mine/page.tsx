"use client";

import Link from "next/link";
import { useLocale } from "next-intl";
import { useAuth } from "@/components/AuthProvider";
import { AppHeader } from "@/components/AppHeader";
import { BottomNav } from "@/components/BottomNav";
import { useCategories } from "@/lib/categories";
import {
  useMyListings,
  setAvailableToday,
  setListingStatus,
  confirmStillActive,
} from "@/lib/listings";

export default function MyBusinessPage() {
  const { user } = useAuth();
  const locale = useLocale();
  const { listings, loading } = useMyListings(user?.uid);
  const { categories } = useCategories(false);

  if (!user) return null;

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-[560px] p-[14px]">
        <h2 className="text-xl font-semibold">My business</h2>

        {loading && <p className="mt-4 text-[var(--mu)]">…</p>}

        {!loading && listings.length === 0 && (
          <div className="mt-4">
            <p className="text-sm text-[var(--mu)]">
              You haven&apos;t listed a business yet.
            </p>
            <Link href="/add" className="mt-4 inline-block">
              <button className="bg-[var(--pr)] font-semibold text-[var(--pi)]">
                Add my business
              </button>
            </Link>
          </div>
        )}

        {listings.map((listing) => {
          const category = categories.find((c) => c.id === listing.categoryId);
          return (
            <div
              key={listing.id}
              className="mt-3 rounded-xl border border-[var(--ln)] bg-[var(--cd)] p-3"
            >
              <div className="flex items-center gap-2">
                <span className="text-2xl">{category?.icon ?? "❔"}</span>
                <div className="flex-1">
                  <b>{listing.businessName}</b>
                  {listing.verified && <span className="ml-1" title="Verified by admin">✅</span>}
                  <br />
                  <small className="text-[var(--mu)]">
                    {category ? (locale === "hi" ? category.nameHi : category.nameEn) : ""}
                    {listing.status === "paused" && " · paused"}
                  </small>
                </div>
              </div>

              {listing.needsReconfirmation && listing.status === "active" && (
                <div className="mt-3 rounded-lg bg-[var(--ac)]/20 p-2 text-sm">
                  <p>Still getting work on GaonSetu? Confirm you&apos;re active, or this listing will pause automatically.</p>
                  <button
                    onClick={() => confirmStillActive(listing.id)}
                    className="mt-2 bg-[var(--pr)] font-semibold text-[var(--pi)]"
                  >
                    Yes, still active
                  </button>
                </div>
              )}

              <div className="mt-3 flex gap-2">
                <button
                  className={`${listing.availableToday ? "bg-[var(--wa)] text-white" : ""}`}
                  onClick={() => setAvailableToday(listing.id, !listing.availableToday)}
                >
                  {listing.availableToday ? "✅ Available today" : "Mark available today"}
                </button>
                <button
                  onClick={() =>
                    setListingStatus(
                      listing.id,
                      listing.status === "active" ? "paused" : "active"
                    )
                  }
                >
                  {listing.status === "active" ? "Pause" : "Resume"}
                </button>
              </div>
            </div>
          );
        })}

        {!loading && listings.length > 0 && (
          <Link href="/add" className="mt-4 inline-block">
            <button>➕ Add another listing</button>
          </Link>
        )}
      </main>
      <BottomNav />
    </>
  );
}
