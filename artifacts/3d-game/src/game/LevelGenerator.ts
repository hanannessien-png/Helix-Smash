import { Segment, RingData, LevelData } from './types';

// Color palettes for different levels
const PALETTES = [
  { breakable: '#ff00ff', deadly: '#00ffff', background: '#0a0a1a', glow: '#ff00ff' }, // Pink / Cyan
  { breakable: '#00ff00', deadly: '#ff0000', background: '#0a1a0a', glow: '#00ff00' }, // Green / Red
  { breakable: '#ffff00', deadly: '#aa00ff', background: '#1a1a0a', glow: '#ffff00' }, // Yellow / Purple
  { breakable: '#0088ff', deadly: '#ff8800', background: '#0a101a', glow: '#0088ff' }, // Blue / Orange
  { breakable: '#ff0088', deadly: '#88ff00', background: '#1a0a10', glow: '#ff0088' }, // Magenta / Lime
];

export function generateLevel(level: number): LevelData {
  const ringsCount = 20 + Math.floor(level * 1.5); // More rings per level
  const rings: RingData[] = [];
  
  const palette = PALETTES[(level - 1) % PALETTES.length];
  
  // Difficulty parameters based on level
  const maxDeadlyRatio = Math.min(0.6, 0.1 + (level * 0.02)); // Up to 60% deadly
  const gapSize = Math.max(Math.PI / 4, Math.PI - (level * 0.05)); // Gaps get smaller
  
  let currentAngleOffset = 0;

  for (let i = 0; i < ringsCount; i++) {
    const isFirst = i === 0;
    const isLast = i === ringsCount - 1;
    
    const segments: Segment[] = [];
    
    if (isFirst) {
      // First ring is safe, with a gap
      segments.push({ startAngle: 0, endAngle: Math.PI * 2 - gapSize, type: 'breakable' });
    } else if (isLast) {
      // Last ring is solid breakable (the goal pad)
      segments.push({ startAngle: 0, endAngle: Math.PI * 2, type: 'breakable' });
    } else {
      // Procedural ring
      const numSegments = 3 + Math.floor(Math.random() * 3); // 3 to 5 chunks
      let totalAngle = 0;
      
      // Ensure one gap
      const thisGapSize = gapSize * (0.8 + Math.random() * 0.4);
      const startAngleShift = Math.random() * Math.PI * 2;
      
      const availableAngle = (Math.PI * 2) - thisGapSize;
      let currentAng = startAngleShift;
      
      for (let s = 0; s < numSegments; s++) {
        const segAngle = availableAngle / numSegments;
        const type = Math.random() < maxDeadlyRatio ? 'deadly' : 'breakable';
        segments.push({
          startAngle: currentAng,
          endAngle: currentAng + segAngle,
          type
        });
        currentAng += segAngle;
      }
    }
    
    rings.push({
      y: -i * 3, // Spacing between rings
      segments
    });
  }

  return { rings, colors: palette };
}
