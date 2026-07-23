import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Unlocks {
  skins: string[];
  trails: string[];
}

export interface SaveState {
  version: number;
  coins: number;
  highScore: number;
  highestLevel: number;
  bestCombo: number;
  gamesPlayed: number;
  platformsBroken: number;
  unlocks: Unlocks;
  equippedSkin: string;
  equippedTrail: string;
  dailyStreak: number;
  lastDailyClaim: number;
  achievements: Record<string, boolean>;
  settings: {
    audio: boolean;
    music: boolean;
    vibration: boolean;
  };
  
  addCoins: (amount: number) => void;
  spendCoins: (amount: number) => boolean;
  unlockSkin: (id: string) => void;
  equipSkin: (id: string) => void;
  unlockTrail: (id: string) => void;
  equipTrail: (id: string) => void;
  updateStats: (score: number, level: number, combo: number, platforms: number) => void;
  /** Persist the highest level reached so the player resumes there, never from level 1. */
  recordLevel: (level: number) => void;
  claimDaily: (reward: number) => void;
  resetStreak: () => void;
  unlockAchievement: (id: string, reward: number) => void;
  toggleAudio: () => void;
  toggleMusic: () => void;
  toggleVibration: () => void;
  resetProgress: () => void;
}

const initialState = {
  version: 1,
  coins: 0,
  highScore: 0,
  highestLevel: 1,
  bestCombo: 0,
  gamesPlayed: 0,
  platformsBroken: 0,
  unlocks: {
    skins: ['default'],
    trails: ['default']
  },
  equippedSkin: 'default',
  equippedTrail: 'default',
  dailyStreak: 0,
  lastDailyClaim: 0,
  achievements: {},
  settings: {
    audio: true,
    music: true,
    vibration: true,
  }
};

export const useSaveStore = create<SaveState>()(
  persist(
    (set, get) => ({
      ...initialState,
      
      addCoins: (amount) => set((state) => ({ coins: state.coins + amount })),
      
      spendCoins: (amount) => {
        const { coins } = get();
        if (coins >= amount) {
          set({ coins: coins - amount });
          return true;
        }
        return false;
      },
      
      unlockSkin: (id) => set((state) => ({ 
        unlocks: { ...state.unlocks, skins: [...state.unlocks.skins, id] } 
      })),
      
      equipSkin: (id) => set({ equippedSkin: id }),
      
      unlockTrail: (id) => set((state) => ({ 
        unlocks: { ...state.unlocks, trails: [...state.unlocks.trails, id] } 
      })),
      
      equipTrail: (id) => set({ equippedTrail: id }),
      
      updateStats: (score, level, combo, platforms) => set((state) => ({
        highScore: Math.max(state.highScore, score),
        highestLevel: Math.max(state.highestLevel, level),
        bestCombo: Math.max(state.bestCombo, combo),
        gamesPlayed: state.gamesPlayed + 1,
        platformsBroken: state.platformsBroken + platforms
      })),
      
      recordLevel: (level) => set((state) => ({
        highestLevel: Math.max(state.highestLevel, level)
      })),
      
      claimDaily: (reward) => set((state) => ({
        coins: state.coins + reward,
        dailyStreak: state.dailyStreak + 1,
        lastDailyClaim: Date.now()
      })),
      
      resetStreak: () => set({ dailyStreak: 0 }),
      
      unlockAchievement: (id, reward) => set((state) => {
        if (state.achievements[id]) return state; // Already unlocked
        return {
          achievements: { ...state.achievements, [id]: true },
          coins: state.coins + reward
        };
      }),
      
      toggleAudio: () => set((state) => ({ settings: { ...state.settings, audio: !state.settings.audio } })),
      toggleMusic: () => set((state) => ({ settings: { ...state.settings, music: !state.settings.music } })),
      toggleVibration: () => set((state) => ({ settings: { ...state.settings, vibration: !state.settings.vibration } })),
      
      resetProgress: () => set((state) => ({
        ...initialState,
        settings: state.settings // Keep settings
      }))
    }),
    {
      name: 'neon-helix-save',
    }
  )
);
