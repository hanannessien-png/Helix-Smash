import { useGameStore } from '@/store/gameStore';
import { useSaveStore } from '@/store/saveStore';
import { ArrowLeft, Trophy, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import confetti from 'canvas-confetti';

const ACHIEVEMENTS = [
  { id: 'score_1000', name: 'Rookie Smasher', desc: 'Score 1,000 points', target: 1000, type: 'score', reward: 100 },
  { id: 'score_5000', name: 'Pro Smasher', desc: 'Score 5,000 points', target: 5000, type: 'score', reward: 500 },
  { id: 'level_10', name: 'Tower Climber', desc: 'Reach level 10', target: 10, type: 'level', reward: 300 },
  { id: 'combo_20', name: 'Combo Master', desc: 'Reach a 20x combo', target: 20, type: 'combo', reward: 400 },
  { id: 'games_50', name: 'Addicted', desc: 'Play 50 games', target: 50, type: 'games', reward: 1000 },
];

export function AchievementsScreen() {
  const { screen, setScreen } = useGameStore();
  const { achievements, unlockAchievement, highScore, highestLevel, bestCombo, gamesPlayed } = useSaveStore();

  if (screen !== 'achievements') return null;

  const getProgress = (type: string) => {
    switch(type) {
      case 'score': return highScore;
      case 'level': return highestLevel;
      case 'combo': return bestCombo;
      case 'games': return gamesPlayed;
      default: return 0;
    }
  };

  const handleClaim = (id: string, reward: number) => {
    unlockAchievement(id, reward);
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.8 },
      colors: ['#ffff00', '#ff00ff']
    });
  };

  return (
    <div className="absolute inset-0 z-50 bg-background flex flex-col">
      <div className="flex items-center p-4 border-b border-border bg-card">
        <button onClick={() => setScreen('menu')} className="p-2">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h2 className="text-xl font-black uppercase tracking-widest ml-4">Quests</h2>
      </div>

      <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-4">
        {ACHIEVEMENTS.map(ach => {
          const isClaimed = achievements[ach.id];
          const currentProgress = getProgress(ach.type);
          const progressPercent = Math.min(100, (currentProgress / ach.target) * 100);
          const isComplete = currentProgress >= ach.target;

          return (
            <div key={ach.id} className="bg-card border border-border p-4 rounded-xl flex flex-col gap-3">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className={cn("p-2 rounded-lg", isClaimed ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground")}>
                    <Trophy className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold uppercase tracking-wider text-sm">{ach.name}</h4>
                    <p className="text-xs text-muted-foreground">{ach.desc}</p>
                  </div>
                </div>
                
                {isClaimed ? (
                  <div className="text-primary font-bold text-xs uppercase flex items-center gap-1">
                    <Check className="w-4 h-4" /> Claimed
                  </div>
                ) : isComplete ? (
                  <button 
                    onClick={() => handleClaim(ach.id, ach.reward)}
                    className="bg-primary hover:bg-primary/80 text-white text-xs font-bold uppercase px-3 py-1.5 rounded animate-pulse shadow-[0_0_10px_rgba(255,0,255,0.5)]"
                  >
                    Claim +{ach.reward}
                  </button>
                ) : (
                  <div className="text-yellow-500 font-mono text-xs font-bold">
                    +{ach.reward}
                  </div>
                )}
              </div>

              {!isClaimed && (
                <div className="flex items-center gap-2 text-xs">
                  <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-secondary transition-all" style={{ width: `${progressPercent}%` }} />
                  </div>
                  <span className="font-mono text-muted-foreground min-w-[50px] text-right">
                    {Math.floor(currentProgress)}/{ach.target}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
