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
      className="absolute inset-0 z-50 bg-slate-50 flex flex-col"
    >
      <div className="flex items-center gap-4 p-6 bg-white border-b-4 border-slate-200 shadow-sm z-10">
        <motion.button 
          onClick={() => setScreen('menu')} 
          className="p-3 hyper-btn !rounded-full"
        >
          <ArrowLeft className="w-6 h-6 text-slate-800" />
        </motion.button>
        <h2 className="text-2xl font-black uppercase tracking-widest text-slate-800">Settings</h2>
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
    <div className="hyper-panel p-5 flex items-center justify-between">
      <div className="flex items-center gap-4 text-slate-700">
        <div className="p-3 bg-slate-100 rounded-full border-2 border-slate-200">{icon}</div>
        <span className="font-black uppercase tracking-widest">{label}</span>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} className="scale-125" />
    </div>
  );
}
