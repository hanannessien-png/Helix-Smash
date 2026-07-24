// AdManager.ts — production ad layer with an injectable provider.
//
// ============================================================================
// ARCHITECTURE (per ADS-FIX-INSTRUCTIONS)
// ============================================================================
// The game ships to Google Play inside a **Capacitor** wrapper, which uses the
// **native AdMob SDK** via a Capacitor AdMob plugin. Native SDK calls cannot
// run in a browser, so AdManager delegates all raw "show an ad" calls to an
// injectable `AdProvider`:
//
//   - Default provider: NoopAdProvider — shows nothing, never grants rewards.
//     Plain web builds and local dev work, with zero fake/simulated behavior.
//   - The Android (Capacitor) wrapper injects the real native provider at
//     startup via `adManager.setProvider(provider)`.
//
// All cooldown, frequency-cap and fail-safe logic lives HERE in AdManager.
// Providers implement only the raw ad operations.
//
// Contract (must never change — call sites depend on it):
//   showAppOpenAd()   : Promise<void>     — resolves on close AND on any error
//   showInterstitial(): Promise<boolean>  — false on skip/no-fill/error
//   showRewarded(onReward, onClose)       — onReward ONLY on a verified
//                                           "user earned reward" event;
//                                           onClose ALWAYS fires.
// Hard rule: gameplay must NEVER block or break because an ad failed.
// ============================================================================

export const AD_CONFIG = {
  enabled: true,
  // --- REAL ADMOB IDS (owner's account) ---
  // Used by the native provider injected from the Capacitor wrapper.
  // (The AdMob App ID itself also belongs in the Android manifest.)
  admobAppId: 'ca-app-pub-6225158226956884~9266218136',
  appOpenAdUnitId: 'ca-app-pub-6225158226956884/1196156421',
  bannerAdUnitId: 'ca-app-pub-6225158226956884/1176689133',
  interstitialAdUnitId: 'ca-app-pub-6225158226956884/8823365007',
  rewardedAdUnitId: 'ca-app-pub-6225158226956884/2653422332',
  // --- Behavior tuning ---
  appOpenCooldownMs: 4 * 60 * 60 * 1000, // show app-open ad at most every 4h
  interstitialCooldownMs: 3 * 60 * 1000, // at most one interstitial per 3 min
  interstitialMinGamesBetween: 3,        // and only every 3rd opportunity
  maxLoadRetries: 2,                     // retry failed loads, then give up silently
};

/**
 * Raw ad operations. Implemented natively in the Capacitor wrapper and
 * injected via `adManager.setProvider(...)`. Keep implementations fail-safe:
 * every promise must resolve (never hang), every error path must call back.
 */
export interface AdProvider {
  /** True if this provider can actually serve ads (used to show/hide UI). */
  isAvailable(): boolean;
  showAppOpen(adUnitId: string): Promise<void>;
  /** Resolve true only if an ad was actually shown. */
  showInterstitial(adUnitId: string): Promise<boolean>;
  /**
   * onReward: fire ONLY on a verified "user earned reward" callback.
   * onClose : fire ALWAYS (dismiss, error, or no-fill).
   */
  showRewarded(adUnitId: string, onReward: () => void, onClose: () => void): void;
  /**
   * Mount a banner into the given container element.
   * Resolve true only when an ad actually loaded (false on no-fill/error),
   * so the UI can collapse the slot instead of showing an empty strip.
   */
  mountBanner(el: HTMLElement, adUnitId: string): Promise<boolean>;
  unmountBanner(): void;
}

/** Default for plain web / local dev: no ads, no fake rewards, nothing simulated. */
class NoopAdProvider implements AdProvider {
  isAvailable() { return false; }
  showAppOpen(): Promise<void> { return Promise.resolve(); }
  showInterstitial(): Promise<boolean> { return Promise.resolve(false); }
  showRewarded(_adUnitId: string, _onReward: () => void, onClose: () => void): void {
    // No ad shown => NO reward. Close immediately so the UI never hangs.
    onClose();
  }
  mountBanner(): Promise<boolean> { return Promise.resolve(false); }
  unmountBanner(): void {}
}

const now = () => Date.now();

class AdManager {
  private provider: AdProvider = new NoopAdProvider();
  private lastAppOpenAt = 0;
  private lastInterstitialAt = 0;
  private gamesSinceInterstitial = 0;

  /** Called by the Android (Capacitor) wrapper at startup to inject the native AdMob provider. */
  setProvider(provider: AdProvider) {
    this.provider = provider;
  }

  /** True when a real ad provider is present (e.g. running inside the Android app). */
  get adsAvailable(): boolean {
    return AD_CONFIG.enabled && this.provider.isAvailable();
  }

  /** App Open Ad — call on app launch. Respects a cooldown so returning users aren't spammed. */
  async showAppOpenAd(): Promise<void> {
    if (!this.adsAvailable) return;
    if (now() - this.lastAppOpenAt < AD_CONFIG.appOpenCooldownMs) return;
    this.lastAppOpenAt = now();
    try {
      await this.provider.showAppOpen(AD_CONFIG.appOpenAdUnitId);
    } catch {
      // Never block the app on an ad failure.
    }
  }

  /** Interstitial — call between levels. Frequency-capped, never breaks flow. */
  async showInterstitial(): Promise<boolean> {
    this.gamesSinceInterstitial++;
    if (!this.adsAvailable) return false;
    const tooSoon = now() - this.lastInterstitialAt < AD_CONFIG.interstitialCooldownMs;
    const tooFew = this.gamesSinceInterstitial < AD_CONFIG.interstitialMinGamesBetween;
    if (tooSoon || tooFew) return false;
    this.lastInterstitialAt = now();
    this.gamesSinceInterstitial = 0;
    try {
      return await this.provider.showInterstitial(AD_CONFIG.interstitialAdUnitId);
    } catch {
      return false;
    }
  }

  /**
   * Rewarded Ad — used by "Continue with Ad" on game over.
   * onReward fires ONLY if the user actually earned the reward; onClose always fires.
   * With no real provider (plain web), the reward is NEVER granted.
   */
  showRewarded(onReward: () => void, onClose: () => void): void {
    if (!this.adsAvailable) {
      onClose();
      return;
    }
    // Watchdog: guarantee the UI recovers even if the provider never calls back.
    // onClose fires exactly once; onReward is ignored after the flow settled.
    let closed = false;
    let watchdog: ReturnType<typeof setTimeout> | null = setTimeout(() => {
      watchdog = null;
      if (!closed) {
        closed = true;
        onClose();
      }
    }, 60_000); // rewarded ads are ~30s; 60s means the provider is stuck
    const safeClose = () => {
      if (watchdog) { clearTimeout(watchdog); watchdog = null; }
      if (!closed) {
        closed = true;
        onClose();
      }
    };
    const safeReward = () => {
      if (!closed) onReward();
    };
    try {
      this.provider.showRewarded(AD_CONFIG.rewardedAdUnitId, safeReward, safeClose);
    } catch {
      safeClose();
    }
  }

  /** Banner lifecycle — used by AdBanner.tsx. Resolves true only if an ad loaded. */
  async mountBanner(el: HTMLElement): Promise<boolean> {
    if (!this.adsAvailable) return false;
    try {
      return await this.provider.mountBanner(el, AD_CONFIG.bannerAdUnitId);
    } catch {
      // Banner failures are silent; the slot stays collapsed.
      return false;
    }
  }

  unmountBanner(): void {
    try {
      this.provider.unmountBanner();
    } catch {
      // ignore
    }
  }
}

export const adManager = new AdManager();

// Expose a hook for the Capacitor wrapper to inject the native provider
// without needing to import the module graph (it runs before/alongside the bundle).
declare global {
  interface Window {
    __setAdProvider?: (provider: AdProvider) => void;
  }
}
if (typeof window !== 'undefined') {
  window.__setAdProvider = (provider: AdProvider) => adManager.setProvider(provider);
}
