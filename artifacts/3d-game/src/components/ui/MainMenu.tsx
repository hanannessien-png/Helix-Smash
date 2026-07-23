import { useGameStore } from '@/store/gameStore';
import { useSaveStore } from '@/store/saveStore';
import { Play, Store, Gift, Trophy, Settings, BarChart2 } from 'lucide-react';
import { motion } from 'framer-motion';

export function MainMenu() {
  const { screen, setScreen, resetGame } = useGameStore();
  const { coins, highScore, highestLevel } = useSaveStore();

  if (screen !== 'menu') return null;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-30 flex flex-col items-center justify-center p-6 text-center"
    >
      <div className="flex-1 flex flex-col justify-center items-center w-full max-w-md gap-10">
        
        <motion.div 
          initial={{ scale: 0.8, y: -20 }}
          animate={{ scale: 1, y: 0 }}
          transition={{ type: "spring", bounce: 0.5 }}
          className="relative"
        >
          <h1 className="text-[4.5rem] font-black uppercase tracking-tighter leading-[0.85] text-white text-outline-dark z-10 relative drop-shadow-xl">
            STACK<br/>DROP
          </h1>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex gap-4 w-full justify-center text-sm font-black uppercase tracking-widest text-slate-800"
        >
          <div className="flex flex-col items-center hyper-panel px-6 py-4">
            <span className="text-xs text-slate-500 mb-1">Best Score</span>
            <span className="text-3xl font-black text-[#00D1FF]">{highScore}</span>
          </div>
          <div className="flex flex-col items-center hyper-panel px-6 py-4">
            <span className="text-xs text-slate-500 mb-1">Max Level</span>
            <span className="text-3xl font-black text-[#00D1FF]">{highestLevel}</span>
          </div>
        </motion.div>

        <motion.button 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, type: "spring", bounce: 0.6 }}
          onClick={() => { resetGame(); setScreen('playing'); }}
          className="w-full relative group mt-4 hyper-btn-primary py-6 text-2xl shadow-xl"
        >
          <div className="flex items-center justify-center gap-3">
            <Play fill="currentColor" className="w-8 h-8" />
            HOLD TO SMASH
          </div>
        </motion.button>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-3 gap-3 w-full"
        >
          <NavBtn icon={<Store />} label="Store" onClick={() => setScreen('store')} delay={0.4} />
          <NavBtn icon={<Gift />} label="Rewards" onClick={() => setScreen('rewards')} badge={coins} delay={0.5} />
          <NavBtn icon={<Trophy />} label="Quests" onClick={() => setScreen('achievements')} delay={0.6} />
          <NavBtn icon={<BarChart2 />} label="Leaders" onClick={() => setScreen('leaderboard')} delay={0.7} />
          <NavBtn icon={<Settings />} label="Settings" onClick={() => setScreen('settings')} delay={0.8} />
        </motion.div>
      </div>
    </motion.div>
  );
}

function NavBtn({ icon, label, onClick, badge, delay }: any) {
  return (
    <motion.button 
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay }}
      onClick={onClick}
      className="hyper-btn flex-col gap-2 py-4 relative"
    >
      <div className="text-slate-600">{icon}</div>
      <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{label}</span>
      {badge !== undefined && (
        <div className="absolute -top-2 -right-2 bg-yellow-400 text-slate-900 border-2 border-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-md">
          {badge}
        </div>
      )}
    </motion.button>
  );
}
