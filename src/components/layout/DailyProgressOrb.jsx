import React, { useState } from 'react';
import { X, ShieldAlert, Sparkles, Timer, CheckCircle2 } from 'lucide-react';

export function DailyProgressOrb({
  metrics,
  dayMode,
  activeTab,
  onJumpToday,
  hasActiveTimer = false,
}) {
  const [expanded, setExpanded] = useState(false);

  const todayTarget = dayMode === 'sunday' ? 90 : 105;
  const total = metrics.todayTotalMinutes || 0;
  const jpMins = metrics.todayJpMinutes || 0;
  const frMins = metrics.todayFrMinutes || 0;
  const pct = Math.min(100, Math.round((total / todayTarget) * 100));
  const remaining = Math.max(0, todayTarget - total);
  const isDone = total >= todayTarget;
  const isOverwork = total > 120;

  // SVG Ring math
  const radius = 25;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (pct / 100) * circumference;

  const jpBarPct = total > 0 ? Math.min(100, Math.round((jpMins / todayTarget) * 100)) : 0;
  const frBarPct = total > 0 ? Math.min(100, Math.round((frMins / todayTarget) * 100)) : 0;

  return (
    <div
      className={`fixed right-4 sm:right-6 ${
        hasActiveTimer ? 'bottom-[132px]' : 'bottom-[76px]'
      } md:bottom-6 z-40 flex flex-col items-end gap-2.5 transition-all duration-300`}
      aria-label="每日学习进度悬浮球"
    >
      {/* Expanded Mini Progress Card */}
      {expanded && (
        <div className="w-72 sm:w-80 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/90 dark:border-slate-700/90 shadow-2xl p-4 space-y-3.5 animate-in fade-in">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {isOverwork ? (
                <ShieldAlert className="w-4 h-4 text-amber-500" />
              ) : isDone ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              ) : (
                <Sparkles className="w-4 h-4 text-jp" />
              )}
              <span className="text-sm font-bold text-slate-900 dark:text-white">今日学习进度</span>
              <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                {dayMode === 'sunday' ? '周日复盘' : '工作日'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              aria-label="收起悬浮进度面板"
              className="min-h-[34px] min-w-[34px] -mr-1.5 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Total Progress */}
          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between">
              <div className="font-mono text-lg font-black text-slate-900 dark:text-white">
                <span
                  className={
                    isOverwork
                      ? 'text-amber-500'
                      : isDone
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-jp'
                  }
                >
                  {total}
                </span>
                <span className="text-xs font-semibold text-slate-400 ml-1">
                  / {todayTarget} 分钟
                </span>
              </div>
              <span className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400">
                {pct}%
              </span>
            </div>

            <div className="h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isOverwork
                    ? 'bg-amber-500'
                    : isDone
                    ? 'bg-emerald-500'
                    : 'bg-gradient-to-r from-jp to-fr'
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          {/* Bilingual Split */}
          <div className="grid grid-cols-2 gap-2 pt-0.5">
            <div className="rounded-xl bg-rose-50/70 dark:bg-rose-950/35 border border-rose-200/70 dark:border-rose-900/50 px-3 py-2 space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-jp">日语主攻</span>
                <span className="font-mono font-bold text-slate-800 dark:text-slate-100">
                  {jpMins}m
                </span>
              </div>
              <div className="h-1.5 bg-rose-200/60 dark:bg-rose-950 rounded-full overflow-hidden">
                <div
                  className="h-full bg-jp rounded-full transition-all duration-500"
                  style={{ width: `${Math.max(jpBarPct, jpMins > 0 ? 8 : 0)}%` }}
                />
              </div>
            </div>

            <div className="rounded-xl bg-blue-50/70 dark:bg-blue-950/35 border border-blue-200/70 dark:border-blue-900/50 px-3 py-2 space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-fr">法语保底</span>
                <span className="font-mono font-bold text-slate-800 dark:text-slate-100">
                  {frMins}m
                </span>
              </div>
              <div className="h-1.5 bg-blue-200/60 dark:bg-blue-950 rounded-full overflow-hidden">
                <div
                  className="h-full bg-fr rounded-full transition-all duration-500"
                  style={{ width: `${Math.max(frBarPct, frMins > 0 ? 8 : 0)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Status Message */}
          <div
            className={`rounded-xl px-3 py-2 text-[11px] leading-relaxed ${
              isOverwork
                ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-800'
                : isDone
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                : 'bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300'
            }`}
          >
            {isOverwork
              ? `已超 120 分钟健康上限，语言学习贵在细水长流，建议今天收工休息！`
              : isDone
              ? `今日 ${todayTarget} 分钟目标已达成，保持这个好节奏！`
              : `距离今日目标还差 ${remaining} 分钟，防透支上限为 120 分钟。`}
          </div>

          {activeTab !== 'today' && (
            <button
              type="button"
              onClick={() => {
                onJumpToday?.();
                setExpanded(false);
              }}
              className="w-full min-h-[40px] rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:opacity-90"
            >
              <Timer className="w-3.5 h-3.5" />
              <span>回到今日打卡与计时</span>
            </button>
          )}
        </div>
      )}

      {/* Floating Progress Orb Button */}
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        aria-label={`今日学习进度：${total} / ${todayTarget} 分钟，点击${expanded ? '收起' : '展开'}详情`}
        title={`今日已学 ${total} / ${todayTarget} 分钟（日语 ${jpMins}m · 法语 ${frMins}m）`}
        className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-lg hover:shadow-xl border transition-all active:scale-95 flex items-center justify-center group ${
          isOverwork
            ? 'border-amber-400 dark:border-amber-600 ring-2 ring-amber-400/30'
            : expanded
            ? 'border-slate-900 dark:border-white ring-2 ring-slate-900/15 dark:ring-white/20'
            : 'border-slate-200/90 dark:border-slate-700/90'
        }`}
      >
        <svg className="w-full h-full -rotate-90 p-1" viewBox="0 0 60 60" aria-hidden="true">
          <defs>
            <linearGradient id="orbProgressGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E11D48" />
              <stop offset="100%" stopColor="#2563EB" />
            </linearGradient>
          </defs>
          {/* Background track */}
          <circle
            cx="30"
            cy="30"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="4.5"
            className="text-slate-100 dark:text-slate-800"
          />
          {/* Progress arc */}
          <circle
            cx="30"
            cy="30"
            r={radius}
            fill="none"
            stroke={isOverwork ? '#F59E0B' : isDone ? '#10B981' : 'url(#orbProgressGrad)'}
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-500"
          />
        </svg>

        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center leading-none pointer-events-none">
          <span
            className={`font-mono text-xs sm:text-sm font-black tabular-nums ${
              isOverwork
                ? 'text-amber-600 dark:text-amber-400'
                : isDone
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-slate-900 dark:text-white'
            }`}
          >
            {total}m
          </span>
          <span className="font-mono text-[9px] font-semibold text-slate-400 mt-0.5">
            /{todayTarget}
          </span>
        </div>

        {/* Overwork alert dot */}
        {isOverwork && (
          <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-amber-500 border-2 border-white dark:border-slate-900" />
        )}
      </button>
    </div>
  );
}
