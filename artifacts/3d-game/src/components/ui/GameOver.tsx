import { useGameStore } from '@/store/gameStore';
import { useSaveStore } from '@/store/saveStore';
import { adManager } from '@/game/AdManager';
import { Play, RotateCcw, Home, Video } from 'lucide-react';
import { useState } from 'react';
import { audioSystem } from '@/game/AudioSystem';

export function GameOver() {
  const { screen, score, level, resetGame, setScreen, canContinue, setCanContinue } = useGameStore();
  const { highScore } = useSaveStore();
  const [adLoading, setAdLoading] = useState(false);

  if (screen !== 'gameover') return null;

  const handleContinue = async () => {
    setAdLoading(true);
    audioSystem.stopMusic();
    adManager.showRewarded(
      () => {
        setAdLoading(false);
        setCanContinue(false); // Only once per run
        // Instead of fully resetting, just resume from checkpoint
        resetGame(true); // fromCheckpoint = true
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
    <div className="absolute inset-0 z-40 bg-background/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center animate-in fade-in zoom-in duration-300">
      <div className="flex flex-col gap-2 w-full max-w-sm">
        <h2 className="text-5xl font-black uppercase text-destructive tracking-tighter text-neon-glow drop-shadow-[0_0_10px_rgba(255,0,0,0.8)]">
          SMASHED
        </h2>
        
        {isNewBest && (
          <div className="text-yellow-400 font-bold uppercase tracking-widest text-sm animate-bounce">
            New Best Score!
          </div>
        )}

        <div className="bg-card/50 border border-border rounded-3xl p-8 my-8 flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground uppercase text-xs font-bold tracking-widest">Score</span>
            <span className="text-6xl font-mono font-black text-white">{score}</span>
          </div>
          
          <div className="flex justify-between px-4 text-sm font-bold uppercase tracking-widest text-muted-foreground border-t border-border pt-6">
            <span>Best: {Math.max(score, highScore)}</span>
            <span>Level: {level}</span>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {canContinue && (
            <button 
              onClick={handleContinue}
              disabled={adLoading}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold uppercase tracking-widest py-5 rounded-2xl flex items-center justify-center gap-3 border border-blue-400/50 relative overflow-hidden group"
            >
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform"></div>
              {adLoading ? (
                <span className="animate-pulse">Loading Ad...</span>
              ) : (
                <>
                  <Video className="w-6 h-6" />
                  Continue (Ad)
                </>
              )}
            </button>
          )}

          <div className="flex gap-4">
            <button 
              onClick={() => { resetGame(); setScreen('playing'); }}
              className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground font-bold uppercase tracking-widest py-5 rounded-2xl flex items-center justify-center gap-3"
            >
              <RotateCcw className="w-6 h-6" />
              Restart
            </button>
            <button 
              onClick={() => { setScreen('menu'); }}
              className="bg-card hover:bg-muted border border-border text-foreground font-bold p-5 rounded-2xl flex items-center justify-center"
            >
              <Home className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
