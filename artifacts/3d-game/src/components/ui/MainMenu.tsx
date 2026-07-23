import { useGameStore } from '@/store/gameStore';
import { useSaveStore } from '@/store/saveStore';
import { Play, Store, Gift, Trophy, Settings, BarChart2 } from 'lucide-react';

export function MainMenu() {
  const { screen, setScreen, resetGame } = useGameStore();
  const { coins, highScore, highestLevel } = useSaveStore();

  if (screen !== 'menu') return null;

  return (
    <div className="absolute inset-0 z-30 bg-background/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
      
      <div className="flex-1 flex flex-col justify-center items-center w-full max-w-md gap-8">
        {/* Title */}
        <div className="relative">
          <h1 className="text-6xl font-black uppercase tracking-tighter leading-none text-transparent bg-clip-text bg-gradient-to-br from-primary to-secondary filter drop-shadow-[0_0_15px_rgba(255,0,255,0.5)]">
            NEON<br/>HELIX<br/>DROP
          </h1>
          <div className="absolute -inset-4 bg-primary/20 blur-3xl -z-10 rounded-full"></div>
        </div>

        {/* Stats Preview */}
        <div className="flex gap-6 w-full justify-center text-sm font-bold uppercase tracking-widest text-muted-foreground">
          <div className="flex flex-col items-center bg-card/50 px-4 py-2 rounded-xl border border-border">
            <span>Best Score</span>
            <span className="text-white text-lg font-mono">{highScore}</span>
          </div>
          <div className="flex flex-col items-center bg-card/50 px-4 py-2 rounded-xl border border-border">
            <span>Max Level</span>
            <span className="text-white text-lg font-mono">{highestLevel}</span>
          </div>
        </div>

        {/* Play Button */}
        <button 
          onClick={() => { resetGame(); setScreen('playing'); }}
          className="w-full relative group"
        >
          <div className="absolute -inset-1 bg-gradient-to-r from-primary to-secondary rounded-2xl blur opacity-75 group-hover:opacity-100 transition duration-200"></div>
          <div className="relative bg-card px-8 py-6 rounded-2xl border-2 border-primary/50 flex items-center justify-center gap-4 text-2xl font-black uppercase tracking-widest text-white hover:scale-[0.98] transition-transform">
            <Play fill="currentColor" className="w-8 h-8" />
            TAP TO DROP
          </div>
        </button>

        {/* Nav Grid */}
        <div className="grid grid-cols-3 gap-4 w-full">
          <NavBtn icon={<Store />} label="Store" onClick={() => setScreen('store')} />
          <NavBtn icon={<Gift />} label="Rewards" onClick={() => setScreen('rewards')} badge={coins} badgeIcon />
          <NavBtn icon={<Trophy />} label="Quests" onClick={() => setScreen('achievements')} />
          <NavBtn icon={<BarChart2 />} label="Leaders" onClick={() => setScreen('leaderboard')} />
          <NavBtn icon={<Settings />} label="Settings" onClick={() => setScreen('settings')} />
        </div>
      </div>
    </div>
  );
}

function NavBtn({ icon, label, onClick, badge, badgeIcon }: any) {
  return (
    <button 
      onClick={onClick}
      className="flex flex-col items-center justify-center gap-2 p-4 bg-card/80 border border-border rounded-2xl hover:bg-muted transition-colors relative"
    >
      <div className="text-primary">{icon}</div>
      <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
      {badge !== undefined && (
        <div className="absolute -top-2 -right-2 bg-yellow-500 text-black text-[10px] font-bold px-2 py-0.5 rounded-full border-2 border-background flex items-center gap-1">
          {badge}
        </div>
      )}
    </button>
  );
}
