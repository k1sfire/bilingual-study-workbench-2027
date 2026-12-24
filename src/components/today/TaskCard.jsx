import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Timer,
  ExternalLink,
  PlayCircle,
  Plus,
  Trash2,
  ArrowRightCircle,
} from 'lucide-react';
import { isEmbeddableVideoUrl } from '../../utils/youtube';
import { Modal } from '../common/Modal';

export function TaskCard({
  task,
  resources,
  isDone,
  isActiveTimer,
  isTimerRunning = false,
  onToggleDone,
  onStartTimer,
  onOpenVideo,
  onNavigateInternal,
  onAddResource,
  onRemoveResource,
}) {
  const [addResOpen, setAddResOpen] = useState(false);
  const [resLabel, setResLabel] = useState('');
  const [resUrl, setResUrl] = useState('');

  const langBadge =
    task.lang === 'jp'
      ? {
          text: '日语主攻',
          cls: 'bg-rose-50 dark:bg-rose-950/60 text-jp dark:text-rose-300 border-rose-200 dark:border-rose-800',
          borderLeft: 'border-l-4 border-l-jp',
        }
      : task.lang === 'fr'
      ? {
          text: '法语保底',
          cls: 'bg-blue-50 dark:bg-blue-950/60 text-fr dark:text-blue-300 border-blue-200 dark:border-blue-800',
          borderLeft: 'border-l-4 border-l-fr',
        }
      : {
          text: '双语热身',
          cls: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700',
          borderLeft: 'border-l-4 border-l-slate-700 dark:border-l-slate-300',
        };

  const handleResourceClick = (res) => {
    if (res.url.startsWith('#internal:')) {
      onNavigateInternal(res.url.replace('#internal:', ''));
      return;
    }
    if (res.type === 'youtube' || isEmbeddableVideoUrl(res.url)) {
      onOpenVideo(res, task.lang);
      return;
    }
    window.open(res.url, '_blank', 'noopener,noreferrer');
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!resUrl.trim()) return;
    onAddResource(task.id, resLabel, resUrl);
    setResLabel('');
    setResUrl('');
    setAddResOpen(false);
  };

  return (
    <article
      className={`bg-white dark:bg-slate-900 rounded-2xl border transition-all shadow-sm ${
        langBadge.borderLeft
      } ${
        isActiveTimer
          ? 'border-slate-400 dark:border-slate-500 ring-2 ring-slate-200 dark:ring-slate-700'
          : 'border-slate-200/80 dark:border-slate-800'
      } ${isDone ? 'opacity-90' : ''}`}
    >
      <div className="p-4 sm:p-5 space-y-4">
        {/* Top Row: Slot, Lang, Minutes, Check */}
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

            <h3
              className={`text-base sm:text-lg font-bold leading-snug ${
                isDone
                  ? 'line-through text-slate-400 dark:text-slate-500'
                  : 'text-slate-900 dark:text-slate-100'
              }`}
            >
              {task.title}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {task.description}
            </p>
            {task.studyMethod && (
              <div className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 rounded-xl px-3 py-1.5">
                {task.studyMethod}
              </div>
            )}
          </div>

          {/* Action 1: Check complete */}
          <button
            type="button"
            onClick={() => onToggleDone(task)}
            aria-label={isDone ? '取消勾选完成' : '勾选完成该时段'}
            className={`min-h-[44px] min-w-[44px] px-3 rounded-xl border font-semibold text-xs inline-flex items-center justify-center gap-1.5 shrink-0 transition-all ${
              isDone
                ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300'
                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-400 hover:text-emerald-600'
            }`}
          >
            {isDone ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
            <span className="hidden sm:inline">{isDone ? '已完成' : '打卡'}</span>
          </button>
        </div>

        {/* Action 3: Learning Resource Direct Links + Custom Add/Delete */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">
              学习资源直达（YouTube / B站支持内嵌播放）
            </span>
            <button
              type="button"
              onClick={() => setAddResOpen(true)}
              className="min-h-[32px] px-2 rounded-lg text-[11px] font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>添加资源</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {resources.map((res) => {
              const isInternal = res.url.startsWith('#internal:');
              const isVideo = !isInternal && (res.type === 'youtube' || isEmbeddableVideoUrl(res.url));

              return (
                <div
                  key={res.id}
                  className="inline-flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/70 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => handleResourceClick(res)}
                    className="min-h-[44px] px-3 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/80 inline-flex items-center gap-1.5 transition-colors"
                  >
                    {isInternal ? (
                      <ArrowRightCircle className="w-3.5 h-3.5 text-jp shrink-0" />
                    ) : isVideo ? (
                      <PlayCircle className="w-3.5 h-3.5 text-jp shrink-0" />
                    ) : (
                      <ExternalLink className="w-3.5 h-3.5 text-fr shrink-0" />
                    )}
                    <span>{res.label}</span>
                  </button>
                  {!res.builtIn && (
                    <button
                      type="button"
                      onClick={() => onRemoveResource(task.id, res.id)}
                      aria-label={`删除资源 ${res.label}`}
                      className="min-h-[44px] px-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 border-l border-slate-200 dark:border-slate-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Action Row: Action 2 (Focus Timer) */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={() => onStartTimer(task)}
            className={`min-h-[44px] w-full sm:w-auto px-4 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
              isActiveTimer
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                : task.lang === 'fr'
                ? 'bg-blue-50 dark:bg-blue-950/60 text-fr dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/60'
                : 'bg-rose-50 dark:bg-rose-950/60 text-jp dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/60'
            }`}
          >
            <Timer className={`w-4 h-4 ${isTimerRunning ? 'animate-pulse' : ''}`} />
            <span>
              {isActiveTimer
                ? isTimerRunning
                  ? '计时进行中（点击暂停）'
                  : '计时已暂停（点击继续）'
                : `启动 ${task.minutes}m 专注计时`}
            </span>
          </button>
        </div>
      </div>

      {/* Add Custom Resource Modal */}
      <Modal
        open={addResOpen}
        onClose={() => setAddResOpen(false)}
        title={`添加自定义学习资源 · ${task.slot}`}
        subtitle="支持网页链接、B站网课视频（BV号）或 YouTube 单集视频（可应用内直接内嵌播放）"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleAddSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              资源名称
            </label>
            <input
              type="text"
              value={resLabel}
              onChange={(e) => setResLabel(e.target.value)}
              placeholder="例如：大家的日语第5课 B站精讲 / Easy French #120"
              required
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-jp"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              网页或视频 URL
            </label>
            <input
              type="url"
              value={resUrl}
              onChange={(e) => setResUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=... 或 https://www.bilibili.com/video/BV..."
              required
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-jp"
            />
          </div>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setAddResOpen(false)}
              className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-300"
            >
              取消
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-xl bg-jp hover:bg-jp-dark text-white text-sm font-semibold"
            >
              确认添加
            </button>
          </div>
        </form>
      </Modal>
    </article>
  );
}
