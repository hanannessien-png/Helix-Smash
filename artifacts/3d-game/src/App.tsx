import { useEffect, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { GameScene } from '@/components/3d/GameScene';
import { Screens } from '@/components/ui/Screens';
import { useSaveStore } from '@/store/saveStore';
import { useGameStore } from '@/store/gameStore';
import { audioSystem } from '@/game/AudioSystem';
import { adManager } from '@/game/AdManager';
import { AdBanner } from '@/components/ui/AdBanner';
import { Toaster } from '@/components/ui/toaster';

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
  const levelColors = useGameStore(s => s.levelColors);
  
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
    
    // App-open ad on launch (cooldown handled inside AdManager)
    adManager.showAppOpenAd();
    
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
    <div className="fixed inset-0 bg-black text-foreground overflow-hidden touch-none select-none flex justify-center">
      <div 
        className="relative w-full h-[100dvh] max-w-md shadow-2xl overflow-hidden transition-colors duration-1000"
        style={{
          background: `linear-gradient(to bottom, ${levelColors.skyTop}, ${levelColors.skyBottom})`
        }}
      >
        {/* 3D Canvas Layer */}
        <div className="absolute inset-0 z-0">
          {webglSupported ? (
            <Canvas 
              camera={{ position: [0, 5, 8], fov: 60 }} 
              dpr={[1, 2]} 
              shadows
              gl={{ powerPreference: "high-performance", antialias: true, alpha: true }}
            >
              <GameScene />
            </Canvas>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center p-8 text-center bg-white/90 backdrop-blur-md">
              <p className="text-sm text-slate-600 font-black uppercase tracking-widest leading-relaxed">
                This device or browser does not support 3D graphics (WebGL).
                <br/><br/>Please try a different browser or device to play.
              </p>
            </div>
          )}
        </div>

        {/* UI Layer */}
        <Screens />
        
        <AdBanner />
        
        <Toaster />
      </div>
    </div>
  );
}
