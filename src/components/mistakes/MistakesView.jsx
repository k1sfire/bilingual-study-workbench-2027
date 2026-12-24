import React, { useState, useMemo } from 'react';
import {
  Plus,
  Layers,
  Sparkles,
  CheckCircle2,
  Clock,
  Edit3,
  Trash2,
  BookMarked,
} from 'lucide-react';
import { launchGeminiWithPrompt } from '../../utils/storage';
import { MistakeModal } from './MistakeModal';

const CATEGORIES = ['全部', '词汇', '语法', '动词变形', '听力', '阅读'];

export function MistakesView({
  mistakes,
  onAddMistake,
  onUpdateMistake,
  onDeleteMistake,
  onConvertToCard,
  addToast,
}) {
  const [langFilter, setLangFilter] = useState('all');
  const [catFilter, setCatFilter] = useState('全部');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const filtered = useMemo(() => {
    return mistakes.filter((m) => {
      if (langFilter !== 'all' && m.lang !== langFilter) return false;
      if (catFilter !== '全部' && m.category !== catFilter) return false;
      if (statusFilter !== 'all' && m.status !== statusFilter) return false;
      return true;
    });
  }, [mistakes, langFilter, catFilter, statusFilter]);

  const handleSave = (payload) => {
    if (editingItem) {
      onUpdateMistake(editingItem.id, payload);
      addToast('已更新错题记录', 'success');
    } else {
      onAddMistake(payload);
    }
    setEditingItem(null);
  };

  const handleGeminiDrill = (mistake) => {
    const langLabel = mistake.lang === 'jp' ? '日语（目标 JLPT N2）' : '法语（目标 DELF B1）';
    const prompt = `我在学习${langLabel}时整理了下面这条【${mistake.category}】错题：\n\n原句/错题：${mistake.sentence}\n正确解析：${mistake.analysis}\n\n请针对这个易错考点帮我举一反三出 3 道不同场景的强化练习题（选择题或填空题），等我回答后再给我逐题批改！`;
    launchGeminiWithPrompt(prompt, addToast);
  };

  return (
    <div className="space-y-4">
      {/* Header & Filter Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
            {[
              { id: 'all', label: `全部 (${mistakes.length})` },
              { id: 'jp', label: '日语' },
              { id: 'fr', label: '法语' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLangFilter(item.id)}
                className={`min-h-[40px] px-3.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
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

          <button
            type="button"
            onClick={() => {
              setEditingItem(null);
              setModalOpen(true);
            }}
            className="min-h-[44px] px-4 rounded-xl bg-jp hover:bg-jp-dark text-white text-sm font-semibold inline-flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>录入错题</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCatFilter(cat)}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors ${
                  catFilter === cat
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-1.5 text-xs">
            {[
              { id: 'all', label: '全部状态' },
              { id: 'pending', label: '待复习' },
              { id: 'mastered', label: '已掌握' },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStatusFilter(s.id)}
                className={`min-h-[36px] px-2.5 rounded-lg font-medium border ${
                  statusFilter === s.id
                    ? 'border-slate-900 dark:border-white text-slate-900 dark:text-white font-semibold'
                    : 'border-transparent text-slate-500'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Mistakes List */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center space-y-2">
          <BookMarked className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto" />
          <div className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            当前筛选条件下暂无错题记录
          </div>
          <p className="text-xs text-slate-400">
            点击右上角「录入错题」，或在视频学习抽屉中边看边记即可快速沉淀错题。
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

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingItem(m);
                        setModalOpen(true);
                      }}
                      aria-label="编辑错题"
                      className="min-h-[40px] min-w-[40px] rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteMistake(m.id)}
                      aria-label="删除错题"
                      className="min-h-[40px] min-w-[40px] rounded-xl text-slate-400 hover:text-jp hover:bg-rose-50 dark:hover:bg-rose-950/50 flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-relaxed">
                    {m.sentence}
                  </div>
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800 p-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    <span className="font-semibold text-slate-800 dark:text-slate-100">正确解析：</span>
                    {m.analysis}
                  </div>
                </div>

                {/* Bidirectional Actions: -> SRS Card & -> Gemini */}
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => onConvertToCard(m)}
                    className={`min-h-[44px] flex-1 sm:flex-none px-4 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                      m.convertedToCard
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                        : 'bg-rose-50 dark:bg-rose-950/50 text-jp dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/50'
                    }`}
                  >
                    <Layers className="w-4 h-4" />
                    <span>{m.convertedToCard ? '已转词卡（可再生成）' : '一键转为 SRS 词卡'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleGeminiDrill(m)}
                    className="min-h-[44px] flex-1 sm:flex-none px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Sparkles className="w-4 h-4 text-fr" />
                    <span>让 Gemini 举一反三出题</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <MistakeModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingItem(null);
        }}
        initialData={editingItem}
        onSave={handleSave}
      />
    </div>
  );
}
