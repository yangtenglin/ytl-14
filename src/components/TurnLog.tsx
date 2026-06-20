import type { LogEntry } from '@/types/game';
import { useGameStore } from '@/store/useGameStore';

const COLORS: Record<LogEntry['type'], string> = {
  info: 'border-l-sky-400/70 text-sky-100',
  build: 'border-l-amber-400/80 text-amber-100',
  collect: 'border-l-emerald-400/80 text-emerald-100',
  disaster: 'border-l-red-500/80 text-red-200',
  good: 'border-l-lime-400/80 text-lime-100',
  warn: 'border-l-orange-400/80 text-orange-200',
};

const TAG: Record<LogEntry['type'], string> = {
  info: '📜',
  build: '🏗️',
  collect: '⛏️',
  disaster: '🚨',
  good: '🎉',
  warn: '⚠️',
};

export const TurnLog = () => {
  const displayState = useGameStore((s) => s.getDisplayState());
  const logs = displayState.logs;

  return (
    <div className="flex flex-col h-full">
      <div className="text-sm font-semibold text-amber-200 mb-2 flex items-center gap-1.5">
        📖 回合日志
        <span className="ml-auto text-[11px] text-white/50 font-normal">
          共 {logs.length} 条
        </span>
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-1.5">
        {logs.length === 0 && (
          <div className="text-xs text-white/40 text-center py-6">暂无日志</div>
        )}
        {logs.map((log, idx) => (
          <div
            key={log.id}
            className={`pl-2.5 py-1.5 pr-2 rounded-r-md border-l-2 bg-white/5 text-[12.5px] leading-snug ${
              COLORS[log.type]
            } ${idx === 0 ? 'animate-slideIn' : ''}`}
            style={{
              opacity: 1 - Math.min(0.65, idx * 0.012),
            }}
          >
            <div className="flex items-start gap-1.5">
              <span className="shrink-0 text-[12px] mt-0.5">{TAG[log.type]}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/40">
                    T{log.turn}
                  </span>
                </div>
                <div className="break-words">{log.message}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
