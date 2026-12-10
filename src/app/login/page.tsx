"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  signInWithPhoneNumber,
  type ConfirmationResult,
} from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db, getRecaptchaVerifier } from "@/lib/firebase";
import { useAuth } from "@/components/AuthProvider";

const CONSENT_VERSION = "v1-2026-12";

const MOBILE_RE = /^[6-9]\d{9}$/;

function setLocaleCookie(locale: "hi" | "en") {
  document.cookie = `gs_locale=${locale};path=/;max-age=31536000`;
  // Full reload is simplest: next-intl reads the locale from the cookie
  // on the server, via src/i18n/request.ts.
  window.location.reload();
}

export default function LoginPage() {
  const t = useTranslations("login");
  const tApp = useTranslations("app");
  const locale = useLocale();
  const router = useRouter();
  const { user, loading } = useAuth();

  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const recaptchaContainer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!loading && user) router.replace("/home");
  }, [user, loading, router]);

  async function sendOtp() {
    setError("");
    if (!MOBILE_RE.test(mobile)) {
      setError(t("invalidMobile"));
      return;
    }
    if (!ageConfirmed || !termsAccepted) {
      setError(t("consentRequired"));
      return;
    }
    setBusy(true);
    try {
      const verifier = getRecaptchaVerifier("recaptcha-container");
      const result = await signInWithPhoneNumber(auth, `+91${mobile}`, verifier);
      setConfirmation(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  async function verifyOtp() {
    if (!confirmation) return;
    setError("");
    setBusy(true);
    try {
      const credential = await confirmation.confirm(otp);
      // DPDP Act 2023: record the age-18+ confirmation and Terms/Privacy
      // acceptance the person just gave, with a version so a future policy
      // change can ask again. Merge-write so this never races or conflicts
      // with AuthProvider's own profile-doc write.
      await setDoc(
        doc(db, "profiles", credential.user.uid),
        {
          is_18_plus: true,
          consent_version: CONSENT_VERSION,
          consented_at: serverTimestamp(),
        },
        { merge: true }
      );
      // onAuthStateChanged in AuthProvider takes it from here (profile doc,
      // redirect via the effect above).
    } catch {
      setError(t("wrongOtp"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-[560px] p-[14px]">
      <div className="mb-3 flex justify-end">
        <button
          onClick={() => setLocaleCookie(locale === "hi" ? "en" : "hi")}
          className="bg-[var(--pr)] text-[var(--pi)]"
        >
          {locale === "hi" ? "EN" : "हिं"}
        </button>
      </div>

      <h2 className="mb-3 text-xl font-semibold">{tApp("tagline")}</h2>

      <label className="mb-1 mt-3 block text-[15px] text-[var(--mu)]">
        {t("mobile")}
      </label>
      <input
        inputMode="numeric"
        maxLength={10}
        value={mobile}
        disabled={!!confirmation}
        onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
        className="w-full"
      />

      {confirmation && (
        <>
          <label className="mb-1 mt-3 block text-[15px] text-[var(--mu)]">
            {t("enterOtp")}
          </label>
          <input
            inputMode="numeric"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            className="w-full"
          />
        </>
      )}

      {!confirmation && (
        <div className="mt-4 flex flex-col gap-2 text-sm">
          <label className="flex items-start gap-2">
            <input
              type="checkbox"
              checked={ageConfirmed}
              onChange={(e) => setAgeConfirmed(e.target.checked)}
              className="mt-1"
            />
            <span>{t("consentAge")}</span>
          </label>
          <label className="flex items-start gap-2">
            <input
              type="checkbox"
              checked={termsAccepted}
              onChange={(e) => setTermsAccepted(e.target.checked)}
              className="mt-1"
            />
            <span>
              {t("consentTermsPrefix")}{" "}
              <Link href="/legal/terms" target="_blank" className="underline">
                {t("termsLink")}
              </Link>{" "}
              {t("consentTermsJoin")}{" "}
              <Link href="/legal/privacy" target="_blank" className="underline">
                {t("privacyLink")}
              </Link>
            </span>
          </label>
        </div>
      )}

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

      <div className="mt-4">
        {confirmation ? (
          <button
            onClick={verifyOtp}
            disabled={busy || otp.length < 6}
            className="w-full bg-[var(--pr)] font-semibold text-[var(--pi)]"
          >
            {t("verify")}
          </button>
        ) : (
          <button
            onClick={sendOtp}
            disabled={busy || !ageConfirmed || !termsAccepted}
            className="w-full bg-[var(--pr)] font-semibold text-[var(--pi)]"
          >
            {t("sendOtp")}
          </button>
        )}
      </div>

      {/* Invisible reCAPTCHA host required by Firebase Phone Auth on web */}
      <div id="recaptcha-container" ref={recaptchaContainer} />
    </main>
  );
}
