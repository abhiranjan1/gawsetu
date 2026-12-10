"use client";

import { BottomNav } from "@/components/BottomNav";

export default function MyBusinessPage() {
  return (
    <>
      <main className="mx-auto max-w-[560px] p-[14px]">
        <h2 className="text-xl font-semibold">My business</h2>
        <p className="mt-2 text-sm text-[var(--mu)]">
          Your listings, the Available-today toggle, and weekly contact counts
          land in Stage 3.
        </p>
      </main>
      <BottomNav />
    </>
  );
}
