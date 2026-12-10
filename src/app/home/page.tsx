"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useAuth } from "@/components/AuthProvider";
import { BottomNav } from "@/components/BottomNav";

export default function HomePage() {
  const t = useTranslations("app");
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  if (loading || !user) return null;

  return (
    <>
      <main className="mx-auto max-w-[560px] p-[14px]">
        <p className="text-[var(--mu)]">{t("tagline")}</p>
        <p className="mt-6 text-sm text-[var(--mu)]">
          Signed in as {user.phoneNumber}. Category grid, radius search and
          voice search land in Stage 4 — this screen is just the logged-in
          shell for now.
        </p>
        <button onClick={logout} className="mt-6">
          Log out
        </button>
      </main>
      <BottomNav />
    </>
  );
}
