import { onCall, HttpsError } from "firebase-functions/v2/https";
import { getAuth } from "firebase-admin/auth";
import { getFirestore, FieldValue } from "firebase-admin/firestore";

const REGION = "asia-south1";

async function writeAuditLog(actorUid: string, action: string, targetUid: string) {
  await getFirestore().collection("admin_audit_log").add({
    actor_uid: actorUid,
    action,
    target_uid: targetUid,
    created_at: FieldValue.serverTimestamp(),
  });
}

/** Grants the "admin" custom claim to another user. Only callable by someone
 * who already carries that claim — so the very first admin has to be set a
 * different way: see scripts/grant-first-admin.mjs, which uses the Admin SDK
 * directly with a service-account key (never exposed to the client). */
export const grantAdmin = onCall({ region: REGION }, async (request) => {
  if (!request.auth) throw new HttpsError("unauthenticated", "Sign in first.");
  if (request.auth.token.admin !== true) {
    throw new HttpsError("permission-denied", "Admin only.");
  }
  const targetUid = request.data?.uid;
  if (typeof targetUid !== "string" || !targetUid) {
    throw new HttpsError("invalid-argument", "uid is required.");
  }

  const auth = getAuth();
  const user = await auth.getUser(targetUid);
  await auth.setCustomUserClaims(targetUid, { ...user.customClaims, admin: true });
  await writeAuditLog(request.auth.uid, "grant_admin", targetUid);

  return { ok: true };
});

export const revokeAdmin = onCall({ region: REGION }, async (request) => {
  if (!request.auth) throw new HttpsError("unauthenticated", "Sign in first.");
  if (request.auth.token.admin !== true) {
    throw new HttpsError("permission-denied", "Admin only.");
  }
  const targetUid = request.data?.uid;
  if (typeof targetUid !== "string" || !targetUid) {
    throw new HttpsError("invalid-argument", "uid is required.");
  }

  const auth = getAuth();
  const user = await auth.getUser(targetUid);
  const claims = { ...user.customClaims };
  delete claims.admin;
  await auth.setCustomUserClaims(targetUid, claims);
  await writeAuditLog(request.auth.uid, "revoke_admin", targetUid);

  return { ok: true };
});
