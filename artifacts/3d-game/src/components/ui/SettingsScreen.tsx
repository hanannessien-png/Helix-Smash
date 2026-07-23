import { useGameStore } from '@/store/gameStore';
import { useSaveStore } from '@/store/saveStore';
import { ArrowLeft, Volume2, Music, Vibrate } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { motion } from 'framer-motion';

export function SettingsScreen() {
  const { settings, toggleAudio, toggleMusic, toggleVibration } = useSaveStore();
  const setScreen = useGameStore(s => s.setScreen);

  return (
    <motion.div 
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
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
        <h2 className="text-2xl font-black uppercase tracking-widest text-white">Settings</h2>
      </div>

      <div className="p-6 flex flex-col gap-4">
        <SettingRow icon={<Volume2 />} label="Sound Effects" checked={settings.audio} onChange={toggleAudio} />
        <SettingRow icon={<Music />} label="Music" checked={settings.music} onChange={toggleMusic} />
        <SettingRow icon={<Vibrate />} label="Haptics" checked={settings.vibration} onChange={toggleVibration} />
      </div>
    </motion.div>
  );
}

function SettingRow({ icon, label, checked, onChange }: any) {
  return (
    <div className="glass-panel p-5 rounded-3xl flex items-center justify-between">
      <div className="flex items-center gap-4 text-white">
        <div className="p-2 bg-white/10 rounded-full">{icon}</div>
        <span className="font-bold uppercase tracking-widest text-sm">{label}</span>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
