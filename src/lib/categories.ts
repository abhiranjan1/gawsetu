"use client";

import { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  orderBy,
  query,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

export type Category = {
  id: string;
  parentId: string | null;
  nameEn: string;
  nameHi: string;
  icon: string;
  synonyms: string[];
  sortOrder: number;
  isActive: boolean;
};

// The starter taxonomy, carried over verbatim from the working prototype's
// category list (its Hindi names and synonyms were already vetted there) —
// this is what scripts/seed-categories.mjs writes to Firestore. Broader
// subcategories from the PRD's section 8 table can be added later through
// the admin panel once someone is ready to supply correct Hindi copy for
// them, rather than guessing translations here.
export const STARTER_CATEGORIES: Omit<Category, "id">[] = [
  { parentId: null, nameEn: "Mason", nameHi: "राजमिस्त्री", icon: "🧱", synonyms: ["raj mistri", "rajmistri", "mistri", "मिस्त्री"], sortOrder: 0, isActive: true },
  { parentId: null, nameEn: "Labour", nameHi: "मज़दूर", icon: "👷", synonyms: ["mazdoor", "majdoor", "labour", "मजदूर", "मजदूरी"], sortOrder: 1, isActive: true },
  { parentId: null, nameEn: "Plumber", nameHi: "प्लंबर", icon: "🔧", synonyms: ["plumber", "plumbing", "mistri", "मिस्त्री", "नल", "पाइप"], sortOrder: 2, isActive: true },
  { parentId: null, nameEn: "Electrician", nameHi: "इलेक्ट्रीशियन", icon: "💡", synonyms: ["electrician", "bijli mistri", "बिजली", "मिस्त्री", "wiring", "लाइट"], sortOrder: 3, isActive: true },
  { parentId: null, nameEn: "Hardware", nameHi: "हार्डवेयर", icon: "🏪", synonyms: ["hardware", "cement", "सीमेंट", "सरिया", "sariya"], sortOrder: 4, isActive: true },
  { parentId: null, nameEn: "Taxi", nameHi: "टैक्सी", icon: "🚕", synonyms: ["taxi", "gaadi", "गाड़ी", "cab", "tempo", "टेम्पो", "ऑटो"], sortOrder: 5, isActive: true },
  { parentId: null, nameEn: "Tractor", nameHi: "ट्रैक्टर", icon: "🚜", synonyms: ["tractor", "trolley", "jcb", "ट्राली"], sortOrder: 6, isActive: true },
  { parentId: null, nameEn: "Milk", nameHi: "दूध", icon: "🥛", synonyms: ["milk", "doodh", "dudh", "दही", "dahi"], sortOrder: 7, isActive: true },
  { parentId: null, nameEn: "Tutor", nameHi: "ट्यूशन", icon: "📚", synonyms: ["tutor", "tuition", "coaching", "school", "स्कूल", "कोचिंग"], sortOrder: 8, isActive: true },
  { parentId: null, nameEn: "Clinic", nameHi: "क्लीनिक", icon: "🏥", synonyms: ["clinic", "doctor", "dawai", "medical", "डॉक्टर", "दवा"], sortOrder: 9, isActive: true },
  { parentId: null, nameEn: "Repair", nameHi: "रिपेयर", icon: "📱", synonyms: ["repair", "mobile", "fridge", "mechanic", "मोबाइल", "मरम्मत"], sortOrder: 10, isActive: true },
  { parentId: null, nameEn: "Tailor", nameHi: "दर्जी", icon: "✂️", synonyms: ["tailor", "darzi", "सिलाई"], sortOrder: 11, isActive: true },
  { parentId: null, nameEn: "Carpenter", nameHi: "बढ़ई", icon: "🪚", synonyms: ["carpenter", "badhai", "बढई", "furniture", "फर्नीचर", "लकड़ी का काम"], sortOrder: 12, isActive: true },
  { parentId: null, nameEn: "Painter", nameHi: "पेंटर", icon: "🎨", synonyms: ["painter", "painting", "rang", "रंग", "पुताई", "putai"], sortOrder: 13, isActive: true },
  { parentId: null, nameEn: "Sweets Shop", nameHi: "हलवाई / मिठाई की दुकान", icon: "🍬", synonyms: ["halwai", "sweets", "mithai", "मिठाई", "हलवाई", "मिठाई की दुकान"], sortOrder: 14, isActive: true },
  { parentId: null, nameEn: "Barber / Salon", nameHi: "नाई / सैलून", icon: "💈", synonyms: ["barber", "salon", "nai", "नाई", "सैलून", "hajamat", "हजामत"], sortOrder: 15, isActive: true },
  { parentId: null, nameEn: "Grocery", nameHi: "किराना दुकान", icon: "🛒", synonyms: ["kirana", "grocery", "किराना", "general store", "जनरल स्टोर"], sortOrder: 16, isActive: true },
  { parentId: null, nameEn: "Welder", nameHi: "वेल्डर", icon: "🔥", synonyms: ["welder", "welding", "वेल्डिंग", "लोहार", "lohar", "iron work"], sortOrder: 17, isActive: true },
  { parentId: null, nameEn: "Tent & Decoration", nameHi: "टेंट / शामियाना हाउस", icon: "🎪", synonyms: ["tent house", "shamiyana", "शामियाना", "टेंट", "decoration", "सजावट"], sortOrder: 18, isActive: true },
  { parentId: null, nameEn: "Photographer", nameHi: "फोटोग्राफर", icon: "📸", synonyms: ["photographer", "photography", "फोटो", "videographer", "वीडियो"], sortOrder: 19, isActive: true },
  { parentId: null, nameEn: "Priest / Pandit", nameHi: "पंडित / पुजारी", icon: "🙏", synonyms: ["pandit", "priest", "पंडित", "पुजारी", "pooja", "पूजा"], sortOrder: 20, isActive: true },
  { parentId: null, nameEn: "Vegetable Vendor", nameHi: "सब्जी वाला", icon: "🥬", synonyms: ["sabzi", "vegetable", "सब्जी", "sabziwala", "सब्जी वाला"], sortOrder: 21, isActive: true },
  { parentId: null, nameEn: "Laundry", nameHi: "धोबी", icon: "👕", synonyms: ["dhobi", "laundry", "धोबी", "इस्त्री", "istri", "press"], sortOrder: 22, isActive: true },
  { parentId: null, nameEn: "Cobbler", nameHi: "मोची", icon: "👞", synonyms: ["cobbler", "mochi", "मोची", "jutta", "जूता मरम्मत"], sortOrder: 23, isActive: true },
];

export function useCategories(activeOnly = true) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const base = collection(db, "categories");
    const q = activeOnly
      ? query(base, where("is_active", "==", true), orderBy("sort_order"))
      : query(base, orderBy("sort_order"));

    const unsubscribe = onSnapshot(q, (snap) => {
      setCategories(
        snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            parentId: data.parent_id ?? null,
            nameEn: data.name_en,
            nameHi: data.name_hi,
            icon: data.icon,
            synonyms: data.synonyms ?? [],
            sortOrder: data.sort_order ?? 0,
            isActive: data.is_active ?? true,
          };
        })
      );
      setLoading(false);
    });

    return () => unsubscribe();
  }, [activeOnly]);

  return { categories, loading };
}
