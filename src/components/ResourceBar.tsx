import type { ResourceBag } from '@/types/game';
import { RESOURCE_INFO } from '@/data/resources';
import { useGameStore } from '@/store/useGameStore';

export const ResourceBar = () => {
  const displayState = useGameStore((s) => s.getDisplayState());
  const { resources, warehouseCapacity } = displayState;
  const total = totalRes(resources);
  const pct = Math.min(100, (total / warehouseCapacity) * 100);
  const overflow = total > warehouseCapacity;

  return (
    <div className="flex items-center gap-3 flex-wrap px-2 py-1.5">
      {(['wood', 'stone', 'food', 'gold'] as const).map((k) => (
        <ResourceCard
          key={k}
          type={k}
          value={resources[k]}
        />
      ))}
      <div className="flex-1 min-w-[160px] max-w-[280px] ml-auto">
        <div className="text-[11px] text-white/70 flex justify-between mb-1">
          <span>📦 仓库容量</span>
          <span className={overflow ? 'text-red-400 font-bold animate-pulse' : 'text-white/90'}>
            {total} / {warehouseCapacity}
          </span>
        </div>
        <div className="h-2.5 rounded-full bg-white/10 overflow-hidden border border-white/10">
          <div
            className={`h-full transition-all duration-500 rounded-full ${
              overflow
                ? 'bg-gradient-to-r from-red-500 to-orange-400 animate-pulse'
                : pct > 85
                ? 'bg-gradient-to-r from-amber-400 to-yellow-300'
                : 'bg-gradient-to-r from-emerald-400 to-cyan-400'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </div>
  );
};

const ResourceCard = ({ type, value }: { type: keyof ResourceBag; value: number }) => {
  const info = RESOURCE_INFO[type];
  return (
    <div
      className="flex items-center gap-2 rounded-lg px-3 py-1.5 border border-white/15"
      style={{
        background: `linear-gradient(135deg, ${info.color}33, ${info.color}11)`,
      }}
    >
      <span className="text-xl leading-none">{info.icon}</span>
      <div className="flex flex-col leading-tight">
        <span className="text-[10px] text-white/60 uppercase tracking-wider">{info.name}</span>
        <span className="text-base font-bold text-white tabular-nums">{value}</span>
      </div>
    </div>
  );
};

function totalRes(r: ResourceBag): number {
  return r.wood + r.stone + r.food + r.gold;
}
