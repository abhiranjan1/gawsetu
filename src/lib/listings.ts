"use client";

import { useEffect, useState } from "react";
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "@/lib/firebase";
import { geohashFor, type LatLon } from "@/lib/geo";
import { compressImage } from "@/lib/photo";
import { VILLAGES } from "@/lib/villages";

export type Listing = {
  id: string;
  ownerId: string;
  categoryId: string;
  businessName: string;
  ownerName: string;
  description: string;
  tags: string[];
  location: LatLon;
  geohash: string;
  villageId: string;
  serviceRadiusKm: number;
  homeService: boolean;
  availableToday: boolean;
  languages: string[];
  photoUrls: string[];
  status: "active" | "paused" | "removed";
  verified: boolean;
  needsReconfirmation: boolean;
  createdAt: unknown;
};

export type NewListingInput = {
  categoryId: string;
  businessName: string;
  ownerName: string;
  description: string;
  tags: string[];
  villageId: string;
  useGps: LatLon | null;
  serviceRadiusKm: number;
  homeService: boolean;
  availableToday: boolean;
  languages: string[];
  contactPhone: string;
  whatsappNumber: string;
  photoFiles: File[];
};

/** Creates a listing doc + its private/contact subcollection doc, uploading
 * and compressing any photos first. Returns the new listing id. */
export async function createListing(
  ownerId: string,
  input: NewListingInput
): Promise<string> {
  const village = VILLAGES.find((v) => v.id === input.villageId);
  const location = input.useGps ?? (village ? { lat: village.lat, lon: village.lon } : null);
  if (!location) throw new Error("A village or GPS location is required.");

  const listingsRef = collection(db, "listings");
  const docRef = await addDoc(listingsRef, {
    owner_id: ownerId,
    category_id: input.categoryId,
    business_name: input.businessName,
    owner_name: input.ownerName,
    description: input.description,
    tags: input.tags,
    geopoint: location,
    geohash: geohashFor(location),
    village_id: input.villageId,
    service_radius_km: input.serviceRadiusKm,
    home_service: input.homeService,
    available_today: input.availableToday,
    languages: input.languages,
    photo_urls: [] as string[],
    status: "active",
    verified: false,
    plan: "free",
    needs_reconfirmation: false,
    reconfirmation_requested_at: null,
    search_text: `${input.businessName} ${input.tags.join(" ")}`.toLowerCase(),
    created_at: serverTimestamp(),
    last_active_at: serverTimestamp(),
  });

  await setDoc(doc(db, "listings", docRef.id, "private", "contact"), {
    contact_phone: input.contactPhone,
    whatsapp_number: input.whatsappNumber || input.contactPhone,
  });

  if (input.photoFiles.length > 0) {
    const urls = await Promise.all(
      input.photoFiles.slice(0, 3).map(async (file, i) => {
        const blob = await compressImage(file);
        const photoRef = ref(storage, `listings/${docRef.id}/${i}.jpg`);
        await uploadBytes(photoRef, blob, { contentType: "image/jpeg" });
        return getDownloadURL(photoRef);
      })
    );
    await updateDoc(docRef, { photo_urls: urls });
  }

  return docRef.id;
}

function fromDoc(id: string, data: Record<string, unknown>): Listing {
  const gp = data.geopoint as LatLon;
  return {
    id,
    ownerId: data.owner_id as string,
    categoryId: data.category_id as string,
    businessName: data.business_name as string,
    ownerName: data.owner_name as string,
    description: (data.description as string) ?? "",
    tags: (data.tags as string[]) ?? [],
    location: gp,
    geohash: data.geohash as string,
    villageId: data.village_id as string,
    serviceRadiusKm: (data.service_radius_km as number) ?? 10,
    homeService: !!data.home_service,
    availableToday: !!data.available_today,
    languages: (data.languages as string[]) ?? [],
    photoUrls: (data.photo_urls as string[]) ?? [],
    status: (data.status as Listing["status"]) ?? "active",
    verified: !!data.verified,
    needsReconfirmation: !!data.needs_reconfirmation,
    createdAt: data.created_at,
  };
}

export function useMyListings(ownerId: string | undefined) {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!ownerId) {
      setListings([]);
      setLoading(false);
      return;
    }
    const q = query(
      collection(db, "listings"),
      where("owner_id", "==", ownerId),
      orderBy("created_at", "desc")
    );
    const unsubscribe = onSnapshot(q, (snap) => {
      setListings(snap.docs.map((d) => fromDoc(d.id, d.data())));
      setLoading(false);
    });
    return () => unsubscribe();
  }, [ownerId]);

  return { listings, loading };
}

export async function setAvailableToday(listingId: string, value: boolean) {
  // Any deliberate action on your own listing is proof the seller is still
  // around — bump last_active_at so the stale-listing check (see
  // functions/src/stale.ts) doesn't flag someone who's clearly still here.
  await updateDoc(doc(db, "listings", listingId), {
    available_today: value,
    last_active_at: serverTimestamp(),
  });
}

export async function setListingStatus(
  listingId: string,
  status: "active" | "paused"
) {
  await updateDoc(doc(db, "listings", listingId), {
    status,
    last_active_at: serverTimestamp(),
  });
}

/** The "Yes, still active" tap on the My business screen's reconfirmation
 * banner (see src/app/mine/page.tsx) — clears the flag the stale-listing
 * Cloud Function set and resets its clock. */
export async function confirmStillActive(listingId: string) {
  await updateDoc(doc(db, "listings", listingId), {
    needs_reconfirmation: false,
    reconfirmation_requested_at: null,
    last_active_at: serverTimestamp(),
  });
}
