import { useGameStore } from '@/store/gameStore';
import { useSaveStore } from '@/store/saveStore';
import { ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

export function LeaderboardScreen() {
  const { screen, setScreen } = useGameStore();
  const { highScore } = useSaveStore();

  if (screen !== 'leaderboard') return null;

  return (
    <motion.div 
      initial={{ x: "-100%" }}
      animate={{ x: 0 }}
      exit={{ x: "-100%" }}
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
        <h2 className="text-2xl font-black uppercase tracking-widest text-slate-800">Leaders</h2>
      </div>

      <div className="flex-1 p-6 overflow-y-auto no-scrollbar flex flex-col gap-4">
        <div className="hyper-panel p-5 flex items-center justify-between border-blue-400 bg-blue-50">
          <div className="flex items-center gap-4">
            <div className="font-black text-xl text-blue-400 w-8">#1</div>
            <div className="font-black uppercase tracking-widest text-slate-800">You</div>
          </div>
          <div className="font-black text-2xl text-blue-600">{highScore}</div>
        </div>

        {[
          { name: 'Smasher99', score: Math.max(0, highScore - 1200) },
          { name: 'HelixKing', score: Math.max(0, highScore - 2500) },
          { name: 'DropZone', score: Math.max(0, highScore - 4000) },
        ].map((p, i) => (
          <div key={i} className="hyper-panel p-5 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="font-black text-xl text-slate-300 w-8">#{i+2}</div>
              <div className="font-black uppercase tracking-widest text-slate-600">{p.name}</div>
            </div>
            <div className="font-black text-xl text-slate-500">{p.score}</div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
