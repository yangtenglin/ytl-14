import { useGameStore } from '@/store/useGameStore';
import { RefreshCw, Save, FolderOpen, Flag } from 'lucide-react';
import { hasSave } from '@/utils/storage';
import { useState } from 'react';

export const ToolBar = () => {
  const turn = useGameStore((s) => s.getDisplayState().turn);
  const replayIndex = useGameStore((s) => s.replayIndex);
  const endTurn = useGameStore((s) => s.endTurn);
  const newGame = useGameStore((s) => s.newGame);
  const save = useGameStore((s) => s.save);
  const load = useGameStore((s) => s.load);

  const [toast, setToast] = useState<{ msg: string; type: 'ok' | 'err' } | null>(null);
  const [confirmNew, setConfirmNew] = useState(false);

  const showToast = (msg: string, type: 'ok' | 'err' = 'ok') => {
    setToast({ msg, type });
    window.setTimeout(() => setToast(null), 2200);
  };

  const onSave = () => {
    const r = save();
    if (r.ok) showToast('💾 存档成功！');
    else showToast(`存档失败：${r.message}`, 'err');
  };
  const onLoad = () => {
    const r = load();
    if (r.ok) showToast('📂 读档成功！');
    else showToast(`读档失败：${r.message}`, 'err');
  };
  const onNew = () => {
    if (confirmNew) {
      newGame();
      setConfirmNew(false);
      showToast('🌱 新游戏已开始！');
    } else {
      setConfirmNew(true);
      window.setTimeout(() => setConfirmNew(false), 3000);
    }
  };

  const disableAll = replayIndex !== null;

  return (
    <div className="relative flex items-center gap-2 px-2 py-1.5 flex-wrap">
      <div className="flex items-center gap-2 rounded-lg px-3 py-1.5 bg-gradient-to-r from-amber-500/25 to-amber-300/15 border border-amber-400/40">
        <span className="text-sm">🕰️</span>
        <span className="text-sm text-amber-100 font-bold tracking-wide">
          回合 <span className="text-lg leading-none mx-0.5">{turn}</span>
        </span>
      </div>

      <div className="flex items-center gap-1.5">
        <ToolButton
          label={confirmNew ? '再次点击确认' : '新游戏'}
          icon={<RefreshCw size={14} />}
          onClick={onNew}
          disabled={disableAll}
          danger={confirmNew}
        />
        <ToolButton
          label="保存"
          icon={<Save size={14} />}
          onClick={onSave}
          disabled={disableAll}
        />
        <ToolButton
          label={`加载${hasSave() ? '' : '(无)'}`}
          icon={<FolderOpen size={14} />}
          onClick={onLoad}
          disabled={disableAll || !hasSave()}
        />
      </div>

      <div className="ml-auto">
        <button
          onClick={endTurn}
          disabled={disableAll}
          className={`group relative flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-sm border transition-all ${
            disableAll
              ? 'bg-slate-700/40 border-slate-600/40 text-slate-400 cursor-not-allowed'
              : 'bg-gradient-to-br from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 border-emerald-300/40 text-white shadow-lg shadow-emerald-700/40 hover:shadow-emerald-600/50 hover:scale-[1.03] active:scale-[0.98]'
          }`}
        >
          <Flag size={15} className={disableAll ? '' : 'group-hover:-rotate-6 transition'} />
          <span>结束回合</span>
          <span className="text-[10px] opacity-80 ml-1">[Enter]</span>
        </button>
      </div>

      {toast && (
        <div
          className={`absolute left-1/2 -translate-x-1/2 top-full mt-2 z-50 px-3.5 py-2 rounded-lg text-sm font-semibold shadow-xl border animate-slideDown ${
            toast.type === 'ok'
              ? 'bg-emerald-500/95 border-emerald-300/50 text-white'
              : 'bg-red-500/95 border-red-300/50 text-white'
          }`}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
};

const ToolButton = ({
  label,
  icon,
  onClick,
  disabled,
  danger,
}: {
  label: string;
  icon: JSX.Element;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
}) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-semibold transition-all ${
      disabled
        ? 'bg-slate-700/30 border-slate-600/30 text-slate-500 cursor-not-allowed'
        : danger
        ? 'bg-red-500/30 border-red-400/60 text-red-100 hover:bg-red-500/45 animate-pulse'
        : 'bg-white/8 hover:bg-white/15 border-white/15 text-white/90 hover:border-white/30'
    }`}
  >
    {icon}
    <span>{label}</span>
  </button>
);
