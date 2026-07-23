import { useEffect, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { GameScene } from '@/components/3d/GameScene';
import { Screens } from '@/components/ui/Screens';
import { useSaveStore } from '@/store/saveStore';
import { useGameStore } from '@/store/gameStore';
import { audioSystem } from '@/game/AudioSystem';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl')
    );
  } catch {
    return false;
  }
}

export default function App() {
  const { settings } = useSaveStore();
  const webglSupported = useMemo(detectWebGL, []);
  
  useEffect(() => {
    // Sync audio settings
    audioSystem.setSettings(settings.audio, settings.music);
  }, [settings.audio, settings.music]);

  useEffect(() => {
    // Init audio on first touch
    const initAudio = () => {
      audioSystem.init();
      const screen = useGameStore.getState().screen;
      if (screen !== 'playing') {
        audioSystem.playMusic();
      }
    };
    document.addEventListener('pointerdown', initAudio, { once: true });
    
    // Quick load simulation
    setTimeout(() => {
      if (useGameStore.getState().screen === 'loading') {
        useGameStore.getState().setScreen('menu');
      }
    }, 500);

    return () => {
      document.removeEventListener('pointerdown', initAudio);
    };
  }, []);

  return (
    <div className="fixed inset-0 bg-background text-foreground overflow-hidden touch-none select-none flex justify-center">
      {/* Container to maintain aspect ratio on desktop, full on mobile */}
      <div className="relative w-full h-[100dvh] max-w-md bg-black shadow-2xl overflow-hidden">
        
        {/* 3D Canvas Layer */}
        <div className="absolute inset-0 z-0">
          {webglSupported ? (
            <Canvas 
              camera={{ position: [0, 5, 8], fov: 60 }} 
              dpr={[1, 2]} // Cap DPR for performance
              gl={{ powerPreference: "high-performance", antialias: false }}
            >
              <GameScene />
            </Canvas>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center p-8 text-center">
              <p className="text-sm text-white/60">
                This device or browser does not support 3D graphics (WebGL).
                Please try a different browser or device to play.
              </p>
            </div>
          )}
        </div>

        {/* UI Layer */}
        <Screens />
        
        <Toaster />
      </div>
    </div>
  );
}
