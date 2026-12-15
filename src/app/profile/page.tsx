"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useAuth } from "@/components/AuthProvider";
import { AppHeader } from "@/components/AppHeader";
import { BottomNav } from "@/components/BottomNav";
import { deleteAccount } from "@/lib/functions";

function setLocaleCookie(locale: "hi" | "en") {
  document.cookie = `gs_locale=${locale};path=/;max-age=31536000`;
  window.location.reload();
}

export default function ProfilePage() {
  const { user, isAdmin, logout } = useAuth();
  const locale = useLocale();
  const t = useTranslations("profile");
  const tLogin = useTranslations("login");
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  if (!user) return null;

  async function onDeleteAccount() {
    if (!window.confirm(t("deleteConfirm"))) return;
    setDeleteError("");
    setDeleting(true);
    try {
      await deleteAccount();
      // The Cloud Function already disabled sign-in server-side; signing out
      // here just clears the client's local session/token.
      await logout();
      router.replace("/login");
    } catch {
      setDeleteError(t("deleteFailed"));
      setDeleting(false);
    }
  }

  return (
    <>
      <AppHeader />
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

        <div className="mt-4 flex gap-4 text-sm">
          <Link href="/legal/terms" className="underline">
            {tLogin("termsLink")}
          </Link>
          <Link href="/legal/privacy" className="underline">
            {tLogin("privacyLink")}
          </Link>
        </div>

        <button onClick={logout} className="mt-4 w-full">
          Log out
        </button>

        {deleteError && <p className="mt-2 text-sm text-red-600">{deleteError}</p>}

        <button
          onClick={onDeleteAccount}
          disabled={deleting}
          className="mt-6 w-full border border-red-600 bg-transparent text-red-600"
        >
          {deleting ? t("deleting") : t("deleteAccount")}
        </button>
      </main>
      <BottomNav />
    </>
  );
}
