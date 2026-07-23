export type SegmentType = 'empty' | 'breakable' | 'deadly';

export interface Segment {
  startAngle: number;
  endAngle: number;
  type: SegmentType;
}

export interface RingData {
  y: number;
  segments: Segment[];
}

export interface LevelColors {
  breakable: string;
  deadly: string;
  skyTop: string;
  skyBottom: string;
  glow: string;
  pillar: string;
}

export interface LevelData {
  rings: RingData[];
  colors: LevelColors;
  /** Auto-rotation speed of the tower in rad/s (sign = direction). */
  rotationSpeed: number;
}
