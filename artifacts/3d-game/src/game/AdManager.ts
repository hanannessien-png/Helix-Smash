// AdManager.ts — clean ad layer with safe placeholders.
//
// ============================================================================
// WHERE TO PUT YOUR REAL AD UNIT IDS
// ============================================================================
// Fill in AD_CONFIG below. This game is a web game:
//  - If you publish it wrapped as an Android app (Trusted Web Activity via
//    Bubblewrap/PWABuilder — see PUBLISHING.md), use Google AdMob **H5 Games
//    Ads** / Ad Placement API, or AdSense for web.
//  - The stubs below already implement cooldowns, frequency capping, and
//    fail-safe behavior. Replace the bodies marked "REAL AD CALL HERE" with
//    the SDK calls, keep the same Promise contracts, and gameplay will keep
//    working even if ads fail to load.
// ============================================================================
export const AD_CONFIG = {
  enabled: true,
  // --- REAL ADMOB IDS (provided by the owner) ---
  // Note: these are native AdMob unit IDs. They serve real ads only when the
  // game runs inside the Android app (TWA/Bubblewrap — see PUBLISHING.md).
  // In the plain web version they are stored here ready for the wrapper.
  admobAppId: 'ca-app-pub-6225158226956884~9266218136',
  appOpenAdUnitId: 'ca-app-pub-6225158226956884/1196156421',
  bannerAdUnitId: 'ca-app-pub-6225158226956884/1176689133',
  interstitialAdUnitId: 'ca-app-pub-6225158226956884/8823365007',
  rewardedAdUnitId: 'ca-app-pub-6225158226956884/2653422332',
  // --- Behavior tuning ---
  appOpenCooldownMs: 4 * 60 * 60 * 1000, // show app-open ad at most every 4h
  interstitialCooldownMs: 3 * 60 * 1000, // at most one interstitial per 3 min
  interstitialMinGamesBetween: 3,        // and only every 3rd game over
  maxLoadRetries: 2,                     // retry failed loads, then give up silently
};

const now = () => Date.now();

class AdManager {
  private adTimeout: ReturnType<typeof setTimeout> | null = null;
  private lastAppOpenAt = 0;
  private lastInterstitialAt = 0;
  private gamesSinceInterstitial = 0;

  /** App Open Ad — call on app launch. Respects a cooldown so returning users aren't spammed. */
  showAppOpenAd(): Promise<void> {
    return new Promise((resolve) => {
      if (!AD_CONFIG.enabled || now() - this.lastAppOpenAt < AD_CONFIG.appOpenCooldownMs) {
        resolve();
        return;
      }
      this.lastAppOpenAt = now();
      // REAL AD CALL HERE: load + show app-open ad (AD_CONFIG.appOpenAdUnitId).
      // Resolve on close AND on any load/show error — never block the app.
      console.log('[Ads] Showing App Open Ad (placeholder)');
      setTimeout(resolve, 500);
    });
  }

  /** Interstitial — call occasionally (e.g. after game over). Frequency-capped, never breaks flow. */
  showInterstitial(): Promise<boolean> {
    return new Promise((resolve) => {
      this.gamesSinceInterstitial++;
      const tooSoon = now() - this.lastInterstitialAt < AD_CONFIG.interstitialCooldownMs;
      const tooFew = this.gamesSinceInterstitial < AD_CONFIG.interstitialMinGamesBetween;
      if (!AD_CONFIG.enabled || tooSoon || tooFew) {
        resolve(false);
        return;
      }
      this.lastInterstitialAt = now();
      this.gamesSinceInterstitial = 0;
      // REAL AD CALL HERE: load + show interstitial (AD_CONFIG.interstitialAdUnitId).
      // Implement retry up to AD_CONFIG.maxLoadRetries, then resolve(false) on failure.
      console.log('[Ads] Showing Interstitial Ad (placeholder)');
      if (Math.random() > 0.8) {
        console.log('[Ads] Interstitial failed to load (simulated) — continuing normally');
        resolve(false);
      } else {
        setTimeout(() => resolve(true), 1500);
      }
    });
  }

  /**
   * Rewarded Ad — used by "Continue with Ad" on game over.
   * onReward fires ONLY if the ad completes; onClose always fires.
   */
  showRewarded(onReward: () => void, onClose: () => void): void {
    if (!AD_CONFIG.enabled) {
      // Fail open in placeholder mode so gameplay never blocks.
      onReward();
      onClose();
      return;
    }
    // REAL AD CALL HERE: load + show rewarded ad (AD_CONFIG.rewardedAdUnitId).
    // On earned reward -> onReward(); on dismiss/error -> onClose() only.
    console.log('[Ads] Showing Rewarded Ad (placeholder)');
    if (this.adTimeout) clearTimeout(this.adTimeout);
    this.adTimeout = setTimeout(() => {
      onReward();
      onClose();
    }, 2000);
  }
}

export const adManager = new AdManager();
