import { onCall, HttpsError } from "firebase-functions/v2/https";
import { getFirestore, FieldValue } from "firebase-admin/firestore";

const REGION = "asia-south1";
const DAILY_LIMIT = 30;

function todayKey(): string {
  return new Date().toISOString().slice(0, 10); // YYYY-MM-DD, UTC
}

/** The only place a consumer's app ever sees a seller's phone number.
 * Enforces the 30-reveals/day limit from the planning doc's security
 * section with a Firestore transaction, then reads the listing's
 * private/contact subcollection — which Firestore rules block every
 * client from reading directly — via the Admin SDK, which bypasses rules. */
export const revealContact = onCall({ region: REGION }, async (request) => {
  if (!request.auth) throw new HttpsError("unauthenticated", "Sign in first.");
  const listingId = request.data?.listingId;
  if (typeof listingId !== "string" || !listingId) {
    throw new HttpsError("invalid-argument", "listingId is required.");
  }

  const db = getFirestore();
  const uid = request.auth.uid;
  const counterRef = db.collection("reveal_counters").doc(`${uid}_${todayKey()}`);
  const listingRef = db.collection("listings").doc(listingId);
  const contactRef = listingRef.collection("private").doc("contact");

  const { phone, whatsapp, remainingToday } = await db.runTransaction(async (tx) => {
    const [counterSnap, listingSnap, contactSnap] = await Promise.all([
      tx.get(counterRef),
      tx.get(listingRef),
      tx.get(contactRef),
    ]);

    if (!listingSnap.exists || listingSnap.data()?.status !== "active") {
      throw new HttpsError("not-found", "This listing is not available right now.");
    }
    if (!contactSnap.exists) {
      throw new HttpsError("not-found", "No contact details on file for this listing.");
    }

    const count = counterSnap.exists ? (counterSnap.data()?.count as number) : 0;
    if (count >= DAILY_LIMIT) {
      throw new HttpsError(
        "resource-exhausted",
        `You've reached today's limit of ${DAILY_LIMIT} contact reveals. Try again tomorrow.`
      );
    }

    tx.set(counterRef, { count: count + 1, updated_at: FieldValue.serverTimestamp() }, { merge: true });

    const contactData = contactSnap.data() as { contact_phone: string; whatsapp_number: string };
    return {
      phone: contactData.contact_phone,
      whatsapp: contactData.whatsapp_number,
      remainingToday: DAILY_LIMIT - (count + 1),
    };
  });

  await db.collection("contact_events").add({
    consumer_id: uid,
    listing_id: listingId,
    event_type: "reveal",
    created_at: FieldValue.serverTimestamp(),
  });

  return { phone, whatsapp, remainingToday };
});
