import { initializeApp, getApps, getApp, type FirebaseOptions } from "firebase/app";
import {
  getAuth,
  connectAuthEmulator,
  RecaptchaVerifier,
} from "firebase/auth";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { getStorage, connectStorageEmulator } from "firebase/storage";
import {
  initializeAppCheck,
  ReCaptchaV3Provider,
} from "firebase/app-check";

// All values come from NEXT_PUBLIC_ env vars (see .env.local.example).
// Never put Firebase Admin / service-account credentials here — this file
// ships to the browser.
const useEmulators = process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS === "true";
const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "demo-gawsetu";

// getAuth() below throws auth/invalid-api-key synchronously on an empty
// string — it needs *a* well-formed value, never a real one, before it'll
// even let connectAuthEmulator() redirect it. So against the emulators,
// fall back to safe dummy values for anything left blank, rather than
// depending on every .env.local being filled in correctly.
const firebaseConfig: FirebaseOptions = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || (useEmulators ? "demo-api-key" : undefined),
  authDomain:
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ||
    (useEmulators ? `${projectId}.firebaseapp.com` : undefined),
  projectId,
  storageBucket:
    process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ||
    (useEmulators ? `${projectId}.appspot.com` : undefined),
  messagingSenderId:
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ||
    (useEmulators ? "000000000000" : undefined),
  appId:
    process.env.NEXT_PUBLIC_FIREBASE_APP_ID ||
    (useEmulators ? "1:000000000000:web:demo0000000000000000" : undefined),
};

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

let emulatorsConnected = false;
export function connectEmulatorsOnce() {
  if (!useEmulators || emulatorsConnected || typeof window === "undefined") return;
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
  connectStorageEmulator(storage, "127.0.0.1", 9199);
  emulatorsConnected = true;
}

// App Check: skip entirely against the emulators (and when no site key is
// configured yet) so local dev never blocks on it.
export function initAppCheckOnce() {
  if (typeof window === "undefined" || useEmulators) return;
  const siteKey = process.env.NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY;
  if (!siteKey) return;
  initializeAppCheck(app, {
    provider: new ReCaptchaV3Provider(siteKey),
    isTokenAutoRefreshEnabled: true,
  });
}

// Firebase Phone Auth needs an invisible reCAPTCHA container in the DOM.
// A RecaptchaVerifier renders a grecaptcha widget into its container the
// first time it's used — constructing a second one against the same
// container (e.g. the user retries sendOtp() after an error, or clicks
// Send OTP twice before the button disables) throws "reCAPTCHA has
// already been rendered in this element." Cache one instance per
// container and reuse it instead of constructing a fresh one on every
// call.
const recaptchaVerifiers = new Map<string, RecaptchaVerifier>();

export function getRecaptchaVerifier(containerId: string) {
  const existing = recaptchaVerifiers.get(containerId);
  if (existing) return existing;
  const verifier = new RecaptchaVerifier(auth, containerId, { size: "invisible" });
  recaptchaVerifiers.set(containerId, verifier);
  return verifier;
}
