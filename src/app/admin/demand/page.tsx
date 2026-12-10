"use client";

import { useEffect, useMemo, useState } from "react";
import { collection, getDocs, limit, orderBy, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useCategories } from "@/lib/categories";

const WINDOW_SIZE = 500;

type SearchEvent = {
  categoryId: string | null;
  queryText: string;
  radiusKm: number;
  inputType: "voice" | "text";
};

function normalize(text: string) {
  return text.trim().toLowerCase().replace(/\s+/g, " ");
}

export default function AdminDemandPage() {
  const { categories } = useCategories(false);
  const [events, setEvents] = useState<SearchEvent[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const q = query(collection(db, "search_events"), orderBy("created_at", "desc"), limit(WINDOW_SIZE));
        const snap = await getDocs(q);
        if (cancelled) return;
        setEvents(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              categoryId: data.category_id ?? null,
              queryText: data.query_text ?? "",
              radiusKm: data.radius_km ?? 0,
              inputType: data.input_type === "voice" ? "voice" : "text",
            };
          })
        );
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Could not load search_events.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const nameById = useMemo(() => {
    const m = new Map<string, string>();
    categories.forEach((c) => m.set(c.id, `${c.icon} ${c.nameEn}`));
    return m;
  }, [categories]);

  const stats = useMemo(() => {
    if (!events) return null;

    const matched = events.filter((e) => e.categoryId);
    const unmatched = events.filter((e) => !e.categoryId);

    const byCategory = new Map<string, number>();
    matched.forEach((e) => byCategory.set(e.categoryId!, (byCategory.get(e.categoryId!) ?? 0) + 1));
    const topCategories = [...byCategory.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);

    const byQuery = new Map<string, number>();
    unmatched.forEach((e) => {
      const key = normalize(e.queryText);
      if (!key) return;
      byQuery.set(key, (byQuery.get(key) ?? 0) + 1);
    });
    const topUnmatched = [...byQuery.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 20);

    const voiceCount = events.filter((e) => e.inputType === "voice").length;

    return {
      total: events.length,
      unmatchedCount: unmatched.length,
      unmatchedPct: events.length ? Math.round((unmatched.length / events.length) * 100) : 0,
      voicePct: events.length ? Math.round((voiceCount / events.length) * 100) : 0,
      topCategories,
      topUnmatched,
    };
  }, [events]);

  if (error) {
    return <p className="text-sm text-red-600">{error}</p>;
  }

  if (!stats) {
    return <p className="text-[var(--mu)]">…</p>;
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-lg font-semibold">Unmet demand</h2>
        <p className="mt-1 text-sm text-[var(--mu)]">
          Last {stats.total} searches · {stats.unmatchedPct}% matched no category · {stats.voicePct}% by voice.
          This is a rolling window, not a historical trend — once search volume justifies it, move this to a
          scheduled Cloud Function / BigQuery export (see README).
        </p>
      </div>

      <section>
        <h3 className="font-semibold">Searches with no category match ({stats.unmatchedCount})</h3>
        <p className="text-sm text-[var(--mu)]">
          What people typed or said that the fuzzy matcher couldn&apos;t place — candidates for new categories
          or synonyms.
        </p>
        {stats.topUnmatched.length === 0 && <p className="mt-2 text-sm text-[var(--mu)]">None in this window.</p>}
        <ol className="mt-2 flex flex-col gap-1">
          {stats.topUnmatched.map(([text, count]) => (
            <li key={text} className="flex items-center justify-between rounded-lg bg-[var(--ch)] px-3 py-2 text-sm">
              <span>{text}</span>
              <b>{count}</b>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h3 className="font-semibold">Top matched categories</h3>
        <ol className="mt-2 flex flex-col gap-1">
          {stats.topCategories.map(([id, count]) => (
            <li key={id} className="flex items-center justify-between rounded-lg bg-[var(--ch)] px-3 py-2 text-sm">
              <span>{nameById.get(id) ?? id}</span>
              <b>{count}</b>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
