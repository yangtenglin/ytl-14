import { useMemo, useState } from 'react';
import { HexTile } from './HexTile';
import type { Tile, Worker } from '@/types/game';
import { useGameStore } from '@/store/useGameStore';
import { HEX_SIZE, hexDistance, hexNeighbors, parseTileKey } from '@/utils/hexGrid';
import { BUILDINGS } from '@/data/buildings';
import { canBuildAt } from '@/utils/gameEngine';

export const HexMap = () => {
  const displayState = useGameStore((s) => s.getDisplayState());
  const selectedTileId = displayState.selectedTileId;
  const operationMode = displayState.operationMode;
  const selectedBuildingType = displayState.selectedBuildingType;
  const selectedWorkerId = displayState.selectedWorkerId;
  const replayIndex = useGameStore((s) => s.replayIndex);
  const tryClickTile = useGameStore((s) => s.tryClickTile);

  const [hoveredTile, setHoveredTile] = useState<string | null>(null);

  const workersByTile = useMemo(() => {
    const map: Record<string, Worker[]> = {};
    displayState.workerOrder.forEach((wid) => {
      const w = displayState.workers[wid];
      if (!w) return;
      if (!map[w.tileId]) map[w.tileId] = [];
      map[w.tileId].push(w);
    });
    return map;
  }, [displayState.workers, displayState.workerOrder]);

  const moveTargets = useMemo(() => {
    if (operationMode !== 'move' || !selectedWorkerId) return new Set<string>();
    const w = displayState.workers[selectedWorkerId];
    if (!w || w.hasActed) return new Set<string>();
    const coord = parseTileKey(w.tileId);
    return new Set(
      hexNeighbors(coord.q, coord.r)
        .map((n) => `${n.q},${n.r}`)
        .filter((id) => {
          const t = displayState.tiles[id];
          return t && t.terrain !== 'ocean';
        })
    );
  }, [operationMode, selectedWorkerId, displayState.tiles, displayState.workers]);

  const buildTargets = useMemo(() => {
    if (operationMode !== 'build' || !selectedBuildingType) return new Set<string>();
    const set = new Set<string>();
    displayState.tileOrder.forEach((tid) => {
      const t = displayState.tiles[tid];
      if (t.buildingId || t.terrain === 'ocean') return;
      set.add(tid);
      void canBuildAt;
    });
    return set;
  }, [operationMode, selectedBuildingType, displayState]);

  const mapBounds = useMemo(() => {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    displayState.tileOrder.forEach((tid) => {
      const t = displayState.tiles[tid];
      const { x, y } = hexToPixelMemo(t);
      minX = Math.min(minX, x - HEX_SIZE);
      minY = Math.min(minY, y - HEX_SIZE);
      maxX = Math.max(maxX, x + HEX_SIZE);
      maxY = Math.max(maxY, y + HEX_SIZE);
    });
    const pad = 16;
    return {
      minX: minX - pad,
      minY: minY - pad,
      width: maxX - minX + pad * 2,
      height: maxY - minY + pad * 2,
    };
  }, [displayState]);

  const hoveredTileObj = hoveredTile ? displayState.tiles[hoveredTile] : null;
  const hoveredBuilding = hoveredTileObj?.buildingId
    ? displayState.buildings[hoveredTileObj.buildingId!]
    : null;

  const handleClick = (tid: string) => {
    if (replayIndex !== null) return;
    tryClickTile(tid);
  };

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
      <svg
        viewBox={`${mapBounds.minX} ${mapBounds.minY} ${mapBounds.width} ${mapBounds.height}`}
        className="w-full h-full"
        style={{ maxHeight: '100%', maxWidth: '100%' }}
      >
        <defs>
          <radialGradient id="sea-bg" cx="50%" cy="50%" r="70%">
            <stop offset="0%" stopColor="#1a3f66" />
            <stop offset="100%" stopColor="#0a1e36" />
          </radialGradient>
        </defs>
        <rect
          x={mapBounds.minX}
          y={mapBounds.minY}
          width={mapBounds.width}
          height={mapBounds.height}
          fill="url(#sea-bg)"
        />
        {displayState.tileOrder.map((tid) => {
          const tile = displayState.tiles[tid];
          const coordA = parseTileKey(tid);
          const adj = Object.values(displayState.buildings).some((b) => {
            const coordB = parseTileKey(b.tileId);
            return hexDistance(coordA, coordB) === 1;
          });
          return (
            <HexTile
              key={tid}
              tile={tile}
              building={tile.buildingId ? displayState.buildings[tile.buildingId] : undefined}
              workers={workersByTile[tid] ?? []}
              isSelected={selectedTileId === tid}
              isMoveTarget={moveTargets.has(tid)}
              isBuildTarget={buildTargets.has(tid)}
              hasAdjacentBuilding={adj}
              onClick={() => handleClick(tid)}
              onHover={() => setHoveredTile(tid)}
              onLeave={() => setHoveredTile(null)}
            />
          );
        })}
      </svg>

      {hoveredTileObj && (
        <div className="absolute bottom-3 left-3 right-3 md:left-auto md:right-6 md:max-w-sm pointer-events-none bg-black/60 backdrop-blur-md text-white text-xs rounded-lg p-3 border border-white/10">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-base">
              {hoveredBuilding
                ? BUILDINGS[hoveredBuilding.type].icon
                : getTerrainEmoji(hoveredTileObj.terrain)}
            </span>
            <span className="font-semibold text-sm">
              {hoveredBuilding
                ? BUILDINGS[hoveredBuilding.type].name
                : getTerrainName(hoveredTileObj.terrain)}
            </span>
            <span className="text-white/50 text-xs ml-auto">
              ({hoveredTileObj.q},{hoveredTileObj.r})
            </span>
          </div>
          {hoveredTileObj.resource && hoveredTileObj.resourceAmount > 0 && !hoveredBuilding && (
            <div className="text-yellow-200 text-xs mb-1">
              资源：{getResName(hoveredTileObj.resource)} × {hoveredTileObj.resourceAmount}
            </div>
          )}
          {hoveredBuilding && (
            <>
              <div className="text-xs text-amber-200">
                等级 Lv{hoveredBuilding.level}
              </div>
              <div className="text-white/80 text-xs mt-1">
                {BUILDINGS[hoveredBuilding.type].description}
              </div>
            </>
          )}
          {!hoveredBuilding && (
            <div className="text-white/60 text-xs mt-1">
              {getTerrainTip(hoveredTileObj.terrain)}
            </div>
          )}
          {(workersByTile[hoveredTile] ?? []).length > 0 && (
            <div className="mt-1.5 text-xs text-cyan-200">
              工人：{(workersByTile[hoveredTile] ?? []).length} 人
            </div>
          )}
        </div>
      )}
    </div>
  );
};

function hexToPixelMemo(t: Tile) {
  const SQRT3 = Math.sqrt(3);
  return {
    x: HEX_SIZE * SQRT3 * (t.q + t.r / 2),
    y: HEX_SIZE * 1.5 * t.r,
  };
}

function getTerrainEmoji(t: string) {
  return (
    { ocean: '🌊', beach: '🏖️', grass: '🌱', forest: '🌳', mountain: '🏔️', rock: '🪨' }[t] ?? '❓'
  );
}
function getTerrainName(t: string) {
  return (
    {
      ocean: '深海',
      beach: '沙滩',
      grass: '草地',
      forest: '森林',
      mountain: '山地',
      rock: '岩地',
    }[t] ?? t
  );
}
function getTerrainTip(t: string) {
  return (
    {
      ocean: '不可通行，不可建造',
      beach: '可通行，可建造农场/民居/仓库',
      grass: '可通行，可建造多数建筑',
      forest: '可通行，采集木材的好地方',
      mountain: '可通行，适合采石场和金矿',
      rock: '可通行，盛产石材和黄金',
    }[t] ?? ''
  );
}
function getResName(r: string) {
  return { wood: '木材🪵', stone: '石材🪨', food: '粮食🌾', gold: '金币🪙' }[r] ?? r;
}
