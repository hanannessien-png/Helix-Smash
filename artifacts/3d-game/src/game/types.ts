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

export interface LevelData {
  rings: RingData[];
  colors: { breakable: string; deadly: string; background: string; glow: string };
}
