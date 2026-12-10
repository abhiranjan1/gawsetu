import { onDocumentCreated } from "firebase-functions/v2/firestore";
import { getFirestore, FieldValue } from "firebase-admin/firestore";

const REGION = "asia-south1";
const AUTO_PAUSE_THRESHOLD = 3;

/** Auto-pauses a listing once it collects 3 open reports — the PRD's own
 * safety rule. Runs server-side because the client (firestore.rules) is
 * only allowed to create reports, never read or tally them. */
export const onReportCreated = onDocumentCreated(
  { region: REGION, document: "reports/{reportId}" },
  async (event) => {
    const report = event.data?.data();
    const listingId = report?.listing_id as string | undefined;
    if (!listingId) return;

    const db = getFirestore();
    const openReports = await db
      .collection("reports")
      .where("listing_id", "==", listingId)
      .where("status", "==", "open")
      .get();

    if (openReports.size < AUTO_PAUSE_THRESHOLD) return;

    const listingRef = db.collection("listings").doc(listingId);
    const listingSnap = await listingRef.get();
    if (!listingSnap.exists || listingSnap.data()?.status !== "active") return;

    await listingRef.update({ status: "paused" });
    await db.collection("admin_audit_log").add({
      actor_uid: "system:auto-pause",
      action: "auto_pause_listing",
      target_uid: listingId,
      reason: `${openReports.size} open reports`,
      created_at: FieldValue.serverTimestamp(),
    });
  }
);
