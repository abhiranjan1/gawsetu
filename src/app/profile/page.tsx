"use client";

import { useLocale } from "next-intl";
import { useAuth } from "@/components/AuthProvider";
import { BottomNav } from "@/components/BottomNav";

function setLocaleCookie(locale: "hi" | "en") {
  document.cookie = `gs_locale=${locale};path=/;max-age=31536000`;
  window.location.reload();
}

export default function ProfilePage() {
  const { user, isAdmin, logout } = useAuth();
  const locale = useLocale();

  if (!user) return null;

  return (
    <>
      <main className="mx-auto max-w-[560px] p-[14px]">
        <h2 className="text-xl font-semibold">Profile</h2>
        <p className="mt-2 text-[var(--mu)]">{user.phoneNumber}</p>

        <button
          onClick={() => setLocaleCookie(locale === "hi" ? "en" : "hi")}
          className="mt-4"
        >
          {locale === "hi" ? "Switch to English" : "हिंदी में बदलें"}
        </button>

        {isAdmin && (
          <a href="/admin/categories" className="mt-4 block">
            <button className="w-full">Admin panel</button>
          </a>
        )}

        <button onClick={logout} className="mt-4 w-full">
          Log out
        </button>
      </main>
      <BottomNav />
    </>
  );
}
