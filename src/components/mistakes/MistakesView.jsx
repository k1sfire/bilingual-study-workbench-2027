import React, { useState, useMemo } from 'react';
import {
  Plus,
  Layers,
  Sparkles,
  CheckCircle2,
  Clock,
  Trash2,
  BookMarked,
} from 'lucide-react';
import { launchGeminiWithPrompt } from '../../utils/storage';
import { MistakeModal } from './MistakeModal';

export function MistakesView({
  mistakes,
  onAddMistake,
  onUpdateMistake,
  onDeleteMistake,
  onConvertToCard,
  onTriggerMistakeDrill,
  addToast,
}) {
  const [langFilter, setLangFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'pending' | 'mastered'
  const [modalOpen, setModalOpen] = useState(false);

  const filtered = useMemo(() => {
    return mistakes.filter((m) => {
      if (langFilter !== 'all' && m.lang !== langFilter) return false;
      if (statusFilter !== 'all' && m.status !== statusFilter) return false;
      return true;
    });
  }, [mistakes, langFilter, statusFilter]);

  const handleGeminiDrill = (mistake) => {
    const langLabel = mistake.lang === 'jp' ? '日语（目标 JLPT N2）' : '法语（目标 DELF B1）';
    const prompt = `我在学习${langLabel}时整理了下面这条【${mistake.category}】错题：\n\n原句/错题：${mistake.sentence}\n正确解析：${mistake.analysis}\n\n请针对这个易错考点帮我举一反三出 3 道不同场景的强化练习题（选择题或填空题），等我回答后再给我逐题批改！`;
    if (onTriggerMistakeDrill) {
      onTriggerMistakeDrill({
        title: `错题举一反三 · ${mistake.category}`,
        subtitle: `针对「${mistake.sentence.slice(0, 32)}${mistake.sentence.length > 32 ? '…' : ''}」专项强化`,
        lang: mistake.lang,
        mistake,
        geminiPrompt: prompt,
      });
      return;
    }
    launchGeminiWithPrompt(prompt, addToast);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      {/* Compact Minimalist Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex rounded-xl bg-slate-200/70 dark:bg-slate-800/90 p-0.5">
            {[
              { id: 'all', label: '全部' },
              { id: 'jp', label: '日语' },
              { id: 'fr', label: '法语' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLangFilter(item.id)}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-all ${
                  langFilter === item.id
                    ? item.id === 'jp'
                      ? 'bg-jp text-white shadow-xs'
                      : item.id === 'fr'
                      ? 'bg-fr text-white shadow-xs'
                      : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-1">
            {[
              { id: 'all', label: '全部状态' },
              { id: 'pending', label: '待复习' },
              { id: 'mastered', label: '已掌握' },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStatusFilter(s.id)}
                className={`min-h-[36px] px-2.5 rounded-xl text-xs font-semibold transition-colors ${
                  statusFilter === s.id
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="min-h-[38px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>记一条</span>
        </button>
      </div>

      {/* Mistakes List */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center space-y-2">
          <BookMarked className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto" />
          <div className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            当前筛选条件下暂无错题记录
          </div>
          <p className="text-xs text-slate-400">
            课后巩固测验答错的题目可一键收入这里，也可点右上角「记一条」快速记录。
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((m) => {
            const isJp = m.lang === 'jp';
            const isMastered = m.status === 'mastered';
            return (
              <article
                key={m.id}
                className={`bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-3 border-l-4 ${
                  isJp ? 'border-l-jp' : 'border-l-fr'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white ${
                        isJp ? 'bg-jp' : 'bg-fr'
                      }`}
                    >
                      {isJp ? '日语' : '法语'}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] font-semibold">
                      {m.category}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateMistake(m.id, { status: isMastered ? 'pending' : 'mastered' })
                      }
                      className={`min-h-[32px] px-2.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 border ${
                        isMastered
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                          : 'bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {isMastered ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <Clock className="w-3.5 h-3.5" />
                      )}
                      <span>{isMastered ? '已掌握' : '待复习'}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteMistake(m.id)}
                    aria-label="删除错题"
                    className="min-h-[38px] min-w-[38px] rounded-xl text-slate-400 hover:text-jp hover:bg-rose-50 dark:hover:bg-rose-950/50 flex items-center justify-center"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-2">
                  <div
                    lang={isJp ? 'ja' : 'fr'}
                    className={`text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-relaxed ${
                      isJp ? 'font-jp' : ''
                    }`}
                  >
                    {m.sentence}
                  </div>
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800 p-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    <span className="font-semibold text-slate-800 dark:text-slate-100">解析：</span>
                    {m.analysis}
                  </div>
                </div>

                {/* Bidirectional Actions: -> SRS Card & -> Gemini */}
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => onConvertToCard(m)}
                    className={`min-h-[42px] flex-1 sm:flex-none px-4 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                      m.convertedToCard
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                        : 'bg-rose-50 dark:bg-rose-950/50 text-jp dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/50'
                    }`}
                  >
                    <Layers className="w-4 h-4" />
                    <span>{m.convertedToCard ? '已转词卡' : '一键转为 SRS 词卡'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleGeminiDrill(m)}
                    className="min-h-[42px] flex-1 sm:flex-none px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Sparkles className="w-4 h-4 text-fr" />
                    <span>举一反三出题</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <MistakeModal open={modalOpen} onClose={() => setModalOpen(false)} onSave={onAddMistake} />
    </div>
  );
}
