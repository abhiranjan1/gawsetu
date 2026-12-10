"use client";

import Link from "next/link";
import { useLocale } from "next-intl";
import { useAuth } from "@/components/AuthProvider";
import { BottomNav } from "@/components/BottomNav";
import { useCategories } from "@/lib/categories";
import {
  useMyListings,
  setAvailableToday,
  setListingStatus,
} from "@/lib/listings";

export default function MyBusinessPage() {
  const { user } = useAuth();
  const locale = useLocale();
  const { listings, loading } = useMyListings(user?.uid);
  const { categories } = useCategories(false);

  if (!user) return null;

  return (
    <>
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
                  <br />
                  <small className="text-[var(--mu)]">
                    {category ? (locale === "hi" ? category.nameHi : category.nameEn) : ""}
                    {listing.status === "paused" && " · paused"}
                  </small>
                </div>
              </div>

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

              <p className="mt-2 text-sm text-[var(--mu)]">
                Contact-reveal counts arrive with Stage 5.
              </p>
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
