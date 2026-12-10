// Starter village list, carried over from the prototype. In a real pilot
// this would be the actual villages/wards of the launch block — replace or
// extend this list (and re-run a village seed, same pattern as categories)
// before going live in a new area.
export type Village = {
  id: string;
  nameHi: string;
  nameEn: string;
  lat: number;
  lon: number;
};

export const VILLAGES: Village[] = [
  { id: "rampur", nameHi: "रामपुर", nameEn: "Rampur", lat: 26, lon: 85 },
  { id: "shivpur", nameHi: "शिवपुर", nameEn: "Shivpur", lat: 26.05, lon: 85.06 },
  { id: "madhopur", nameHi: "माधोपुर", nameEn: "Madhopur", lat: 25.96, lon: 85.12 },
  { id: "chakia", nameHi: "चकिया", nameEn: "Chakia", lat: 26.15, lon: 85.02 },
  { id: "lalganj", nameHi: "लालगंज", nameEn: "Lalganj", lat: 26.22, lon: 85.25 },
  { id: "bhagwanpur", nameHi: "भगवानपुर", nameEn: "Bhagwanpur", lat: 25.8, lon: 85.15 },
];
