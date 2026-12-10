// Fuzzy category matching for voice/text search — ported from the working
// prototype's dice-coefficient matcher, now running against live Firestore
// categories instead of a hard-coded array.
import type { Category } from "@/lib/categories";

const FILLER_WORDS = new Set([
  "chahiye", "chaiye", "near", "me", "within", "km", "ke", "andar", "ki", "ka",
  "need", "i", "a", "the", "मुझे", "चाहिए", "चाहिये", "के", "अंदर", "किमी",
  "किलोमीटर", "की", "का", "एक",
]);

function bigrams(s: string): string[] {
  const out: string[] = [];
  for (let i = 0; i < s.length - 1; i++) out.push(s.slice(i, i + 2));
  return out;
}

/** Sørensen–Dice coefficient on character bigrams: a cheap, dependency-free
 * fuzzy-match that tolerates small spelling differences ("mistri" vs
 * "mistry") without needing a server-side search index. */
function dice(a: string, b: string): number {
  if (a === b) return 1;
  if (a.length < 2 || b.length < 2) return 0;
  const x = bigrams(a);
  const y = [...bigrams(b)];
  let matches = 0;
  for (const bigram of x) {
    const i = y.indexOf(bigram);
    if (i > -1) {
      matches++;
      y.splice(i, 1);
    }
  }
  return (2 * matches) / (x.length + y.length);
}

export type RadiusHint = { km: number } | null;

/** Pulls a stated radius ("10 km" / "10 किमी") out of free text, if present. */
export function extractRadiusKm(query: string): RadiusHint {
  const m = query.toLowerCase().match(/(\d+)\s*(km|किमी|किलोमीटर)/);
  if (!m) return null;
  const n = Number(m[1]);
  const options = [5, 10, 25, 50];
  return { km: options.reduce((a, b) => (Math.abs(b - n) < Math.abs(a - n) ? b : a)) };
}

export type CategoryMatch = { category: Category; score: number };

/** Returns up to the top 3 category matches for free-text input (typed or
 * transcribed from voice), each scored 0–1. */
export function matchCategories(query: string, categories: Category[]): CategoryMatch[] {
  const cleaned = query.toLowerCase().replace(/[.,!?]/g, "");
  const words = cleaned
    .split(/\s+/)
    .filter((w) => w.length > 1 && !FILLER_WORDS.has(w) && !/^\d+$/.test(w));

  if (words.length === 0) return [];

  return categories
    .map((category) => {
      const keywords = `${category.synonyms.join(" ")} ${category.nameHi} ${category.nameEn}`
        .toLowerCase()
        .split(/\s+/);
      let score = 0;
      for (const w of words) {
        let best = 0;
        for (const k of keywords) {
          const v =
            w === k ? 1 : w.length > 2 && k.length > 2 && (k.includes(w) || w.includes(k)) ? 0.85 : dice(w, k);
          if (v > best) best = v;
        }
        score += best;
      }
      return { category, score };
    })
    .filter((m) => m.score > 0.5)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

/** A match is confident enough to confirm with one tap (rather than showing
 * several chips to choose from) when it clearly beats the runner-up. */
export function isConfident(matches: CategoryMatch[]): boolean {
  return matches.length > 0 && matches[0].score >= 0.85 && (!matches[1] || matches[0].score > matches[1].score);
}
