import { create } from 'zustand';
import type { BuildingType, GameState, OperationMode } from '@/types/game';
import { createInitialState } from '@/utils/mapGenerator';
import {
  collectResource,
  endTurn as engineEndTurn,
  moveWorker,
  placeBuilding,
} from '@/utils/gameEngine';
import { loadGame, saveGame } from '@/utils/storage';

interface GameActions {
  newGame: () => void;
  selectTile: (tileId: string) => void;
  selectWorker: (workerId: string) => void;
  setMode: (mode: OperationMode) => void;
  selectBuildingType: (btype: BuildingType | null) => void;
  tryClickTile: (tileId: string) => { type: string; ok: boolean; message?: string };
  doCollect: (workerId: string) => { ok: boolean; message?: string };
  doBuild: () => { ok: boolean; message?: string };
  endTurn: () => void;
  save: () => { ok: boolean; message?: string };
  load: () => { ok: boolean; message?: string };
  setReplayIndex: (idx: number | null) => void;
  getDisplayState: () => GameState;
  getReplayFrames: () => GameState[];
}

const HISTORY_MAX = 11;

const cloneState = (s: GameState & GameActions): GameState => {
  return structuredClone({
    turn: s.turn,
    tiles: s.tiles,
    tileOrder: s.tileOrder,
    buildings: s.buildings,
    workers: s.workers,
    workerOrder: s.workerOrder,
    resources: s.resources,
    warehouseCapacity: s.warehouseCapacity,
    logs: s.logs,
    selectedTileId: s.selectedTileId,
    selectedWorkerId: s.selectedWorkerId,
    selectedBuildingType: s.selectedBuildingType,
    operationMode: s.operationMode,
    history: s.history,
    replayIndex: s.replayIndex,
    mapRadius: s.mapRadius,
  }) as GameState;
};

const cloneForHistory = (s: GameState & GameActions): GameState => {
  const clone = cloneState(s);
  clone.history = [];
  clone.replayIndex = null;
  return clone;
};

export const useGameStore = create<GameState & GameActions>((set, get) => ({
  ...createInitialState(),

  newGame: () => {
    set(() => {
      const ns = createInitialState();
      return { ...ns };
    });
  },

  selectTile: (tileId) => set({ selectedTileId: tileId }),

  selectWorker: (workerId) => set({ selectedWorkerId: workerId }),

  setMode: (mode) => {
    if (mode !== 'build') set({ selectedBuildingType: null });
    set({ operationMode: mode });
  },

  selectBuildingType: (btype) => set({ selectedBuildingType: btype }),

  tryClickTile: (tileId) => {
    const state = get();
    if (state.replayIndex !== null) {
      return { type: 'replay', ok: false, message: '回放模式不可操作' };
    }
    const tile = state.tiles[tileId];
    if (!tile) return { type: 'unknown', ok: false, message: '未知地块' };

    const mode = state.operationMode;

    if (mode === 'move' && state.selectedWorkerId) {
      const next = cloneState(state);
      const ok = moveWorker(next, state.selectedWorkerId, tileId);
      if (ok) {
        next.selectedTileId = tileId;
        set(next);
        return { type: 'move', ok: true };
      } else {
        return { type: 'move', ok: false, message: '移动不合法' };
      }
    }

    if (mode === 'build' && state.selectedBuildingType) {
      const next = cloneState(state);
      const ok = placeBuilding(next, tileId, state.selectedBuildingType);
      if (ok) {
        next.selectedTileId = tileId;
        next.operationMode = 'idle';
        next.selectedBuildingType = null;
        set(next);
        return { type: 'build', ok: true };
      }
      return { type: 'build', ok: false, message: '建造失败' };
    }

    set({ selectedTileId: tileId });
    return { type: 'select', ok: true };
  },

  doCollect: (workerId) => {
    const state = get();
    if (state.replayIndex !== null) return { ok: false, message: '回放模式不可操作' };
    const next = cloneState(state);
    const { amount } = collectResource(next, workerId);
    if (amount > 0) {
      set(next);
      return { ok: true };
    }
    return { ok: false, message: '采集失败' };
  },

  doBuild: () => {
    const state = get();
    if (state.replayIndex !== null) return { ok: false, message: '回放模式不可操作' };
    if (!state.selectedBuildingType || !state.selectedTileId) {
      return { ok: false, message: '请先选择建筑和目标地块' };
    }
    const next = cloneState(state);
    const ok = placeBuilding(next, state.selectedTileId, state.selectedBuildingType);
    if (ok) {
      next.operationMode = 'idle';
      next.selectedBuildingType = null;
      set(next);
      return { ok: true };
    }
    return { ok: false, message: '建造失败' };
  },

  endTurn: () => {
    const state = get();
    if (state.replayIndex !== null) return;
    const next = cloneState(state);
    const snapshot = cloneForHistory(state);
    next.history = [...state.history, snapshot];
    if (next.history.length > HISTORY_MAX) {
      next.history.shift();
    }
    engineEndTurn(next);
    next.replayIndex = null;
    set(next);
  },

  save: () => {
    const state = get();
    const toSave = cloneState(state);
    toSave.replayIndex = null;
    toSave.history = [];
    const result = saveGame(toSave);
    if (result.ok) return { ok: true };
    return { ok: false, message: result.message };
  },

  load: () => {
    const r = loadGame();
    if (!r.ok) return { ok: false, message: r.message };
    const s = r.data!.gameState;
    set({ ...s, replayIndex: null });
    return { ok: true };
  },

  setReplayIndex: (idx) => set({ replayIndex: idx }),

  getDisplayState: () => {
    const s = get();
    if (s.replayIndex === null) return s;
    const idx = Math.max(0, Math.min(s.history.length - 1, s.replayIndex));
    return s.history[idx] ?? s;
  },

  getReplayFrames: () => get().history,
}));
