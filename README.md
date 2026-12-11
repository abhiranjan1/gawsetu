# GaonSetu

A free, voice-enabled, Hindi + English directory that connects villagers with
nearby sellers and service providers. Built with Next.js + Firebase.

This repo currently has, end to end:

- **Stage 1 — Foundation and login**: language switch, phone-OTP sign-in
  (Firebase Authentication), a `profiles/{uid}` Firestore document created on
  first login, and the bottom-nav shell.
- **Stage 2 — Categories**: the starter taxonomy (12 categories, carried over
  from the prototype's vetted Hindi names/synonyms), a seed script, the Home
  icon grid reading live from Firestore, and category/sub-category pages.
- **Stage 3 — Seller signup**: the 4-step "Add my business" form (category,
  details, location, contact + up to 3 photos, compressed client-side before
  upload), and "My business" with an Available-today toggle and pause/resume.
- **Stage 4 — Search & radius**: geohash-based nearby search
  (`geofire-common`), radius/available-today/home-service filter chips, and
  voice + text search with fuzzy category matching (ported from the
  prototype's dice-coefficient matcher) and the confirm-card / chip-choice UX.
- **Stage 5 — Contact reveal & safety**: a `functions/` Cloud Functions
  project with `revealContact` (the only place a phone number is ever sent to
  a client — rate-limited to 30/day per user, logs `contact_events`), and
  `onReportCreated` (auto-pauses a listing at 3 open reports).
- **Stage 6 — Admin panel**: `/admin/reports` (resolve open reports),
  `/admin/listings` (pause/verify/remove any listing), `/admin/categories`
  (Stage 2's CRUD) — all gated on an `admin` custom claim, granted via the
  `grantAdmin` Cloud Function (see "Granting your first admin" below).
- **Stage 7 — Polish & security**: generated PWA/app icons and favicon,
  security headers (`next.config.mjs`), `not-found`/`error`/`loading`
  screens, and `SECURITY.md` — a concrete pre-launch checklist of what's
  already enforced in code versus what still needs doing against your real
  Firebase project (App Check, rules review, a real-device Phone Auth test).
- **Stage 8 — Android & iOS (Capacitor)**: `capacitor.config.ts` wraps the
  deployed PWA in a thin native shell for the Play Store / App Store — see
  "Android & iOS" below for the one-time setup once Stage 7's checklist is
  done and the app is deployed.
- **Stage 9 — Unmet-demand report**: `/admin/demand` reads the last 500
  `search_events` client-side (admin-only read, added to `firestore.rules`)
  and shows which typed/spoken searches matched no category — the raw
  signal for which new categories or synonyms to add — plus top matched
  categories and the voice-vs-text split.
- **Stage 10 — DPDP consent & account deletion**: the login screen now has
  an 18+ confirmation and a Terms/Privacy acceptance checkbox (recorded on
  the profile doc with a consent version, so a future policy change can ask
  again), draft `/legal/terms` and `/legal/privacy` pages, and a
  "Delete my account" button on `/profile` backed by a `deleteAccount`
  Cloud Function that removes the user's profile, every listing they own
  (private contact doc included) and their photos, then disables their
  sign-in.
- **Stage 11 — Stale listings & verified badge**: a scheduled Cloud Function
  (`autoPauseStaleListings`, daily) flags a listing "still active?" after 45
  days with no owner activity, and auto-pauses it after another 15 days with
  no confirmation — the seller clears this with one tap on `/mine`. The
  `verified` flag admins already set in `/admin/listings` now actually shows
  (a ✅ badge) on `/mine` and in consumer-facing search results.

**Worth revisiting once there's real traffic** — the demand report above is
a rolling 500-event window read directly by the admin's browser, which is
fine at today's volume. Once searches are frequent enough that 500 events
cover only a few hours, move the aggregation to a scheduled Cloud Function
(writing daily rollups) or a BigQuery export, rather than scaling the
client-side read.

## 1. Run it locally right now (no Firebase project needed)

`.firebaserc` points at `demo-gawsetu` — a `demo-` project id is a Firebase
convention for emulator-only use, so this runs fully offline: no real
Firebase project, no `firebase login`, no billing, no Google account at all.
This is the fastest way to actually see the app running.

```bash
npm install -g firebase-tools   # once
cp .env.local.example .env.local   # already defaults to the emulators
npm install
```

Then, in one terminal:

```bash
npm run emulators
```

and in another:

```bash
npm run dev
```

Open http://localhost:3000 — language switch, phone-OTP login (OTPs are
fake/instant against the emulator, any 6 digits work), search, seller
signup. The emulator UI (URL printed in the terminal, usually
http://127.0.0.1:4000) shows Firestore documents, Auth users and Functions
logs live as you click through.

Seed the starter categories once (either terminal, while the emulators are running):

```bash
FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 npm run seed:categories
```

## 2. Create a real Firebase project (needed to deploy or go live)

1. Go to the [Firebase console](https://console.firebase.google.com) → Add project.
2. Upgrade it to the **Blaze** (pay-as-you-go) plan — required for Phone Auth
   at volume and for Cloud Functions. You still pay nothing until you exceed
   the free quotas.
3. Enable, in the console:
   - **Authentication** → Sign-in method → **Phone**
   - **Firestore Database** → Create database → **Native mode**, region
     `asia-south1` (Mumbai)
   - **Storage**
   - **App Check** (Apps → App Check) — register reCAPTCHA v3 for the web app
4. Add a **Web app** (</> icon) in Project settings → General → Your apps.
   Copy the config values into `.env.local`, replacing the `demo-gawsetu`
   project id and setting `NEXT_PUBLIC_USE_FIREBASE_EMULATORS=false`.
5. `firebase login`, then `firebase use --add` from the project root and
   pick this project — this is what `firebase deploy` (section 5) and
   `npm run seed:categories` (without the `FIRESTORE_EMULATOR_HOST` prefix
   above) will target from then on.

## 3. Cloud Functions (Stage 5)

```bash
cd functions
npm install
cd ..
firebase deploy --only functions
```

`revealContact`, `onReportCreated`, `grantAdmin`/`revokeAdmin` and
`deleteAccount` all run in `asia-south1` to match Firestore. Watch them with
`cd functions && npm run logs`.

`autoPauseStaleListings` is a **scheduled** function (`firebase-functions/v2/scheduler`,
daily at 03:00 IST) — deploying it for the first time needs the Cloud
Scheduler and Cloud Pub/Sub APIs enabled on the project, which
`firebase deploy --only functions` will prompt you to enable if they aren't
already (Blaze plan, already required above, covers the small Scheduler
cost).

## 4. Granting your first admin

The `grantAdmin` Cloud Function only works for someone who's already an
admin — on purpose, so a client can't grant itself the claim. Bootstrap the
very first one directly with the Admin SDK:

1. Sign in once in the app with the phone number that should be the first
   admin (so the Auth user exists), and note its UID (Authentication tab in
   the console, or the `profiles` doc id in Firestore).
2. Firebase console → Project settings → Service accounts → Generate new
   private key → save as `serviceAccountKey.json` in the project root
   (gitignored; never commit it).
3. `npm run grant:first-admin -- <uid>`
4. That account signs out and back in (or just waits for its ID token to
   refresh, ~1 hour) and then `/profile` shows an "Admin panel" link.

Every admin after that, grant from inside the app by calling the
`grantAdmin` function with the new user's UID. There's no UI button for this
yet (it's a short list of people, so the browser console is fine for now):
while signed in as an existing admin, open devtools on the deployed app and
run the Cloud Function via the Firebase SDK already loaded on the page.

## 5. Deploying

```bash
firebase deploy --only firestore:rules,firestore:indexes,storage,functions
```

Hosting (the Next.js app itself) is deployed via Firebase App Hosting — see
the Firebase console → Build → App Hosting → connect this GitHub repo, which
gives you automatic deploys on push to `main`. This is separate from, and
doesn't need, the GitHub Actions workflow below — App Hosting watches the
repo directly, no CI config required.

### 5a. Automating rules/indexes/functions with GitHub Actions

Everything in the `firebase deploy` command above (not Hosting — that's
App Hosting's job, above) can deploy itself on every push to `main` via
`.github/workflows/firebase-deploy.yml`, already in this repo. One-time setup:

1. **Create a deploy service account** — Google Cloud console (console.cloud.google.com,
   same project as Firebase) → IAM & Admin → Service Accounts → Create
   service account → name it e.g. `github-actions-deploy`.
2. **Grant it three roles**: `Firebase Admin`, `Cloud Functions Admin`, and
   `Service Account User` (the last one lets it deploy functions that run as
   other service accounts).
3. **Create a JSON key** for that service account (Keys tab → Add key →
   Create new key → JSON) — this file is a credential; never commit it.
4. **Add two repo secrets** — GitHub → this repo → Settings → Secrets and
   variables → Actions → New repository secret:
   - `FIREBASE_SERVICE_ACCOUNT` — paste the entire JSON key file's contents.
   - `FIREBASE_PROJECT_ID` — your Firebase project's id (Project settings →
     General, or the `.firebaserc` file after `firebase use --add`).
5. Push anything touching `firestore.rules`, `firestore.indexes.json`,
   `storage.rules` or `functions/` to `main` — the workflow deploys it
   automatically. Check progress under the repo's **Actions** tab.

Before opening this to real sellers, go through `SECURITY.md`.

## 6. Android & iOS (Capacitor)

Do this once the app is deployed (step 5) and you've been through
`SECURITY.md` — Capacitor wraps the *deployed* site, so there's nothing to
wrap until it's live somewhere.

```bash
npm install   # picks up @capacitor/core + the devDependencies below
npx cap init  # if it asks, app name "GaonSetu", app id "in.gaonsetu.app" — matches capacitor.config.ts
```

Edit `capacitor.config.ts` and replace `server.url` with your real deployed
domain, then:

```bash
npx cap add android   # needs Android Studio installed
npx cap add ios       # needs Xcode, macOS only
npm run cap:sync
npx cap open android  # or: npx cap open ios
```

That opens the native project in Android Studio / Xcode, where you set the
app icon (use `public/icons/icon-512.png` as the source), version number,
and signing config, and build the `.aab` / archive for the Play Store / App
Store. Native push notifications (Firebase Cloud Messaging) and a native
geolocation prompt both need their platform's Firebase config file dropped
into the native project — `google-services.json` for Android,
`GoogleService-Info.plist` for iOS. Register an Android/iOS app for each
platform in the Firebase console (Project settings → General → Your apps →
Add app), which is where each file is downloaded from.

## Project structure

```
src/
  app/
    login, home, add, mine, profile       consumer + seller screens
    c/[id]                                category results (radius search)
    legal/terms, legal/privacy            draft ToS/Privacy (DPDP) — pending legal review
    admin/reports, admin/listings,
    admin/categories, admin/demand          admin panel (gated on admin claim)
    not-found.tsx, error.tsx, loading.tsx  Stage 7 polish
  components/   AuthProvider (Auth + profile + admin claim), BottomNav, ListingCard
  lib/
    firebase.ts        Firebase client SDK init
    categories.ts       taxonomy + live Firestore hook
    listings.ts         seller's own listings: create, list, toggle, confirmStillActive
    useNearbyListings.ts  geohash radius search (consumer side)
    match.ts            fuzzy voice/text → category matching
    geo.ts, photo.ts, villages.ts, useUserLocation.ts, searchEvents.ts, reports.ts
    functions.ts         calls the Cloud Functions below
functions/
  src/reveal.ts      revealContact — the only path to a phone number
  src/reports.ts     onReportCreated — auto-pause at 3 open reports
  src/admin.ts       grantAdmin / revokeAdmin — custom claims
  src/account.ts     deleteAccount — DPDP self-service erasure
  src/stale.ts       autoPauseStaleListings — scheduled "still active?" check
scripts/
  seed-categories.mjs       seeds the taxonomy
  grant-first-admin.mjs     bootstraps the first admin claim
firestore.rules      profiles/listings owner-only; contact info never
                     client-readable; admin claim needed for moderation
storage.rules        seller photo uploads: image-only, 1 MB cap
capacitor.config.ts   Android/iOS native shell (Stage 8)
.github/workflows/firebase-deploy.yml   auto-deploys rules/indexes/functions (see "6a")
SECURITY.md           pre-launch checklist
```
