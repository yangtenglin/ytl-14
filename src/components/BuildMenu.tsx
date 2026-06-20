import { useGameStore } from '@/store/useGameStore';
import { BUILDING_ORDER, BUILDINGS } from '@/data/buildings';
import type { BuildingType, ResourceBag, ResourceType } from '@/types/game';
import { RESOURCE_INFO } from '@/data/resources';

export const BuildMenu = () => {
  const displayState = useGameStore((s) => s.getDisplayState());
  const selectedType = displayState.selectedBuildingType;
  const operationMode = displayState.operationMode;
  const resources = displayState.resources;
  const selectType = useGameStore((s) => s.selectBuildingType);
  const setMode = useGameStore((s) => s.setMode);
  const replayIndex = useGameStore((s) => s.replayIndex);

  const disabled = replayIndex !== null;

  const pick = (type: BuildingType) => {
    if (type === 'townhall') return;
    if (disabled) return;
    if (selectedType === type && operationMode === 'build') {
      selectType(null);
      setMode('idle');
      return;
    }
    selectType(type);
    setMode('build');
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="text-sm font-semibold text-amber-200 mb-1 flex items-center gap-1.5">
        🏗️ 建造菜单
      </div>
      <div className="grid grid-cols-1 gap-1.5 pr-1">
        {BUILDING_ORDER.filter((t) => t !== 'townhall').map((t) => {
          const cfg = BUILDINGS[t];
          const canPay = (Object.keys(cfg.cost) as ResourceType[]).every(
            (k) => resources[k] >= (cfg.cost[k] ?? 0)
          );
          const active = selectedType === t && operationMode === 'build';
          return (
            <button
              key={t}
              onClick={() => pick(t as BuildingType)}
              disabled={disabled || !canPay}
              className={`text-left rounded-lg px-2.5 py-2 border transition-all duration-150 ${
                active
                  ? 'border-amber-400 bg-amber-400/20 shadow-lg shadow-amber-500/20 scale-[1.01]'
                  : 'border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/25'
              } ${
                disabled || !canPay
                  ? 'opacity-45 cursor-not-allowed hover:bg-white/5 hover:border-white/10'
                  : 'cursor-pointer'
              }`}
            >
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-lg leading-none">{cfg.icon}</span>
                <span className="font-semibold text-sm text-white">{cfg.name}</span>
              </div>
              <div className="flex flex-wrap gap-1.5 mb-1 text-[11px]">
                {(Object.keys(cfg.cost) as ResourceType[]).map((k) => {
                  const v = cfg.cost[k] ?? 0;
                  const enough = resources[k] >= v;
                  return (
                    <span
                      key={k}
                      className={`px-1.5 py-0.5 rounded ${
                        enough ? 'bg-white/10 text-white/85' : 'bg-red-500/30 text-red-200'
                      }`}
                    >
                      {RESOURCE_INFO[k].icon}
                      {v}
                    </span>
                  );
                })}
              </div>
              <div className="text-[10.5px] text-white/55 leading-snug line-clamp-2">
                {cfg.description}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
