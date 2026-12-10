// Sets the "admin" custom claim on one user directly via the Admin SDK.
// Needed exactly once, to create your first admin account — every admin
// after that is granted through the `grantAdmin` Cloud Function (which
// requires the caller to already be an admin, so it can't bootstrap itself).
//
// Usage:
//   1. Firebase console → Authentication → sign in once with the phone
//      number that should be the first admin, so the user account exists.
//   2. Copy that user's UID from the console (or from your own Firestore
//      `profiles` collection — the doc id is the UID).
//   3. Firebase console → Project settings → Service accounts →
//      Generate new private key → save as serviceAccountKey.json in the
//      project root (already .gitignore'd — never commit it).
//   4. node scripts/grant-first-admin.mjs <uid>

import { initializeApp, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { readFileSync } from "node:fs";

const uid = process.argv[2];
if (!uid) {
  console.error("Usage: node scripts/grant-first-admin.mjs <uid>");
  process.exit(1);
}

const serviceAccount = JSON.parse(readFileSync("./serviceAccountKey.json", "utf8"));
initializeApp({ credential: cert(serviceAccount) });

const user = await getAuth().getUser(uid);
await getAuth().setCustomUserClaims(uid, { ...user.customClaims, admin: true });

console.log(`Granted admin to ${user.phoneNumber ?? uid}. They must sign out and back in (or wait for their token to refresh) to see it take effect.`);
