import { useEffect } from 'react';
import { useGameStore } from '@/store/gameStore';
import { useSaveStore } from '@/store/saveStore';
import { ArrowLeft, Gift } from 'lucide-react';
import { motion } from 'framer-motion';

export function RewardsScreen() {
  const { screen, setScreen } = useGameStore();
  const { lastDailyClaim, claimDaily, dailyStreak, resetStreak } = useSaveStore();

  // Missing a full day breaks the streak
  useEffect(() => {
    if (screen !== 'rewards') return;
    const oneDay = 24 * 60 * 60 * 1000;
    const timeSince = Date.now() - lastDailyClaim;
    if (timeSince > oneDay * 2 && dailyStreak > 0 && lastDailyClaim !== 0) {
      resetStreak();
    }
  }, [screen, lastDailyClaim, dailyStreak, resetStreak]);

  const canClaim = Date.now() - lastDailyClaim > 24 * 60 * 60 * 1000;
  const rewardAmount = 50 + (dailyStreak * 10);

  if (screen !== 'rewards') return null;

  return (
    <motion.div 
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ type: "spring", bounce: 0, duration: 0.4 }}
      className="absolute inset-0 z-50 bg-background/90 backdrop-blur-xl flex flex-col"
    >
      <div className="flex items-center gap-4 p-6 border-b border-white/10 glass-panel rounded-b-3xl">
        <motion.button 
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setScreen('menu')} 
          className="p-3 glass-button rounded-full"
        >
          <ArrowLeft className="w-6 h-6 text-white" />
        </motion.button>
        <h2 className="text-2xl font-black uppercase tracking-widest text-white">Rewards</h2>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-8 gap-8 text-center">
        <div className="glass-panel p-10 rounded-[3rem] flex flex-col items-center gap-6 max-w-sm w-full">
          <div className="w-24 h-24 bg-yellow-400/20 rounded-full flex items-center justify-center">
            <Gift className="w-12 h-12 text-yellow-400" />
          </div>
          
          <div>
            <h3 className="text-3xl font-black uppercase text-white mb-2">Daily Gift</h3>
            <p className="text-white/60 text-sm font-bold uppercase tracking-widest">Streak: {dailyStreak} Days</p>
          </div>

          <button 
            onClick={() => canClaim && claimDaily(rewardAmount)}
            disabled={!canClaim}
            className={`w-full py-5 rounded-2xl font-black uppercase tracking-widest text-lg transition-all ${
              canClaim 
                ? "bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.4)] hover:scale-105 active:scale-95" 
                : "bg-white/10 text-white/40 cursor-not-allowed"
            }`}
          >
            {canClaim ? `Claim +${rewardAmount}` : 'Come back tomorrow'}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
