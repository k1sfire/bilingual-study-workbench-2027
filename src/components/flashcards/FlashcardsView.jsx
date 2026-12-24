import React, { useState, useEffect, useMemo } from 'react';
import {
  Plus,
  Upload,
  List,
  Layers,
  CheckCircle2,
  Trash2,
  Volume2,
  AlertOctagon,
  Search,
  Flag,
} from 'lucide-react';
import { previewRatingInterval } from '../../hooks/useSRS';
import { speakText } from '../../utils/audio';
import { FlashcardItem } from './FlashcardItem';
import { AddCardModal } from './AddCardModal';
import { BatchImportModal } from './BatchImportModal';
import { ReportCardModal } from './ReportCardModal';

export function FlashcardsView({
  flashcards,
  srs,
  initialLangFilter = 'all',
  initialDeckMode = 'due',
  addToast,
}) {
  const [langFilter, setLangFilter] = useState(initialLangFilter);
  const [deckMode, setDeckMode] = useState(initialDeckMode); // 'due' | 'new' | 'leech'
  const [viewMode, setViewMode] = useState('study'); // 'study' | 'browse'
  const [flipped, setFlipped] = useState(false);
  const [showFurigana, setShowFurigana] = useState(true);
  const [speechRate, setSpeechRate] = useState(1.0);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [reportingCard, setReportingCard] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [nowTs, setNowTs] = useState(() => Date.now());
  const [sessionReviewed, setSessionReviewed] = useState(0);

  // Sync external navigation preset (e.g. clicking "攻克顽固词卡" or "复习法语词卡")
  useEffect(() => {
    setLangFilter(initialLangFilter);
  }, [initialLangFilter]);

  useEffect(() => {
    setDeckMode(initialDeckMode);
  }, [initialDeckMode]);

  // Periodically refresh timestamp so "忘记 (1分钟后重现)" cards pop back into queue
  useEffect(() => {
    const timer = setInterval(() => setNowTs(Date.now()), 15000);
    return () => clearInterval(timer);
  }, []);

  const queue = useMemo(
    () => srs.getFilteredQueue(langFilter, deckMode, nowTs),
    [srs, langFilter, deckMode, nowTs]
  );

  const currentCard = queue[0] || null;

  // Reset flip state whenever top card changes
  useEffect(() => {
    setFlipped(false);
  }, [currentCard?.id]);

  const handleRate = (rating) => {
    if (!currentCard) return;
    srs.reviewCard(currentCard.id, rating);
    setFlipped(false);
    setSessionReviewed((n) => n + 1);
    setNowTs(Date.now());
  };

  // Keyboard shortcuts: Space to flip, 1-4 to rate when flipped
  useEffect(() => {
    if (viewMode !== 'study' || addModalOpen || batchModalOpen || reportingCard) return;
    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (!currentCard) return;

      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (flipped) {
        if (e.key === '1') handleRate('again');
        else if (e.key === '2') handleRate('hard');
        else if (e.key === '3') handleRate('good');
        else if (e.key === '4') handleRate('easy');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const browsedCards = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return flashcards.filter((c) => {
      if (langFilter !== 'all' && c.lang !== langFilter) return false;
      if (deckMode === 'leech' && !(c.isLeech || (c.lapses || 0) >= 3)) return false;
      if (deckMode === 'reported' && !c.reported) return false;
      if (!q) return true;
      return (
        c.front.toLowerCase().includes(q) ||
        (c.reading || '').toLowerCase().includes(q) ||
        c.back.toLowerCase().includes(q)
      );
    });
  }, [flashcards, langFilter, deckMode, searchTerm]);

  return (
    <div className="space-y-4">
      {/* Top Filter & Action Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Language Filter */}
          <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
            {[
              { id: 'all', label: `全部 (${srs.stats.total})` },
              { id: 'jp', label: `日语 (${srs.stats.jpCount})` },
              { id: 'fr', label: `法语 (${srs.stats.frCount})` },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLangFilter(item.id)}
                className={`min-h-[40px] px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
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

          {/* Add / Batch Import / Browse Toggle */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="min-h-[44px] px-3.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 hover:opacity-90"
            >
              <Plus className="w-4 h-4" />
              <span>新增词卡</span>
            </button>
            <button
              type="button"
              onClick={() => setBatchModalOpen(true)}
              className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5"
            >
              <Upload className="w-4 h-4" />
              <span>批量导入</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode((m) => (m === 'study' ? 'browse' : 'study'))}
              className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5"
            >
              {viewMode === 'study' ? <List className="w-4 h-4" /> : <Layers className="w-4 h-4" />}
              <span>{viewMode === 'study' ? '词库管理' : '返回刷卡'}</span>
            </button>
          </div>
        </div>

        {/* Deck Mode Selector */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'due', label: '今日待复习', count: srs.stats.dueCount },
              { id: 'new', label: '学习新词', count: srs.stats.newCount },
              { id: 'leech', label: '顽固词专项攻克', count: srs.stats.leechCount, danger: true },
              { id: 'reported', label: '已报错', count: srs.stats.reportedCount, warn: true },
            ].map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => {
                  setDeckMode(mode.id);
                  setViewMode('study');
                }}
                className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 transition-colors ${
                  deckMode === mode.id
                    ? mode.danger
                      ? 'bg-rose-50 dark:bg-rose-950/60 border-jp text-jp dark:text-rose-300'
                      : mode.warn
                      ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-400 text-amber-700 dark:text-amber-300'
                      : 'bg-slate-900 dark:bg-slate-100 border-slate-900 dark:border-slate-100 text-white dark:text-slate-900'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <span>{mode.label}</span>
                <span className="px-1.5 py-0.5 rounded-full bg-black/10 dark:bg-white/15 text-[10px]">
                  {mode.count}
                </span>
              </button>
            ))}
          </div>

          <div className="text-xs text-slate-500 dark:text-slate-400">
            本次已刷 <strong className="text-slate-900 dark:text-white">{sessionReviewed}</strong> 张 ·
            当前队列剩余 <strong className="text-jp">{queue.length}</strong> 张
          </div>
        </div>
      </div>

      {/* Main Content: Study Mode vs Browse Mode */}
      {viewMode === 'study' ? (
        <div className="max-w-2xl mx-auto space-y-4">
          {currentCard ? (
            <>
              <FlashcardItem
                card={currentCard}
                flipped={flipped}
                onFlip={() => setFlipped((f) => !f)}
                showFurigana={showFurigana}
                onToggleFurigana={() => setShowFurigana((v) => !v)}
                speechRate={speechRate}
                onToggleSpeechRate={() => setSpeechRate((r) => (r === 1.0 ? 0.8 : 1.0))}
                onReport={(c) => setReportingCard(c)}
                addToast={addToast}
              />

              {/* Rating Buttons (visible after flip) */}
              {flipped ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleRate('again')}
                    className="min-h-[56px] p-2.5 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-jp dark:text-rose-300 flex flex-col items-center justify-center transition-all active:scale-98"
                  >
                    <span className="text-sm font-bold">1. 忘记</span>
                    <span className="text-[11px] opacity-80">1 分钟后重现</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRate('hard')}
                    className="min-h-[56px] p-2.5 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-900/50 text-amber-700 dark:text-amber-300 flex flex-col items-center justify-center transition-all active:scale-98"
                  >
                    <span className="text-sm font-bold">2. 困难</span>
                    <span className="text-[11px] opacity-80">
                      {previewRatingInterval(currentCard, 'hard')}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRate('good')}
                    className="min-h-[56px] p-2.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 flex flex-col items-center justify-center transition-all active:scale-98"
                  >
                    <span className="text-sm font-bold">3. 掌握</span>
                    <span className="text-[11px] opacity-80">
                      {previewRatingInterval(currentCard, 'good')}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRate('easy')}
                    className="min-h-[56px] p-2.5 rounded-2xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-fr dark:text-blue-300 flex flex-col items-center justify-center transition-all active:scale-98"
                  >
                    <span className="text-sm font-bold">4. 简单</span>
                    <span className="text-[11px] opacity-80">
                      {previewRatingInterval(currentCard, 'easy')}
                    </span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setFlipped(true)}
                  className="w-full min-h-[52px] rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-bold shadow-sm hover:opacity-90 transition-opacity"
                >
                  显示答案与例句（空格键）
                </button>
              )}
            </>
          ) : (
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 sm:p-12 text-center space-y-3 shadow-sm">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {deckMode === 'leech'
                  ? '太棒了！当前暂无顽固词'
                  : '当前队列已全部刷完！'}
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                {deckMode === 'leech'
                  ? '任意词卡累计点「忘记」达 3 次时会自动进入此处进行专项攻克。'
                  : '你已完成该筛选条件下的全部待复习卡片。可以切换语种、进入「词库管理」预览全量词卡，或批量导入新词。'}
              </p>
              <div className="pt-2 flex flex-wrap justify-center gap-2">
                {deckMode !== 'due' && (
                  <button
                    type="button"
                    onClick={() => setDeckMode('due')}
                    className="min-h-[44px] px-4 rounded-xl bg-jp text-white text-sm font-semibold"
                  >
                    切回今日待复习
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setViewMode('browse')}
                  className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200"
                >
                  浏览全部 {flashcards.length} 张词卡
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Browse & Manage Deck */
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="搜索词条、假名或中文释义…"
              className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-jp"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto pr-1">
            {browsedCards.map((card) => (
              <div
                key={card.id}
                className="rounded-xl border border-slate-200/80 dark:border-slate-800 p-3.5 flex items-start justify-between gap-3 hover:border-slate-300 dark:hover:border-slate-700"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`w-2 h-2 rounded-full ${card.lang === 'jp' ? 'bg-jp' : 'bg-fr'}`}
                    />
                    <span
                      lang={card.lang === 'jp' ? 'ja' : 'fr'}
                      className={`font-bold text-slate-900 dark:text-white ${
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
                        顽固词
                      </span>
                    )}
                    {card.reported && (
                      <span className="px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-[10px] font-bold inline-flex items-center gap-0.5">
                        <Flag className="w-3 h-3" />
                        已报错
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300">{card.back}</div>
                  <div className="text-[11px] text-slate-400 font-mono">
                    间隔 {card.interval || 0}天 · 掌握 {card.repetitions || 0}次 · 忘记{' '}
                    {card.lapses || 0}次
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => speakText(card.front, card.lang, speechRate)}
                    aria-label="朗读"
                    className="min-h-[40px] min-w-[40px] rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setReportingCard(card)}
                    aria-label="报错或编辑词卡"
                    title="报错或编辑修正"
                    className={`min-h-[40px] min-w-[40px] rounded-lg flex items-center justify-center ${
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
                    className="min-h-[40px] min-w-[40px] rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/50 flex items-center justify-center text-slate-400 hover:text-jp"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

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
    </div>
  );
}
