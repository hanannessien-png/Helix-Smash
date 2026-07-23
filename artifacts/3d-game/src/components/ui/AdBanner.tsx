import { useGameStore } from '@/store/gameStore';
import { AD_CONFIG } from '@/game/AdManager';

/**
 * Banner ad slot — shown on the menu and game-over screens only (never during
 * gameplay so it can't cover the controls).
 *
 * REAL BANNER HERE: when the real ad code arrives, mount the banner into the
 * `#ad-banner-slot` container using AD_CONFIG.bannerAdUnitId.
 */
export function AdBanner() {
  const screen = useGameStore(s => s.screen);

  if (!AD_CONFIG.enabled) return null;
  if (screen !== 'menu' && screen !== 'gameover') return null;

  return (
    <div className="absolute bottom-0 inset-x-0 z-30 h-14 bg-white/95 border-t-4 border-slate-100 flex items-center justify-center shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
      <div id="ad-banner-slot" className="w-full h-full flex items-center justify-center">
        <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">
          Banner Ad
        </span>
      </div>
    </div>
  );
}
