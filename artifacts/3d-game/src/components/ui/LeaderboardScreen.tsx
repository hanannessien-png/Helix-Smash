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
        <h2 className="text-2xl font-black uppercase tracking-widest text-white">Leaders</h2>
      </div>

      <div className="flex-1 p-6 overflow-y-auto no-scrollbar flex flex-col gap-4">
        <div className="glass-panel p-5 rounded-3xl flex items-center justify-between border-2 border-white/20">
          <div className="flex items-center gap-4">
            <div className="font-black text-xl text-white/50 w-8">#1</div>
            <div className="font-bold uppercase tracking-widest text-white">You</div>
          </div>
          <div className="font-mono text-xl font-black text-white">{highScore}</div>
        </div>

        {[
          { name: 'Smasher99', score: Math.max(0, highScore - 1200) },
          { name: 'HelixKing', score: Math.max(0, highScore - 2500) },
          { name: 'DropZone', score: Math.max(0, highScore - 4000) },
        ].map((p, i) => (
          <div key={i} className="glass-panel p-5 rounded-3xl flex items-center justify-between opacity-70">
            <div className="flex items-center gap-4">
              <div className="font-black text-xl text-white/30 w-8">#{i+2}</div>
              <div className="font-bold uppercase tracking-widest text-white/80">{p.name}</div>
            </div>
            <div className="font-mono text-lg font-black text-white/80">{p.score}</div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
