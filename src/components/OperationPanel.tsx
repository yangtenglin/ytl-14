import { useGameStore } from '@/store/useGameStore';
import { Move, Pickaxe, Hammer, Hand } from 'lucide-react';
import { BuildMenu } from './BuildMenu';
import type { OperationMode, Tile } from '@/types/game';
import { RESOURCE_INFO, TERRAIN_COLORS } from '@/data/resources';
import { BUILDINGS } from '@/data/buildings';

type ModeDef = {
  id: OperationMode;
  label: string;
  icon: JSX.Element;
  hot: string;
};

const MODES: ModeDef[] = [
  { id: 'idle', label: '查看', icon: <Hand size={16} />, hot: 'V' },
  { id: 'move', label: '移动', icon: <Move size={16} />, hot: 'M' },
  { id: 'collect', label: '采集', icon: <Pickaxe size={16} />, hot: 'C' },
  { id: 'build', label: '建造', icon: <Hammer size={16} />, hot: 'B' },
];

export const OperationPanel = () => {
  const displayState = useGameStore((s) => s.getDisplayState());
  const mode = displayState.operationMode;
  const selectedWorkerId = displayState.selectedWorkerId;
  const selectedTileId = displayState.selectedTileId;
  const tiles = displayState.tiles;
  const workers = displayState.workers;
  const workerOrder = displayState.workerOrder;
  const buildings = displayState.buildings;
  const resources = displayState.resources;

  const setMode = useGameStore((s) => s.setMode);
  const selectWorker = useGameStore((s) => s.selectWorker);
  const doCollect = useGameStore((s) => s.doCollect);
  const replayIndex = useGameStore((s) => s.replayIndex);

  const selectedWorker = selectedWorkerId ? workers[selectedWorkerId] : null;
  const selectedTile: Tile | undefined = selectedTileId ? tiles[selectedTileId] : undefined;
  const disabled = replayIndex !== null;

  const onCollect = () => {
    if (!selectedWorker) return;
    doCollect(selectedWorker.id);
  };

  const canCollectNow = (() => {
    if (!selectedWorker || selectedWorker.hasActed) return false;
    const t = selectedTile ?? (selectedWorker ? tiles[selectedWorker.tileId] : undefined);
    if (!t) return false;
    if (t.buildingId) return false;
    return !!t.resource && t.resourceAmount > 0;
  })();

  return (
    <div className="flex flex-col gap-4 h-full overflow-y-auto pr-1">
      <div>
        <div className="text-sm font-semibold text-amber-200 mb-2 flex items-center gap-1.5">
          🎯 操作模式
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {MODES.map((m) => {
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                disabled={disabled}
                onClick={() => setMode(m.id)}
                className={`flex items-center justify-center gap-1.5 py-2 rounded-lg border text-sm transition-all ${
                  active
                    ? 'border-amber-400 bg-amber-400/20 text-amber-100 shadow-md shadow-amber-500/15'
                    : 'border-white/10 bg-white/5 text-white/85 hover:bg-white/10 hover:border-white/20'
                } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {m.icon}
                <span className="font-medium">{m.label}</span>
                <span className="text-[10px] text-white/40 ml-0.5">{m.hot}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="text-sm font-semibold text-amber-200 mb-2 flex items-center justify-between">
          <span className="flex items-center gap-1.5">👥 工人 ({workerOrder.length})</span>
          {mode === 'collect' && (
            <button
              onClick={onCollect}
              disabled={disabled || !canCollectNow}
              className={`text-xs px-2.5 py-1 rounded-md font-semibold transition ${
                canCollectNow && !disabled
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-white shadow-md shadow-emerald-500/30'
                  : 'bg-white/10 text-white/40 cursor-not-allowed'
              }`}
            >
              立即采集 ⛏️
            </button>
          )}
        </div>
        <div className="flex flex-col gap-1">
          {workerOrder.map((wid) => {
            const w = workers[wid];
            const t = tiles[w.tileId];
            const active = wid === selectedWorkerId;
            const terrainLabel = t ? TERRAIN_COLORS[t.terrain].name : '?';
            return (
              <button
                key={wid}
                disabled={disabled}
                onClick={() => selectWorker(wid)}
                className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 border text-left transition ${
                  active
                    ? 'border-cyan-400 bg-cyan-400/15'
                    : 'border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20'
                } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center border ${
                    w.hasActed
                      ? 'bg-slate-600/60 border-slate-500/50'
                      : 'bg-amber-400/20 border-amber-400/60'
                  }`}
                >
                  <span className="text-base">👤</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-sm font-medium text-white truncate">
                      工人 #{wid.split('_').pop()}
                    </span>
                    {w.hasActed ? (
                      <span className="text-[10px] bg-slate-500/50 text-white/60 px-1.5 py-0.5 rounded-full">
                        已行动
                      </span>
                    ) : (
                      <span className="text-[10px] bg-emerald-500/40 text-emerald-200 px-1.5 py-0.5 rounded-full">
                        空闲
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-white/60 truncate">
                    📍{terrainLabel} ({t?.q},{t?.r})
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 min-h-0">
        <BuildMenu />
      </div>

      {selectedTile && (
        <div className="border-t border-white/10 pt-3 mt-auto">
          <div className="text-sm font-semibold text-amber-200 mb-1.5">🔍 地块信息</div>
          <div className="text-xs text-white/80 space-y-1">
            <div>
              地形：{TERRAIN_COLORS[selectedTile.terrain].name} ({selectedTile.q},{selectedTile.r})
            </div>
            {selectedTile.resource && selectedTile.resourceAmount > 0 && !selectedTile.buildingId && (
              <div>
                资源：{RESOURCE_INFO[selectedTile.resource].icon}
                {RESOURCE_INFO[selectedTile.resource].name} × {selectedTile.resourceAmount}
              </div>
            )}
            {selectedTile.buildingId && buildings[selectedTile.buildingId] && (() => {
              const b = buildings[selectedTile.buildingId!];
              const cfg = BUILDINGS[b.type];
              return (
                <div className="space-y-0.5">
                  <div>建筑：{cfg.icon} {cfg.name} Lv{b.level}</div>
                  {cfg.production && (
                    <div className="text-emerald-300">
                      产出：
                      {Object.entries(cfg.production)
                        .map(([k, v]) => `${RESOURCE_INFO[k as keyof typeof RESOURCE_INFO].icon}+${(v as number) * b.level}`)
                        .join(' ')}
                      /回合
                    </div>
                  )}
                  {cfg.capacityBonus && (
                    <div className="text-cyan-300">容量：+{cfg.capacityBonus}</div>
                  )}
                  {cfg.populationBonus && (
                    <div className="text-amber-300">人口：+{cfg.populationBonus} 工人</div>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      )}

      <div className="text-[10.5px] text-white/40 leading-relaxed border-t border-white/10 pt-2">
        💡<b className="text-white/60">提示</b>：选中工人后切换模式，点击地块执行操作。
        相邻建造规则：新建筑必须与已有建筑相邻。资源：
        <span className="mx-0.5">🪵{resources.wood}</span>
        <span className="mx-0.5">🪨{resources.stone}</span>
        <span className="mx-0.5">🌾{resources.food}</span>
        <span className="mx-0.5">🪙{resources.gold}</span>
      </div>
    </div>
  );
};
