import { useGameStore } from '@/store/gameStore';
import { useSaveStore } from '@/store/saveStore';
import { Sparkles, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function HUD() {
  const { screen, score, level, combo, fever, feverProgress, levelProgress } = useGameStore();
  const { coins } = useSaveStore();

  if (screen !== 'playing') return null;

  return (
    <div className="absolute inset-0 pointer-events-none z-20 flex flex-col justify-between p-6">
      {/* Top Section */}
      <div className="flex justify-between items-start">
        <div className="flex-1 flex flex-col items-center">
          <div className="flex items-center gap-3 w-full max-w-[240px] mt-2">
            <div className="w-9 h-9 rounded-full bg-white text-slate-800 font-black flex items-center justify-center text-sm shadow-md border-2 border-slate-200">
              {level}
            </div>
            <div className="flex-1 h-4 bg-black/20 rounded-full overflow-hidden border border-white/20 shadow-inner p-[2px]">
               <div 
                 className="h-full bg-white rounded-full transition-all duration-200 ease-out shadow-sm"
                 style={{ width: `${Math.max(0, Math.min(100, levelProgress * 100))}%` }}
               />
            </div>
            <div className="w-9 h-9 rounded-full bg-black/20 text-white font-black flex items-center justify-center text-sm shadow-sm border-2 border-white/20">
              {level + 1}
            </div>
          </div>

          <motion.div 
            key={score}
            initial={{ scale: 1.2 }}
            animate={{ scale: 1 }}
            className="text-7xl font-black text-white text-outline-dark drop-shadow-xl tracking-tighter mt-4"
          >
            {score}
          </motion.div>
        </div>

        {/* Coins indicator - moved to top right */}
        <div className="absolute right-6 top-6 bg-black/20 backdrop-blur-sm border border-white/20 px-4 py-2 rounded-full flex items-center gap-2 shadow-lg">
          <Sparkles className="w-4 h-4 text-yellow-400" />
          <span className="font-black text-white text-lg leading-none">{coins}</span>
        </div>
      </div>

      <div className="absolute right-6 top-40 flex flex-col items-end gap-2">
        <AnimatePresence>
          {combo > 2 && (
            <motion.div 
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 50, opacity: 0, transition: { duration: 0.2 } }}
              className="text-right"
            >
              <div className="text-sm uppercase font-black text-white/90 tracking-widest drop-shadow-md">Combo</div>
              <motion.div 
                key={combo}
                initial={{ scale: 1.5 }}
                animate={{ scale: 1 }}
                className="text-5xl font-black text-white text-outline-dark drop-shadow-lg"
              >
                x{combo}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mb-10 w-full max-w-[240px] mx-auto">
        <AnimatePresence mode="wait">
          {fever ? (
            <motion.div 
              key="fever"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="text-center font-black text-3xl text-white text-outline-dark drop-shadow-lg tracking-widest uppercase flex justify-center items-center gap-2"
            >
              <Zap className="w-8 h-8 text-yellow-400" fill="currentColor" /> FEVER <Zap className="w-8 h-8 text-yellow-400" fill="currentColor" />
            </motion.div>
          ) : (
            <motion.div 
              key="bar"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-3 bg-black/20 rounded-full overflow-hidden border border-white/20 shadow-inner p-[2px]"
            >
              <div 
                className="h-full bg-gradient-to-r from-yellow-300 to-yellow-500 rounded-full transition-all duration-100 ease-linear"
                style={{ width: `${feverProgress * 100}%` }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
