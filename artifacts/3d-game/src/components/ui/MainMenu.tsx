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
          <h1 className="text-7xl font-black uppercase tracking-tighter leading-[0.85] text-white text-shadow-lg text-glow z-10 relative mix-blend-overlay">
            NEON<br/>HELIX<br/>DROP
          </h1>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex gap-4 w-full justify-center text-sm font-bold uppercase tracking-widest text-white/90"
        >
          <div className="flex flex-col items-center glass-panel px-5 py-3 rounded-2xl">
            <span className="text-xs opacity-70">Best Score</span>
            <span className="text-2xl font-mono">{highScore}</span>
          </div>
          <div className="flex flex-col items-center glass-panel px-5 py-3 rounded-2xl">
            <span className="text-xs opacity-70">Max Level</span>
            <span className="text-2xl font-mono">{highestLevel}</span>
          </div>
        </motion.div>

        <motion.button 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, type: "spring", bounce: 0.6 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => { resetGame(); setScreen('playing'); }}
          className="w-full relative group mt-4"
        >
          <div className="absolute -inset-1 bg-white/40 rounded-3xl blur-md opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="relative bg-white text-black px-8 py-6 rounded-3xl shadow-2xl flex items-center justify-center gap-3 text-2xl font-black uppercase tracking-widest overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-black/0 via-black/10 to-black/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
            <Play fill="currentColor" className="w-8 h-8" />
            TAP TO DROP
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
      whileHover={{ scale: 1.05, backgroundColor: "rgba(255,255,255,0.2)" }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className="glass-button flex flex-col items-center justify-center gap-2 py-4 rounded-2xl relative"
    >
      <div className="text-white">{icon}</div>
      <span className="text-[10px] font-bold uppercase tracking-widest text-white/90">{label}</span>
      {badge !== undefined && (
        <div className="absolute -top-2 -right-2 bg-yellow-400 text-black text-[10px] font-black px-2 py-0.5 rounded-full shadow-lg">
          {badge}
        </div>
      )}
    </motion.button>
  );
}
