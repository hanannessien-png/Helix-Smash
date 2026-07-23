import { MainMenu } from './MainMenu';
import { HUD } from './HUD';
import { GameOver } from './GameOver';
import { LevelComplete } from './LevelComplete';
import { StoreScreen } from './StoreScreen';
import { RewardsScreen } from './RewardsScreen';
import { AchievementsScreen } from './AchievementsScreen';
import { SettingsScreen } from './SettingsScreen';
import { LeaderboardScreen } from './LeaderboardScreen';
import { InputOverlay } from './InputOverlay';
import { useGameStore } from '@/store/gameStore';
import { AnimatePresence } from 'framer-motion';

export function Screens() {
  const screen = useGameStore(s => s.screen);

  return (
    <>
      <HUD />
      <InputOverlay />
      
      <AnimatePresence mode="wait">
        {screen === 'menu' && <MainMenu key="menu" />}
        {screen === 'gameover' && <GameOver key="gameover" />}
        {screen === 'levelcomplete' && <LevelComplete key="levelcomplete" />}
        {screen === 'store' && <StoreScreen key="store" />}
        {screen === 'rewards' && <RewardsScreen key="rewards" />}
        {screen === 'achievements' && <AchievementsScreen key="achievements" />}
        {screen === 'settings' && <SettingsScreen key="settings" />}
        {screen === 'leaderboard' && <LeaderboardScreen key="leaderboard" />}
      </AnimatePresence>

      {screen === 'loading' && (
        <div className="absolute inset-0 z-[100] bg-white flex flex-col items-center justify-center">
          <div className="w-16 h-16 border-4 border-slate-200 border-t-blue-500 rounded-full animate-spin"></div>
          <div className="mt-6 font-black uppercase tracking-widest text-slate-400 animate-pulse">LOADING</div>
        </div>
      )}
    </>
  );
}
