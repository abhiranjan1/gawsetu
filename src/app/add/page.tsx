"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { useAuth } from "@/components/AuthProvider";
import { AppHeader } from "@/components/AppHeader";
import { BottomNav } from "@/components/BottomNav";
import { useCategories } from "@/lib/categories";
import { VILLAGES } from "@/lib/villages";
import { createListing, type NewListingInput } from "@/lib/listings";
import type { LatLon } from "@/lib/geo";

const RADIUS_OPTIONS = [5, 10, 25, 50];
const LANGUAGE_OPTIONS = [
  { id: "hi", label: "हिंदी" },
  { id: "en", label: "English" },
];

const EMPTY: Omit<NewListingInput, "categoryId"> = {
  businessName: "",
  ownerName: "",
  description: "",
  tags: [],
  villageId: VILLAGES[0].id,
  useGps: null,
  serviceRadiusKm: 10,
  homeService: false,
  availableToday: true,
  languages: ["hi"],
  contactPhone: "",
  whatsappNumber: "",
  photoFiles: [],
};

export default function AddBusinessPage() {
  const { user } = useAuth();
  const locale = useLocale();
  const router = useRouter();
  const { categories } = useCategories();

  const [step, setStep] = useState(0);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [gps, setGps] = useState<LatLon | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function toggleLanguage(id: string) {
    update(
      "languages",
      form.languages.includes(id)
        ? form.languages.filter((l) => l !== id)
        : [...form.languages, id]
    );
  }

  function useMyLocation() {
    if (!navigator.geolocation) return setError("GPS not available on this device.");
    navigator.geolocation.getCurrentPosition(
      (pos) => setGps({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
      () => setError("Could not get your location — pick a village instead.")
    );
  }

  async function submit() {
    if (!user || !categoryId) return;
    if (!form.businessName || !form.ownerName) {
      setError("Business name and your name are required.");
      setStep(1);
      return;
    }
    if (!/^[6-9]\d{9}$/.test(form.contactPhone)) {
      setError("Enter a valid 10-digit mobile number.");
      setStep(3);
      return;
    }
    setBusy(true);
    setError("");
    try {
      const id = await createListing(user.uid, { ...form, categoryId, useGps: gps });
      router.replace(`/mine?created=${id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  const steps = ["Category", "Business details", "Location", "Contact & photos"];

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-[560px] p-[14px]">
        <h2 className="text-xl font-semibold">Add my business</h2>
        <p className="mb-4 text-sm text-[var(--mu)]">
          Step {step + 1} of 4 — {steps[step]}
        </p>

        {step === 0 && (
          <div className="grid grid-cols-3 gap-[10px]">
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => {
                  setCategoryId(c.id);
                  setStep(1);
                }}
                className={`flex h-auto flex-col items-center gap-[2px] p-3 text-center text-[15px] ${
                  categoryId === c.id ? "border-2 border-[var(--pr)]" : ""
                }`}
              >
                <span className="text-3xl">{c.icon}</span>
                {locale === "hi" ? c.nameHi : c.nameEn}
              </button>
            ))}
          </div>
        )}

        {step === 1 && (
          <div>
            <label className="mb-1 mt-3 block text-[15px] text-[var(--mu)]">
              Business / work name
            </label>
            <input
              className="w-full"
              value={form.businessName}
              onChange={(e) => update("businessName", e.target.value)}
            />
            <label className="mb-1 mt-3 block text-[15px] text-[var(--mu)]">
              Your name
            </label>
            <input
              className="w-full"
              value={form.ownerName}
              onChange={(e) => update("ownerName", e.target.value)}
            />
            <label className="mb-1 mt-3 block text-[15px] text-[var(--mu)]">
              Short description (optional)
            </label>
            <input
              className="w-full"
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
            />
            <label className="mb-1 mt-3 block text-[15px] text-[var(--mu)]">
              Tags — comma separated (helps search match you)
            </label>
            <input
              className="w-full"
              value={form.tags.join(", ")}
              onChange={(e) =>
                update(
                  "tags",
                  e.target.value.split(",").map((s) => s.trim()).filter(Boolean)
                )
              }
            />
            <label className="mt-3 flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.homeService}
                onChange={(e) => update("homeService", e.target.checked)}
              />
              Home service available
            </label>
            <label className="mt-2 flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.availableToday}
                onChange={(e) => update("availableToday", e.target.checked)}
              />
              Available today
            </label>
            <p className="mb-1 mt-3 text-[15px] text-[var(--mu)]">Languages</p>
            <div className="flex gap-2">
              {LANGUAGE_OPTIONS.map((l) => (
                <button
                  key={l.id}
                  onClick={() => toggleLanguage(l.id)}
                  className={`rounded-full px-4 ${
                    form.languages.includes(l.id)
                      ? "bg-[var(--pr)] text-[var(--pi)]"
                      : "bg-[var(--ch)]"
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <div className="flex gap-2">
              <select
                className="flex-1"
                value={form.villageId}
                onChange={(e) => {
                  update("villageId", e.target.value);
                  setGps(null);
                }}
              >
                {VILLAGES.map((v) => (
                  <option key={v.id} value={v.id}>
                    {locale === "hi" ? v.nameHi : v.nameEn}
                  </option>
                ))}
              </select>
              <button onClick={useMyLocation}>📍 My location</button>
            </div>
            {gps && (
              <p className="mt-2 text-sm text-[var(--mu)]">
                Using your current location instead of the village pin.
              </p>
            )}
            <p className="mb-1 mt-4 text-[15px] text-[var(--mu)]">
              How far will you travel for work?
            </p>
            <div className="flex flex-wrap gap-2">
              {RADIUS_OPTIONS.map((r) => (
                <button
                  key={r}
                  onClick={() => update("serviceRadiusKm", r)}
                  className={`rounded-full px-4 ${
                    form.serviceRadiusKm === r
                      ? "bg-[var(--pr)] text-[var(--pi)]"
                      : "bg-[var(--ch)]"
                  }`}
                >
                  {r} km
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <label className="mb-1 mt-3 block text-[15px] text-[var(--mu)]">
              Mobile number (for calls)
            </label>
            <input
              inputMode="numeric"
              maxLength={10}
              className="w-full"
              value={form.contactPhone}
              onChange={(e) => update("contactPhone", e.target.value.replace(/\D/g, ""))}
            />
            <label className="mb-1 mt-3 block text-[15px] text-[var(--mu)]">
              WhatsApp number (optional — same as above if blank)
            </label>
            <input
              inputMode="numeric"
              maxLength={10}
              className="w-full"
              value={form.whatsappNumber}
              onChange={(e) => update("whatsappNumber", e.target.value.replace(/\D/g, ""))}
            />
            <label className="mb-1 mt-3 block text-[15px] text-[var(--mu)]">
              Photos (up to 3)
            </label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => update("photoFiles", Array.from(e.target.files ?? []))}
            />
          </div>
        )}

        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

        <div className="mt-6 flex gap-2">
          {step > 0 && <button onClick={() => setStep(step - 1)}>Back</button>}
          {step < 3 && step > 0 && (
            <button
              onClick={() => setStep(step + 1)}
              className="flex-1 bg-[var(--pr)] font-semibold text-[var(--pi)]"
            >
              Next
            </button>
          )}
          {step === 3 && (
            <button
              onClick={submit}
              disabled={busy}
              className="flex-1 bg-[var(--pr)] font-semibold text-[var(--pi)]"
            >
              Add listing
            </button>
          )}
        </div>
      </main>
      <BottomNav />
    </>
  );
}
