import { useEffect, useState } from 'react';
import { useGameStore } from '@/store/gameStore';
import { useSaveStore } from '@/store/saveStore';
import { ArrowLeft, Gift, Calendar, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import confetti from 'canvas-confetti';

const REWARDS = [50, 100, 150, 200, 300, 500, 1000];

export function RewardsScreen() {
  const { screen, setScreen } = useGameStore();
  const { lastDailyClaim, dailyStreak, claimDaily, resetStreak } = useSaveStore();
  const [canClaim, setCanClaim] = useState(false);

  useEffect(() => {
    if (screen === 'rewards') {
      const now = Date.now();
      const oneDay = 24 * 60 * 60 * 1000;
      const timeSince = now - lastDailyClaim;
      
      if (timeSince > oneDay) {
        setCanClaim(true);
      } else {
        setCanClaim(false);
      }
      
      // Missing a full day breaks the streak
      if (timeSince > oneDay * 2 && dailyStreak > 0 && lastDailyClaim !== 0) {
        resetStreak();
      }
    }
  }, [screen, lastDailyClaim, dailyStreak, resetStreak]);

  if (screen !== 'rewards') return null;

  const currentDayIndex = dailyStreak % REWARDS.length;

  const handleClaim = () => {
    if (!canClaim) return;
    claimDaily(REWARDS[currentDayIndex]);
    setCanClaim(false);
    
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#ff00ff', '#00ffff', '#ffff00']
    });
  };

  return (
    <div className="absolute inset-0 z-50 bg-background flex flex-col">
      <div className="flex items-center p-4 border-b border-border bg-card">
        <button onClick={() => setScreen('menu')} className="p-2">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h2 className="text-xl font-black uppercase tracking-widest ml-4">Daily Rewards</h2>
      </div>

      <div className="flex-1 p-6 flex flex-col items-center justify-center gap-8">
        
        <div className="text-center">
          <Calendar className="w-16 h-16 text-primary mx-auto mb-4" />
          <h3 className="text-2xl font-black uppercase text-white tracking-widest">Current Streak</h3>
          <div className="text-5xl font-mono text-neon-cyan font-black mt-2">{dailyStreak}</div>
        </div>

        <div className="grid grid-cols-4 gap-3 w-full max-w-sm">
          {REWARDS.map((reward, idx) => {
            const isPast = idx < currentDayIndex;
            const isToday = idx === currentDayIndex;
            const isFuture = idx > currentDayIndex;

            return (
              <div 
                key={idx}
                className={cn(
                  "flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all",
                  isPast && "bg-muted border-border opacity-50",
                  isToday && "bg-primary/20 border-primary shadow-[0_0_15px_rgba(255,0,255,0.3)] scale-110 z-10",
                  isFuture && "bg-card border-border"
                )}
              >
                <span className="text-[10px] font-bold text-muted-foreground uppercase mb-1">Day {idx + 1}</span>
                {isPast ? (
                  <CheckCircle className="w-6 h-6 text-primary" />
                ) : (
                  <>
                    <Gift className={cn("w-6 h-6 mb-1", isToday ? "text-primary" : "text-muted-foreground")} />
                    <span className={cn("font-mono text-xs font-bold", isToday ? "text-yellow-400" : "text-muted-foreground")}>{reward}</span>
                  </>
                )}
              </div>
            );
          })}
        </div>

        <button 
          onClick={handleClaim}
          disabled={!canClaim}
          className={cn(
            "w-full max-w-sm font-black uppercase tracking-widest py-5 rounded-2xl transition-all",
            canClaim 
              ? "bg-primary text-white hover:bg-primary/90 shadow-[0_0_20px_rgba(255,0,255,0.5)]" 
              : "bg-muted text-muted-foreground cursor-not-allowed"
          )}
        >
          {canClaim ? 'Claim Reward' : 'Come Back Tomorrow'}
        </button>

      </div>
    </div>
  );
}
