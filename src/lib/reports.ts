import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

/** Reports are written directly from the client (firestore.rules allows a
 * signed-in user to create one, naming themselves as reporter). The
 * auto-pause-at-3-reports logic lives server-side, in the Cloud Function
 * `onReportCreated` (functions/src/reports.ts), since that must run with
 * privileges the client doesn't have. */
export async function reportListing(
  reporterId: string,
  listingId: string,
  reason: string,
  note: string
) {
  await addDoc(collection(db, "reports"), {
    reporter_id: reporterId,
    listing_id: listingId,
    reason,
    note,
    status: "open",
    created_at: serverTimestamp(),
  });
}
