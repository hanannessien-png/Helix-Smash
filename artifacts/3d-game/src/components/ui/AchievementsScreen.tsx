import { useGameStore } from '@/store/gameStore';
import { useSaveStore } from '@/store/saveStore';
import { ArrowLeft, Trophy, Check } from 'lucide-react';
import { motion } from 'framer-motion';

const ACHIEVEMENTS = [
  { id: 'first_blood', name: 'First Smash', desc: 'Break your first platform', requirement: (s: any) => s.platformsBroken >= 1, reward: 50 },
  { id: 'combo_master', name: 'Combo Master', desc: 'Reach a 20x combo', requirement: (s: any) => s.bestCombo >= 20, reward: 200 },
  { id: 'high_roller', name: 'High Roller', desc: 'Score over 5000 points', requirement: (s: any) => s.highScore >= 5000, reward: 500 },
  { id: 'veteran', name: 'Veteran', desc: 'Play 50 games', requirement: (s: any) => s.gamesPlayed >= 50, reward: 1000 },
];

export function AchievementsScreen() {
  const { screen, setScreen } = useGameStore();
  const saveState = useSaveStore();
  const { achievements, unlockAchievement } = saveState;

  if (screen !== 'achievements') return null;

  return (
    <motion.div 
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ type: "spring", bounce: 0, duration: 0.4 }}
      className="absolute inset-0 z-50 bg-background/90 backdrop-blur-xl flex flex-col"
    >
      <div className="flex items-center gap-4 p-6 border-b border-white/10 glass-panel rounded-b-3xl">
        <motion.button 
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setScreen('menu')} 
          className="p-3 glass-button rounded-full"
        >
          <ArrowLeft className="w-6 h-6 text-white" />
        </motion.button>
        <h2 className="text-2xl font-black uppercase tracking-widest text-white">Quests</h2>
      </div>

      <div className="flex-1 p-6 overflow-y-auto no-scrollbar flex flex-col gap-4">
        {ACHIEVEMENTS.map((ach) => {
          const isUnlocked = achievements[ach.id];
          const canUnlock = !isUnlocked && ach.requirement(saveState);

          return (
            <div key={ach.id} className="glass-panel p-5 rounded-3xl flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-full ${isUnlocked ? 'bg-yellow-400/20 text-yellow-400' : 'bg-white/10 text-white/50'}`}>
                  <Trophy className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-black uppercase tracking-wider text-white">{ach.name}</h4>
                  <p className="text-xs text-white/60 font-bold tracking-wide">{ach.desc}</p>
                </div>
              </div>
              
              {isUnlocked ? (
                <div className="text-primary p-2">
                  <Check className="w-6 h-6 text-green-400" />
                </div>
              ) : (
                <button 
                  onClick={() => canUnlock && unlockAchievement(ach.id, ach.reward)}
                  disabled={!canUnlock}
                  className={`px-4 py-2 rounded-xl font-bold text-xs uppercase tracking-widest transition-all ${
                    canUnlock ? 'bg-white text-black hover:scale-105 shadow-[0_0_15px_rgba(255,255,255,0.4)]' : 'bg-white/10 text-white/40 cursor-not-allowed'
                  }`}
                >
                  +{ach.reward}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
