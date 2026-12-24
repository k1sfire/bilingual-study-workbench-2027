import React from 'react';
import { Volume2, RotateCw, AlertOctagon, Sparkles, Flag, BookOpen } from 'lucide-react';
import { speakText } from '../../utils/audio';
import { launchGeminiWithPrompt } from '../../utils/storage';
import { getExtraUsageForCard } from '../../data/extraCardExamples';

export function FlashcardItem({
  card,
  flipped,
  onFlip,
  showFurigana,
  speechRate,
  onReport,
  onOpenMnemonic,
  addToast,
}) {
  const isJp = card.lang === 'jp';
  const isLeech = Boolean(card.isLeech) || (card.lapses || 0) >= 3;
  const isReported = Boolean(card.reported);
  const showMoreUsage = Boolean(card.showExtraUsage) || (card.lapses || 0) > 0;
  const extraUsage = showMoreUsage ? getExtraUsageForCard(card) : null;

  const handleSpeak = (e, text) => {
    e.stopPropagation();
    const res = speakText(text, card.lang, speechRate, {
      onError: (msg) => addToast?.(msg, 'warning'),
    });
    if (!res.ok && res.reason) {
      addToast?.(res.reason, 'warning');
    }
  };

  const handleAskGeminiMnemonic = (e) => {
    e.stopPropagation();
    if (onOpenMnemonic) {
      onOpenMnemonic(card);
      return;
    }
    const langLabel = isJp ? '日语' : '法语';
    const prompt = `我在背诵${langLabel}词卡时总是忘记这个词：「${card.front}」（读音：${
      card.reading || '无'
    }，释义：${card.back}）。请用生动有趣的谐音联想、词源拆解或日常生活对话场景帮我彻底记住它，并给我2道小测验巩固！`;
    launchGeminiWithPrompt(prompt, addToast);
  };

  return (
    <div
      className="perspective-1000 w-full cursor-pointer select-none"
      onClick={onFlip}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter') onFlip();
      }}
      aria-label="点击翻转词卡查看释义"
    >
      <div
        className={`relative w-full min-h-[310px] sm:min-h-[350px] transition-transform duration-500 transform-style-3d ${
          flipped ? 'rotate-y-180' : ''
        }`}
      >
        {/* FRONT FACE (Ultra-clean: no level/POS clutter) */}
        <div
          className={`absolute inset-0 backface-hidden rounded-3xl bg-white dark:bg-slate-900 border-2 shadow-sm p-5 sm:p-8 flex flex-col items-center justify-between text-center ${
            isJp
              ? 'border-rose-200/90 dark:border-rose-900/60'
              : 'border-blue-200/90 dark:border-blue-900/60'
          }`}
        >
          <div className="h-5 flex items-center justify-center gap-2">
            {isLeech ? (
              <span className="px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/70 text-jp dark:text-rose-300 text-[11px] font-semibold inline-flex items-center gap-1">
                <AlertOctagon className="w-3 h-3" />
                <span>顽固词</span>
              </span>
            ) : (
              <span className="text-[11px] font-medium text-slate-400">
                点击翻面
              </span>
            )}
          </div>

          <div className="space-y-3 my-auto py-3">
            {card.reading && (!isJp || showFurigana) && (
              <div
                lang={isJp ? 'ja' : 'fr'}
                className={`text-sm sm:text-base font-medium text-slate-500 dark:text-slate-400 ${
                  isJp ? 'font-jp' : 'font-ipa'
                }`}
              >
                {card.reading}
              </div>
            )}
            <div
              lang={isJp ? 'ja' : 'fr'}
              className={`text-3xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-white break-words ${
                isJp ? 'font-jp' : ''
              }`}
            >
              {card.front}
            </div>

            <div className="pt-2 flex items-center justify-center">
              <button
                type="button"
                onClick={(e) => handleSpeak(e, card.front)}
                className={`min-h-[42px] px-4 rounded-full text-xs sm:text-sm font-semibold text-white inline-flex items-center gap-1.5 shadow-sm transition-transform active:scale-95 ${
                  isJp ? 'bg-jp hover:bg-jp-dark' : 'bg-fr hover:bg-fr-dark'
                }`}
              >
                <Volume2 className="w-4 h-4" />
                <span>朗读</span>
              </button>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
            <RotateCw className="w-3 h-3" />
            <span>翻转查看释义、词性与例句</span>
          </div>
        </div>

        {/* BACK FACE (Shows POS explanation, meaning, examples & single bottom report button) */}
        <div
          className={`absolute inset-0 backface-hidden rotate-y-180 rounded-3xl bg-white dark:bg-slate-900 border-2 shadow-sm p-4 sm:p-6 flex flex-col justify-between overflow-y-auto ${
            isJp
              ? 'border-jp/60 dark:border-rose-800'
              : 'border-fr/60 dark:border-blue-800'
          }`}
        >
          <div className="space-y-3.5">
            {/* Word Header + POS (only shown on flipped back) + Meaning */}
            <div className="flex items-start justify-between gap-2.5 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    lang={isJp ? 'ja' : 'fr'}
                    className={`text-xl sm:text-2xl font-black text-slate-900 dark:text-white ${
                      isJp ? 'font-jp' : ''
                    }`}
                  >
                    {card.front}
                  </span>
                  {card.reading && (
                    <span
                      lang={isJp ? 'ja' : 'fr'}
                      className={`text-xs sm:text-sm text-slate-500 dark:text-slate-400 ${
                        isJp ? 'font-jp' : 'font-ipa'
                      }`}
                    >
                      {card.reading}
                    </span>
                  )}
                  {card.pos && (
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                      {card.pos}
                    </span>
                  )}
                </div>
                <div
                  className={`text-base sm:text-lg font-bold mt-1 ${
                    isJp ? 'text-jp dark:text-rose-400' : 'text-fr dark:text-blue-400'
                  }`}
                >
                  {card.back}
                </div>
              </div>

              <button
                type="button"
                onClick={(e) => handleSpeak(e, card.front)}
                aria-label="朗读词条"
                className="min-h-[40px] min-w-[40px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 shrink-0"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>

            {/* Example Sentence */}
            {card.example && (
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-100 dark:border-slate-800 p-3 space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <p
                    lang={isJp ? 'ja' : 'fr'}
                    className={`text-sm sm:text-base font-medium text-slate-800 dark:text-slate-100 leading-relaxed ${
                      isJp ? 'font-jp' : ''
                    }`}
                  >
                    {card.example}
                  </p>
                  <button
                    type="button"
                    onClick={(e) => handleSpeak(e, card.example)}
                    title="朗读例句"
                    className="min-h-[34px] min-w-[34px] rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0 hover:text-jp"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                {card.exampleZh && (
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                    {card.exampleZh}
                  </p>
                )}
              </div>
            )}

            {/* Grammar / Conjugation Tip */}
            {card.tip && (
              <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/50 px-3 py-2 text-xs sm:text-sm text-amber-900 dark:text-amber-200 leading-relaxed">
                <span className="font-bold">💡 提示：</span>
                {card.tip}
              </div>
            )}

            {/* Extra Examples & Practical Usage */}
            {extraUsage && (
              <div className="rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/60 px-3 py-2.5 space-y-1.5 text-xs sm:text-sm">
                <div className="font-bold text-fr dark:text-blue-300 inline-flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>更多例句与实战用法</span>
                </div>
                {extraUsage.sentence && extraUsage.sentence !== card.example && (
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <p
                        lang={isJp ? 'ja' : 'fr'}
                        className={`font-medium text-slate-800 dark:text-slate-100 leading-relaxed ${
                          isJp ? 'font-jp' : ''
                        }`}
                      >
                        {extraUsage.sentence}
                      </p>
                      {extraUsage.zh && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {extraUsage.zh}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleSpeak(e, extraUsage.sentence)}
                      title="朗读补充例句"
                      className="min-h-[32px] min-w-[32px] rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0 hover:text-fr"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
                {extraUsage.usage && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {extraUsage.usage}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Single Bottom Action Bar (Report + Gemini Mnemonic) */}
          <div className="pt-3 mt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onReport?.(card);
              }}
              className={`min-h-[36px] px-2.5 rounded-xl text-xs font-medium inline-flex items-center gap-1 transition-colors border ${
                isReported
                  ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-amber-400 hover:text-amber-600'
              }`}
            >
              <Flag className="w-3.5 h-3.5" />
              <span>{isReported ? '已报错' : '报错/修正'}</span>
            </button>

            <button
              type="button"
              onClick={handleAskGeminiMnemonic}
              className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                isLeech
                  ? 'bg-jp text-white hover:bg-jp-dark shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI 谐音助记</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
