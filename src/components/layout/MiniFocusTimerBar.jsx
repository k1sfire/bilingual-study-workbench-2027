import React, { useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Plus,
  X,
  Volume2,
  MoreHorizontal,
} from 'lucide-react';
import { playGentleChime } from '../../utils/audio';

function formatClock(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function MiniFocusTimerBar({
  task,
  secondsLeft,
  totalSeconds,
  isRunning,
  onToggleRun,
  onReset,
  onAddFiveMinutes,
  onSettleNow,
  onClose,
}) {
  const [moreOpen, setMoreOpen] = useState(false);

  if (!task) return null;

  const progressPct =
    totalSeconds > 0
      ? Math.min(100, Math.max(0, Math.round(((totalSeconds - secondsLeft) / totalSeconds) * 100)))
      : 0;

  const isJp = task.lang === 'jp';
  const isFr = task.lang === 'fr';

  const barBg = isJp
    ? 'bg-jp'
    : isFr
    ? 'bg-fr'
    : 'bg-gradient-to-r from-jp to-fr';

  const clockColor = isJp
    ? 'text-jp dark:text-rose-400'
    : isFr
    ? 'text-fr dark:text-blue-400'
    : 'text-slate-900 dark:text-white';

  const dotColor = isRunning
    ? isJp
      ? 'bg-jp animate-pulse'
      : isFr
      ? 'bg-fr animate-pulse'
      : 'bg-emerald-500 animate-pulse'
    : 'bg-amber-400';

  return (
    <div
      role="region"
      aria-label="专注倒计时悬浮条"
      className="fixed left-2.5 right-2.5 bottom-[calc(62px+env(safe-area-inset-bottom))] md:bottom-5 md:left-1/2 md:right-auto md:-translate-x-1/2 md:w-auto md:min-w-[480px] md:max-w-xl z-40"
    >
      {/* Mobile Extra Controls Popover (+5m / Reset / Chime) */}
      {moreOpen && (
        <div className="md:hidden mb-2 flex items-center justify-end">
          <div className="inline-flex items-center gap-1.5 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 shadow-xl px-2.5 py-2">
            <button
              type="button"
              onClick={() => {
                onAddFiveMinutes?.();
                setMoreOpen(false);
              }}
              className="min-h-[36px] px-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+5分钟</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onReset?.();
                setMoreOpen(false);
              }}
              className="min-h-[36px] px-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>重置</span>
            </button>
            <button
              type="button"
              onClick={() => playGentleChime('complete')}
              title="试听提示音"
              className="min-h-[36px] min-w-[36px] rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center"
            >
              <Volume2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Compact Docked Timer Pill */}
      <div className="relative overflow-hidden rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/90 dark:border-slate-700/90 shadow-xl">
        {/* Top ultra-slim progress strip */}
        <div className="h-[3px] w-full bg-slate-100 dark:bg-slate-800">
          <div
            className={`h-full transition-all duration-300 ${barBg}`}
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="px-3 py-2 sm:px-4 sm:py-2.5 flex items-center justify-between gap-2">
          {/* Left: Status Dot + Clock + Slot Name */}
          <div className="flex items-center gap-2.5 min-w-0">
            <span className={`w-2 h-2 rounded-full shrink-0 ${dotColor}`} />
            <span
              className={`font-mono text-lg sm:text-xl font-black tabular-nums tracking-tight shrink-0 ${clockColor}`}
            >
              {formatClock(secondsLeft)}
            </span>
            <div className="min-w-0 leading-tight">
              <div className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                {task.slot}
              </div>
              <div className="text-[10px] text-slate-400 dark:text-slate-500 truncate hidden sm:block">
                {task.title}
              </div>
            </div>
          </div>

          {/* Right: Compact Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Play / Pause */}
            <button
              type="button"
              onClick={onToggleRun}
              aria-label={isRunning ? '暂停专注计时' : '继续专注计时'}
              title={isRunning ? '暂停' : '继续'}
              className={`min-h-[38px] min-w-[38px] px-2.5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors ${
                isRunning
                  ? 'bg-amber-500 hover:bg-amber-600 text-white'
                  : isFr
                  ? 'bg-fr hover:bg-fr-dark text-white'
                  : 'bg-jp hover:bg-jp-dark text-white'
              }`}
            >
              {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{isRunning ? '暂停' : '继续'}</span>
            </button>

            {/* Complete & Settle */}
            <button
              type="button"
              onClick={onSettleNow}
              title="立即完成并计入学习时长"
              className="min-h-[38px] px-2.5 sm:px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>完成</span>
            </button>

            {/* Desktop Inline Extra Controls */}
            <button
              type="button"
              onClick={onAddFiveMinutes}
              title="延长 5 分钟"
              className="hidden md:inline-flex min-h-[38px] px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 items-center gap-0.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>5m</span>
            </button>
            <button
              type="button"
              onClick={onReset}
              aria-label="重置倒计时"
              title="重置倒计时"
              className="hidden md:flex min-h-[38px] min-w-[38px] rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 items-center justify-center"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            {/* Mobile More Toggle */}
            <button
              type="button"
              onClick={() => setMoreOpen((v) => !v)}
              aria-label="更多计时操作"
              className={`md:hidden min-h-[38px] min-w-[34px] rounded-xl border flex items-center justify-center transition-colors ${
                moreOpen
                  ? 'border-slate-400 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
                  : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
              }`}
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>

            {/* Dismiss / Close */}
            <button
              type="button"
              onClick={() => {
                setMoreOpen(false);
                onClose?.();
              }}
              aria-label="关闭小计时器"
              title="关闭小计时器"
              className="min-h-[38px] min-w-[34px] rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
