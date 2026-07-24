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
      className="absolute inset-0 z-40 bg-white/60 flex flex-col items-center justify-center p-6 text-center"
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="flex flex-col gap-4 w-full max-w-sm"
      >
        <h2 className="text-6xl font-black uppercase text-white text-outline-dark tracking-tighter mb-2 drop-shadow-xl">
          CRASHED!
        </h2>
        
        {isNewBest && (
          <motion.div 
            animate={{ y: [0, -5, 0] }}
            transition={{ repeat: Infinity, duration: 1 }}
            className="text-yellow-500 font-black uppercase tracking-widest text-sm bg-yellow-100 py-2 px-4 rounded-full self-center border-2 border-yellow-300 shadow-sm"
          >
            New Best Score!
          </motion.div>
        )}

        <div className="hyper-panel p-8 my-4 flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <span className="text-slate-400 uppercase text-sm font-black tracking-widest">Score</span>
            <span className="text-6xl font-black text-slate-800">{score}</span>
          </div>
          
          <div className="flex justify-between px-4 text-sm font-black uppercase tracking-widest text-slate-500 border-t-4 border-slate-100 pt-6">
            <span>Best: {Math.max(score, highScore)}</span>
            <span>Level: {level}</span>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {canContinue && adManager.adsAvailable && (
            <motion.button 
              onClick={handleContinue}
              disabled={adLoading}
              className="w-full hyper-btn-primary py-5 shadow-lg"
            >
              {adLoading ? (
                <span className="animate-pulse">Loading...</span>
              ) : (
                <div className="flex items-center gap-3">
                  <Video className="w-6 h-6" />
                  Continue
                </div>
              )}
            </motion.button>
          )}

          <div className="flex gap-4">
            <motion.button 
              onClick={() => { resetGame(); setScreen('playing'); }}
              className="flex-1 hyper-btn text-slate-700 py-5"
            >
              <div className="flex items-center gap-3">
                <RotateCcw className="w-6 h-6" />
                Retry
              </div>
            </motion.button>
            <motion.button 
              onClick={() => { setScreen('menu'); }}
              className="hyper-btn p-5 aspect-square"
            >
              <Home className="w-6 h-6" />
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
