import React, { useState, useEffect, useMemo } from 'react';
import { CheckCircle2, BookOpenCheck, Settings } from 'lucide-react';
import { previewRatingInterval } from '../../hooks/useSRS';
import { FlashcardItem } from './FlashcardItem';
import { ReportCardModal } from './ReportCardModal';

export function FlashcardsView({
  flashcards,
  srs,
  initialLangFilter = 'all',
  initialDeckMode = 'due',
  onTriggerPostStudyQuiz,
  onOpenDeckSettings,
  addToast,
}) {
  const [langFilter, setLangFilter] = useState(initialLangFilter);
  const [deckMode, setDeckMode] = useState(initialDeckMode); // 'due' | 'new' | 'leech' | 'reported'
  const [flipped, setFlipped] = useState(false);
  const [showFurigana, setShowFurigana] = useState(true);
  const [speechRate, setSpeechRate] = useState(1.0);
  const [reportingCard, setReportingCard] = useState(null);
  const [nowTs, setNowTs] = useState(() => Date.now());
  const [sessionReviewed, setSessionReviewed] = useState(0);
  const [sessionStep, setSessionStep] = useState(0);
  // Map<cardId, targetStep> so Option 1 ("更多例句 · 数词后重现") deterministically reappears after ~3 other cards
  const [reappearAtStep, setReappearAtStep] = useState({});
  const [recentWords, setRecentWords] = useState([]);

  useEffect(() => {
    setLangFilter(initialLangFilter);
  }, [initialLangFilter]);

  useEffect(() => {
    setDeckMode(initialDeckMode);
  }, [initialDeckMode]);

  useEffect(() => {
    const timer = setInterval(() => setNowTs(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  const queue = useMemo(() => {
    const base = srs.getFilteredQueue(langFilter, deckMode, nowTs);
    if (Object.keys(reappearAtStep).length === 0) return base;

    const readyRelearn = [];
    const regular = [];
    const waitingRelearn = [];

    base.forEach((card) => {
      const targetStep = reappearAtStep[card.id];
      if (targetStep === undefined) {
        regular.push(card);
      } else if (sessionStep >= targetStep) {
        readyRelearn.push(card);
      } else {
        waitingRelearn.push(card);
      }
    });

    waitingRelearn.sort((a, b) => (reappearAtStep[a.id] || 0) - (reappearAtStep[b.id] || 0));
    return [...readyRelearn, ...regular, ...waitingRelearn];
  }, [srs, langFilter, deckMode, nowTs, reappearAtStep, sessionStep]);

  const currentCard = queue[0] || null;

  useEffect(() => {
    setFlipped(false);
  }, [currentCard?.id]);

  const handleRate = (rating) => {
    if (!currentCard) return;
    const nextStep = sessionStep + 1;
    const isLastInQueue = queue.length === 1 && rating !== 'again';
    const nextWords = [
      currentCard.front,
      ...recentWords.filter((w) => w !== currentCard.front),
    ].slice(0, 10);
    setRecentWords(nextWords);

    if (rating === 'again') {
      // Reappear after 3 other cards with extra example sentences & usage unlocked
      setReappearAtStep((prev) => ({ ...prev, [currentCard.id]: nextStep + 3 }));
      addToast?.(`已为「${currentCard.front}」补充更多例句用法，将在 3 个单词后重现`, 'info', 2600);
    } else {
      setReappearAtStep((prev) => {
        if (!(currentCard.id in prev)) return prev;
        const copy = { ...prev };
        delete copy[currentCard.id];
        return copy;
      });
    }

    srs.reviewCard(currentCard.id, rating);
    setFlipped(false);
    setSessionStep(nextStep);
    const nextReviewed = sessionReviewed + 1;
    setSessionReviewed(nextReviewed);
    setNowTs(Date.now());

    if (isLastInQueue || nextReviewed === 15) {
      onTriggerPostStudyQuiz?.({
        title: `双语词卡复习（刚刷完 ${nextReviewed} 张）`,
        subtitle: '词卡背完了！要不要趁热做 5 道巩固选择题检验记忆？',
        lang: langFilter === 'all' ? 'both' : langFilter,
        recentWords: nextWords,
        geminiPrompt: `我刚刚背完以下双语词卡：${nextWords.join('、')}。请针对这些词和对应语法给我出 5 道巩固选择题，我答完后再批改解析！`,
      });
    }
  };

  // Keyboard shortcuts: Space to flip, 1-3 to rate when flipped
  useEffect(() => {
    if (reportingCard) return;
    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (!currentCard) return;

      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (flipped) {
        if (e.key === '1') handleRate('again');
        else if (e.key === '2') handleRate('good');
        else if (e.key === '3') handleRate('easy');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const deckModes = [
    { id: 'due', label: '待复习' },
    { id: 'new', label: '新词' },
    { id: 'leech', label: '顽固词' },
    ...(srs.stats.reportedCount > 0 || deckMode === 'reported'
      ? [{ id: 'reported', label: '已报错' }]
      : []),
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Minimalist Top Filter Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Language Filter */}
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

        {/* Deck Mode Pills */}
        <div className="inline-flex items-center gap-1 flex-wrap">
          {deckModes.map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => setDeckMode(mode.id)}
              className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold transition-colors ${
                deckMode === mode.id
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Flashcard Area */}
      {currentCard ? (
        <div className="space-y-4">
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

          {/* 3 Clean Rating Options (visible after flip) */}
          {flipped ? (
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => handleRate('again')}
                className="min-h-[60px] px-2 py-2.5 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-jp dark:text-rose-300 flex flex-col items-center justify-center text-center transition-all active:scale-98"
              >
                <span className="text-xs sm:text-sm font-bold leading-snug">更多例句用法</span>
                <span className="text-[11px] opacity-80 mt-0.5">数词后重现</span>
              </button>
              <button
                type="button"
                onClick={() => handleRate('good')}
                className="min-h-[60px] px-2 py-2.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 flex flex-col items-center justify-center text-center transition-all active:scale-98"
              >
                <span className="text-xs sm:text-sm font-bold leading-snug">已记住</span>
                <span className="text-[11px] opacity-80 mt-0.5">
                  {previewRatingInterval(currentCard, 'good')}
                </span>
              </button>
              <button
                type="button"
                onClick={() => handleRate('easy')}
                className="min-h-[60px] px-2 py-2.5 rounded-2xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-fr dark:text-blue-300 flex flex-col items-center justify-center text-center transition-all active:scale-98"
              >
                <span className="text-xs sm:text-sm font-bold leading-snug">很熟练</span>
                <span className="text-[11px] opacity-80 mt-0.5">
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
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 sm:p-12 text-center space-y-3 shadow-sm">
          <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {deckMode === 'leech' ? '太棒了！当前暂无顽固词' : '当前队列已全部刷完！'}
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            {deckMode === 'leech'
              ? '任意词卡累计重学达 3 次时会自动进入此处进行专项攻克。'
              : '已完成该条件下的全部待复习卡片，可以趁热做几道巩固题，或到「设置 → 双语词库管理」导入新词。'}
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-2">
            {onTriggerPostStudyQuiz && (
              <button
                type="button"
                onClick={() =>
                  onTriggerPostStudyQuiz({
                    title: '词卡通关巩固测验',
                    subtitle: '本轮词卡已全部清空！来做 5 道巩固题锁死记忆吧',
                    lang: langFilter === 'all' ? 'both' : langFilter,
                    recentWords,
                  })
                }
                className="min-h-[44px] px-4 rounded-xl bg-fr hover:bg-fr-dark text-white text-sm font-semibold inline-flex items-center gap-1.5 shadow-sm"
              >
                <BookOpenCheck className="w-4 h-4" />
                <span>做 5 道巩固题检验</span>
              </button>
            )}
            {deckMode !== 'due' && (
              <button
                type="button"
                onClick={() => setDeckMode('due')}
                className="min-h-[44px] px-4 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-semibold"
              >
                切回待复习
              </button>
            )}
            {onOpenDeckSettings && (
              <button
                type="button"
                onClick={onOpenDeckSettings}
                className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5"
              >
                <Settings className="w-4 h-4" />
                <span>管理词库 ({flashcards.length})</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Refined Subtle Counters Below the Card & Actions */}
      <div className="pt-1 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-xs font-sans font-medium tracking-wide text-slate-400 dark:text-slate-500">
        <span>待复习 {srs.stats.dueCount}</span>
        <span className="opacity-40">·</span>
        <span>新词 {srs.stats.newCount}</span>
        {srs.stats.leechCount > 0 && (
          <>
            <span className="opacity-40">·</span>
            <span>顽固词 {srs.stats.leechCount}</span>
          </>
        )}
        <span className="opacity-40">·</span>
        <span>
          已刷 {sessionReviewed} / 剩余 {queue.length}
        </span>

        {sessionReviewed >= 1 && onTriggerPostStudyQuiz && (
          <>
            <span className="opacity-40">·</span>
            <button
              type="button"
              onClick={() =>
                onTriggerPostStudyQuiz({
                  title: `词卡复习自测（已刷 ${sessionReviewed} 张）`,
                  subtitle: '检验刚刚背过的词条掌握度，答错可一键收入错题本',
                  lang: langFilter === 'all' ? 'both' : langFilter,
                  recentWords,
                  geminiPrompt: `我刚刚复习了这些双语词卡：${recentWords.join('、')}。请给我出 5 道巩固选择题检验掌握情况。`,
                })
              }
              className="text-xs font-semibold text-fr hover:underline inline-flex items-center gap-1"
            >
              <BookOpenCheck className="w-3.5 h-3.5" />
              <span>巩固测验</span>
            </button>
          </>
        )}
      </div>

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
