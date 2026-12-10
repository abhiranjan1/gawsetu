"use client";

import { useState } from "react";
import {
  addDoc,
  collection,
  doc,
  updateDoc,
} from "firebase/firestore";
import { useAuth } from "@/components/AuthProvider";
import { db } from "@/lib/firebase";
import { useCategories } from "@/lib/categories";

// Minimal admin CRUD for categories, gated on the "admin" custom claim
// (see AuthProvider + firestore.rules). Setting that claim on an account is
// a Cloud Function job that lands with Stage 6 (Admin panel) — until then
// this page will load but every write will be rejected by Firestore rules,
// which is the correct, safe default.
export default function AdminCategoriesPage() {
  const { user, isAdmin, loading } = useAuth();
  const { categories } = useCategories(false);
  const [form, setForm] = useState({
    nameEn: "",
    nameHi: "",
    icon: "",
    synonyms: "",
  });
  const [error, setError] = useState("");

  if (loading) return null;
  if (!user) return <p className="p-[14px]">Sign in first.</p>;
  if (!isAdmin) {
    return (
      <p className="p-[14px] text-[var(--mu)]">
        Your account doesn&apos;t have the admin claim yet. That gets granted
        by a Cloud Function once Stage 6 (Admin panel) is built — for now
        only Firestore console / the seed script can manage categories.
      </p>
    );
  }

  async function addCategory() {
    setError("");
    if (!form.nameEn || !form.nameHi || !form.icon) {
      setError("Name (EN/HI) and icon are required.");
      return;
    }
    try {
      await addDoc(collection(db, "categories"), {
        parent_id: null,
        name_en: form.nameEn,
        name_hi: form.nameHi,
        icon: form.icon,
        synonyms: form.synonyms
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        sort_order: categories.length,
        is_active: true,
      });
      setForm({ nameEn: "", nameHi: "", icon: "", synonyms: "" });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  async function toggleActive(id: string, isActive: boolean) {
    await updateDoc(doc(db, "categories", id), { is_active: !isActive });
  }

  return (
    <main className="mx-auto max-w-[560px] p-[14px]">
      <h2 className="text-xl font-semibold">Categories (admin)</h2>

      <table className="mt-4 w-full text-sm">
        <tbody>
          {categories.map((c) => (
            <tr key={c.id} className="border-b border-[var(--ln)]">
              <td className="py-2">{c.icon}</td>
              <td className="py-2">
                {c.nameHi} <span className="text-[var(--mu)]">/ {c.nameEn}</span>
              </td>
              <td className="py-2 text-right">
                <button onClick={() => toggleActive(c.id, c.isActive)}>
                  {c.isActive ? "Pause" : "Activate"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3 className="mt-6 text-lg font-semibold">Add category</h3>
      <label className="mb-1 mt-3 block text-[15px] text-[var(--mu)]">
        Name (English)
      </label>
      <input
        className="w-full"
        value={form.nameEn}
        onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
      />
      <label className="mb-1 mt-3 block text-[15px] text-[var(--mu)]">
        Name (Hindi)
      </label>
      <input
        className="w-full"
        value={form.nameHi}
        onChange={(e) => setForm({ ...form, nameHi: e.target.value })}
      />
      <label className="mb-1 mt-3 block text-[15px] text-[var(--mu)]">
        Icon (emoji)
      </label>
      <input
        className="w-full"
        value={form.icon}
        onChange={(e) => setForm({ ...form, icon: e.target.value })}
      />
      <label className="mb-1 mt-3 block text-[15px] text-[var(--mu)]">
        Synonyms (comma-separated)
      </label>
      <input
        className="w-full"
        value={form.synonyms}
        onChange={(e) => setForm({ ...form, synonyms: e.target.value })}
      />
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      <button
        onClick={addCategory}
        className="mt-4 w-full bg-[var(--pr)] font-semibold text-[var(--pi)]"
      >
        Add
      </button>
    </main>
  );
}
