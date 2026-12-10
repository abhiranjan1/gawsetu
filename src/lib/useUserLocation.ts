"use client";

import { useEffect, useState } from "react";
import { VILLAGES } from "@/lib/villages";
import type { LatLon } from "@/lib/geo";

const STORAGE_KEY = "gs_village";

/** Where the consumer is searching from: either a picked village or a live
 * GPS fix. Persists the village choice across visits (GPS is re-requested
 * each session rather than cached, since it can go stale). */
export function useUserLocation() {
  const [villageId, setVillageId] = useState(VILLAGES[0].id);
  const [gps, setGps] = useState<LatLon | null>(null);
  const [gpsError, setGpsError] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && VILLAGES.some((v) => v.id === saved)) setVillageId(saved);
    } catch {
      /* localStorage unavailable — fall back to the default village */
    }
  }, []);

  function chooseVillage(id: string) {
    setVillageId(id);
    setGps(null);
    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch {
      /* ignore */
    }
  }

  function useMyLocation() {
    if (!navigator.geolocation) {
      setGpsError("GPS not available on this device.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGps({ lat: pos.coords.latitude, lon: pos.coords.longitude });
        setGpsError("");
      },
      () => setGpsError("Could not get your location. Pick a village.")
    );
  }

  const village = VILLAGES.find((v) => v.id === villageId) ?? VILLAGES[0];
  const location: LatLon = gps ?? { lat: village.lat, lon: village.lon };

  return { location, villageId, village, gps, gpsError, chooseVillage, useMyLocation };
}
