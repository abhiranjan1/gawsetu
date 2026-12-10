"use client";

import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { revealContact } from "@/lib/functions";
import { reportListing } from "@/lib/reports";
import type { NearbyListing } from "@/lib/useNearbyListings";
import type { Category } from "@/lib/categories";

export function ListingCard({
  listing,
  category,
}: {
  listing: NearbyListing;
  category: Category | undefined;
}) {
  const { user } = useAuth();
  const [reveal, setReveal] = useState<{ phone: string; whatsapp: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reported, setReported] = useState(false);

  async function onReveal() {
    setBusy(true);
    setError("");
    try {
      const result = await revealContact(listing.id);
      setReveal({ phone: result.phone, whatsapp: result.whatsapp });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  async function onReport() {
    if (!user) return;
    await reportListing(user.uid, listing.id, "other", "");
    setReported(true);
  }

  return (
    <div className="mt-3 rounded-xl border border-[var(--ln)] bg-[var(--cd)] p-3">
      <div className="flex items-center gap-2">
        <span className="text-2xl">{category?.icon ?? "❔"}</span>
        <div className="flex-1">
          <b>{listing.businessName}</b>
          {listing.verified && <span className="ml-1" title="Verified by admin">✅</span>}
        </div>
        <b>≈ {Math.round(listing.distanceKm)} km</b>
      </div>

      <div className="mt-1 flex gap-1 text-sm">
        {listing.availableToday && (
          <span className="rounded bg-[var(--ch)] px-2 py-0.5">✅ Available today</span>
        )}
        {listing.homeService && (
          <span className="rounded bg-[var(--ch)] px-2 py-0.5">🏠 Home service</span>
        )}
      </div>

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

      <div className="mt-3 flex gap-2">
        {reveal ? (
          <>
            <a className="flex flex-1 items-center justify-center rounded-lg bg-[var(--pr)] font-semibold text-[var(--pi)] no-underline" href={`tel:${reveal.phone}`}>
              📞 {reveal.phone}
            </a>
            <a
              className="flex flex-1 items-center justify-center rounded-lg bg-[var(--wa)] font-semibold text-white no-underline"
              href={`https://wa.me/91${reveal.whatsapp}`}
              target="_blank"
              rel="noopener"
            >
              💬 WhatsApp
            </a>
          </>
        ) : (
          <>
            <button
              onClick={onReveal}
              disabled={busy}
              className="flex-1 bg-[var(--pr)] font-semibold text-[var(--pi)]"
            >
              📞 Call
            </button>
            <button onClick={onReveal} disabled={busy} className="flex-1 bg-[var(--wa)] font-semibold text-white">
              💬 WhatsApp
            </button>
          </>
        )}
        <button onClick={onReport} disabled={reported} aria-label="Report" className="flex-none px-3">
          {reported ? "✓" : "⚠️"}
        </button>
      </div>
    </div>
  );
}
