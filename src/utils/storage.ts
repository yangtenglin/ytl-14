import type { GameState } from '@/types/game';

const SAVE_KEY = 'hex-island-save-v1';

export interface SaveData {
  version: number;
  savedAt: number;
  finalTurn: number;
  gameState: GameState;
}

export const saveGame = (state: GameState): { ok: boolean; message?: string } => {
  try {
    const data: SaveData = {
      version: 1,
      savedAt: Date.now(),
      finalTurn: state.turn,
      gameState: state,
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    return { ok: true };
  } catch (e) {
    return { ok: false, message: (e as Error).message };
  }
};

export const loadGame = (): { ok: boolean; data?: SaveData; message?: string } => {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return { ok: false, message: '无存档记录' };
    const parsed = JSON.parse(raw) as SaveData;
    if (!parsed || !parsed.gameState) return { ok: false, message: '存档损坏' };
    return { ok: true, data: parsed };
  } catch (e) {
    return { ok: false, message: (e as Error).message };
  }
};

export const hasSave = (): boolean => localStorage.getItem(SAVE_KEY) !== null;

export const clearSave = (): void => localStorage.removeItem(SAVE_KEY);

export const formatDate = (ts: number): string => {
  const d = new Date(ts);
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
