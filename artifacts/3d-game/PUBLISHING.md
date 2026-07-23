# Neon Helix Drop — Publishing Guide (Google Play / AAB)

This is a 3D **web** game (React + Vite + Three.js). The proven, Google-supported path
to ship a web game on Google Play is a **Trusted Web Activity (TWA)** — a lightweight
native Android wrapper around your published game URL. The output IS a real `.aab`
file you upload to the Play Console.

## Step 1 — Publish the game to the web
1. In Replit, click **Publish** on this project. You will get a production URL like
   `https://your-app.replit.app`.
2. The game is a PWA-style single page; the published URL is what the Android app loads.

## Step 2 — Build the AAB with Bubblewrap (on your computer)
Requirements: Node.js 18+ and JDK 17 (Bubblewrap can download the Android SDK for you).

```bash
npm i -g @bubblewrap/cli
mkdir neon-helix-android && cd neon-helix-android
bubblewrap init --manifest https://YOUR-PUBLISHED-URL/manifest.webmanifest
# Answer prompts: app name "Neon Helix Drop", package id e.g. com.yourname.neonhelix,
# display mode "fullscreen", orientation "portrait".
bubblewrap build
```

Output: `app-release-bundle.aab` (upload this to Play Console) plus a signing keystore.
**Back up the keystore file and passwords — you need the same key for every update.**

Alternative (no CLI): https://www.pwabuilder.com — paste your published URL, choose
Android, and it generates the AAB the same way.

## Step 3 — Digital Asset Links (removes the browser bar)
1. After the first build, run `bubblewrap fingerprint` (or copy the SHA-256 from the
   Play Console → Setup → App integrity page).
2. Host this file at `https://YOUR-PUBLISHED-URL/.well-known/assetlinks.json`:

```json
[{
  "relation": ["delegate_permission/common.handle_all_urls"],
  "target": {
    "namespace": "android_app",
    "package_name": "com.yourname.neonhelix",
    "sha256_cert_fingerprints": ["YOUR:SHA256:FINGERPRINT"]
  }
}]
```

Ask the agent to add this file once you have the fingerprint — it takes one minute.

## Step 4 — Ad Unit IDs (ALREADY FILLED IN)
All ad logic lives in **`src/game/AdManager.ts`** in the `AD_CONFIG` object at the top.
The owner's real AdMob IDs are already stored there:
- AdMob App ID: `ca-app-pub-6225158226956884~9266218136`
- Banner: `.../1176689133` · App Open: `.../1196156421`
- Interstitial: `.../8823365007` · Rewarded: `.../2653422332`
- Cooldowns and frequency caps are configurable in the same object.

Because the game runs as a web app inside the TWA, use **AdMob H5 Games Ads
(Ad Placement API)** or **AdSense for games** — not the native AdMob Android SDK.
Apply here: https://adsense.google.com (H5 games ads require approval).
Each stub in `AdManager.ts` has a `REAL AD CALL HERE` comment showing exactly what to
replace; the fail-safe behavior (game never breaks if ads fail) is already implemented.

## Step 5 — Play Console checklist
1. Create the app in https://play.google.com/console (one-time $25 fee).
2. Upload `app-release-bundle.aab` to an internal testing track first.
3. Fill in: store listing (screenshots in portrait, feature graphic 1024x500),
   content rating questionnaire (casual game, no user content), privacy policy URL
   (required if you enable ads), data safety form (localStorage only = no data collected,
   until you add ads — then declare advertising).
4. Target audience: 13+ recommended (simplest ads compliance).
5. Promote to production after internal testing passes.

## Notes
- All progress/coins/unlocks are saved on-device (localStorage). No servers, no accounts.
- The game is fully original — no copied assets or branding.
- Updates: just re-publish on Replit. The TWA loads the live URL, so game updates do
  NOT require a new AAB — only wrapper changes (icon, name, ads SDK) do.
