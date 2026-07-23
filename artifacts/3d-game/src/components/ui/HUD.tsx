import { useGameStore } from '@/store/gameStore';
import { useSaveStore } from '@/store/saveStore';
import { Sparkles, Trophy, Zap, ShieldAlert } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';

export function HUD() {
  const { screen, score, level, combo, fever, feverProgress } = useGameStore();
  const { coins } = useSaveStore();
  const [pulseScore, setPulseScore] = useState(false);

  useEffect(() => {
    if (score > 0) {
      setPulseScore(true);
      const t = setTimeout(() => setPulseScore(false), 200);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [score]);

  if (screen !== 'playing') return null;

  return (
    <div className="absolute inset-0 pointer-events-none z-20 flex flex-col justify-between p-4">
      {/* Top Bar */}
      <div className="flex justify-between items-start">
        <div className="flex flex-col gap-1">
          <div className={cn(
            "text-4xl font-black text-white font-mono tracking-tighter transition-transform",
            pulseScore && "scale-110 text-neon-glow"
          )}>
            {score}
          </div>
          <div className="text-sm font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-1">
            <Trophy className="w-4 h-4" /> Level {level}
          </div>
        </div>

        <div className="bg-card/80 backdrop-blur-md border border-border px-3 py-1.5 rounded-full flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-yellow-400" />
          <span className="font-bold text-yellow-400 font-mono">{coins}</span>
        </div>
      </div>

      {/* Combo & Fever (Right Side) */}
      <div className="absolute right-4 top-24 flex flex-col items-end gap-2">
        {combo > 2 && (
          <div className="text-right animate-in slide-in-from-right-4">
            <div className="text-xs uppercase font-black text-muted-foreground tracking-widest">Combo</div>
            <div className="text-3xl font-black text-white text-neon-cyan font-mono">x{combo}</div>
          </div>
        )}
      </div>

      {/* Fever Bar (Bottom) */}
      <div className="mb-8 w-full max-w-xs mx-auto flex flex-col gap-2">
        {fever ? (
          <div className="text-center font-black text-xl text-primary animate-pulse text-neon-glow tracking-widest uppercase flex justify-center items-center gap-2">
            <Zap className="w-6 h-6" fill="currentColor" /> FEVER MODE <Zap className="w-6 h-6" fill="currentColor" />
          </div>
        ) : (
          <div className="flex items-center gap-2 px-4">
            <ShieldAlert className="w-4 h-4 text-muted-foreground" />
            <div className="h-2 flex-1 bg-muted rounded-full overflow-hidden border border-border">
              <div 
                className="h-full bg-primary transition-all duration-100 ease-linear shadow-[0_0_10px_currentColor]"
                style={{ width: `${feverProgress * 100}%` }}
              />
            </div>
            <Zap className="w-4 h-4 text-muted-foreground" />
          </div>
        )}
      </div>
    </div>
  );
}
