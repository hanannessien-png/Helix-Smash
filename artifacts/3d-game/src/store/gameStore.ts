import { create } from 'zustand';
import { LevelColors } from '@/game/types';
import { useSaveStore } from './saveStore';

export type Screen = 
  | 'loading' 
  | 'menu' 
  | 'playing' 
  | 'gameover' 
  | 'levelcomplete' 
  | 'store' 
  | 'rewards' 
  | 'achievements' 
  | 'settings'
  | 'leaderboard';

export interface GameState {
  screen: Screen;
  score: number;
  combo: number;
  fever: boolean;
  feverProgress: number; // 0 to 1
  level: number;
  checkpointLevel: number;
  isHolding: boolean;
  rotation: number;
  levelColors: LevelColors;
  isAdPlaying: boolean;
  canContinue: boolean;
  cameraShake: number;
  /** 0..1 — fraction of the tower cleared, for the HUD progress bar. */
  levelProgress: number;
  
  setScreen: (screen: Screen) => void;
  addScore: (pts: number) => void;
  addCombo: () => void;
  resetCombo: () => void;
  setFeverProgress: (val: number) => void;
  startFever: () => void;
  endFever: () => void;
  nextLevel: () => void;
  gameOver: () => void;
  setIsHolding: (holding: boolean) => void;
  setRotation: (rot: number) => void;
  setAdPlaying: (playing: boolean) => void;
  resetGame: (fromCheckpoint?: boolean) => void;
  setLevelColors: (colors: LevelColors) => void;
  setCanContinue: (can: boolean) => void;
  addCameraShake: (amount: number) => void;
  setCameraShake: (amount: number) => void;
  setLevelProgress: (progress: number) => void;
}

const defaultColors: LevelColors = {
  breakable: '#00D1FF',
  deadly: '#1A1A24',
  skyTop: '#B5E8FF',
  skyBottom: '#FFFFFF',
  glow: '#00D1FF',
  pillar: '#F9FAFB'
};

export const useGameStore = create<GameState>((set) => ({
  screen: 'menu',
  score: 0,
  combo: 0,
  fever: false,
  feverProgress: 0,
  // Resume from the highest level ever reached (persisted) — losing never
  // sends the player back to level 1.
  level: useSaveStore.getState().highestLevel || 1,
  checkpointLevel: useSaveStore.getState().highestLevel || 1,
  isHolding: false,
  rotation: 0,
  levelColors: defaultColors,
  isAdPlaying: false,
  canContinue: true,
  cameraShake: 0,
  levelProgress: 0,
  
  setScreen: (screen) => set({ screen }),
  
  addScore: (pts) => set((state) => ({ score: state.score + pts })),
  
  addCombo: () => set((state) => {
    const newCombo = state.combo + 1;
    return {
      combo: newCombo,
      feverProgress: state.fever ? 1 : Math.min(1, newCombo / 15),
    };
  }),
  
  resetCombo: () => set({ combo: 0, fever: false, feverProgress: 0 }),
  
  setFeverProgress: (val) => set({ feverProgress: val }),
  
  startFever: () => set({ fever: true, feverProgress: 1 }),
  
  endFever: () => set({ fever: false, feverProgress: 0 }),
  
  nextLevel: () => set((state) => {
    const nextLvl = state.level + 1;
    const checkpoint = nextLvl % 5 === 0 ? nextLvl : state.checkpointLevel;
    // Persist progress so the player can resume here after losing or closing.
    useSaveStore.getState().recordLevel(nextLvl);
    return { 
      level: nextLvl, 
      checkpointLevel: checkpoint,
      rotation: 0,
      combo: 0,
      fever: false,
      feverProgress: 0,
      levelProgress: 0,
      // Player may still be holding when the last ring breaks — never carry
      // the smash input into the next level.
      isHolding: false
    };
  }),
  
  gameOver: () => set({ screen: 'gameover', isHolding: false }),
  
  setIsHolding: (isHolding) => set({ isHolding }),
  
  setRotation: (rotation) => set({ rotation }),
  
  setAdPlaying: (isAdPlaying) => set({ isAdPlaying }),
  
  setLevelColors: (levelColors) => set({ levelColors }),
  
  setCanContinue: (canContinue) => set({ canContinue }),

  addCameraShake: (amount) => set((state) => ({ cameraShake: Math.min(1, state.cameraShake + amount) })),
  
  setCameraShake: (amount) => set({ cameraShake: amount }),
  
  setLevelProgress: (levelProgress) => set({ levelProgress }),
  
  resetGame: (fromCheckpoint = false) => set((state) => ({
    score: fromCheckpoint ? state.score : 0,
    combo: 0,
    fever: false,
    feverProgress: 0,
    // Losing restarts the SAME level, never level 1. Clamped to the persisted
    // highest level so "reset progress" in settings still works.
    level: Math.min(
      fromCheckpoint ? state.checkpointLevel : state.level,
      useSaveStore.getState().highestLevel || 1
    ),
    checkpointLevel: Math.min(state.checkpointLevel, useSaveStore.getState().highestLevel || 1),
    rotation: 0,
    isHolding: false,
    canContinue: fromCheckpoint ? false : true,
    screen: 'playing',
    cameraShake: 0,
    levelProgress: 0
  }))
}));
