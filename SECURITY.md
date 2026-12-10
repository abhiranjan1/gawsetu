# Pre-launch security & performance checklist

Run through this before opening the pilot to real sellers/consumers. Items
marked **(code)** are already implemented in this repo; the rest need to be
done once against your actual Firebase project (which is why they're a
checklist, not more code).

## Already enforced in code

- [x] Phone numbers never sit on a client-readable document — they live in
  `listings/{id}/private/contact`, which `firestore.rules` restricts to the
  listing's own owner, with everyone else routed through `revealContact`
  (Cloud Function, Admin SDK, 30/day rate limit per user).
- [x] A listing auto-pauses at 3 open reports (`functions/src/reports.ts`),
  without needing an admin to be watching.
- [x] Every write to `categories`, listing moderation (pause/verify/remove),
  and the `reports`/`admin_audit_log` reads require the `admin` custom
  claim — and that claim can only be granted by an existing admin (or the
  one-time bootstrap script, which needs your service-account key).
- [x] Basic security headers (`next.config.mjs`): no sniffing, no framing,
  conservative `Permissions-Policy` (geolocation only for this origin, no
  camera/mic access beyond what Storage's upload `<input>` needs).
- [x] Storage uploads are capped at 1 MB and restricted to jpeg/png/webp
  (`storage.rules`), and compressed client-side before that cap is even hit.

## To do once, against your real project

- [ ] **Enable App Check** (Firebase console → App Check) for Firestore,
  Functions and Storage, and set `NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY` —
  without it, `src/lib/firebase.ts`'s `initAppCheckOnce()` silently no-ops.
  Test that a real device can still sign in and search after enforcing it;
  App Check has been known to block very old Android WebViews.
- [ ] **Test Phone Auth on a real low-end Android phone** on a weak mobile
  connection, not just a laptop browser — reCAPTCHA/Play Integrity friction
  is the most likely real-world drop-off point.
- [ ] **Deploy Firestore/Storage rules and indexes** and confirm with the
  Firebase console's Rules Playground that a non-owner truly cannot read
  `listings/{id}/private/contact`, and that a non-admin truly cannot read
  `reports` or write `categories`.
- [ ] **Confirm current Phone Auth SMS pricing** for Indian numbers at your
  expected volume (Firebase console → Usage and billing) before opening
  sign-ups publicly.
- [ ] **Load-test the geohash radius query** (`useNearbyListings`) once a
  pilot block has a few hundred real listings — it reads every doc in the
  bounding box client-side today; if that gets slow, move the query (and the
  post-filter) into a callable Cloud Function instead.
- [ ] **Review `functions/` Cloud Function logs** after a few days of real
  traffic for repeated `resource-exhausted` (daily limit hit) or
  `not-found` errors, which usually mean a UX problem, not an attack.
- [ ] **Legal**: Terms of Service, Privacy Policy and the DPDP Act 2023
  consent notice, reviewed by a lawyer, linked from the login screen —
  this repo has no legal copy in it yet.
- [ ] **Have a second person review `firestore.rules` and `storage.rules`**
  line by line before the first real seller's phone number goes into
  Firestore. Rules bugs are the single highest-cost mistake to ship here.
