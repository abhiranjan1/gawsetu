"use client";

import { BottomNav } from "@/components/BottomNav";

export default function AddBusinessPage() {
  return (
    <>
      <main className="mx-auto max-w-[560px] p-[14px]">
        <h2 className="text-xl font-semibold">Add my business</h2>
        <p className="mt-2 text-sm text-[var(--mu)]">
          The 4-step seller form (category, business details, location, contact
          + photos) lands in Stage 3.
        </p>
      </main>
      <BottomNav />
    </>
  );
}
