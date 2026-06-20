import { useEffect } from 'react';
import { HexMap } from '@/components/HexMap/HexMap';
import { ResourceBar } from '@/components/ResourceBar';
import { OperationPanel } from '@/components/OperationPanel';
import { TurnLog } from '@/components/TurnLog';
import { PlaybackBar } from '@/components/PlaybackBar';
import { ToolBar } from '@/components/ToolBar';
import { useGameStore } from '@/store/useGameStore';
import type { OperationMode } from '@/types/game';

export const GamePage = () => {
  const endTurn = useGameStore((s) => s.endTurn);
  const setMode = useGameStore((s) => s.setMode);
  const doCollect = useGameStore((s) => s.doCollect);
  const displayState = useGameStore((s) => s.getDisplayState());
  const replayIndex = useGameStore((s) => s.replayIndex);
  const selectedWorkerId = displayState.selectedWorkerId;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (replayIndex !== null) {
        if (e.key === 'Escape') {
          useGameStore.getState().setReplayIndex(null);
        }
        return;
      }
      const map: Record<string, OperationMode> = {
        v: 'idle',
        V: 'idle',
        m: 'move',
        M: 'move',
        c: 'collect',
        C: 'collect',
        b: 'build',
        B: 'build',
      };
      if (map[e.key]) {
        e.preventDefault();
        setMode(map[e.key]);
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        endTurn();
        return;
      }
      if ((e.key === ' ' || e.key === 'Spacebar') && selectedWorkerId) {
        e.preventDefault();
        doCollect(selectedWorkerId);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [endTurn, setMode, doCollect, selectedWorkerId, replayIndex]);

  return (
    <div className="min-h-screen w-full text-white flex flex-col overflow-hidden bg-[#081526] relative">
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 10%, rgba(91,163,201,0.15), transparent 45%), radial-gradient(circle at 80% 85%, rgba(232,176,76,0.08), transparent 40%), linear-gradient(180deg, #0a1a30 0%, #081526 50%, #071222 100%)',
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.04] mix-blend-overlay"
          style={{
            backgroundImage:
              'url("data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'360\' height=\'360\'><filter id=\'n\'><feTurbulence type=\'fractalNoise\' baseFrequency=\'0.85\' numOctaves=\'2\' stitchTiles=\'stitch\'/></filter><rect width=\'100%\' height=\'100%\' filter=\'url(%23n)\' opacity=\'0.7\'/></svg>")',
          }}
        />
      </div>

      <header className="relative z-10 border-b border-white/10 bg-gradient-to-b from-slate-900/80 to-slate-900/40 backdrop-blur-md">
        <div className="flex items-center gap-4 px-3 py-2">
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-2xl leading-none">🏝️</span>
            <div className="leading-tight">
              <h1
                className="text-lg font-bold tracking-wide text-amber-300"
                style={{ fontFamily: '"Cinzel", "Noto Serif SC", serif', letterSpacing: '0.02em' }}
              >
                六边形拓荒
              </h1>
              <p className="text-[10.5px] text-white/45 -mt-0.5">
                Hex Island Pioneer
              </p>
            </div>
          </div>
          <div className="h-8 w-px bg-white/10" />
          <div className="flex-1 min-w-0">
            <ToolBar />
          </div>
        </div>
        <div className="border-t border-white/5">
          <ResourceBar />
        </div>
      </header>

      <main className="relative z-10 flex-1 min-h-0 grid grid-cols-1 md:grid-cols-[minmax(260px,320px)_1fr_minmax(260px,320px)] gap-2 md:gap-3 p-2 md:p-3">
        <aside className="order-2 md:order-1 rounded-2xl border border-white/10 bg-gradient-to-br from-slate-800/60 to-slate-900/60 backdrop-blur-md p-3 md:max-h-[calc(100vh-170px)] overflow-hidden shadow-xl shadow-black/30">
          <OperationPanel />
        </aside>

        <section className="order-1 md:order-2 rounded-2xl border border-white/10 bg-gradient-to-br from-slate-800/30 to-slate-900/40 backdrop-blur-sm overflow-hidden flex flex-col shadow-xl shadow-black/30 relative">
          <div className="flex-1 min-h-[380px] md:min-h-0 relative">
            <HexMap />
          </div>
          <div className="relative border-t border-white/10 bg-black/20 p-2.5">
            <PlaybackBar />
          </div>
          {replayIndex !== null && (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
              <div className="px-3 py-1 rounded-full bg-cyan-500/25 border border-cyan-400/50 text-cyan-100 text-xs font-bold animate-pulse shadow-lg shadow-cyan-500/20">
                🔁 回放模式 - 所有操作已暂停
              </div>
            </div>
          )}
        </section>

        <aside className="order-3 rounded-2xl border border-white/10 bg-gradient-to-br from-slate-800/60 to-slate-900/60 backdrop-blur-md p-3 md:max-h-[calc(100vh-170px)] overflow-hidden shadow-xl shadow-black/30">
          <TurnLog />
        </aside>
      </main>

      <footer className="relative z-10 border-t border-white/5 bg-black/30 backdrop-blur-sm px-4 py-1.5 flex items-center justify-between text-[10.5px] text-white/40">
        <span className="flex items-center gap-1.5">
          ⌨️ 快捷键：V 查看 · M 移动 · C/空格 采集 · B 建造 · Enter 结束回合 · Esc 退出回放
        </span>
        <span>v1.0 · Hexagonal Strategy Game</span>
      </footer>
    </div>
  );
};
