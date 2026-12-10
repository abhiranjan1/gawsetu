import type { CapacitorConfig } from "@capacitor/cli";

// Capacitor wraps the deployed PWA in a thin native shell (Play Store / App
// Store presence + native plugin access — push notifications, a native
// geolocation prompt, Play Integrity/App Attest for App Check) rather than
// bundling a static export, since the app talks to Firebase directly and
// doesn't need its own server beyond Firebase App Hosting.
//
// Before building for a store, change `server.url` to your real deployed
// domain (and remove `cleartext` once that domain is HTTPS, which App
// Hosting gives you by default).
const config: CapacitorConfig = {
  appId: "in.gaonsetu.app",
  appName: "GaonSetu",
  webDir: "public",
  server: {
    url: "https://REPLACE-WITH-YOUR-DOMAIN.web.app",
    cleartext: false,
  },
};

export default config;
