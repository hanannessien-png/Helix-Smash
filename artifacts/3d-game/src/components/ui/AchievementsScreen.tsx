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
      className="absolute inset-0 z-50 bg-slate-50 flex flex-col"
    >
      <div className="flex items-center gap-4 p-6 bg-white border-b-4 border-slate-200 shadow-sm z-10">
        <motion.button 
          onClick={() => setScreen('menu')} 
          className="p-3 hyper-btn !rounded-full"
        >
          <ArrowLeft className="w-6 h-6 text-slate-800" />
        </motion.button>
        <h2 className="text-2xl font-black uppercase tracking-widest text-slate-800">Quests</h2>
      </div>

      <div className="flex-1 p-6 overflow-y-auto no-scrollbar flex flex-col gap-4">
        {ACHIEVEMENTS.map((ach) => {
          const isUnlocked = achievements[ach.id];
          const canUnlock = !isUnlocked && ach.requirement(saveState);

          return (
            <div key={ach.id} className="hyper-panel p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-full border-2 ${isUnlocked ? 'bg-yellow-100 border-yellow-300 text-yellow-600' : 'bg-slate-100 border-slate-200 text-slate-400'}`}>
                  <Trophy className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-black uppercase tracking-wider text-slate-800">{ach.name}</h4>
                  <p className="text-xs text-slate-500 font-black tracking-wide">{ach.desc}</p>
                </div>
              </div>
              
              {isUnlocked ? (
                <div className="p-2">
                  <Check className="w-8 h-8 text-green-500" />
                </div>
              ) : (
                <button 
                  onClick={() => canUnlock && unlockAchievement(ach.id, ach.reward)}
                  disabled={!canUnlock}
                  className={`px-4 py-3 rounded-xl font-black text-sm uppercase tracking-widest transition-all border-b-4 active:border-b-0 active:translate-y-[4px] ${
                    canUnlock ? 'bg-yellow-400 text-yellow-900 border-yellow-500' : 'bg-slate-200 text-slate-400 border-slate-300 cursor-not-allowed'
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
