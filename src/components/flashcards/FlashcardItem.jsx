import React from 'react';
import { Volume2, Eye, EyeOff, RotateCw, AlertOctagon, Sparkles, Flag, BookOpen } from 'lucide-react';
import { speakText } from '../../utils/audio';
import { launchGeminiWithPrompt } from '../../utils/storage';
import { getExtraUsageForCard } from '../../data/extraCardExamples';

export function FlashcardItem({
  card,
  flipped,
  onFlip,
  showFurigana,
  onToggleFurigana,
  speechRate,
  onToggleSpeechRate,
  onReport,
  addToast,
}) {
  const isJp = card.lang === 'jp';
  const isLeech = Boolean(card.isLeech) || (card.lapses || 0) >= 3;
  const isReported = Boolean(card.reported);
  const showMoreUsage = Boolean(card.showExtraUsage) || (card.lapses || 0) > 0;
  const extraUsage = showMoreUsage ? getExtraUsageForCard(card) : null;

  const handleSpeak = (e, text) => {
    e.stopPropagation();
    const res = speakText(text, card.lang, speechRate);
    if (!res.ok) {
      addToast?.(res.reason, 'warning');
    }
  };

  const handleAskGeminiMnemonic = (e) => {
    e.stopPropagation();
    const langLabel = isJp ? '日语' : '法语';
    const prompt = `我在背诵${langLabel}词卡时总是忘记这个顽固词：「${card.front}」（读音：${
      card.reading || '无'
    }，释义：${card.back}）。请用生动有趣的谐音联想、词源拆解或日常生活对话场景帮我彻底记住它，并给我2道小测验巩固！`;
    launchGeminiWithPrompt(prompt, addToast);
  };

  return (
    <div className="space-y-3">
      {/* Audio & Furigana Quick Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span
            className={`px-2.5 py-1 rounded-full font-bold text-white ${
              isJp ? 'bg-jp' : 'bg-fr'
            }`}
          >
            {isJp ? '日语 N2' : '法语 B1'}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium">
            {card.pos || '核心词条'}
          </span>
          {isLeech && (
            <span className="px-2.5 py-1 rounded-full bg-rose-100 dark:bg-rose-950 text-jp dark:text-rose-300 font-bold inline-flex items-center gap-1 border border-rose-300 dark:border-rose-800">
              <AlertOctagon className="w-3.5 h-3.5" />
              <span>顽固词 (忘 {card.lapses} 次)</span>
            </span>
          )}
          {isReported && (
            <span
              title={card.reportInfo?.note || card.reportInfo?.reason || '已标记报错'}
              className="px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-200 font-bold inline-flex items-center gap-1 border border-amber-300 dark:border-amber-800"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>已报错</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {isJp && (
            <button
              type="button"
              onClick={onToggleFurigana}
              className="min-h-[38px] px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1 font-medium"
            >
              {showFurigana ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>{showFurigana ? '假名开' : '假名关'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onToggleSpeechRate}
            className="min-h-[38px] px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 font-mono font-semibold"
            title="切换朗读语速"
          >
            {speechRate === 0.8 ? '0.8x 慢速' : '1.0x 常速'}
          </button>
        </div>
      </div>

      {/* 3D Flip Container */}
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
          className={`relative w-full min-h-[340px] sm:min-h-[370px] transition-transform duration-500 transform-style-3d ${
            flipped ? 'rotate-y-180' : ''
          }`}
        >
          {/* FRONT FACE */}
          <div
            className={`absolute inset-0 backface-hidden rounded-3xl bg-white dark:bg-slate-900 border-2 shadow-sm p-6 sm:p-8 flex flex-col items-center justify-between text-center ${
              isJp
                ? 'border-rose-200/90 dark:border-rose-900/60'
                : 'border-blue-200/90 dark:border-blue-900/60'
            }`}
          >
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest">
              正面 · 点击或按空格键翻面
            </div>

            <div className="space-y-3 my-auto py-4">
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

              <div className="pt-2 flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={(e) => handleSpeak(e, card.front)}
                  className={`min-h-[44px] px-4 rounded-full text-xs sm:text-sm font-semibold text-white inline-flex items-center gap-1.5 shadow-sm transition-transform active:scale-95 ${
                    isJp ? 'bg-jp hover:bg-jp-dark' : 'bg-fr hover:bg-fr-dark'
                  }`}
                >
                  <Volume2 className="w-4 h-4" />
                  <span>朗读词条 ({speechRate}x)</span>
                </button>
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 text-xs text-slate-400">
              <RotateCw className="w-3.5 h-3.5" />
              <span>翻转查看中文释义、双语例句与变形提示</span>
            </div>
          </div>

          {/* BACK FACE */}
          <div
            className={`absolute inset-0 backface-hidden rotate-y-180 rounded-3xl bg-white dark:bg-slate-900 border-2 shadow-sm p-5 sm:p-7 flex flex-col justify-between overflow-y-auto ${
              isJp
                ? 'border-jp/60 dark:border-rose-800'
                : 'border-fr/60 dark:border-blue-800'
            }`}
          >
            <div className="space-y-4">
              {/* Word Header + Meaning */}
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <div className="flex items-baseline gap-2 flex-wrap">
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
                  className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 shrink-0"
                >
                  <Volume2 className="w-5 h-5" />
                </button>
              </div>

              {/* Example Sentence */}
              {card.example && (
                <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-100 dark:border-slate-800 p-3.5 space-y-1.5">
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
                      className="min-h-[38px] min-w-[38px] rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0 hover:text-jp"
                    >
                      <Volume2 className="w-4 h-4" />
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
                <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/50 px-3.5 py-2.5 text-xs sm:text-sm text-amber-900 dark:text-amber-200 leading-relaxed">
                  <span className="font-bold">💡 语法/变形提示：</span>
                  {card.tip}
                </div>
              )}

              {/* Extra Examples & Practical Usage (auto-shown after choosing Option 1: 更多例句·数词后重现) */}
              {extraUsage && (
                <div className="rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/60 px-3.5 py-3 space-y-1.5 text-xs sm:text-sm">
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
                        className="min-h-[34px] min-w-[34px] rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0 hover:text-fr"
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

            {/* Leech Rescue / Report / Gemini Mnemonic Action */}
            <div className="pt-3 mt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] text-slate-400 font-mono">
                EF {card.easeFactor || 2.5} · 复习 {card.repetitions || 0} 次 · 忘记 {card.lapses || 0} 次
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onReport?.(card);
                  }}
                  className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1 transition-colors border ${
                    isReported
                      ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-amber-400 hover:text-amber-600'
                  }`}
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>{isReported ? '已报错/修正' : '报错/修正'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleAskGeminiMnemonic}
                  className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                    isLeech
                      ? 'bg-jp text-white hover:bg-jp-dark shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>让 Gemini 帮我用谐音/场景记住这个词</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
