export type TerrainType = 'ocean' | 'beach' | 'grass' | 'forest' | 'mountain' | 'rock';

export type ResourceType = 'wood' | 'stone' | 'food' | 'gold';

export type BuildingType =
  | 'townhall'
  | 'lumberjack'
  | 'quarry'
  | 'farm'
  | 'warehouse'
  | 'house'
  | 'market'
  | 'mine';

export interface HexCoord {
  q: number;
  r: number;
}

export interface Tile {
  id: string;
  q: number;
  r: number;
  terrain: TerrainType;
  resource: ResourceType | null;
  resourceAmount: number;
  buildingId: string | null;
}

export interface Building {
  id: string;
  type: BuildingType;
  tileId: string;
  level: number;
}

export interface Worker {
  id: string;
  tileId: string;
  hasActed: boolean;
}

export interface ResourceBag {
  wood: number;
  stone: number;
  food: number;
  gold: number;
}

export type LogType = 'info' | 'build' | 'collect' | 'disaster' | 'good' | 'warn';

export interface LogEntry {
  id: string;
  turn: number;
  type: LogType;
  message: string;
  timestamp: number;
}

export type OperationMode = 'idle' | 'move' | 'collect' | 'build';

export interface GameState {
  turn: number;
  tiles: Record<string, Tile>;
  tileOrder: string[];
  buildings: Record<string, Building>;
  workers: Record<string, Worker>;
  workerOrder: string[];
  resources: ResourceBag;
  warehouseCapacity: number;
  logs: LogEntry[];
  selectedTileId: string | null;
  selectedWorkerId: string | null;
  selectedBuildingType: BuildingType | null;
  operationMode: OperationMode;
  history: GameState[];
  replayIndex: number | null;
  mapRadius: number;
}

export interface BuildingConfig {
  type: BuildingType;
  name: string;
  icon: string;
  cost: Partial<ResourceBag>;
  production?: Partial<ResourceBag>;
  capacityBonus?: number;
  allowedTerrain: TerrainType[];
  description: string;
  requiresWorker?: boolean;
  populationBonus?: number;
}

export interface DisasterConfig {
  type: string;
  name: string;
  icon: string;
  weight: number;
  description: string;
}
