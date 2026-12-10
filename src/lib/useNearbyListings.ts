"use client";

import { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  query,
  where,
  orderBy,
  startAt,
  endAt,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { boundsFor, distanceKm, type LatLon } from "@/lib/geo";

export type NearbyListing = {
  id: string;
  categoryId: string;
  businessName: string;
  villageId: string;
  homeService: boolean;
  availableToday: boolean;
  verified: boolean;
  distanceKm: number;
};

export type NearbyFilters = {
  availableOnly?: boolean;
  homeServiceOnly?: boolean;
};

/** The geohash bounding-box pattern from the planning doc's "Nearby search
 * without PostGIS" section: one range query per bound, merged, then
 * filtered again by exact distance to drop the box's corner false
 * positives, then sorted. Runs client-side here; moves into a Cloud
 * Function once contact reveal (Stage 5) needs to hide phone numbers from
 * the same read. */
export function useNearbyListings(
  center: LatLon,
  radiusKm: number,
  categoryId: string,
  filters: NearbyFilters = {}
) {
  const [listings, setListings] = useState<NearbyListing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    async function run() {
      const bounds = boundsFor(center, radiusKm);
      const base = collection(db, "listings");

      const snapshots = await Promise.all(
        bounds.map(([start, end]) =>
          getDocs(
            query(
              base,
              where("category_id", "==", categoryId),
              where("status", "==", "active"),
              orderBy("geohash"),
              startAt(start),
              endAt(end)
            )
          )
        )
      );

      const seen = new Map<string, NearbyListing>();
      for (const snap of snapshots) {
        for (const d of snap.docs) {
          const data = d.data();
          const gp = data.geopoint as LatLon;
          const distance = distanceKm(center, gp);
          if (distance > radiusKm) continue; // drop the box's corners
          if (filters.availableOnly && !data.available_today) continue;
          if (filters.homeServiceOnly && !data.home_service) continue;
          seen.set(d.id, {
            id: d.id,
            categoryId: data.category_id,
            businessName: data.business_name,
            villageId: data.village_id,
            homeService: !!data.home_service,
            availableToday: !!data.available_today,
            verified: !!data.verified,
            distanceKm: distance,
          });
        }
      }

      if (!cancelled) {
        setListings([...seen.values()].sort((a, b) => a.distanceKm - b.distanceKm));
        setLoading(false);
      }
    }

    run().catch(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [center.lat, center.lon, radiusKm, categoryId, filters.availableOnly, filters.homeServiceOnly]);

  return { listings, loading };
}
