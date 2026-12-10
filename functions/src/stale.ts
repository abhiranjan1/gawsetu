import { onSchedule } from "firebase-functions/v2/scheduler";
import { getFirestore, FieldValue, Timestamp } from "firebase-admin/firestore";

const REGION = "asia-south1";

// Planning doc, section 11 ("Risks and decisions"): "Stale listings — a
// 30–60-day 'still active?' check, auto-pause on no reply." Implemented as
// two thresholds rather than one message-and-wait, since this project has
// no push channel (FCM) wired up yet to actually deliver a nudge:
//   1. No activity for REQUEST_AFTER_DAYS -> flagged `needs_reconfirmation`.
//     The seller sees a "Still active?" banner next time they open My
//     business (src/app/mine/page.tsx) and one tap clears it.
//   2. Still flagged, unconfirmed, after another AUTOPAUSE_AFTER_DAYS ->
//     auto-paused, same outcome the PRD describes, and logged exactly like
//     every other automated moderation action (see onReportCreated).
const REQUEST_AFTER_DAYS = 45;
const AUTOPAUSE_AFTER_DAYS = 15; // on top of the above, i.e. 60 days total
const BATCH_LIMIT = 300; // per query, per run — plenty at pilot scale

function daysAgo(days: number): Timestamp {
  return Timestamp.fromMillis(Date.now() - days * 24 * 60 * 60 * 1000);
}

export const autoPauseStaleListings = onSchedule(
  { region: REGION, schedule: "every day 03:00", timeZone: "Asia/Kolkata" },
  async () => {
    const db = getFirestore();

    // Step 1 — flag listings nobody has touched in a while.
    const toFlag = await db
      .collection("listings")
      .where("status", "==", "active")
      .where("needs_reconfirmation", "==", false)
      .where("last_active_at", "<=", daysAgo(REQUEST_AFTER_DAYS))
      .limit(BATCH_LIMIT)
      .get();

    if (!toFlag.empty) {
      const batch = db.batch();
      toFlag.docs.forEach((d) =>
        batch.update(d.ref, {
          needs_reconfirmation: true,
          reconfirmation_requested_at: FieldValue.serverTimestamp(),
        })
      );
      await batch.commit();
    }

    // Step 2 — auto-pause whoever didn't confirm in time.
    const toPause = await db
      .collection("listings")
      .where("needs_reconfirmation", "==", true)
      .where("status", "==", "active")
      .where("reconfirmation_requested_at", "<=", daysAgo(AUTOPAUSE_AFTER_DAYS))
      .limit(BATCH_LIMIT)
      .get();

    if (!toPause.empty) {
      const batch = db.batch();
      toPause.docs.forEach((d) => batch.update(d.ref, { status: "paused" }));
      await batch.commit();

      const auditBatch = db.batch();
      toPause.docs.forEach((d) => {
        const ref = db.collection("admin_audit_log").doc();
        auditBatch.set(ref, {
          actor_uid: "system:stale-auto-pause",
          action: "auto_pause_stale_listing",
          target_uid: d.id,
          created_at: FieldValue.serverTimestamp(),
        });
      });
      await auditBatch.commit();
    }
  }
);
