import { geohashForLocation, geohashQueryBounds, distanceBetween } from "geofire-common";

/** Firestore GeoPoint-shaped plain object, lat/lon in degrees. */
export type LatLon = { lat: number; lon: number };

export function geohashFor({ lat, lon }: LatLon): string {
  return geohashForLocation([lat, lon]);
}

/** Bounding-box ranges covering a circle, for the geohash range-query pattern
 * described in the planning doc's "Nearby search without PostGIS" section. */
export function boundsFor(center: LatLon, radiusKm: number) {
  return geohashQueryBounds([center.lat, center.lon], radiusKm * 1000);
}

/** Exact great-circle distance in km — used to filter out the bounding
 * box's false positives after the geohash range queries come back. */
export function distanceKm(a: LatLon, b: LatLon): number {
  return distanceBetween([a.lat, a.lon], [b.lat, b.lon]);
}
