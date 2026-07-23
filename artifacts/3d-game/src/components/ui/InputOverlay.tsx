import { useEffect, useRef } from 'react';
import { useGameStore } from '@/store/gameStore';

export function InputOverlay() {
  const { screen, setIsHolding, setRotation } = useGameStore();
  const lastX = useRef<number | null>(null);

  if (screen !== 'playing') return null;

  const handlePointerDown = (e: React.PointerEvent) => {
    setIsHolding(true);
    lastX.current = e.clientX;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (lastX.current !== null) {
      const deltaX = e.clientX - lastX.current;
      // Sensitivity factor — read the latest rotation from the store to avoid
      // stale values when multiple pointer events land between renders.
      const newRotation = useGameStore.getState().rotation + deltaX * 0.01;
      setRotation(newRotation);
      lastX.current = e.clientX;
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsHolding(false);
    lastX.current = null;
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
  };

  return (
    <div 
      className="absolute inset-0 z-10 touch-none"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onContextMenu={(e) => e.preventDefault()}
    />
  );
}
