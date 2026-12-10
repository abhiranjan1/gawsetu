"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useCategories } from "@/lib/categories";

type Row = {
  id: string;
  businessName: string;
  categoryId: string;
  status: string;
  verified: boolean;
};

export default function AdminListingsPage() {
  return (
    <Suspense fallback={null}>
      <AdminListings />
    </Suspense>
  );
}

function AdminListings() {
  const searchParams = useSearchParams();
  const focus = searchParams.get("focus");
  const { categories } = useCategories(false);
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const q = query(collection(db, "listings"), orderBy("created_at", "desc"), limit(100));
    const unsubscribe = onSnapshot(q, (snap) => {
      setRows(
        snap.docs.map((d) => ({
          id: d.id,
          businessName: d.data().business_name,
          categoryId: d.data().category_id,
          status: d.data().status,
          verified: !!d.data().verified,
        }))
      );
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const filtered = useMemo(
    () =>
      rows.filter((r) =>
        search ? r.businessName.toLowerCase().includes(search.toLowerCase()) : true
      ),
    [rows, search]
  );

  async function setStatus(id: string, status: "active" | "paused" | "removed") {
    await updateDoc(doc(db, "listings", id), { status });
  }

  async function toggleVerified(id: string, verified: boolean) {
    await updateDoc(doc(db, "listings", id), { verified: !verified });
  }

  return (
    <div>
      <h2 className="text-xl font-semibold">Listings</h2>
      <input
        className="mt-3 w-full"
        placeholder="Search by business name"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loading && <p className="mt-3 text-[var(--mu)]">…</p>}

      {filtered.map((r) => {
        const category = categories.find((c) => c.id === r.categoryId);
        return (
          <div
            key={r.id}
            className={`mt-3 rounded-xl border p-3 ${
              r.id === focus ? "border-[var(--pr)]" : "border-[var(--ln)]"
            } bg-[var(--cd)]`}
          >
            <div className="flex items-center gap-2">
              <span className="text-xl">{category?.icon ?? "❔"}</span>
              <b className="flex-1">{r.businessName}</b>
              {r.verified && <span>✅</span>}
            </div>
            <small className="text-[var(--mu)]">status: {r.status}</small>
            <div className="mt-2 flex flex-wrap gap-2">
              <button onClick={() => setStatus(r.id, r.status === "active" ? "paused" : "active")}>
                {r.status === "active" ? "Pause" : "Activate"}
              </button>
              <button onClick={() => toggleVerified(r.id, r.verified)}>
                {r.verified ? "Unverify" : "Verify"}
              </button>
              <button onClick={() => setStatus(r.id, "removed")}>Remove</button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
