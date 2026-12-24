import React from 'react';
import { GitMerge, RefreshCw, Layers, BookMarked, CalendarCheck } from 'lucide-react';
import { Modal } from '../common/Modal';
import { computePayloadSummary } from '../../utils/mergeData';

export function SyncImportModal({ open, onClose, payload, sourceLabel = '同步数据', onConfirm }) {
  if (!open || !payload) return null;
  const summary = computePayloadSummary(payload);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`确认导入${sourceLabel}`}
      subtitle="请先核对下方数据摘要，再选择「智能合并」或「完全覆盖」"
      maxWidth="max-w-md"
    >
      <div className="space-y-4">
        {/* Summary Grid */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-xl bg-rose-50/80 dark:bg-rose-950/40 border border-rose-200/80 dark:border-rose-900/60 p-3">
            <div className="text-[11px] font-semibold text-jp">日语累计时长</div>
            <div className="text-xl font-black font-mono text-slate-900 dark:text-white mt-0.5">
              {summary.jpHours} <span className="text-xs font-normal text-slate-500">小时</span>
            </div>
          </div>

          <div className="rounded-xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-900/60 p-3">
            <div className="text-[11px] font-semibold text-fr">法语累计时长</div>
            <div className="text-xl font-black font-mono text-slate-900 dark:text-white mt-0.5">
              {summary.frHours} <span className="text-xs font-normal text-slate-500">小时</span>
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3 flex items-center justify-between">
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">SRS 词卡数</div>
              <div className="text-lg font-black font-mono text-slate-900 dark:text-white">
                {summary.cardCount}
              </div>
            </div>
            <Layers className="w-5 h-5 text-slate-400" />
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3 flex items-center justify-between">
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">错题本记录</div>
              <div className="text-lg font-black font-mono text-slate-900 dark:text-white">
                {summary.mistakeCount}
              </div>
            </div>
            <BookMarked className="w-5 h-5 text-slate-400" />
          </div>
        </div>

        <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 px-1">
          <CalendarCheck className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>包含 {summary.activeDays} 天学习记录，覆盖打卡、词卡进度、路线、错题、自定义资源与提醒配置。</span>
        </div>

        {/* Merge vs Overwrite */}
        <div className="space-y-2 pt-1">
          <button
            type="button"
            onClick={() => onConfirm('merge')}
            className="w-full min-h-[48px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm"
          >
            <GitMerge className="w-4 h-4" />
            <span>智能合并（按 updatedAt 保留两端最新 · 推荐）</span>
          </button>

          <button
            type="button"
            onClick={() => onConfirm('overwrite')}
            className="w-full min-h-[46px] px-4 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50/60 dark:bg-rose-950/40 text-jp dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            <span>完全覆盖本地数据</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[44px] rounded-xl text-xs font-medium text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            取消导入
          </button>
        </div>
      </div>
    </Modal>
  );
}
