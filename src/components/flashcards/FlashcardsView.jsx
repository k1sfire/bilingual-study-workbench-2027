import React, { useState, useEffect, useMemo } from 'react';
import { CheckCircle2, BookOpenCheck, Settings, Eye, EyeOff } from 'lucide-react';
import { previewRatingInterval } from '../../hooks/useSRS';
import { FlashcardItem } from './FlashcardItem';
import { ReportCardModal } from './ReportCardModal';

export function FlashcardsView({
  flashcards,
  srs,
  initialLangFilter = 'jp',
  initialDeckMode = 'due',
  onTriggerPostStudyQuiz,
  onOpenMnemonic,
  onOpenDeckSettings,
  addToast,
}) {
  const [langFilter, setLangFilter] = useState(
    initialLangFilter === 'fr' ? 'fr' : 'jp'
  );
  const [deckMode, setDeckMode] = useState(initialDeckMode); // 'due' | 'new' | 'leech' | 'reported'
  const [flipped, setFlipped] = useState(false);
  const [showFurigana, setShowFurigana] = useState(true);
  const [speechRate, setSpeechRate] = useState(1.0);
  const [reportingCard, setReportingCard] = useState(null);
  const [nowTs, setNowTs] = useState(() => Date.now());
  const [sessionReviewed, setSessionReviewed] = useState(0);
  const [sessionStep, setSessionStep] = useState(0);
  const [reappearAtStep, setReappearAtStep] = useState({});
  const [recentWords, setRecentWords] = useState([]);

  useEffect(() => {
    if (initialLangFilter === 'jp' || initialLangFilter === 'fr') {
      setLangFilter(initialLangFilter);
    }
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

  // Language-scoped subtle counters for the active tab (JP or FR)
  const langStats = useMemo(() => {
    const due = srs.getFilteredQueue(langFilter, 'due', nowTs).length;
    const fresh = srs.getFilteredQueue(langFilter, 'new', nowTs).length;
    const leech = srs.getFilteredQueue(langFilter, 'leech', nowTs).length;
    return { due, fresh, leech };
  }, [srs, langFilter, nowTs]);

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
        title: `${langFilter === 'jp' ? '日语' : '法语'}词卡复习（刚刷完 ${nextReviewed} 张）`,
        subtitle: '词卡背完了！要不要趁热做 5 道巩固选择题检验记忆？',
        lang: langFilter,
        recentWords: nextWords,
        geminiPrompt: `我刚刚背完以下词卡：${nextWords.join('、')}。请针对这些词和对应语法给我出 5 道巩固选择题，我答完后再批改解析！`,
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
    { id: 'leech', label: '顽固' },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-3.5">
      {/* Large Page-Level 2nd-Tier Language Switcher (日语 | 法语) */}
      <div
        role="tablist"
        aria-label="词卡语种切换"
        className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-slate-200/75 dark:bg-slate-800/90"
      >
        <button
          type="button"
          role="tab"
          aria-selected={langFilter === 'jp'}
          onClick={() => setLangFilter('jp')}
          className={`min-h-[46px] rounded-xl text-sm sm:text-base font-bold transition-all flex items-center justify-center gap-2 ${
            langFilter === 'jp'
              ? 'bg-jp text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <span>日语</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={langFilter === 'fr'}
          onClick={() => setLangFilter('fr')}
          className={`min-h-[46px] rounded-xl text-sm sm:text-base font-bold transition-all flex items-center justify-center gap-2 ${
            langFilter === 'fr'
              ? 'bg-fr text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <span>法语</span>
        </button>
      </div>

      {/* Single-Row Utility Strip: Deck Modes (Left) + Compact Furigana & Speed Controls (Right) */}
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1 min-w-0">
          {deckModes.map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => setDeckMode(mode.id)}
              className={`h-8 px-2.5 sm:px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                deckMode === mode.id
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>

        {/* Compact Furigana & Speech Rate neatly aligned on the right (fits 6.3" screens on 1 line) */}
        <div className="inline-flex items-center gap-1.5 shrink-0">
          {langFilter === 'jp' && (
            <button
              type="button"
              onClick={() => setShowFurigana((v) => !v)}
              title={showFurigana ? '点击隐藏假名注音' : '点击显示假名注音'}
              className={`h-7 px-2 rounded-lg border text-[11px] font-medium inline-flex items-center gap-1 whitespace-nowrap transition-colors ${
                showFurigana
                  ? 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-800/60 text-slate-400'
              }`}
            >
              {showFurigana ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
              <span>假名</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setSpeechRate((r) => (r === 1.0 ? 0.8 : 1.0))}
            title="切换朗读语速（0.8x 慢速 / 1.0x 常速）"
            className="h-7 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            {speechRate === 0.8 ? '0.8x' : '1.0x'}
          </button>
        </div>
      </div>

      {/* Main Flashcard Area */}
      {currentCard ? (
        <div className="space-y-3.5">
          <FlashcardItem
            card={currentCard}
            flipped={flipped}
            onFlip={() => setFlipped((f) => !f)}
            showFurigana={showFurigana}
            speechRate={speechRate}
            onReport={(c) => setReportingCard(c)}
            onOpenMnemonic={onOpenMnemonic}
            addToast={addToast}
          />

          {/* 3 Clean Rating Options (visible after flip) */}
          {flipped ? (
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleRate('again')}
                className="min-h-[56px] px-2 py-2 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-jp dark:text-rose-300 flex flex-col items-center justify-center text-center transition-all active:scale-98"
              >
                <span className="text-xs sm:text-sm font-bold leading-snug">更多例句用法</span>
                <span className="text-[11px] opacity-80 mt-0.5">数词后重现</span>
              </button>
              <button
                type="button"
                onClick={() => handleRate('good')}
                className="min-h-[56px] px-2 py-2 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 flex flex-col items-center justify-center text-center transition-all active:scale-98"
              >
                <span className="text-xs sm:text-sm font-bold leading-snug">已记住</span>
                <span className="text-[11px] opacity-80 mt-0.5">
                  {previewRatingInterval(currentCard, 'good')}
                </span>
              </button>
              <button
                type="button"
                onClick={() => handleRate('easy')}
                className="min-h-[56px] px-2 py-2 rounded-2xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-fr dark:text-blue-300 flex flex-col items-center justify-center text-center transition-all active:scale-98"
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
              className="w-full min-h-[50px] rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-bold shadow-sm hover:opacity-90 transition-opacity"
            >
              显示答案与例句
            </button>
          )}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-7 sm:p-10 text-center space-y-3 shadow-sm">
          <CheckCircle2 className="w-11 h-11 text-emerald-500 mx-auto" />
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            {deckMode === 'leech' ? '当前暂无顽固词' : '本组词卡已全部刷完！'}
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            {deckMode === 'leech'
              ? '任意词卡累计重学达 3 次时会自动进入此处进行专项攻克。'
              : '可以趁热做几道巩固题，或在「设置 → 词卡难度等级 / 词库管理」调整学习范围。'}
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-2">
            {onTriggerPostStudyQuiz && (
              <button
                type="button"
                onClick={() =>
                  onTriggerPostStudyQuiz({
                    title: `${langFilter === 'jp' ? '日语' : '法语'}词卡通关测验`,
                    subtitle: '本轮词卡已全部清空！来做 5 道巩固题锁死记忆吧',
                    lang: langFilter,
                    recentWords,
                  })
                }
                className="min-h-[42px] px-4 rounded-xl bg-fr hover:bg-fr-dark text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 shadow-sm"
              >
                <BookOpenCheck className="w-4 h-4" />
                <span>做 5 道巩固题</span>
              </button>
            )}
            {deckMode !== 'due' && (
              <button
                type="button"
                onClick={() => setDeckMode('due')}
                className="min-h-[42px] px-4 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs sm:text-sm font-semibold"
              >
                切回待复习
              </button>
            )}
            {onOpenDeckSettings && (
              <button
                type="button"
                onClick={onOpenDeckSettings}
                className="min-h-[42px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5"
              >
                <Settings className="w-4 h-4" />
                <span>管理词库 ({flashcards.length})</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Refined Subtle Counters Below the Card & Actions */}
      <div className="pt-0.5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs font-sans font-normal tracking-wide text-slate-400 dark:text-slate-500">
        <span>待复习 {langStats.due}</span>
        <span className="opacity-35">·</span>
        <span>新词 {langStats.fresh}</span>
        {langStats.leech > 0 && (
          <>
            <span className="opacity-35">·</span>
            <span>顽固 {langStats.leech}</span>
          </>
        )}
        <span className="opacity-35">·</span>
        <span>
          已刷 {sessionReviewed} / 剩余 {queue.length}
        </span>

        {sessionReviewed >= 1 && onTriggerPostStudyQuiz && (
          <>
            <span className="opacity-35">·</span>
            <button
              type="button"
              onClick={() =>
                onTriggerPostStudyQuiz({
                  title: `${langFilter === 'jp' ? '日语' : '法语'}词卡复习自测`,
                  subtitle: '检验刚刚背过的词条掌握度，答错可一键收入错题本',
                  lang: langFilter,
                  recentWords,
                  geminiPrompt: `我刚刚复习了这些词卡：${recentWords.join('、')}。请给我出 5 道巩固选择题检验掌握情况。`,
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
