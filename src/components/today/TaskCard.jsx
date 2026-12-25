import React from 'react';
import {
  CheckCircle2,
  Clock,
  Timer,
  PlayCircle,
  ArrowRight,
  Video,
} from 'lucide-react';
import { computeTaskQuotaStatus } from '../../utils/stagePlanner';

export function TaskCard({
  task,
  progressEntry,
  isDone,
  isActiveTimer,
  isTimerRunning = false,
  onEnterSession,
  onStartTimer,
}) {
  const quotaStatus = computeTaskQuotaStatus(task, progressEntry, isDone);
  const featuredVideo = task.videos?.[0] || null;

  const langBadge =
    task.lang === 'jp'
      ? {
          text: '日语主攻',
          cls: 'bg-rose-50 dark:bg-rose-950/60 text-jp dark:text-rose-300 border-rose-200 dark:border-rose-800',
          borderLeft: 'border-l-4 border-l-jp',
          bar: 'bg-jp',
          primaryBtn: 'bg-jp hover:bg-jp-dark text-white',
        }
      : task.lang === 'fr'
      ? {
          text: '法语保底',
          cls: 'bg-blue-50 dark:bg-blue-950/60 text-fr dark:text-blue-300 border-blue-200 dark:border-blue-800',
          borderLeft: 'border-l-4 border-l-fr',
          bar: 'bg-fr',
          primaryBtn: 'bg-fr hover:bg-blue-700 text-white',
        }
      : {
          text: '双语热身',
          cls: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700',
          borderLeft: 'border-l-4 border-l-slate-700 dark:border-l-slate-300',
          bar: 'bg-slate-800 dark:bg-slate-200',
          primaryBtn: 'bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 text-white',
        };

  return (
    <article
      className={`bg-white dark:bg-slate-900 rounded-2xl border transition-all shadow-sm ${
        langBadge.borderLeft
      } ${
        isActiveTimer
          ? 'border-slate-400 dark:border-slate-500 ring-2 ring-slate-200 dark:ring-slate-700'
          : 'border-slate-200/80 dark:border-slate-800'
      }`}
    >
      <div className="p-4 sm:p-5 space-y-4">
        {/* Top Row: Meta + Auto Completion Status Pill (NO manual checkbox!) */}
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                {task.slot}
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${langBadge.cls}`}>
                {langBadge.text}
              </span>
              <span className="text-xs font-mono font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                {task.minutes} 分钟
              </span>
              {task.stageBadge && (
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 px-2 py-0.5 rounded-full">
                  {task.stageBadge}
                </span>
              )}
            </div>

            <h3 className="text-base sm:text-lg font-bold leading-snug text-slate-900 dark:text-slate-100">
              {task.title}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {task.description}
            </p>
          </div>

          {/* Automatic Completion Status Pill */}
          <div
            className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 shrink-0 ${
              isDone
                ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300'
                : quotaStatus.percent > 0
                ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300'
                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
            }`}
          >
            {isDone ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>已自动达成</span>
              </>
            ) : quotaStatus.percent > 0 ? (
              <>
                <Clock className="w-3.5 h-3.5" />
                <span>{quotaStatus.percent}%</span>
              </>
            ) : (
              <span>待学习</span>
            )}
          </div>
        </div>

        {/* Itemized Auto-Check Quota Progress */}
        <div className="rounded-xl bg-slate-50/90 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 p-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-slate-600 dark:text-slate-300">
              今日达标任务量（做完自动打勾）
            </span>
            <span className="font-mono font-bold text-slate-500 dark:text-slate-400">
              {quotaStatus.percent}%
            </span>
          </div>

          <div className="w-full h-1.5 rounded-full bg-slate-200/80 dark:bg-slate-700 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isDone ? 'bg-emerald-500' : langBadge.bar
              }`}
              style={{ width: `${quotaStatus.percent}%` }}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {quotaStatus.items.map((it) => (
              <span
                key={it.key}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1.5 border ${
                  it.done
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                    : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {it.done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                <span>
                  {it.label} {it.current}/{it.target}
                  {it.unit}
                </span>
              </span>
            ))}
          </div>

          {featuredVideo && (
            <div className="flex items-center gap-2 pt-1 text-[11px] text-slate-500 dark:text-slate-400 border-t border-slate-200/60 dark:border-slate-700/60">
              <Video className="w-3.5 h-3.5 text-jp shrink-0" />
              <span className="truncate">
                内嵌 B站精选（{featuredVideo.duration} · {featuredVideo.views}）：{featuredVideo.title}
              </span>
            </div>
          )}
        </div>

        {/* Bottom Action Row: Primary Enter Study Session + Compact Focus Timer */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => onEnterSession(task)}
            className={`min-h-[46px] flex-1 sm:flex-none sm:min-w-[190px] px-5 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 shadow-xs transition-colors ${langBadge.primaryBtn}`}
          >
            <PlayCircle className="w-4 h-4" />
            <span>{isDone ? '复习本模块内容' : quotaStatus.percent > 0 ? '继续本节学习' : '进入专属学习页'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onStartTimer(task)}
            className={`min-h-[46px] px-3.5 rounded-xl border text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
              isActiveTimer
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-transparent'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Timer className={`w-4 h-4 ${isTimerRunning ? 'animate-pulse' : ''}`} />
            <span>
              {isActiveTimer
                ? isTimerRunning
                  ? '计时中'
                  : '已暂停'
                : `开启 ${task.minutes}m 计时`}
            </span>
          </button>
        </div>
      </div>
    </article>
  );
}
