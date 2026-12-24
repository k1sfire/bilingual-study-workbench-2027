import React, { useState, useMemo } from 'react';
import {
  Plus,
  Upload,
  Search,
  Volume2,
  Flag,
  Trash2,
  AlertOctagon,
} from 'lucide-react';
import { speakText } from '../../utils/audio';
import { AddCardModal } from '../flashcards/AddCardModal';
import { BatchImportModal } from '../flashcards/BatchImportModal';
import { ReportCardModal } from '../flashcards/ReportCardModal';

export function DeckManagerPanel({ flashcards, srs, addToast }) {
  const [langFilter, setLangFilter] = useState('all'); // 'all' | 'jp' | 'fr' | 'leech' | 'reported'
  const [searchTerm, setSearchTerm] = useState('');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [reportingCard, setReportingCard] = useState(null);

  const filteredCards = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return flashcards.filter((c) => {
      if (langFilter === 'jp' && c.lang !== 'jp') return false;
      if (langFilter === 'fr' && c.lang !== 'fr') return false;
      if (langFilter === 'leech' && !(c.isLeech || (c.lapses || 0) >= 3)) return false;
      if (langFilter === 'reported' && !c.reported) return false;
      if (!q) return true;
      return (
        c.front.toLowerCase().includes(q) ||
        (c.reading || '').toLowerCase().includes(q) ||
        c.back.toLowerCase().includes(q)
      );
    });
  }, [flashcards, langFilter, searchTerm]);

  return (
    <section className="space-y-3.5">
      {/* Actions Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: `全部 (${srs.stats.total})` },
            { id: 'jp', label: `日语 (${srs.stats.jpCount})` },
            { id: 'fr', label: `法语 (${srs.stats.frCount})` },
            { id: 'leech', label: `顽固词 (${srs.stats.leechCount})` },
            { id: 'reported', label: `已报错 (${srs.stats.reportedCount})` },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setLangFilter(f.id)}
              className={`min-h-[34px] px-2.5 rounded-lg text-xs font-semibold border transition-colors ${
                langFilter === f.id
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="min-h-[40px] px-3.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold inline-flex items-center gap-1.5 hover:opacity-90"
          >
            <Plus className="w-4 h-4" />
            <span>新增词卡</span>
          </button>
          <button
            type="button"
            onClick={() => setBatchModalOpen(true)}
            className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5"
          >
            <Upload className="w-4 h-4" />
            <span>批量导入</span>
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="搜索词条、假名或中文释义…"
          className="w-full min-h-[42px] pl-10 pr-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
        />
      </div>

      {/* Card List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[50vh] overflow-y-auto pr-1">
        {filteredCards.length === 0 ? (
          <div className="sm:col-span-2 py-8 text-center text-xs text-slate-400">
            当前筛选条件下暂无词卡
          </div>
        ) : (
          filteredCards.map((card) => (
            <div
              key={card.id}
              className="rounded-xl border border-slate-200/80 dark:border-slate-800 p-3 flex items-start justify-between gap-2.5 bg-slate-50/40 dark:bg-slate-950/30"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      card.lang === 'jp' ? 'bg-jp' : 'bg-fr'
                    }`}
                  />
                  <span
                    lang={card.lang === 'jp' ? 'ja' : 'fr'}
                    className={`font-bold text-sm text-slate-900 dark:text-white ${
                      card.lang === 'jp' ? 'font-jp' : ''
                    }`}
                  >
                    {card.front}
                  </span>
                  {card.reading && (
                    <span
                      lang={card.lang === 'jp' ? 'ja' : 'fr'}
                      className={`text-xs text-slate-400 ${
                        card.lang === 'jp' ? 'font-jp' : 'font-ipa'
                      }`}
                    >
                      {card.reading}
                    </span>
                  )}
                  {(card.isLeech || (card.lapses || 0) >= 3) && (
                    <span className="px-1.5 py-0.5 rounded bg-rose-100 dark:bg-rose-950 text-jp text-[10px] font-bold inline-flex items-center gap-0.5">
                      <AlertOctagon className="w-3 h-3" />
                      顽固
                    </span>
                  )}
                  {card.reported && (
                    <span className="px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-[10px] font-bold inline-flex items-center gap-0.5">
                      <Flag className="w-3 h-3" />
                      报错
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300 truncate">{card.back}</div>
                <div className="text-[10px] text-slate-400 font-mono">
                  间隔 {card.interval || 0}天 · 复习 {card.repetitions || 0}次 · 忘 {card.lapses || 0}次
                </div>
              </div>

              <div className="flex items-center gap-0.5 shrink-0">
                <button
                  type="button"
                  onClick={() => speakText(card.front, card.lang, 1.0)}
                  aria-label="朗读"
                  className="min-h-[36px] min-w-[36px] rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setReportingCard(card)}
                  aria-label="报错或编辑词卡"
                  title="报错或编辑修正"
                  className={`min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center ${
                    card.reported
                      ? 'text-amber-600 bg-amber-50 dark:bg-amber-950/50'
                      : 'text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/50'
                  }`}
                >
                  <Flag className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => srs.deleteCard(card.id)}
                  aria-label="删除词卡"
                  className="min-h-[36px] min-w-[36px] rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/50 flex items-center justify-center text-slate-400 hover:text-jp"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <AddCardModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onAddCard={srs.addCard}
      />
      <BatchImportModal
        open={batchModalOpen}
        onClose={() => setBatchModalOpen(false)}
        onImport={srs.importBatchCards}
      />
      <ReportCardModal
        open={Boolean(reportingCard)}
        onClose={() => setReportingCard(null)}
        card={reportingCard}
        onReportCard={srs.reportCard}
        onClearReport={srs.clearCardReport}
        onUpdateCard={srs.updateCard}
        addToast={addToast}
      />
    </section>
  );
}
