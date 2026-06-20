import { useGameStore } from '@/store/useGameStore';
import { Play, SkipBack, SkipForward, Pause, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export const PlaybackBar = () => {
  const history = useGameStore((s) => s.history);
  const replayIndex = useGameStore((s) => s.replayIndex);
  const setReplayIndex = useGameStore((s) => s.setReplayIndex);

  const [autoPlay, setAutoPlay] = useState(false);
  const timerRef = useRef<number | null>(null);

  const frames = history;
  const hasFrames = frames.length > 0;
  const count = frames.length;

  useEffect(() => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (autoPlay && count > 0 && replayIndex !== null) {
      timerRef.current = window.setInterval(() => {
        const current = useGameStore.getState().replayIndex;
        if (current === null) {
          setAutoPlay(false);
          return;
        }
        const next = current + 1;
        if (next >= count) {
          setAutoPlay(false);
          return;
        }
        setReplayIndex(next);
      }, 900);
    }
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [autoPlay, count, setReplayIndex, replayIndex]);

  const startReplay = () => {
    setAutoPlay(false);
    setReplayIndex(0);
  };
  const exitReplay = () => {
    setAutoPlay(false);
    setReplayIndex(null);
  };

  const goPrev = () => {
    if (replayIndex === null) return setReplayIndex(count - 1);
    setReplayIndex(Math.max(0, replayIndex - 1));
  };
  const goNext = () => {
    if (replayIndex === null) return;
    setReplayIndex(Math.min(count - 1, replayIndex + 1));
  };

  return (
    <div className="rounded-xl border border-white/10 bg-gradient-to-br from-slate-800/60 to-slate-900/60 backdrop-blur px-3 py-2.5">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-semibold text-amber-200">⏮️ 最近 10 回合回放</span>
        </div>

        {replayIndex !== null && (
          <span className="text-xs text-cyan-300 px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 font-semibold animate-pulse">
            回放中：第 {frames[replayIndex]?.turn ?? '-'} 回合
          </span>
        )}

        <div className="flex items-center gap-1.5 ml-auto">
          {!hasFrames ? (
            <span className="text-xs text-white/40 mr-2">暂无历史（至少进行 1 回合）</span>
          ) : null}
          {replayIndex === null && hasFrames && (
            <button
              onClick={startReplay}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-100 text-xs font-semibold transition"
            >
              <Play size={12} /> 开始回放
            </button>
          )}
          {replayIndex !== null && (
            <>
              <button
                onClick={goPrev}
                className="p-1.5 rounded-md bg-white/5 hover:bg-white/15 border border-white/10 text-white/90 transition"
                title="上一帧"
              >
                <SkipBack size={14} />
              </button>
              <button
                onClick={() => setAutoPlay((v) => !v)}
                className={`p-1.5 rounded-md border transition ${
                  autoPlay
                    ? 'bg-emerald-500/25 border-emerald-400/50 text-emerald-100'
                    : 'bg-white/5 hover:bg-white/15 border-white/10 text-white/90'
                }`}
                title={autoPlay ? '暂停' : '自动播放'}
              >
                {autoPlay ? <Pause size={14} /> : <Play size={14} />}
              </button>
              <button
                onClick={goNext}
                className="p-1.5 rounded-md bg-white/5 hover:bg-white/15 border border-white/10 text-white/90 transition"
                title="下一帧"
              >
                <SkipForward size={14} />
              </button>
              <button
                onClick={exitReplay}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-red-500/20 hover:bg-red-500/30 border border-red-400/40 text-red-100 text-xs font-semibold transition"
              >
                <X size={12} /> 退出
              </button>
            </>
          )}
        </div>
      </div>

      {count > 0 && (
        <div className="flex items-center gap-1.5 mt-2.5">
          {frames.map((f, i) => {
            const active = replayIndex === i;
            return (
              <button
                key={i}
                onClick={() => replayIndex !== null && setReplayIndex(i)}
                disabled={replayIndex === null}
                title={`第 ${f.turn} 回合`}
                className={`relative group flex-1 h-2.5 rounded-full transition-all ${
                  replayIndex === null
                    ? 'bg-white/10 hover:bg-white/20 cursor-pointer'
                    : active
                    ? 'bg-amber-400 shadow-md shadow-amber-500/40 scale-y-150'
                    : i < (replayIndex ?? 0)
                    ? 'bg-amber-400/50 hover:bg-amber-400/70 cursor-pointer'
                    : 'bg-white/10 hover:bg-white/20 cursor-pointer'
                }`}
              >
                <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[9.5px] text-white/80 opacity-0 group-hover:opacity-100 transition font-semibold whitespace-nowrap bg-black/60 px-1 rounded">
                  T{f.turn}
                </span>
              </button>
            );
          })}
          <span className="text-[10.5px] text-white/50 shrink-0 w-8 text-right">
            {replayIndex !== null ? `${replayIndex + 1}/${count}` : `${count}帧`}
          </span>
        </div>
      )}
    </div>
  );
};
