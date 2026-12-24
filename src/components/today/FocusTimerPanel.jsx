import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, CheckCircle2, Timer, Volume2, Plus } from 'lucide-react';
import { playGentleChime } from '../../utils/audio';

function formatClock(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function FocusTimerPanel({ activeTask, onSettleTask, isTaskDone, addToast }) {
  const totalDurationSec = (activeTask?.minutes || 25) * 60;
  const [secondsLeft, setSecondsLeft] = useState(totalDurationSec);
  const [isRunning, setIsRunning] = useState(false);
  const endTimeRef = useRef(null);
  const taskIdRef = useRef(activeTask?.id);

  // Reset when switching to a different task
  useEffect(() => {
    if (activeTask?.id !== taskIdRef.current) {
      taskIdRef.current = activeTask?.id;
      setIsRunning(false);
      endTimeRef.current = null;
      setSecondsLeft((activeTask?.minutes || 25) * 60);
    }
  }, [activeTask]);

  useEffect(() => {
    if (!isRunning) return;
    endTimeRef.current = Date.now() + secondsLeft * 1000;

    const interval = setInterval(() => {
      const remaining = Math.ceil((endTimeRef.current - Date.now()) / 1000);
      if (remaining <= 0) {
        clearInterval(interval);
        setSecondsLeft(0);
        setIsRunning(false);
        endTimeRef.current = null;
        playGentleChime('complete');
        if (activeTask) {
          onSettleTask(activeTask);
        }
      } else {
        setSecondsLeft(remaining);
      }
    }, 500);

    return () => clearInterval(interval);
  }, [isRunning, activeTask, onSettleTask]);

  const handleToggleRun = () => {
    if (!activeTask) return;
    if (secondsLeft <= 0) {
      setSecondsLeft(totalDurationSec);
    }
    setIsRunning((prev) => !prev);
  };

  const handleReset = () => {
    setIsRunning(false);
    endTimeRef.current = null;
    setSecondsLeft(totalDurationSec);
  };

  const handleAddFiveMinutes = () => {
    const extra = 5 * 60;
    setSecondsLeft((prev) => prev + extra);
    if (isRunning && endTimeRef.current) {
      endTimeRef.current += extra * 1000;
    }
    addToast?.('已为当前专注时段延长 5 分钟', 'info', 2000);
  };

  const handleSettleNow = () => {
    if (!activeTask) return;
    setIsRunning(false);
    endTimeRef.current = null;
    playGentleChime('complete');
    onSettleTask(activeTask);
    setSecondsLeft(totalDurationSec);
  };

  const progressPct =
    totalDurationSec > 0
      ? Math.min(100, Math.max(0, Math.round(((totalDurationSec - secondsLeft) / totalDurationSec) * 100)))
      : 0;

  const langAccent =
    activeTask?.lang === 'jp'
      ? 'text-jp border-rose-200 dark:border-rose-900/60'
      : activeTask?.lang === 'fr'
      ? 'text-fr border-blue-200 dark:border-blue-900/60'
      : 'text-slate-900 dark:text-white border-slate-200 dark:border-slate-800';

  const barBg =
    activeTask?.lang === 'jp'
      ? 'bg-jp'
      : activeTask?.lang === 'fr'
      ? 'bg-fr'
      : 'bg-gradient-to-r from-jp to-fr';

  return (
    <div
      className={`bg-white dark:bg-slate-900 rounded-2xl border ${langAccent} p-5 shadow-sm space-y-4`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <Timer className="w-3.5 h-3.5" />
            <span>联动专注倒计时器</span>
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5">
            {activeTask ? `${activeTask.slot} · ${activeTask.title}` : '请选择学习时段'}
          </h3>
        </div>
        <button
          type="button"
          onClick={() => playGentleChime('complete')}
          title="试听柔和提示音"
          className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <Volume2 className="w-4 h-4" />
        </button>
      </div>

      {/* Big Timer Readout */}
      <div className="py-4 px-3 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-100 dark:border-slate-800 text-center">
        <div
          className={`font-mono text-5xl sm:text-6xl font-black tracking-tight tabular-nums ${
            activeTask?.lang === 'jp'
              ? 'text-jp'
              : activeTask?.lang === 'fr'
              ? 'text-fr'
              : 'text-slate-900 dark:text-white'
          }`}
        >
          {formatClock(secondsLeft)}
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400 mt-2">
          {activeTask?.lang === 'both'
            ? `结算自动计入：日语 +${activeTask.jpMinutes}m、法语 +${activeTask.frMinutes}m`
            : activeTask?.lang === 'jp'
            ? `结算自动计入：日语 +${activeTask.jpMinutes}m`
            : `结算自动计入：法语 +${activeTask?.frMinutes || 0}m`}
        </div>
        <div className="mt-3 h-2 bg-slate-200/80 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${barBg}`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={handleToggleRun}
          className={`min-h-[46px] rounded-xl font-semibold text-sm inline-flex items-center justify-center gap-2 transition-all shadow-sm ${
            isRunning
              ? 'bg-amber-500 hover:bg-amber-600 text-white'
              : activeTask?.lang === 'fr'
              ? 'bg-fr hover:bg-fr-dark text-white'
              : 'bg-jp hover:bg-jp-dark text-white'
          }`}
        >
          {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          <span>{isRunning ? '暂停专注' : secondsLeft < totalDurationSec ? '继续专注' : '开始专注'}</span>
        </button>

        <button
          type="button"
          onClick={handleSettleNow}
          className="min-h-[46px] rounded-xl font-semibold text-sm inline-flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white transition-colors shadow-sm"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>{isTaskDone ? '再次结算累加' : '完成并结算'}</span>
        </button>
      </div>

      <div className="flex items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={handleReset}
          className="min-h-[44px] flex-1 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center justify-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>重置 ({activeTask?.minutes || 25}m)</span>
        </button>
        <button
          type="button"
          onClick={handleAddFiveMinutes}
          className="min-h-[44px] flex-1 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center justify-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>延长 5 分钟</span>
        </button>
      </div>
    </div>
  );
}
