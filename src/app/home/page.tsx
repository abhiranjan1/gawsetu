"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useAuth } from "@/components/AuthProvider";
import { AppHeader } from "@/components/AppHeader";
import { BottomNav } from "@/components/BottomNav";
import { useCategories, type Category } from "@/lib/categories";
import { useUserLocation } from "@/lib/useUserLocation";
import { VILLAGES } from "@/lib/villages";
import {
  matchCategories,
  extractRadiusKm,
  isConfident,
  type CategoryMatch,
} from "@/lib/match";
import { logSearchEvent } from "@/lib/searchEvents";

export default function HomePage() {
  const t = useTranslations("app");
  const locale = useLocale();
  const { user, loading } = useAuth();
  const router = useRouter();
  const { categories, loading: categoriesLoading } = useCategories();
  const { villageId, chooseVillage, useMyLocation, gpsError } = useUserLocation();

  const [queryText, setQueryText] = useState("");
  const [heard, setHeard] = useState("");
  const [matches, setMatches] = useState<CategoryMatch[] | null>(null);
  const [listening, setListening] = useState(false);
  const [radius, setRadius] = useState(10);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  function handleQuery(text: string, inputType: "voice" | "text" = "text") {
    const trimmed = text.trim();
    if (!trimmed) return;
    setHeard(trimmed);
    const hint = extractRadiusKm(trimmed);
    if (hint) setRadius(hint.km);
    const found = matchCategories(trimmed, categories);
    setMatches(found);
    if (user) {
      logSearchEvent({
        consumerId: user.uid,
        categoryId: found[0]?.category.id ?? null,
        queryText: trimmed,
        radiusKm: hint?.km ?? radius,
        inputType,
      }).catch(() => {});
    }
  }

  function openCategory(categoryId: string) {
    router.push(`/c/${categoryId}?r=${radius}`);
  }

  function startMic() {
    const SpeechRecognitionCtor =
      (window as unknown as { SpeechRecognition?: typeof window.SpeechRecognition })
        .SpeechRecognition ??
      (window as unknown as { webkitSpeechRecognition?: typeof window.SpeechRecognition })
        .webkitSpeechRecognition;
    if (!SpeechRecognitionCtor) {
      alert("Voice search does not work in this browser — please type instead.");
      return;
    }
    const recognition = new SpeechRecognitionCtor();
    recognition.lang = locale === "hi" ? "hi-IN" : "en-IN";
    recognition.onresult = (e) => {
      setListening(false);
      handleQuery(e.results[0][0].transcript, "voice");
    };
    recognition.onerror = recognition.onnomatch = () => {
      setListening(false);
      setMatches(null);
    };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  }

  if (loading || !user) return null;

  const confident = matches ? isConfident(matches) : false;

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-[560px] p-[14px]">
        <p className="text-[var(--mu)]">{t("tagline")}</p>

        <div className="mt-3 flex items-center gap-2">
          <select
            value={villageId}
            onChange={(e) => chooseVillage(e.target.value)}
            className="flex-1"
          >
            {VILLAGES.map((v) => (
              <option key={v.id} value={v.id}>
                {locale === "hi" ? v.nameHi : v.nameEn}
              </option>
            ))}
          </select>
          <button onClick={useMyLocation}>📍 My location</button>
        </div>
        {gpsError && <p className="mt-1 text-xs text-red-600">{gpsError}</p>}

        <div className="mt-3 flex gap-2">
          <input
            enterKeyHint="search"
            placeholder="What do you need? Speak or type"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleQuery(queryText)}
            className="flex-1"
          />
          <button
            onClick={startMic}
            aria-label="Voice search"
            className="flex-none w-[56px] bg-[var(--ac)] text-2xl"
          >
            🎤
          </button>
        </div>

        {listening && <div className="mt-3 rounded-xl border border-[var(--ln)] bg-[var(--cd)] p-3">🎤 Listening…</div>}

        {!listening && matches && (
          <div className="mt-3 rounded-xl border border-[var(--ln)] bg-[var(--cd)] p-3">
            {heard && <small className="text-[var(--mu)]">🗣 {heard}</small>}
            {matches.length === 0 && <p>Didn&apos;t catch that — pick one below.</p>}
            {matches.length > 0 && confident && (
              <>
                <h2 className="mt-1 text-lg font-semibold">
                  {matches[0].category.icon}{" "}
                  {locale === "hi" ? matches[0].category.nameHi : matches[0].category.nameEn}?
                </h2>
                <div className="mt-2 flex gap-2">
                  <button
                    onClick={() => openCategory(matches[0].category.id)}
                    className="flex-1 bg-[var(--pr)] font-semibold text-[var(--pi)]"
                  >
                    Yes
                  </button>
                  <button onClick={() => setMatches(null)}>Not this</button>
                </div>
              </>
            )}
            {matches.length > 0 && !confident && (
              <div className="mt-2 flex flex-wrap gap-2">
                {matches.map((m) => (
                  <button
                    key={m.category.id}
                    onClick={() => openCategory(m.category.id)}
                    className="rounded-full bg-[var(--ch)] px-4 py-2 text-sm"
                  >
                    {m.category.icon} {locale === "hi" ? m.category.nameHi : m.category.nameEn}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {[5, 10, 25, 50].map((r) => (
            <button
              key={r}
              onClick={() => setRadius(r)}
              className={`min-h-[44px] rounded-full border-0 px-5 py-2 text-[15px] font-semibold ${
                r === radius
                  ? "bg-[var(--pr)] text-[var(--pi)]"
                  : "bg-[var(--ch)] text-[var(--ink)]"
              }`}
            >
              {r} km
            </button>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3">
          {categoriesLoading && <p className="col-span-3 text-sm text-[var(--mu)]">…</p>}
          {!categoriesLoading && categories.length === 0 && (
            <p className="col-span-3 text-sm text-[var(--mu)]">
              No categories yet — run <code>npm run seed:categories</code>.
            </p>
          )}
          {categories
            .filter((c: Category) => !c.parentId)
            .map((c) => (
              <button
                key={c.id}
                onClick={() => openCategory(c.id)}
                className="flex h-auto flex-col items-center gap-1 rounded-2xl border border-[var(--ln)] bg-[var(--cd)] px-2 py-4 text-center text-[16px] font-semibold leading-tight text-[var(--ink)]"
              >
                <span className="text-4xl">{c.icon}</span>
                <span>{locale === "hi" ? c.nameHi : c.nameEn}</span>
                <small className="font-normal text-[var(--mu)]">
                  {locale === "hi" ? c.nameEn : c.nameHi}
                </small>
              </button>
            ))}
        </div>

        <p className="mt-6">
          <Link href="/add">Add my business</Link>
        </p>
      </main>
      <BottomNav />
    </>
  );
}
