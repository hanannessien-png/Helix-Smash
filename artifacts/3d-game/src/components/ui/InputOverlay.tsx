import { useGameStore } from '@/store/gameStore';

/**
 * Stack Ball controls: the tower rotates by itself — the player only
 * presses and holds (anywhere) to smash the ball downward, and releases
 * to let it bounce. No dragging.
 */
export function InputOverlay() {
  const screen = useGameStore(s => s.screen);
  const setIsHolding = useGameStore(s => s.setIsHolding);

  if (screen !== 'playing') return null;

  const handlePointerDown = (e: React.PointerEvent) => {
    setIsHolding(true);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsHolding(false);
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
  };

  return (
    <div
      className="absolute inset-0 z-10 touch-none"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onContextMenu={(e) => e.preventDefault()}
    />
  );
}
