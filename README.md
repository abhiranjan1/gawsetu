# GaonSetu

A free, voice-enabled, Hindi + English directory that connects villagers with
nearby sellers and service providers. Built with Next.js + Firebase.

This repo currently has:

- **Stage 1 — Foundation and login**: language switch, phone-OTP sign-in
  (Firebase Authentication), a `profiles/{uid}` Firestore document created on
  first login, and the bottom-nav shell (Home / Add my business / My
  business).
- **Stage 2 — Categories**: the starter taxonomy (12 categories, carried over
  from the prototype's vetted Hindi names/synonyms), a seed script, the Home
  icon grid reading live from Firestore, a category page that lists
  sub-categories, and a minimal admin CRUD page at `/admin/categories`
  (gated on an `admin` custom claim that Stage 6 grants).

Everything else — the seller form, radius + voice search, contact reveal,
the rest of the admin panel — comes in later stages, in the order laid out in
the project's planning doc.

## 1. Create the Firebase project

1. Go to the [Firebase console](https://console.firebase.google.com) → Add project.
2. Upgrade it to the **Blaze** (pay-as-you-go) plan — required for Phone Auth
   at volume and for Cloud Functions' outbound networking. You still pay
   nothing until you exceed the free quotas.
3. Enable, in the console:
   - **Authentication** → Sign-in method → **Phone**
   - **Firestore Database** → Create database → **Native mode**, region
     `asia-south1` (Mumbai)
   - **Storage**
   - **App Check** (Apps → App Check) — register reCAPTCHA v3 for the web app
4. Add a **Web app** (</> icon) in Project settings → General → Your apps.
   Copy the config values into `.env.local` (see step 2 below).

## 2. Local setup

```bash
cp .env.local.example .env.local
# paste in the values Firebase gave you in step 1.4
npm install
npm run dev
```

Open http://localhost:3000 — you should see the language switch and the
phone-OTP login screen. Phone Auth on `localhost` needs either a real test
phone number (Authentication → Sign-in method → Phone → Phone numbers for
testing) or the Firebase emulators (next).

Once you can sign in, seed the category list so the Home screen's icon grid
has something to show:

```bash
# Firebase console → Project settings → Service accounts → Generate new
# private key → save the file as serviceAccountKey.json in the project root
npm run seed:categories
```

(Against the emulators instead, skip the service account and set
`FIRESTORE_EMULATOR_HOST=127.0.0.1:8080` before running the same command.)

## 3. Running against the Firebase emulators (recommended while developing)

```bash
npm install -g firebase-tools   # once
firebase login
firebase use --add              # pick the project you created in step 1
```

Set `NEXT_PUBLIC_USE_FIREBASE_EMULATORS=true` in `.env.local`, then in one
terminal:

```bash
npm run emulators
```

and in another:

```bash
npm run dev
```

The emulator UI (printed in the terminal) lets you see Firestore documents
and Auth users as you click through the app, and OTPs in the emulator are
fake/instant — no real SMS is sent.

## 4. Deploying

```bash
firebase deploy --only firestore:rules,firestore:indexes,storage
```

Hosting (the Next.js app itself) is deployed via Firebase App Hosting — see
the Firebase console → Build → App Hosting → connect this GitHub repo, which
gives you automatic deploys on push to `main`.

## Project structure

```
src/
  app/            Next.js App Router pages (login, home, add, mine)
  components/      AuthProvider (Firebase Auth + profile doc), BottomNav
  lib/firebase.ts  Firebase client SDK init (Auth, Firestore, Storage, App Check)
  i18n/            next-intl config (Hindi default, English toggle)
  messages/        hi.json / en.json translation strings
firestore.rules    Security rules — profiles are owner-only; listing contact
                    details live in a private subcollection no client can read
storage.rules      Seller photo uploads: image-only, 1 MB cap
```

## Why some things aren't here yet

- **Radius search** needs the `geofire-common` geohashing approach (already a
  dependency in `package.json`) — arriving with the category/listings stages.
- **Reveal of phone numbers** is a Cloud Function, not a client Firestore
  read — the `functions/` directory and that endpoint come with the
  contact-reveal stage.
- **Seller fee / billing** stays switched off until after the pilot, per the
  product plan.
