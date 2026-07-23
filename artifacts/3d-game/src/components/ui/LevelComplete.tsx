import { useGameStore } from '@/store/gameStore';
import { Check, ArrowRight } from 'lucide-react';

export function LevelComplete() {
  const { screen, level, nextLevel, setScreen } = useGameStore();

  if (screen !== 'levelcomplete') return null;

  return (
    <div className="absolute inset-0 z-40 bg-background/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center animate-in fade-in zoom-in duration-300">
      <div className="flex flex-col items-center gap-8 w-full max-w-sm">
        
        <div className="w-24 h-24 bg-primary/20 rounded-full flex items-center justify-center mb-4 border-2 border-primary text-neon-glow">
          <Check className="w-12 h-12 text-primary" strokeWidth={3} />
        </div>

        <div className="flex flex-col gap-2">
          <h2 className="text-4xl font-black uppercase text-white tracking-tighter">
            Level {level}
          </h2>
          <h3 className="text-2xl font-black uppercase text-primary tracking-widest text-neon-glow">
            Cleared
          </h3>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6 w-full flex justify-between items-center text-lg font-bold">
          <span className="text-muted-foreground uppercase tracking-widest text-sm">Reward</span>
          <span className="text-yellow-400 flex items-center gap-2 font-mono">
            +50 Coins
          </span>
        </div>

        <button 
          onClick={() => { nextLevel(); setScreen('playing'); }}
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-black uppercase tracking-widest py-6 rounded-2xl flex items-center justify-center gap-3 text-xl"
        >
          Next Level <ArrowRight className="w-6 h-6" />
        </button>
        
      </div>
    </div>
  );
}
