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
      className="absolute inset-0 z-40 bg-white/60 flex flex-col items-center justify-center p-6 text-center"
    >
      <motion.div 
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", bounce: 0.5 }}
        className="flex flex-col gap-8 w-full max-w-sm"
      >
        <div className="relative">
          <h2 className="text-6xl font-black uppercase text-white text-outline-dark tracking-tighter relative z-10 drop-shadow-xl">
            LEVEL {level}<br/>CLEARED!
          </h2>
        </div>

        <div className="hyper-panel p-8 flex flex-col gap-4">
          <span className="text-slate-400 uppercase text-sm font-black tracking-widest">Total Score</span>
          <span className="text-6xl font-black text-slate-800">{score}</span>
        </div>

        <motion.button 
          onClick={() => { nextLevel(); setScreen('playing'); }}
          className="w-full hyper-btn-primary py-6 text-2xl shadow-xl"
        >
          <div className="flex items-center justify-center gap-3">
            NEXT LEVEL
            <ArrowRight className="w-8 h-8" />
          </div>
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
