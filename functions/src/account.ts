import { onCall, HttpsError } from "firebase-functions/v2/https";
import { getAuth } from "firebase-admin/auth";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";

const REGION = "asia-south1";

/** Self-service account deletion (DPDP Act 2023 — see the planning doc's
 * section 6 and SECURITY.md): removes everything that is this user's own
 * data, then disables sign-in. Runs with the Admin SDK so it can delete the
 * listings/{id}/private/contact doc too, which the client can never touch
 * directly once its owning listing is gone (firestore.rules' get() on the
 * parent listing would otherwise fail once the listing itself is deleted). */
export const deleteAccount = onCall({ region: REGION }, async (request) => {
  if (!request.auth) throw new HttpsError("unauthenticated", "Sign in first.");
  const uid = request.auth.uid;

  const db = getFirestore();

  // Delete every listing this user owns, private/contact doc first (the
  // security rules path a client could never reach once its parent is gone).
  const listingsSnap = await db.collection("listings").where("owner_id", "==", uid).get();
  for (const listingDoc of listingsSnap.docs) {
    const privateSnap = await listingDoc.ref.collection("private").get();
    const batch = db.batch();
    privateSnap.docs.forEach((d) => batch.delete(d.ref));
    batch.delete(listingDoc.ref);
    await batch.commit();

    // Best-effort photo cleanup — a failed delete here must not block
    // account deletion itself.
    try {
      await getStorage().bucket().deleteFiles({ prefix: `listings/${listingDoc.id}/` });
    } catch {
      // Storage bucket may not be configured in every environment (e.g. the
      // emulator without Storage running) — safe to ignore.
    }
  }

  await db.collection("profiles").doc(uid).delete();

  // A light trail for ops — who deleted, not what they posted (that's
  // already gone above). Admin-read-only, same as every other audit entry.
  await db.collection("admin_audit_log").add({
    actor_uid: `self:${uid}`,
    action: "delete_account",
    target_uid: uid,
    created_at: FieldValue.serverTimestamp(),
  });

  await getAuth().deleteUser(uid);

  return { ok: true, listingsDeleted: listingsSnap.size };
});
