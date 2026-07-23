import { useGameStore } from '@/store/gameStore';
import { useSaveStore } from '@/store/saveStore';
import { ArrowLeft, Crown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';

// Simulated local leaderboard data. In a real app this might use a backend or track multiple local profiles.
// Here we just merge the player's high score with fake ones.
const FAKE_SCORES: Array<{name: string, score: number, level: number, isPlayer?: boolean}> = [
  { name: 'NEON_GOD', score: 15420, level: 35 },
  { name: 'HELIX_KING', score: 12050, level: 28 },
  { name: 'DROP_MASTER', score: 8900, level: 22 },
  { name: 'CYBER_PUNK', score: 7500, level: 19 },
  { name: 'VOID_WALKER', score: 5400, level: 15 },
  { name: 'ARCADE_RAT', score: 3200, level: 10 },
  { name: 'NOOB_123', score: 1500, level: 5 },
];

export function LeaderboardScreen() {
  const { screen, setScreen } = useGameStore();
  const { highScore, highestLevel } = useSaveStore();
  const [board, setBoard] = useState<any[]>([]);

  useEffect(() => {
    if (screen === 'leaderboard') {
      const allScores = [...FAKE_SCORES];
      if (highScore > 0) {
        allScores.push({ name: 'YOU (LOCAL)', score: highScore, level: highestLevel, isPlayer: true });
      }
      allScores.sort((a, b) => b.score - a.score);
      setBoard(allScores.slice(0, 10)); // Top 10
    }
  }, [screen, highScore, highestLevel]);

  if (screen !== 'leaderboard') return null;

  return (
    <div className="absolute inset-0 z-50 bg-background flex flex-col">
      <div className="flex items-center p-4 border-b border-border bg-card">
        <button onClick={() => setScreen('menu')} className="p-2">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h2 className="text-xl font-black uppercase tracking-widest ml-4">Top Smashers</h2>
      </div>

      <div className="flex-1 p-4 overflow-y-auto">
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="grid grid-cols-12 gap-2 p-3 bg-muted/50 border-b border-border text-xs font-bold text-muted-foreground uppercase tracking-wider">
            <div className="col-span-2 text-center">Rank</div>
            <div className="col-span-5">Player</div>
            <div className="col-span-3 text-right">Score</div>
            <div className="col-span-2 text-right">Lvl</div>
          </div>
          
          <div className="flex flex-col">
            {board.map((entry, idx) => (
              <div 
                key={idx} 
                className={cn(
                  "grid grid-cols-12 gap-2 p-4 border-b border-border/50 items-center last:border-0",
                  entry.isPlayer && "bg-primary/10"
                )}
              >
                <div className="col-span-2 flex justify-center">
                  {idx === 0 ? (
                    <Crown className="w-5 h-5 text-yellow-400" />
                  ) : idx === 1 ? (
                    <Crown className="w-5 h-5 text-gray-400" />
                  ) : idx === 2 ? (
                    <Crown className="w-5 h-5 text-amber-700" />
                  ) : (
                    <span className="font-mono text-muted-foreground">{idx + 1}</span>
                  )}
                </div>
                <div className={cn(
                  "col-span-5 font-bold uppercase truncate text-sm",
                  entry.isPlayer ? "text-primary" : "text-white"
                )}>
                  {entry.name}
                </div>
                <div className={cn(
                  "col-span-3 text-right font-mono font-bold",
                  entry.isPlayer ? "text-white text-neon-glow" : "text-muted-foreground"
                )}>
                  {entry.score}
                </div>
                <div className="col-span-2 text-right font-mono text-xs text-muted-foreground">
                  {entry.level}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
