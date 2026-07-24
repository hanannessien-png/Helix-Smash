# Neon Helix Drop — Publishing Guide (Google Play / AAB)

This is a 3D **web** game (React + Vite + Three.js). The Android app for Google
Play is built with a **Capacitor** wrapper (already built and signed) that
bundles/loads the web game and provides native features — most importantly the
**native AdMob SDK** for ads. The output is a real `.aab` file you upload to
the Play Console.

> Historical note: earlier drafts of this guide described a TWA/Bubblewrap +
> H5 Games Ads path. That path is **obsolete for this project** — the shipped
> Android build uses Capacitor + native AdMob. Do not mix the two.

## Step 1 — Publish the game to the web
1. In Replit, click **Publish** on this project. You will get a production URL like
   `https://your-app.replit.app`.
2. The Capacitor app can either bundle the built web assets (`vite build` output)
   or load the published URL. Bundling is recommended for reliability; loading the
   live URL means game updates don't require a new AAB.

## Step 2 — Build the AAB with Capacitor (on your computer)
Requirements: Node.js 18+, JDK 17, Android Studio.

```bash
# inside the Capacitor project (the Android wrapper repo)
npm run build            # build the web game (vite build) and copy into the wrapper
npx cap sync android
cd android && ./gradlew bundleRelease
```

Output: `app-release.aab` (upload to Play Console), signed with the existing keystore.
**Back up the keystore file and passwords — you need the same key for every update.**

## Step 3 — Native wrapper responsibilities
The Android (Capacitor) project — not this web repo — owns:
- The AdMob **App ID** in `AndroidManifest.xml` (an invalid ID crashes on launch).
- The native `AdProvider` implementation (see Step 4) injected at startup.
- The UMP/GDPR consent flow (required for EU traffic).

## Step 4 — Ads: Capacitor + native AdMob SDK (CONFIRMED PATH)
The Android app is packaged with **Capacitor**, so ads use the **native AdMob
SDK** via a Capacitor AdMob plugin (e.g. `@capacitor-community/admob`).
Do NOT use H5 Games Ads / AdSense — that path is obsolete for this project.

The owner's real AdMob IDs are stored in `src/game/AdManager.ts` → `AD_CONFIG`:
- AdMob App ID: `ca-app-pub-6225158226956884~9266218136` (also goes in the
  Android manifest — an invalid App ID crashes the app at launch, so verify it
  in the AdMob console before building)
- Banner: `.../1176689133` · App Open: `.../1196156421`
- Interstitial: `.../8823365007` · Rewarded: `.../2653422332`

Web-side architecture (already done):
- `AdManager` delegates raw ad calls to an injectable `AdProvider` interface.
- Default is a no-op provider: plain web builds show NO ads and NEVER grant
  rewarded continues (the Continue button is hidden without a real provider).
- The Capacitor wrapper injects the native provider at startup via
  `window.__setAdProvider(provider)` (or `adManager.setProvider(...)`).
- All cooldowns / frequency caps / fail-safe behavior live in `AdManager`;
  the provider only implements the raw show/mount calls.

Remaining native-side work (Android project, not web code):
- Implement `AdProvider` with the Capacitor AdMob plugin and inject it.
- Add the AdMob App ID to `AndroidManifest.xml`.
- Implement the UMP/GDPR consent flow (required for EU traffic; Play will
  reject the submission without it).
- Test fill rates and rendering on a real device.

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
- Updates: if the Capacitor app loads the live published URL, game updates only need
  a re-publish on Replit — no new AAB. If web assets are bundled into the app (the
  recommended setup), each game update needs `npm run build && npx cap sync` and a
  new AAB. Wrapper changes (icon, name, ads, plugins) always need a new AAB.
