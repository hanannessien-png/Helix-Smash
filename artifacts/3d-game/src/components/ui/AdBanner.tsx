import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '@/store/gameStore';
import { adManager } from '@/game/AdManager';

/**
 * Banner ad slot — shown on the menu and game-over screens only (never during
 * gameplay so it can't cover the controls).
 *
 * The real banner is mounted by the injected AdProvider into #ad-banner-slot.
 * If no provider is available (plain web) or no ad loads, the strip collapses
 * entirely instead of leaving a blank bar.
 */
export function AdBanner() {
  const screen = useGameStore(s => s.screen);
  const slotRef = useRef<HTMLDivElement>(null);
  const [hasAd, setHasAd] = useState(false);
  const visible = screen === 'menu' || screen === 'gameover';

  useEffect(() => {
    if (!visible) return;
    if (!adManager.adsAvailable) {
      setHasAd(false);
      return;
    }
    const el = slotRef.current;
    let cancelled = false;
    if (el) {
      // Only expand the strip once an ad has actually loaded;
      // on no-fill/error the slot stays collapsed.
      adManager.mountBanner(el).then((loaded) => {
        if (!cancelled) setHasAd(loaded);
      });
    }
    return () => {
      cancelled = true;
      adManager.unmountBanner();
      setHasAd(false);
    };
  }, [visible]);

  if (!visible || !adManager.adsAvailable) return null;

  return (
    <div
      className={`absolute bottom-0 inset-x-0 z-30 bg-white/95 border-t-4 border-slate-100 flex items-center justify-center shadow-[0_-4px_12px_rgba(0,0,0,0.05)] ${hasAd ? 'h-14' : 'h-0 border-t-0 overflow-hidden'}`}
    >
      <div ref={slotRef} id="ad-banner-slot" className="w-full h-full flex items-center justify-center" />
    </div>
  );
}
