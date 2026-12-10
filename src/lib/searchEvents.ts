import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

/** Raw material for the unmet-demand report (Stage 6): every search a
 * consumer makes, matched category or not. Write-only from the client —
 * nobody reads this back except the admin dashboard, via the Admin SDK. */
export async function logSearchEvent(input: {
  consumerId: string;
  categoryId: string | null;
  queryText: string;
  radiusKm: number;
  inputType: "voice" | "text";
}) {
  await addDoc(collection(db, "search_events"), {
    consumer_id: input.consumerId,
    category_id: input.categoryId,
    query_text: input.queryText,
    radius_km: input.radiusKm,
    input_type: input.inputType,
    created_at: serverTimestamp(),
  });
}
