import { create } from 'zustand';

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
  levelColors: { breakable: string; deadly: string; background: string; glow: string };
  isAdPlaying: boolean;
  canContinue: boolean;
  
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
  setLevelColors: (colors: GameState['levelColors']) => void;
  setCanContinue: (can: boolean) => void;
}

export const useGameStore = create<GameState>((set) => ({
  screen: 'menu',
  score: 0,
  combo: 0,
  fever: false,
  feverProgress: 0,
  level: 1,
  checkpointLevel: 1,
  isHolding: false,
  rotation: 0,
  levelColors: { breakable: '#ff00ff', deadly: '#00ffff', background: '#0a0a1a', glow: '#ff00ff' },
  isAdPlaying: false,
  canContinue: true,
  
  setScreen: (screen) => set({ screen }),
  
  addScore: (pts) => set((state) => ({ score: state.score + pts })),
  
  // Fever is triggered by the game loop (GameScene) when combo reaches the
  // threshold — addCombo only tracks combo + progress toward fever.
  addCombo: () => set((state) => {
    const newCombo = state.combo + 1;
    return {
      combo: newCombo,
      feverProgress: state.fever ? 1 : Math.min(1, newCombo / 15),
    };
  }),
  
  resetCombo: () => set((state) => ({ 
    combo: 0, 
    fever: false, 
    feverProgress: 0 
  })),
  
  setFeverProgress: (val) => set({ feverProgress: val }),
  
  startFever: () => set({ fever: true, feverProgress: 1 }),
  
  endFever: () => set({ fever: false, feverProgress: 0 }),
  
  nextLevel: () => set((state) => {
    const nextLvl = state.level + 1;
    // Checkpoint every 5 levels
    const checkpoint = nextLvl % 5 === 0 ? nextLvl : state.checkpointLevel;
    return { 
      level: nextLvl, 
      checkpointLevel: checkpoint,
      rotation: 0,
      combo: 0,
      fever: false,
      feverProgress: 0
    };
  }),
  
  gameOver: () => set({ screen: 'gameover', isHolding: false }),
  
  setIsHolding: (isHolding) => set({ isHolding }),
  
  setRotation: (rotation) => set({ rotation }),
  
  setAdPlaying: (isAdPlaying) => set({ isAdPlaying }),
  
  setLevelColors: (levelColors) => set({ levelColors }),
  
  setCanContinue: (canContinue) => set({ canContinue }),
  
  resetGame: (fromCheckpoint = false) => set((state) => ({
    score: fromCheckpoint ? state.score : 0,
    combo: 0,
    fever: false,
    feverProgress: 0,
    level: fromCheckpoint ? state.checkpointLevel : 1,
    checkpointLevel: fromCheckpoint ? state.checkpointLevel : 1,
    rotation: 0,
    isHolding: false,
    canContinue: fromCheckpoint ? false : true,
    screen: 'playing'
  }))
}));
