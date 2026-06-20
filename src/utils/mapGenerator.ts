import type { GameState, ResourceType, Tile, TerrainType } from '@/types/game';
import { INITIAL_RESOURCES, INITIAL_WAREHOUSE_CAPACITY, MAP_RADIUS } from '@/data/resources';
import { generateHexArea, hexDistance, tileKey } from './hexGrid';
import type { HexCoord } from '@/types/game';

const pickWeighted = <T>(items: T[], weights: number[]): T => {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
};

const terrainForDistance = (dist: number, radius: number): TerrainType => {
  const ratio = dist / radius;
  if (ratio >= 0.9) return 'ocean';
  if (ratio >= 0.72) return 'beach';
  const terrains: TerrainType[] = ['grass', 'forest', 'grass', 'mountain', 'grass', 'rock', 'forest'];
  const weights = [28, 22, 18, 12, 8, 6, 6];
  return pickWeighted(terrains, weights);
};

const resourceForTerrain = (terrain: TerrainType): ResourceType | null => {
  switch (terrain) {
    case 'forest':
      return Math.random() < 0.85 ? 'wood' : null;
    case 'mountain':
      return Math.random() < 0.7 ? 'stone' : Math.random() < 0.5 ? 'gold' : null;
    case 'rock':
      return Math.random() < 0.6 ? 'stone' : Math.random() < 0.4 ? 'gold' : null;
    case 'grass':
      return Math.random() < 0.15 ? 'food' : null;
    case 'beach':
      return Math.random() < 0.1 ? 'food' : null;
    default:
      return null;
  }
};

export const generateMap = (radius = MAP_RADIUS) => {
  const coords = generateHexArea(radius);
  const tiles: Record<string, Tile> = {};
  const tileOrder: string[] = [];
  const center: HexCoord = { q: 0, r: 0 };

  let startTileId: string | null = null;
  let bestStartDist = Infinity;

  coords.forEach((coord) => {
    const dist = hexDistance(center, coord);
    let terrain = terrainForDistance(dist, radius);
    const key = tileKey(coord.q, coord.r);

    if (dist <= 1) {
      terrain = 'grass';
    }
    if (terrain !== 'ocean') {
      const centerDist = hexDistance(center, coord);
      if (centerDist <= 1 && centerDist < bestStartDist) {
        bestStartDist = centerDist;
        startTileId = key;
      }
    }

    const resource = resourceForTerrain(terrain);
    tiles[key] = {
      id: key,
      q: coord.q,
      r: coord.r,
      terrain,
      resource,
      resourceAmount: resource ? 20 + Math.floor(Math.random() * 30) : 0,
      buildingId: null,
    };
    tileOrder.push(key);
  });

  return { tiles, tileOrder, startTileId: startTileId! };
};

export const createInitialState = (): GameState => {
  const { tiles, tileOrder, startTileId } = generateMap();

  const townhallId = 'bld_townhall_0';
  tiles[startTileId].buildingId = townhallId;
  const buildings: GameState['buildings'] = {
    [townhallId]: {
      id: townhallId,
      type: 'townhall',
      tileId: startTileId,
      level: 1,
    },
  };

  const workers: GameState['workers'] = {};
  const workerOrder: string[] = [];
  for (let i = 0; i < 3; i++) {
    const id = `wrk_${i}`;
    workers[id] = { id, tileId: startTileId, hasActed: false };
    workerOrder.push(id);
  }

  return {
    turn: 1,
    tiles,
    tileOrder,
    buildings,
    workers,
    workerOrder,
    resources: { ...INITIAL_RESOURCES },
    warehouseCapacity: INITIAL_WAREHOUSE_CAPACITY,
    logs: [
      {
        id: 'log_init',
        turn: 1,
        type: 'info',
        message: '探险队登陆无名小岛，建造了市政厅。拓荒开始！',
        timestamp: Date.now(),
      },
    ],
    selectedTileId: startTileId,
    selectedWorkerId: workerOrder[0],
    selectedBuildingType: null,
    operationMode: 'idle',
    history: [],
    replayIndex: null,
    mapRadius: MAP_RADIUS,
  };
};
