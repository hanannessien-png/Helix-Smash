import { useGameStore } from '@/store/gameStore';
import { useSaveStore } from '@/store/saveStore';
import { ArrowLeft, Volume2, Music, Vibrate, Trash2 } from 'lucide-react';

export function SettingsScreen() {
  const { screen, setScreen } = useGameStore();
  const { settings, toggleAudio, toggleMusic, toggleVibration, resetProgress } = useSaveStore();

  if (screen !== 'settings') return null;

  return (
    <div className="absolute inset-0 z-50 bg-background flex flex-col">
      <div className="flex items-center p-4 border-b border-border bg-card">
        <button onClick={() => setScreen('menu')} className="p-2">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h2 className="text-xl font-black uppercase tracking-widest ml-4">Settings</h2>
      </div>

      <div className="flex-1 p-6 flex flex-col gap-6 overflow-y-auto">
        
        <div className="flex flex-col gap-4">
          <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Preferences</h3>
          
          <ToggleRow 
            icon={<Volume2 />} 
            label="Sound Effects" 
            active={settings.audio} 
            onClick={toggleAudio} 
          />
          <ToggleRow 
            icon={<Music />} 
            label="Music" 
            active={settings.music} 
            onClick={toggleMusic} 
          />
          <ToggleRow 
            icon={<Vibrate />} 
            label="Haptics" 
            active={settings.vibration} 
            onClick={toggleVibration} 
          />
        </div>

        <div className="mt-8 flex flex-col gap-4">
          <h3 className="text-sm font-bold text-destructive uppercase tracking-widest">Danger Zone</h3>
          
          <button 
            onClick={() => {
              if (window.confirm('Reset all progress, coins, and unlocks? This cannot be undone.')) {
                resetProgress();
              }
            }}
            className="w-full bg-destructive/10 border border-destructive text-destructive font-bold uppercase tracking-widest py-4 rounded-xl flex items-center justify-center gap-3"
          >
            <Trash2 className="w-5 h-5" />
            Reset Progress
          </button>
        </div>

      </div>
    </div>
  );
}

function ToggleRow({ icon, label, active, onClick }: any) {
  return (
    <div className="flex items-center justify-between bg-card border border-border p-4 rounded-xl">
      <div className="flex items-center gap-3 text-white font-bold">
        {icon}
        {label}
      </div>
      <button 
        onClick={onClick}
        className={`w-14 h-8 rounded-full transition-colors relative ${active ? 'bg-primary' : 'bg-muted'}`}
      >
        <div className={`absolute top-1 w-6 h-6 rounded-full bg-white transition-transform ${active ? 'left-7' : 'left-1'}`} />
      </button>
    </div>
  );
}
