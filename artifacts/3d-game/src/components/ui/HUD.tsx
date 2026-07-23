import { useGameStore } from '@/store/gameStore';
import { useSaveStore } from '@/store/saveStore';
import { Sparkles, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function HUD() {
  const { screen, score, level, combo, fever, feverProgress } = useGameStore();
  const { coins } = useSaveStore();

  if (screen !== 'playing') return null;

  return (
    <div className="absolute inset-0 pointer-events-none z-20 flex flex-col justify-between p-6">
      <div className="flex justify-between items-start">
        <motion.div 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="flex flex-col gap-1"
        >
          <motion.div 
            key={score}
            initial={{ scale: 1.2 }}
            animate={{ scale: 1 }}
            className="text-5xl font-black text-white font-mono tracking-tighter text-shadow-md"
          >
            {score}
          </motion.div>
          <div className="text-sm font-bold text-white/80 uppercase tracking-widest">
            Level {level}
          </div>
        </motion.div>

        <motion.div 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="glass-panel px-4 py-2 rounded-full flex items-center gap-2 shadow-lg"
        >
          <Sparkles className="w-4 h-4 text-yellow-400" />
          <span className="font-bold text-yellow-400 font-mono text-lg leading-none">{coins}</span>
        </motion.div>
      </div>

      <div className="absolute right-6 top-32 flex flex-col items-end gap-2">
        <AnimatePresence>
          {combo > 2 && (
            <motion.div 
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 50, opacity: 0, transition: { duration: 0.2 } }}
              className="text-right"
            >
              <div className="text-xs uppercase font-black text-white/80 tracking-widest text-shadow-sm">Combo</div>
              <motion.div 
                key={combo}
                initial={{ scale: 1.5 }}
                animate={{ scale: 1 }}
                className="text-4xl font-black text-white font-mono text-glow"
              >
                x{combo}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mb-10 w-full max-w-[200px] mx-auto">
        <AnimatePresence mode="wait">
          {fever ? (
            <motion.div 
              key="fever"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="text-center font-black text-2xl text-white text-glow tracking-widest uppercase flex justify-center items-center gap-2"
            >
              <Zap className="w-6 h-6" fill="currentColor" /> FEVER <Zap className="w-6 h-6" fill="currentColor" />
            </motion.div>
          ) : (
            <motion.div 
              key="bar"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-2 bg-black/20 rounded-full overflow-hidden backdrop-blur-md border border-white/10"
            >
              <div 
                className="h-full bg-white transition-all duration-100 ease-linear shadow-[0_0_10px_#fff]"
                style={{ width: `${feverProgress * 100}%` }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
