export interface BallSkin {
  id: string;
  name: string;
  cost: number;
  color: string;
}

// Shared between the Store screen and the 3D ball so purchases actually
// change the ball's appearance in-game.
export const SKINS: BallSkin[] = [
  { id: 'default', name: 'Classic Red', cost: 0, color: '#FF3B4E' },
  { id: 'plasma', name: 'Plasma', cost: 100, color: '#00E5FF' },
  { id: 'void', name: 'Void', cost: 250, color: '#aa00ff' },
  { id: 'magma', name: 'Magma', cost: 500, color: '#FF7A00' },
  { id: 'ghost', name: 'Ghost', cost: 1000, color: '#00FFA3' },
];

export function getSkinColor(id: string): string {
  return SKINS.find((s) => s.id === id)?.color ?? SKINS[0].color;
}
