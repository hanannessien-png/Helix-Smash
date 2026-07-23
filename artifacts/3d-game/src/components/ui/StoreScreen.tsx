import { useGameStore } from '@/store/gameStore';
import { useSaveStore } from '@/store/saveStore';
import { ArrowLeft, Sparkles, Lock, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

import { SKINS } from '@/game/skins';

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
      className="absolute inset-0 z-50 bg-slate-50 flex flex-col"
    >
      <div className="flex items-center justify-between p-6 bg-white border-b-4 border-slate-200 shadow-sm z-10">
        <div className="flex items-center gap-4">
          <motion.button 
            onClick={() => setScreen('menu')} 
            className="p-3 hyper-btn !rounded-full"
          >
            <ArrowLeft className="w-6 h-6 text-slate-800" />
          </motion.button>
          <h2 className="text-2xl font-black uppercase tracking-widest text-slate-800">Store</h2>
        </div>
        <div className="bg-slate-100 border-2 border-slate-200 px-4 py-2 rounded-full flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-yellow-500" />
          <span className="font-black text-yellow-600 text-lg">{coins}</span>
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
                  "hyper-panel p-5 flex flex-col items-center gap-5 cursor-pointer transition-all",
                  isEquipped ? "border-blue-500 bg-blue-50" : "",
                  !isUnlocked && !canAfford && "opacity-60"
                )}
              >
                <div 
                  className="w-20 h-20 rounded-full shadow-lg border-4 border-white"
                  style={{ backgroundColor: skin.color }}
                />
                
                <div className="text-center w-full">
                  <div className="font-black uppercase tracking-wider text-sm text-slate-700">{skin.name}</div>
                  
                  <div className="mt-3">
                    {isEquipped ? (
                      <div className="bg-blue-500 text-white text-xs font-black py-2 px-3 rounded-full flex justify-center items-center gap-1 shadow-sm">
                        <Check className="w-4 h-4" /> EQUIPPED
                      </div>
                    ) : isUnlocked ? (
                      <div className="bg-slate-200 text-slate-700 text-xs font-black py-2 px-3 rounded-full shadow-sm">
                        EQUIP
                      </div>
                    ) : (
                      <div className={cn(
                        "text-xs font-black py-2 px-3 rounded-full flex justify-center items-center gap-1 shadow-sm",
                        canAfford ? "bg-yellow-400 text-yellow-900 border border-yellow-500" : "bg-slate-200 text-slate-500"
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
