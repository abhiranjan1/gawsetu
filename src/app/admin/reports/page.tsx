"use client";

import { useEffect, useState } from "react";
import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

type ReportRow = {
  id: string;
  listingId: string;
  reason: string;
  note: string;
  status: string;
};

export default function AdminReportsPage() {
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, "reports"),
      where("status", "==", "open"),
      orderBy("created_at", "desc")
    );
    const unsubscribe = onSnapshot(q, (snap) => {
      setReports(
        snap.docs.map((d) => ({
          id: d.id,
          listingId: d.data().listing_id,
          reason: d.data().reason,
          note: d.data().note ?? "",
          status: d.data().status,
        }))
      );
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  async function resolve(id: string) {
    await updateDoc(doc(db, "reports", id), { status: "resolved" });
  }

  return (
    <div>
      <h2 className="text-xl font-semibold">Open reports</h2>
      {loading && <p className="mt-3 text-[var(--mu)]">…</p>}
      {!loading && reports.length === 0 && (
        <p className="mt-3 text-[var(--mu)]">No open reports.</p>
      )}
      {reports.map((r) => (
        <div key={r.id} className="mt-3 rounded-xl border border-[var(--ln)] bg-[var(--cd)] p-3">
          <p>
            Listing <code>{r.listingId}</code> — {r.reason}
          </p>
          {r.note && <p className="text-sm text-[var(--mu)]">{r.note}</p>}
          <div className="mt-2 flex gap-2">
            <a href={`/admin/listings?focus=${r.listingId}`}>
              <button>View listing</button>
            </a>
            <button onClick={() => resolve(r.id)}>Mark resolved</button>
          </div>
        </div>
      ))}
      <p className="mt-4 text-xs text-[var(--mu)]">
        A listing auto-pauses once it collects 3 open reports (functions/src/reports.ts)
        — resolving the reports here doesn&apos;t automatically un-pause it; do that from
        the Listings tab once you&apos;ve checked it's fine.
      </p>
    </div>
  );
}
