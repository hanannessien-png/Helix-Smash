import { Segment, RingData, LevelData, LevelColors } from './types';

const PALETTES: LevelColors[] = [
  // Sunrise Peach
  { breakable: '#FF8A76', deadly: '#2B2B36', skyTop: '#FFD3A5', skyBottom: '#FD6585', glow: '#FF8A76', pillar: '#201A23' },
  // Electric Cyan
  { breakable: '#00E5FF', deadly: '#101018', skyTop: '#120031', skyBottom: '#0052D4', glow: '#00E5FF', pillar: '#0A0A12' },
  // Lavender Dream
  { breakable: '#D4A5A5', deadly: '#221828', skyTop: '#E9DEF2', skyBottom: '#A18CD1', glow: '#D4A5A5', pillar: '#150F18' },
  // Minty Fresh
  { breakable: '#00FFA3', deadly: '#142823', skyTop: '#E0C3FC', skyBottom: '#8EC5FC', glow: '#00FFA3', pillar: '#0A1411' },
  // Cyberpunk Pink
  { breakable: '#FF007F', deadly: '#181822', skyTop: '#2A0845', skyBottom: '#6441A5', glow: '#FF007F', pillar: '#0C0C12' },
];

export function generateLevel(level: number): LevelData {
  const ringsCount = 20 + Math.floor(level * 1.5);
  const rings: RingData[] = [];
  
  const palette = PALETTES[(level - 1) % PALETTES.length];
  
  const maxDeadlyRatio = Math.min(0.6, 0.1 + (level * 0.02));
  const gapSize = Math.max(Math.PI / 4, Math.PI - (level * 0.05));
  
  for (let i = 0; i < ringsCount; i++) {
    const isFirst = i === 0;
    const isLast = i === ringsCount - 1;
    
    const segments: Segment[] = [];
    
    if (isFirst) {
      segments.push({ startAngle: 0, endAngle: Math.PI * 2 - gapSize, type: 'breakable' });
    } else if (isLast) {
      segments.push({ startAngle: 0, endAngle: Math.PI * 2, type: 'breakable' });
    } else {
      const numSegments = 3 + Math.floor(Math.random() * 3);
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
      y: -i * 3,
      segments
    });
  }

  return { rings, colors: palette };
}
