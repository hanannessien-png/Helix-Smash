import { useGameStore } from '@/store/gameStore';
import { useSaveStore } from '@/store/saveStore';
import { adManager } from '@/game/AdManager';
import { Play, RotateCcw, Home, Video } from 'lucide-react';
import { useState } from 'react';
import { audioSystem } from '@/game/AudioSystem';
import { motion } from 'framer-motion';

export function GameOver() {
  const { score, level, resetGame, setScreen, canContinue, setCanContinue } = useGameStore();
  const { highScore } = useSaveStore();
  const [adLoading, setAdLoading] = useState(false);

  const handleContinue = async () => {
    setAdLoading(true);
    audioSystem.stopMusic();
    adManager.showRewarded(
      () => {
        setAdLoading(false);
        setCanContinue(false); 
        resetGame(true); 
        audioSystem.playMusic();
      },
      () => {
        setAdLoading(false);
        audioSystem.playMusic();
      }
    );
  };

  const isNewBest = score > highScore && score > 0;

  return (
    <motion.div 
      initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
      animate={{ opacity: 1, backdropFilter: "blur(12px)" }}
      exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
      className="absolute inset-0 z-40 bg-black/40 flex flex-col items-center justify-center p-6 text-center"
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="flex flex-col gap-2 w-full max-w-sm"
      >
        <h2 className="text-6xl font-black uppercase text-white tracking-tighter text-glow mb-2">
          SMASHED
        </h2>
        
        {isNewBest && (
          <motion.div 
            animate={{ y: [0, -5, 0] }}
            transition={{ repeat: Infinity, duration: 1 }}
            className="text-yellow-400 font-bold uppercase tracking-widest text-sm bg-yellow-400/20 py-1 px-3 rounded-full self-center"
          >
            New Best Score!
          </motion.div>
        )}

        <div className="glass-panel rounded-[2rem] p-8 my-6 flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <span className="text-white/60 uppercase text-xs font-bold tracking-widest">Score</span>
            <span className="text-7xl font-mono font-black text-white">{score}</span>
          </div>
          
          <div className="flex justify-between px-4 text-sm font-bold uppercase tracking-widest text-white/80 border-t border-white/10 pt-6">
            <span>Best: {Math.max(score, highScore)}</span>
            <span>Level: {level}</span>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {canContinue && (
            <motion.button 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleContinue}
              disabled={adLoading}
              className="w-full bg-white text-black font-black uppercase tracking-widest py-5 rounded-2xl flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(255,255,255,0.3)] relative overflow-hidden group"
            >
              {adLoading ? (
                <span className="animate-pulse">Loading...</span>
              ) : (
                <>
                  <Video className="w-6 h-6" />
                  Continue (Ad)
                </>
              )}
            </motion.button>
          )}

          <div className="flex gap-4">
            <motion.button 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => { resetGame(); setScreen('playing'); }}
              className="flex-1 glass-button text-white font-bold uppercase tracking-widest py-5 rounded-2xl flex items-center justify-center gap-3"
            >
              <RotateCcw className="w-6 h-6" />
              Restart
            </motion.button>
            <motion.button 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => { setScreen('menu'); }}
              className="glass-button text-white p-5 rounded-2xl flex items-center justify-center aspect-square"
            >
              <Home className="w-6 h-6" />
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
