import { useGameStore } from '@/store/gameStore';
import { useSaveStore } from '@/store/saveStore';
import { ArrowLeft, Sparkles, Lock, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

const SKINS = [
  { id: 'default', name: 'Standard', cost: 0, color: '#ffffff' },
  { id: 'plasma', name: 'Plasma', cost: 100, color: '#00ffff' },
  { id: 'void', name: 'Void', cost: 250, color: '#aa00ff' },
  { id: 'magma', name: 'Magma', cost: 500, color: '#ff4400' },
  { id: 'ghost', name: 'Ghost', cost: 1000, color: '#44ffaa' },
];

export function StoreScreen() {
  const { screen, setScreen } = useGameStore();
  const { coins, unlocks, equippedSkin, equipSkin, unlockSkin, spendCoins } = useSaveStore();

  if (screen !== 'store') return null;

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
    <div className="absolute inset-0 z-50 bg-background flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border bg-card">
        <div className="flex items-center">
          <button onClick={() => setScreen('menu')} className="p-2">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h2 className="text-xl font-black uppercase tracking-widest ml-2">Store</h2>
        </div>
        <div className="bg-muted px-3 py-1 rounded-full flex items-center gap-2 border border-border">
          <Sparkles className="w-4 h-4 text-yellow-400" />
          <span className="font-bold text-yellow-400 font-mono">{coins}</span>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-4 overflow-y-auto">
        <div className="grid grid-cols-2 gap-4">
          {SKINS.map(skin => {
            const isUnlocked = unlocks.skins.includes(skin.id);
            const isEquipped = equippedSkin === skin.id;
            const canAfford = coins >= skin.cost;

            return (
              <div 
                key={skin.id}
                onClick={() => handlePurchase(skin.id, skin.cost)}
                className={cn(
                  "bg-card border-2 rounded-2xl p-4 flex flex-col items-center gap-4 transition-all",
                  isEquipped ? "border-primary shadow-[0_0_15px_rgba(255,0,255,0.3)]" : "border-border hover:border-muted-foreground",
                  !isUnlocked && !canAfford && "opacity-50 grayscale"
                )}
              >
                {/* Preview */}
                <div 
                  className="w-16 h-16 rounded-full shadow-lg"
                  style={{ backgroundColor: skin.color, boxShadow: `0 0 20px ${skin.color}80` }}
                />
                
                <div className="text-center w-full">
                  <div className="font-bold uppercase tracking-wider text-sm truncate">{skin.name}</div>
                  
                  <div className="mt-2">
                    {isEquipped ? (
                      <div className="bg-primary/20 text-primary text-xs font-bold py-1 px-2 rounded flex justify-center items-center gap-1">
                        <Check className="w-3 h-3" /> EQUIPPED
                      </div>
                    ) : isUnlocked ? (
                      <div className="bg-muted text-foreground text-xs font-bold py-1 px-2 rounded">
                        EQUIP
                      </div>
                    ) : (
                      <div className="bg-yellow-500/20 text-yellow-500 text-xs font-bold py-1 px-2 rounded flex justify-center items-center gap-1 font-mono">
                        {!canAfford && <Lock className="w-3 h-3" />}
                        {skin.cost}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
