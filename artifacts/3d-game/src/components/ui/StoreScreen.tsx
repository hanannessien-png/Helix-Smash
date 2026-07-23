import { useGameStore } from '@/store/gameStore';
import { useSaveStore } from '@/store/saveStore';
import { ArrowLeft, Sparkles, Lock, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

const SKINS = [
  { id: 'default', name: 'Standard', cost: 0, color: '#ffffff' },
  { id: 'plasma', name: 'Plasma', cost: 100, color: '#00E5FF' },
  { id: 'void', name: 'Void', cost: 250, color: '#aa00ff' },
  { id: 'magma', name: 'Magma', cost: 500, color: '#FF4E50' },
  { id: 'ghost', name: 'Ghost', cost: 1000, color: '#00FFA3' },
];

export function StoreScreen() {
  const { coins, unlocks, equippedSkin, equipSkin, unlockSkin, spendCoins } = useSaveStore();
  const setScreen = useGameStore(s => s.setScreen);

  const handlePurchase = (id: string, cost: number) => {
    if (unlocks.skins.includes(id)) {
      equipSkin(id);
    } else {
      if (spendCoins(cost)) {
        unlockSkin(id);
        equipSkin(id);
      }
    }
  };

  return (
    <motion.div 
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ type: "spring", bounce: 0, duration: 0.4 }}
      className="absolute inset-0 z-50 bg-background/90 backdrop-blur-xl flex flex-col"
    >
      <div className="flex items-center justify-between p-6 border-b border-white/10 glass-panel rounded-b-3xl">
        <div className="flex items-center gap-4">
          <motion.button 
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setScreen('menu')} 
            className="p-3 glass-button rounded-full"
          >
            <ArrowLeft className="w-6 h-6 text-white" />
          </motion.button>
          <h2 className="text-2xl font-black uppercase tracking-widest text-white">Store</h2>
        </div>
        <div className="glass-panel px-4 py-2 rounded-full flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-yellow-400" />
          <span className="font-bold text-yellow-400 font-mono text-lg">{coins}</span>
        </div>
      </div>

      <div className="flex-1 p-6 overflow-y-auto no-scrollbar">
        <div className="grid grid-cols-2 gap-4">
          {SKINS.map((skin, idx) => {
            const isUnlocked = unlocks.skins.includes(skin.id);
            const isEquipped = equippedSkin === skin.id;
            const canAfford = coins >= skin.cost;

            return (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                key={skin.id}
                onClick={() => handlePurchase(skin.id, skin.cost)}
                className={cn(
                  "glass-panel rounded-3xl p-5 flex flex-col items-center gap-5 cursor-pointer transition-all border-2",
                  isEquipped ? "border-white bg-white/20" : "border-transparent hover:bg-white/10",
                  !isUnlocked && !canAfford && "opacity-50"
                )}
              >
                <div 
                  className="w-20 h-20 rounded-full shadow-2xl border-4 border-white/20"
                  style={{ backgroundColor: skin.color, boxShadow: `0 0 30px ${skin.color}80` }}
                />
                
                <div className="text-center w-full">
                  <div className="font-bold uppercase tracking-wider text-sm text-white">{skin.name}</div>
                  
                  <div className="mt-3">
                    {isEquipped ? (
                      <div className="bg-white text-black text-xs font-black py-2 px-3 rounded-full flex justify-center items-center gap-1">
                        <Check className="w-4 h-4" /> EQUIPPED
                      </div>
                    ) : isUnlocked ? (
                      <div className="glass-button text-white text-xs font-bold py-2 px-3 rounded-full">
                        EQUIP
                      </div>
                    ) : (
                      <div className={cn(
                        "text-xs font-bold py-2 px-3 rounded-full flex justify-center items-center gap-1 font-mono",
                        canAfford ? "bg-yellow-400 text-black" : "bg-white/10 text-white/50"
                      )}>
                        {!canAfford && <Lock className="w-3 h-3" />}
                        {skin.cost}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
