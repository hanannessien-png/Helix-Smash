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

export function Screens() {
  const screen = useGameStore(s => s.screen);

  return (
    <>
      <HUD />
      <InputOverlay />
      
      <MainMenu />
      <GameOver />
      <LevelComplete />
      <StoreScreen />
      <RewardsScreen />
      <AchievementsScreen />
      <SettingsScreen />
      <LeaderboardScreen />

      {/* Loading Screen Overlay - simple CSS transition on mount */}
      {screen === 'loading' && (
        <div className="absolute inset-0 z-[100] bg-background flex flex-col items-center justify-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <div className="mt-4 font-bold uppercase tracking-widest text-primary animate-pulse text-neon-glow">LOADING</div>
        </div>
      )}
    </>
  );
}
