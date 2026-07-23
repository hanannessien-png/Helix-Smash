import { useGameStore } from '@/store/gameStore';
import { ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

export function LevelComplete() {
  const { score, level, nextLevel, setScreen } = useGameStore();

  return (
    <motion.div 
      initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
      animate={{ opacity: 1, backdropFilter: "blur(12px)" }}
      exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
      className="absolute inset-0 z-40 bg-black/40 flex flex-col items-center justify-center p-6 text-center"
    >
      <motion.div 
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", bounce: 0.5 }}
        className="flex flex-col gap-8 w-full max-w-sm"
      >
        <div className="relative">
          <div className="absolute inset-0 bg-white/20 blur-3xl rounded-full"></div>
          <h2 className="text-6xl font-black uppercase text-white tracking-tighter relative z-10">
            LEVEL<br/>CLEARED
          </h2>
        </div>

        <div className="glass-panel rounded-[2rem] p-8 flex flex-col gap-4">
          <span className="text-white/60 uppercase text-xs font-bold tracking-widest">Level {level} Complete</span>
          <span className="text-5xl font-mono font-black text-white">{score}</span>
        </div>

        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => { nextLevel(); setScreen('playing'); }}
          className="w-full bg-white text-black font-black uppercase tracking-widest py-6 rounded-3xl flex items-center justify-center gap-3 shadow-2xl"
        >
          NEXT LEVEL
          <ArrowRight className="w-6 h-6" />
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
