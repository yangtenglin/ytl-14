import { BUILDINGS } from '@/data/buildings';
import { DISASTERS, DISASTER_TRIGGER_CHANCE } from '@/data/resources';
import type {
  Building,
  BuildingType,
  GameState,
  LogEntry,
  ResourceBag,
  ResourceType,
  Tile,
} from '@/types/game';
import { hexDistance, parseTileKey } from './hexGrid';

const uid = (prefix: string) =>
  `${prefix}_${Date.now().toString(36)}_${Math.floor(Math.random() * 100000).toString(36)}`;

export const addLog = (
  state: GameState,
  type: LogEntry['type'],
  message: string
): void => {
  state.logs.unshift({
    id: uid('log'),
    turn: state.turn,
    type,
    message,
    timestamp: Date.now(),
  });
  if (state.logs.length > 200) state.logs.length = 200;
};

export const totalResources = (res: ResourceBag): number =>
  res.wood + res.stone + res.food + res.gold;

export const addResources = (
  state: GameState,
  delta: Partial<ResourceBag>
): { overflow: number } => {
  const before = totalResources(state.resources);
  const capacity = state.warehouseCapacity;
  let overflow = 0;

  (Object.keys(delta) as ResourceType[]).forEach((key) => {
    const v = delta[key] ?? 0;
    if (v < 0) {
      state.resources[key] = Math.max(0, state.resources[key] + v);
    } else {
      state.resources[key] += v;
    }
  });

  const after = totalResources(state.resources);
  if (after > capacity) {
    overflow = after - capacity;
    const excess = after - capacity;
    const perResource = excess / 4;
    (['wood', 'stone', 'food', 'gold'] as ResourceType[]).forEach((k) => {
      const take = Math.min(state.resources[k], Math.ceil(perResource));
      state.resources[k] -= take;
    });
    while (totalResources(state.resources) > capacity) {
      const maxKey = (['wood', 'stone', 'food', 'gold'] as ResourceType[]).reduce(
        (a, b) => (state.resources[a] >= state.resources[b] ? a : b)
      );
      state.resources[maxKey] -= 1;
    }
  }
  void before;
  return { overflow };
};

export const canAfford = (state: GameState, cost: Partial<ResourceBag>): boolean => {
  return (Object.keys(cost) as ResourceType[]).every(
    (k) => state.resources[k] >= (cost[k] ?? 0)
  );
};

export const payResources = (state: GameState, cost: Partial<ResourceBag>): void => {
  (Object.keys(cost) as ResourceType[]).forEach((k) => {
    state.resources[k] -= cost[k] ?? 0;
  });
};

export const hasAdjacentBuilding = (state: GameState, tile: Tile): boolean => {
  const coordA = parseTileKey(tile.id);
  return state.tileOrder.some((tid) => {
    const t = state.tiles[tid];
    if (!t.buildingId) return false;
    const coordB = parseTileKey(tid);
    return hexDistance(coordA, coordB) === 1;
  });
};

export const countBuildings = (state: GameState): number => Object.keys(state.buildings).length;

export const canBuildAt = (
  state: GameState,
  tile: Tile,
  btype: BuildingType
): { ok: boolean; reason?: string } => {
  const cfg = BUILDINGS[btype];
  if (!cfg) return { ok: false, reason: '未知建筑' };
  if (tile.buildingId) return { ok: false, reason: '该地块已有建筑' };
  if (tile.terrain === 'ocean') return { ok: false, reason: '海洋不能建造' };
  if (!cfg.allowedTerrain.includes(tile.terrain)) {
    return { ok: false, reason: `${cfg.name}不能建造在${tile.terrain}地形` };
  }
  if (btype !== 'townhall' && countBuildings(state) > 0 && !hasAdjacentBuilding(state, tile)) {
    return { ok: false, reason: '必须与已有建筑相邻' };
  }
  if (!canAfford(state, cfg.cost)) return { ok: false, reason: '资源不足' };
  return { ok: true };
};

export const placeBuilding = (
  state: GameState,
  tileId: string,
  btype: BuildingType
): Building | null => {
  const tile = state.tiles[tileId];
  const check = canBuildAt(state, tile, btype);
  if (!check.ok) {
    addLog(state, 'warn', `建造失败：${check.reason}`);
    return null;
  }
  const cfg = BUILDINGS[btype];
  payResources(state, cfg.cost);
  const building: Building = {
    id: uid('bld'),
    type: btype,
    tileId,
    level: 1,
  };
  state.buildings[building.id] = building;
  tile.buildingId = building.id;
  if (cfg.capacityBonus) {
    state.warehouseCapacity += cfg.capacityBonus;
  }
  if (cfg.populationBonus) {
    for (let i = 0; i < cfg.populationBonus; i++) {
      const wid = uid('wrk');
      state.workers[wid] = { id: wid, tileId, hasActed: false };
      state.workerOrder.push(wid);
    }
  }
  addLog(state, 'build', `建造了${cfg.name} (${cfg.icon})`);
  return building;
};

export const canMoveWorker = (
  state: GameState,
  workerId: string,
  toTileId: string
): { ok: boolean; reason?: string } => {
  const w = state.workers[workerId];
  if (!w) return { ok: false, reason: '工人不存在' };
  if (w.hasActed) return { ok: false, reason: '该工人本回合已行动' };
  if (w.tileId === toTileId) return { ok: false, reason: '已在目标地块' };
  const toTile = state.tiles[toTileId];
  if (!toTile) return { ok: false, reason: '目标无效' };
  if (toTile.terrain === 'ocean') return { ok: false, reason: '无法进入海洋' };
  const a = parseTileKey(w.tileId);
  const b = parseTileKey(toTileId);
  const d = hexDistance(a, b);
  if (d > 1) return { ok: false, reason: '每回合只能移动到相邻地块' };
  return { ok: true };
};

export const moveWorker = (
  state: GameState,
  workerId: string,
  toTileId: string
): boolean => {
  const check = canMoveWorker(state, workerId, toTileId);
  if (!check.ok) {
    addLog(state, 'warn', `移动失败：${check.reason}`);
    return false;
  }
  const w = state.workers[workerId];
  w.tileId = toTileId;
  w.hasActed = true;
  return true;
};

export const canCollectAt = (state: GameState, workerId: string): { ok: boolean; reason?: string; tile?: Tile } => {
  const w = state.workers[workerId];
  if (!w) return { ok: false, reason: '工人不存在' };
  if (w.hasActed) return { ok: false, reason: '该工人本回合已行动' };
  const tile = state.tiles[w.tileId];
  if (!tile.resource || tile.resourceAmount <= 0) {
    return { ok: false, reason: '当前地块无可采集资源' };
  }
  return { ok: true, tile };
};

export const collectResource = (state: GameState, workerId: string): { amount: number; type?: ResourceType } => {
  const check = canCollectAt(state, workerId);
  if (!check.ok || !check.tile) {
    addLog(state, 'warn', `采集失败：${check.reason}`);
    return { amount: 0 };
  }
  const tile = check.tile;
  const amount = Math.min(5 + Math.floor(Math.random() * 4), tile.resourceAmount);
  const type = tile.resource!;
  tile.resourceAmount -= amount;
  const { overflow } = addResources(state, { [type]: amount });
  const w = state.workers[workerId];
  w.hasActed = true;
  let msg = `采集了${amount}${type === 'wood' ? '木材🪵' : type === 'stone' ? '石材🪨' : type === 'food' ? '粮食🌾' : '金币🪙'}`;
  if (overflow > 0) msg += `（仓库溢出损失${overflow}）`;
  addLog(state, 'collect', msg);
  return { amount, type };
};

const pickRandomNonTownhall = (state: GameState): Building | null => {
  const arr = Object.values(state.buildings).filter((b) => b.type !== 'townhall');
  if (arr.length === 0) return null;
  return arr[Math.floor(Math.random() * arr.length)];
};

const rollDisaster = (state: GameState): void => {
  const totalWeight = DISASTERS.reduce((s, d) => s + d.weight, 0);
  let r = Math.random() * totalWeight;
  let picked = DISASTERS[0];
  for (const d of DISASTERS) {
    r -= d.weight;
    if (r <= 0) {
      picked = d;
      break;
    }
  }
  switch (picked.type) {
    case 'storm': {
      const victim = pickRandomNonTownhall(state);
      if (victim) {
        const cfg = BUILDINGS[victim.type];
        const tile = state.tiles[victim.tileId];
        tile.buildingId = null;
        if (cfg.capacityBonus) state.warehouseCapacity -= cfg.capacityBonus;
        delete state.buildings[victim.id];
        addLog(state, 'disaster', `${picked.icon}${picked.name}：${cfg.name}被摧毁！`);
      } else {
        addLog(state, 'info', `${picked.icon}${picked.name}袭来，但殖民地毫发无损！`);
      }
      break;
    }
    case 'pest': {
      const delta = Math.min(15, state.resources.food);
      state.resources.food -= delta;
      addLog(state, 'disaster', `${picked.icon}${picked.name}：损失粮食${delta}！`);
      break;
    }
    case 'earthquake': {
      const sdelta = Math.min(10, state.resources.stone);
      state.resources.stone -= sdelta;
      const victim = pickRandomNonTownhall(state);
      if (victim && victim.level > 1) {
        victim.level -= 1;
        addLog(state, 'disaster', `${picked.icon}${picked.name}：石材-${sdelta}，${BUILDINGS[victim.type].name}降级！`);
      } else {
        addLog(state, 'disaster', `${picked.icon}${picked.name}：损失石材${sdelta}！`);
      }
      break;
    }
    case 'harvest': {
      const { overflow } = addResources(state, { food: 20 });
      let msg = `${picked.icon}${picked.name}：粮食+20！`;
      if (overflow) msg += `（仓库溢出损失${overflow}）`;
      addLog(state, 'good', msg);
      break;
    }
    case 'caravan': {
      const { overflow } = addResources(state, { gold: 15 });
      let msg = `${picked.icon}${picked.name}：金币+15！`;
      if (overflow) msg += `（仓库溢出损失${overflow}）`;
      addLog(state, 'good', msg);
      break;
    }
  }
};

export const endTurn = (state: GameState): void => {
  state.turn += 1;
  let productionLog: Partial<Record<ResourceType, number>> = {};
  Object.values(state.buildings).forEach((b) => {
    const cfg = BUILDINGS[b.type];
    if (cfg.production) {
      (Object.keys(cfg.production) as ResourceType[]).forEach((k) => {
        const base = cfg.production![k] ?? 0;
        const amt = base * b.level;
        productionLog[k] = (productionLog[k] ?? 0) + amt;
      });
    }
  });
  if (Object.keys(productionLog).length > 0) {
    const parts: string[] = [];
    (Object.keys(productionLog) as ResourceType[]).forEach((k) => {
      const amt = productionLog[k] ?? 0;
      const icon =
        k === 'wood' ? '🪵' : k === 'stone' ? '🪨' : k === 'food' ? '🌾' : '🪙';
      parts.push(`${icon}+${amt}`);
    });
    const { overflow } = addResources(state, productionLog);
    let msg = `回合${state.turn}：建筑产出 ${parts.join(' ')}`;
    if (overflow) msg += `（仓库溢出损失${overflow}）`;
    addLog(state, 'info', msg);
  }

  const workerCount = Object.keys(state.workers).length;
  const foodNeed = workerCount;
  if (state.resources.food >= foodNeed) {
    state.resources.food -= foodNeed;
    if (foodNeed > 0) addLog(state, 'info', `人口消耗粮食：🌾-${foodNeed}`);
  } else {
    const missing = foodNeed - state.resources.food;
    state.resources.food = 0;
    addLog(state, 'warn', `⚠️粮食短缺！缺${missing}粮食，部分工人下回合无法行动`);
  }

  Object.values(state.workers).forEach((w) => {
    w.hasActed = false;
  });

  if (Math.random() < DISASTER_TRIGGER_CHANCE) {
    rollDisaster(state);
  }
};
