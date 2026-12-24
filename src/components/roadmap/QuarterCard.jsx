import React, { useState } from 'react';
import { ChevronDown, ChevronUp, CheckCircle2, Circle, Plus, Trash2 } from 'lucide-react';

export function QuarterCard({ quarter, onToggleItem, onAddItem, onDeleteItem }) {
  const [expanded, setExpanded] = useState(Boolean(quarter.defaultExpanded));
  const [adding, setAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newWeek, setNewWeek] = useState('');
  const [newLang, setNewLang] = useState('jp');

  const totalCount = quarter.items.length;
  const doneCount = quarter.items.filter((i) => i.done).length;
  const completionPct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddItem(quarter.id, {
      title: newTitle,
      week: newWeek || '自定义',
      lang: newLang,
    });
    setNewTitle('');
    setNewWeek('');
    setAdding(false);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
      {/* Header */}
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="w-full p-4 sm:p-5 text-left flex items-start justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
      >
        <div className="space-y-2 flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold">
              {quarter.quarter}
            </span>
            <span className="text-xs text-slate-400 font-medium">{quarter.period}</span>
            <span className="px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/60 text-jp dark:text-rose-300 text-[11px] font-semibold">
              日语：{quarter.jpTarget} ({quarter.jpHoursGoal}h)
            </span>
            <span className="px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-fr dark:text-blue-300 text-[11px] font-semibold">
              法语：{quarter.frTarget} ({quarter.frHoursGoal}h)
            </span>
          </div>

          <h3 className="text-base font-bold text-slate-900 dark:text-white">{quarter.title}</h3>

          <div className="flex items-center gap-3">
            <div className="flex-1 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden max-w-sm">
              <div
                className="h-full bg-gradient-to-r from-jp to-fr rounded-full transition-all duration-500"
                style={{ width: `${completionPct}%` }}
              />
            </div>
            <span className="text-xs font-mono font-semibold text-slate-600 dark:text-slate-300">
              {doneCount}/{totalCount} ({completionPct}%)
            </span>
          </div>
        </div>

        <div className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400">
          {expanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </div>
      </button>

      {/* Expanded Checklist */}
      {expanded && (
        <div className="px-4 sm:px-5 pb-5 pt-1 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
          {quarter.items.map((item) => (
            <div
              key={item.id}
              className={`group flex items-start justify-between gap-2 p-3 rounded-xl border transition-colors ${
                item.done
                  ? 'bg-slate-50/70 dark:bg-slate-950/40 border-slate-100 dark:border-slate-800/80'
                  : 'bg-white dark:bg-slate-900 border-slate-200/70 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <button
                type="button"
                onClick={() => onToggleItem(quarter.id, item.id)}
                className="flex items-start gap-2.5 text-left flex-1 min-h-[36px]"
              >
                {item.done ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-300 dark:text-slate-600 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-mono font-bold text-slate-400">
                      {item.week}
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        item.lang === 'jp'
                          ? 'bg-rose-50 dark:bg-rose-950/60 text-jp dark:text-rose-300'
                          : item.lang === 'fr'
                          ? 'bg-blue-50 dark:bg-blue-950/60 text-fr dark:text-blue-300'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {item.lang === 'jp' ? '日语' : item.lang === 'fr' ? '法语' : '双语'}
                    </span>
                  </div>
                  <div
                    className={`text-sm leading-snug ${
                      item.done
                        ? 'line-through text-slate-400 dark:text-slate-500'
                        : 'text-slate-800 dark:text-slate-100 font-medium'
                    }`}
                  >
                    {item.title}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onDeleteItem(quarter.id, item.id)}
                aria-label="删除节点"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-300 hover:text-jp hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}

          {/* Add custom task node */}
          {adding ? (
            <form
              onSubmit={handleAddSubmit}
              className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2.5"
            >
              <div className="flex flex-wrap gap-2">
                <select
                  value={newLang}
                  onChange={(e) => setNewLang(e.target.value)}
                  className="min-h-[42px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
                >
                  <option value="jp">日语</option>
                  <option value="fr">法语</option>
                  <option value="both">双语</option>
                </select>
                <input
                  type="text"
                  value={newWeek}
                  onChange={(e) => setNewWeek(e.target.value)}
                  placeholder="周期（如 W8）"
                  className="w-28 min-h-[42px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                />
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="输入新的里程碑或周任务内容…"
                  required
                  className="flex-1 min-w-[180px] min-h-[42px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAdding(false)}
                  className="min-h-[40px] px-3 rounded-xl text-xs font-medium text-slate-500 hover:bg-slate-200/60 dark:hover:bg-slate-700"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] px-4 rounded-xl bg-jp text-white text-xs font-semibold"
                >
                  添加节点
                </button>
              </div>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setAdding(true)}
              className="w-full min-h-[44px] rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white hover:border-slate-400 inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>在此季度新增周任务节点</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
