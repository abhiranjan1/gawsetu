import { getFunctions, httpsCallable, connectFunctionsEmulator } from "firebase/functions";
import { app } from "@/lib/firebase";

const functions = getFunctions(app, "asia-south1");

if (
  typeof window !== "undefined" &&
  process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS === "true"
) {
  connectFunctionsEmulator(functions, "127.0.0.1", 5001);
}

export type RevealContactResult = {
  phone: string;
  whatsapp: string;
  remainingToday: number;
};

/** Calls the `revealContact` Cloud Function (functions/src/reveal.ts) — the
 * only place a consumer's app ever sees a seller's phone number. Throws with
 * a user-facing message on the daily-limit or auth failures the function
 * raises. */
export async function revealContact(listingId: string): Promise<RevealContactResult> {
  const call = httpsCallable<{ listingId: string }, RevealContactResult>(
    functions,
    "revealContact"
  );
  const result = await call({ listingId });
  return result.data;
}

/** Calls the `deleteAccount` Cloud Function (functions/src/account.ts) — the
 * DPDP-required self-service deletion path. The caller is responsible for
 * signing the user out / redirecting once this resolves; the function has
 * already disabled their sign-in server-side by the time it returns. */
export async function deleteAccount(): Promise<{ ok: true; listingsDeleted: number }> {
  const call = httpsCallable<void, { ok: true; listingsDeleted: number }>(
    functions,
    "deleteAccount"
  );
  const result = await call();
  return result.data;
}
