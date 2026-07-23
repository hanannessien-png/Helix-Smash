import { useEffect } from 'react';
import { useGameStore } from '@/store/gameStore';
import { useSaveStore } from '@/store/saveStore';
import { ArrowLeft, Gift } from 'lucide-react';
import { motion } from 'framer-motion';

export function RewardsScreen() {
  const { screen, setScreen } = useGameStore();
  const { lastDailyClaim, claimDaily, dailyStreak, resetStreak } = useSaveStore();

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
      className="absolute inset-0 z-50 bg-slate-50 flex flex-col"
    >
      <div className="flex items-center gap-4 p-6 bg-white border-b-4 border-slate-200 shadow-sm z-10">
        <motion.button 
          onClick={() => setScreen('menu')} 
          className="p-3 hyper-btn !rounded-full"
        >
          <ArrowLeft className="w-6 h-6 text-slate-800" />
        </motion.button>
        <h2 className="text-2xl font-black uppercase tracking-widest text-slate-800">Rewards</h2>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-8 gap-8 text-center">
        <div className="hyper-panel p-10 flex flex-col items-center gap-6 max-w-sm w-full">
          <div className="w-28 h-28 bg-yellow-100 rounded-full flex items-center justify-center border-4 border-yellow-300 shadow-inner">
            <Gift className="w-14 h-14 text-yellow-500" />
          </div>
          
          <div>
            <h3 className="text-4xl font-black uppercase text-slate-800 mb-2">Daily Gift</h3>
            <p className="text-slate-500 text-sm font-black uppercase tracking-widest">Streak: {dailyStreak} Days</p>
          </div>

          <button 
            onClick={() => canClaim && claimDaily(rewardAmount)}
            disabled={!canClaim}
            className={`w-full py-5 border-b-[6px] active:border-b-2 active:translate-y-[4px] rounded-2xl font-black uppercase tracking-widest text-lg transition-all ${
              canClaim 
                ? "bg-yellow-400 border-yellow-500 text-yellow-900 shadow-md" 
                : "bg-slate-200 border-slate-300 text-slate-400 cursor-not-allowed"
            }`}
          >
            {canClaim ? `Claim +${rewardAmount}` : 'Come back tomorrow'}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
