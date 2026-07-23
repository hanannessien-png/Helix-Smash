import { Segment, RingData, LevelData, LevelColors } from './types';

const PALETTES: LevelColors[] = [
  // Sunny Cyan
  { breakable: '#00D1FF', deadly: '#1A1A24', skyTop: '#B5E8FF', skyBottom: '#FFFFFF', glow: '#00D1FF', pillar: '#F9FAFB' },
  // Bright Orange
  { breakable: '#FF8800', deadly: '#1A1A24', skyTop: '#FFE1B5', skyBottom: '#FFFFFF', glow: '#FF8800', pillar: '#F9FAFB' },
  // Acid Green
  { breakable: '#10E846', deadly: '#1A1A24', skyTop: '#D1FFDC', skyBottom: '#FFFFFF', glow: '#10E846', pillar: '#F9FAFB' },
  // Hot Pink
  { breakable: '#FF2A7A', deadly: '#1A1A24', skyTop: '#FFD1E3', skyBottom: '#FFFFFF', glow: '#FF2A7A', pillar: '#F9FAFB' },
  // Electric Purple
  { breakable: '#A600FF', deadly: '#1A1A24', skyTop: '#E6C2FF', skyBottom: '#FFFFFF', glow: '#A600FF', pillar: '#F9FAFB' },
];

/**
 * Stack Ball-style level generation:
 * - Rings are (almost) full circles built from chunky segments.
 * - Deadly segments are sprinkled in, never two adjacent, so every ring
 *   always has a safe moment to smash through as the tower auto-rotates.
 * - Some rings have a small free gap the ball can drop through untouched.
 * - The tower's auto-rotation speed ramps up with the level and alternates
 *   direction so levels feel different.
 */
export function generateLevel(level: number): LevelData {
  const ringsCount = 20 + Math.floor(level * 1.5);
  const rings: RingData[] = [];

  const palette = PALETTES[(level - 1) % PALETTES.length];

  // Difficulty curve
  const deadlyRatio = Math.min(0.45, 0.08 + level * 0.02);
  const gapChance = Math.max(0.15, 0.5 - level * 0.015);
  // Keep gaps comfortably wider than the ball so a visible gap is always
  // a real pass-through (collision uses exact ball-center containment).
  const maxGap = Math.max(Math.PI / 8, Math.PI / 4 - level * 0.008);

  for (let i = 0; i < ringsCount; i++) {
    const segments: Segment[] = [];
    const startShift = Math.random() * Math.PI * 2;

    // First ring is always fully safe so the player can settle in.
    const forceSafe = i === 0;
    const hasGap = !forceSafe && Math.random() < gapChance;
    const gapSize = hasGap ? maxGap * (0.75 + Math.random() * 0.25) : 0;
    const available = Math.PI * 2 - gapSize;
    const numSegments = 6 + Math.floor(Math.random() * 4); // 6-9 chunky pieces

    let current = startShift;
    let lastWasDeadly = false;
    for (let s = 0; s < numSegments; s++) {
      const segAngle = available / numSegments;
      // Never two deadly segments in a row — every ring stays beatable.
      const isDeadly: boolean = !forceSafe && !lastWasDeadly && Math.random() < deadlyRatio;
      segments.push({
        startAngle: current,
        endAngle: current + segAngle,
        type: isDeadly ? 'deadly' : 'breakable',
      });
      lastWasDeadly = isDeadly;
      current += segAngle;
    }

    rings.push({ y: -i * 3, segments });
  }

  // Speed ramps up with level; direction alternates per level.
  const direction = level % 2 === 0 ? -1 : 1;
  const rotationSpeed = direction * Math.min(1.9, 0.9 + level * 0.05);

  return { rings, colors: palette, rotationSpeed };
}
