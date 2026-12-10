// One-off seed script: writes the starter taxonomy to Firestore's
// `categories` collection. Safe to re-run — it upserts by a stable slug id,
// it won't create duplicates.
//
// Usage:
//   1. Firebase console → Project settings → Service accounts →
//      Generate new private key → save as serviceAccountKey.json in the
//      project root (already .gitignore'd — never commit it).
//   2. node scripts/seed-categories.mjs
//
// Against the emulators instead, set FIRESTORE_EMULATOR_HOST=127.0.0.1:8080
// before running — no service account needed in that case.

import { initializeApp, cert, applicationDefault } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { readFileSync, existsSync } from "node:fs";

const usingEmulator = !!process.env.FIRESTORE_EMULATOR_HOST;

if (usingEmulator) {
  initializeApp({ projectId: process.env.GCLOUD_PROJECT || "demo-gaonsetu" });
} else if (existsSync("./serviceAccountKey.json")) {
  const serviceAccount = JSON.parse(
    readFileSync("./serviceAccountKey.json", "utf8")
  );
  initializeApp({ credential: cert(serviceAccount) });
} else {
  // Falls back to Application Default Credentials (e.g. `gcloud auth
  // application-default login`), useful in CI.
  initializeApp({ credential: applicationDefault() });
}

const db = getFirestore();

const STARTER_CATEGORIES = [
  { slug: "mason", parent_id: null, name_en: "Mason", name_hi: "राजमिस्त्री", icon: "🧱", synonyms: ["raj mistri", "rajmistri", "mistri", "मिस्त्री"], sort_order: 0, is_active: true },
  { slug: "labour", parent_id: null, name_en: "Labour", name_hi: "मज़दूर", icon: "👷", synonyms: ["mazdoor", "majdoor", "labour", "मजदूर", "मजदूरी"], sort_order: 1, is_active: true },
  { slug: "plumber", parent_id: null, name_en: "Plumber", name_hi: "प्लंबर", icon: "🔧", synonyms: ["plumber", "plumbing", "mistri", "मिस्त्री", "नल", "पाइप"], sort_order: 2, is_active: true },
  { slug: "electrician", parent_id: null, name_en: "Electrician", name_hi: "इलेक्ट्रीशियन", icon: "💡", synonyms: ["electrician", "bijli mistri", "बिजली", "मिस्त्री", "wiring", "लाइट"], sort_order: 3, is_active: true },
  { slug: "hardware", parent_id: null, name_en: "Hardware", name_hi: "हार्डवेयर", icon: "🏪", synonyms: ["hardware", "cement", "सीमेंट", "सरिया", "sariya"], sort_order: 4, is_active: true },
  { slug: "taxi", parent_id: null, name_en: "Taxi", name_hi: "टैक्सी", icon: "🚕", synonyms: ["taxi", "gaadi", "गाड़ी", "cab", "tempo", "टेम्पो", "ऑटो"], sort_order: 5, is_active: true },
  { slug: "tractor", parent_id: null, name_en: "Tractor", name_hi: "ट्रैक्टर", icon: "🚜", synonyms: ["tractor", "trolley", "jcb", "ट्राली"], sort_order: 6, is_active: true },
  { slug: "milk", parent_id: null, name_en: "Milk", name_hi: "दूध", icon: "🥛", synonyms: ["milk", "doodh", "dudh", "दही", "dahi"], sort_order: 7, is_active: true },
  { slug: "tutor", parent_id: null, name_en: "Tutor", name_hi: "ट्यूशन", icon: "📚", synonyms: ["tutor", "tuition", "coaching", "school", "स्कूल", "कोचिंग"], sort_order: 8, is_active: true },
  { slug: "clinic", parent_id: null, name_en: "Clinic", name_hi: "क्लीनिक", icon: "🏥", synonyms: ["clinic", "doctor", "dawai", "medical", "डॉक्टर", "दवा"], sort_order: 9, is_active: true },
  { slug: "repair", parent_id: null, name_en: "Repair", name_hi: "रिपेयर", icon: "📱", synonyms: ["repair", "mobile", "fridge", "mechanic", "मोबाइल", "मरम्मत"], sort_order: 10, is_active: true },
  { slug: "tailor", parent_id: null, name_en: "Tailor", name_hi: "दर्जी", icon: "✂️", synonyms: ["tailor", "darzi", "सिलाई"], sort_order: 11, is_active: true },
];

const batch = db.batch();
for (const { slug, ...fields } of STARTER_CATEGORIES) {
  batch.set(db.collection("categories").doc(slug), fields, { merge: true });
}
await batch.commit();

console.log(`Seeded ${STARTER_CATEGORIES.length} categories.`);
