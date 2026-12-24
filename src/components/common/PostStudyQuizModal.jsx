import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  BookOpenCheck,
  CheckCircle2,
  XCircle,
  ArrowRight,
  BookMarked,
  Loader2,
  ExternalLink,
  Settings,
  RotateCcw,
} from 'lucide-react';
import { Modal } from './Modal';
import { pickLocalQuizQuestions } from '../../data/quizBank';
import { getGeminiConfig, generateGeminiQuizQuestions } from '../../utils/geminiQuiz';
import { launchGeminiWithPrompt } from '../../utils/storage';

export function PostStudyQuizModal({
  open,
  onClose,
  context, // { title, subtitle, lang: 'jp'|'fr'|'both', geminiPrompt, recentWords?: string[] }
  flashcards = [],
  onAddMistake,
  onOpenGeminiSettings,
  addToast,
}) {
  const [phase, setPhase] = useState('prompt'); // 'prompt' | 'loading' | 'quiz' | 'result'
  const [questions, setQuestions] = useState([]);
  const [quizSource, setQuizSource] = useState('local'); // 'local' | 'gemini'
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [records, setRecords] = useState([]); // { q, chosenIndex, correct, savedToMistake }
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (open) {
      setPhase('prompt');
      setQuestions([]);
      setCurrentIndex(0);
      setSelectedOption(null);
      setRecords([]);
      setErrorMsg('');
    }
  }, [open, context]);

  if (!open || !context) return null;

  const geminiCfg = getGeminiConfig();
  const hasGeminiKey = Boolean(geminiCfg?.apiKey);

  const quizCount = context.mistake ? 3 : 5;

  const startLocalQuiz = () => {
    const picked = pickLocalQuizQuestions({
      lang: context.lang || 'both',
      count: quizCount,
      flashcards,
      stageId: context.stageId || '',
    });
    setQuestions(picked);
    setQuizSource('local');
    setCurrentIndex(0);
    setSelectedOption(null);
    setRecords([]);
    setPhase('quiz');
  };

  const startGeminiQuiz = async () => {
    if (!hasGeminiKey) {
      setErrorMsg('尚未配置免费 Gemini API Key。你可以先用「内置精选双语题库」秒开刷题，或在设置中填入 API Key 开启应用内实时出题。');
      return;
    }
    setPhase('loading');
    setErrorMsg('');
    try {
      const generated = await generateGeminiQuizQuestions({
        apiKey: geminiCfg.apiKey,
        model: geminiCfg.model || 'gemini-2.5-flash',
        contextTitle: context.title,
        lang: context.lang || 'both',
        count: quizCount,
        recentWords: context.recentWords || [],
        stageId: context.stageId || '',
        mistake: context.mistake || null,
      });
      setQuestions(generated);
      setQuizSource('gemini');
      setCurrentIndex(0);
      setSelectedOption(null);
      setRecords([]);
      setPhase('quiz');
    } catch (err) {
      setPhase('prompt');
      setErrorMsg(`Gemini 后台出题失败（${err?.message || '网络异常'}），已可随时切换内置题库或跳转网页版！`);
    }
  };

  const currentQuestion = questions[currentIndex] || null;

  const handleChooseOption = (idx) => {
    if (selectedOption !== null || !currentQuestion) return;
    setSelectedOption(idx);
    const correct = idx === currentQuestion.answerIndex;
    setRecords((prev) => [
      ...prev,
      {
        q: currentQuestion,
        chosenIndex: idx,
        correct,
        savedToMistake: false,
      },
    ]);
  };

  const handleNext = () => {
    if (currentIndex + 1 >= questions.length) {
      setPhase('result');
    } else {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
    }
  };

  const handleSaveSingleMistake = (recIdx) => {
    const rec = records[recIdx];
    if (!rec || rec.savedToMistake) return;
    const correctText = rec.q.options[rec.q.answerIndex];
    const chosenText = rec.q.options[rec.chosenIndex];
    onAddMistake?.({
      lang: rec.q.lang,
      category: rec.q.category || '语法',
      sentence: `${rec.q.question}（误选：${chosenText} → 正确：${correctText}）`,
      analysis: rec.q.explanation,
      status: 'pending',
    });
    setRecords((prev) =>
      prev.map((item, idx) => (idx === recIdx ? { ...item, savedToMistake: true } : item))
    );
  };

  const handleSaveAllWrong = () => {
    let added = 0;
    const nextRecords = records.map((rec) => {
      if (!rec.correct && !rec.savedToMistake) {
        const correctText = rec.q.options[rec.q.answerIndex];
        const chosenText = rec.q.options[rec.chosenIndex];
        onAddMistake?.({
          lang: rec.q.lang,
          category: rec.q.category || '语法',
          sentence: `${rec.q.question}（误选：${chosenText} → 正确：${correctText}）`,
          analysis: rec.q.explanation,
          status: 'pending',
        });
        added += 1;
        return { ...rec, savedToMistake: true };
      }
      return rec;
    });
    setRecords(nextRecords);
    if (added > 0) {
      addToast?.(`已将 ${added} 道错题全部收入双语错题本！`, 'success');
    }
  };

  const correctCount = records.filter((r) => r.correct).length;
  const unsavedWrongCount = records.filter((r) => !r.correct && !r.savedToMistake).length;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        phase === 'prompt'
          ? context.mistake
            ? '✨ 错题举一反三专项练习'
            : '🎉 本轮学习完成 · 课后巩固测验'
          : phase === 'loading'
          ? '✨ Gemini 正在为你定制巩固题…'
          : phase === 'result'
          ? '📊 巩固测验成绩单'
          : context.mistake
          ? `举一反三练习（${currentIndex + 1} / ${questions.length}）`
          : `课后巩固测验（${currentIndex + 1} / ${questions.length}）`
      }
      subtitle={
        phase === 'prompt'
          ? context.subtitle || `刚完成「${context.title}」，要不要趁热打铁做 5 道题检验一下？`
          : quizSource === 'gemini'
          ? '由 Gemini AI 后台实时生成'
          : '来自内置双语精选巩固题库（支持离线秒做）'
      }
      maxWidth="max-w-lg"
    >
      {/* PHASE 1: PROMPT */}
      {phase === 'prompt' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 p-4 space-y-1.5">
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              刚完成：{context.title}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              学完立刻做 3～5 道主动回忆选择题，记忆留存率可提升 2 倍；答错的题支持一键收录进双语错题本与 SRS 词卡。
            </p>
          </div>

          {errorMsg && (
            <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-200 leading-relaxed">
              {errorMsg}
            </div>
          )}

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={startLocalQuiz}
              className="w-full min-h-[48px] px-4 rounded-xl bg-jp hover:bg-jp-dark text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
            >
              <BookOpenCheck className="w-4 h-4" />
              <span>
                {context.mistake
                  ? `先做 ${quizCount} 道同类巩固题（内置题库 · 秒开）`
                  : `立即做 ${quizCount} 道巩固题（内置题库 · 秒开）`}
              </span>
            </button>

            <button
              type="button"
              onClick={startGeminiQuiz}
              className={`w-full min-h-[48px] px-4 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
                hasGeminiKey
                  ? 'bg-fr hover:bg-fr-dark text-white shadow-sm'
                  : 'bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-fr dark:text-blue-300 hover:bg-blue-100'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>
                {hasGeminiKey
                  ? context.mistake
                    ? `用 Gemini AI 针对该错题出 ${quizCount} 道举一反三题`
                    : `用 Gemini AI 应用内实时出 ${quizCount} 道新题`
                  : '用 Gemini AI 应用内实时出题（需配置免费 Key）'}
              </span>
            </button>

            <div className="grid grid-cols-2 gap-2 pt-1">
              {!hasGeminiKey && onOpenGeminiSettings && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenGeminiSettings();
                  }}
                  className="min-h-[42px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center justify-center gap-1"
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>配置 Gemini Key</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  const prompt =
                    context.geminiPrompt ||
                    `我刚完成了「${context.title}」双语学习，请给我出5道巩固练习题（含日语N5-N4和法语A1-A2），我答完后再帮我批改讲解。`;
                  launchGeminiWithPrompt(prompt, addToast);
                  onClose();
                }}
                className={`${
                  !hasGeminiKey && onOpenGeminiSettings ? '' : 'col-span-2'
                } min-h-[42px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center justify-center gap-1`}
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>去 Gemini 网页版出题</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[42px] rounded-xl text-xs font-medium text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              这次先不了，稍后再测
            </button>
          </div>
        </div>
      )}

      {/* PHASE 2: LOADING GEMINI */}
      {phase === 'loading' && (
        <div className="py-10 text-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-fr mx-auto" />
          <div className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            正在调用 Gemini 后台生成专属双语巩固题…
          </div>
          <p className="text-xs text-slate-400">通常需要 3～6 秒，请稍候</p>
        </div>
      )}

      {/* PHASE 3: INTERACTIVE QUIZ */}
      {phase === 'quiz' && currentQuestion && (
        <div className="space-y-4">
          {/* Progress bar */}
          <div className="flex items-center gap-2">
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-bold text-white ${
                currentQuestion.lang === 'fr' ? 'bg-fr' : 'bg-jp'
              }`}
            >
              {currentQuestion.lang === 'fr' ? '法语' : '日语'}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              {currentQuestion.category}
            </span>
            <div className="flex-1 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden ml-1">
              <div
                className="h-full bg-gradient-to-r from-jp to-fr transition-all duration-300"
                style={{ width: `${Math.round(((currentIndex + 1) / questions.length) * 100)}%` }}
              />
            </div>
          </div>

          {/* Question stem */}
          <div
            lang={currentQuestion.lang === 'fr' ? 'fr' : 'ja'}
            className={`text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-relaxed ${
              currentQuestion.lang === 'jp' ? 'font-jp' : ''
            }`}
          >
            {currentQuestion.question}
          </div>

          {/* Options */}
          <div className="space-y-2">
            {currentQuestion.options.map((opt, idx) => {
              const isAnswered = selectedOption !== null;
              const isCorrectOpt = idx === currentQuestion.answerIndex;
              const isChosen = idx === selectedOption;

              let cls =
                'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-slate-400';
              if (isAnswered) {
                if (isCorrectOpt) {
                  cls =
                    'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-900 dark:text-emerald-100 font-semibold';
                } else if (isChosen) {
                  cls =
                    'bg-rose-50 dark:bg-rose-950/50 border-jp text-jp dark:text-rose-200 font-semibold';
                } else {
                  cls =
                    'bg-slate-50/50 dark:bg-slate-900/40 border-slate-200/60 dark:border-slate-800 text-slate-400';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleChooseOption(idx)}
                  className={`w-full min-h-[48px] px-4 py-2.5 rounded-xl border text-left text-sm flex items-center justify-between gap-2 transition-all ${cls}`}
                >
                  <span className="flex items-start gap-2.5">
                    <span className="font-mono text-xs font-bold opacity-60 mt-0.5">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    <span className={currentQuestion.lang === 'jp' ? 'font-jp' : ''}>{opt}</span>
                  </span>
                  {isAnswered && isCorrectOpt && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  )}
                  {isAnswered && isChosen && !isCorrectOpt && (
                    <XCircle className="w-4 h-4 text-jp shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Explanation after answer */}
          {selectedOption !== null && (
            <div className="space-y-3 pt-1">
              <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-3.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed space-y-2">
                <div>
                  <strong
                    className={
                      selectedOption === currentQuestion.answerIndex
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-jp'
                    }
                  >
                    {selectedOption === currentQuestion.answerIndex ? '✓ 回答正确！' : '✕ 答错了：'}
                  </strong>
                  <span className="ml-1">{currentQuestion.explanation}</span>
                </div>

                {selectedOption !== currentQuestion.answerIndex &&
                  records[records.length - 1] &&
                  !records[records.length - 1].savedToMistake && (
                    <button
                      type="button"
                      onClick={() => handleSaveSingleMistake(records.length - 1)}
                      className="min-h-[36px] px-3 rounded-lg bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-jp dark:text-rose-300 text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <BookMarked className="w-3.5 h-3.5" />
                      <span>将此题收入双语错题本</span>
                    </button>
                  )}
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="w-full min-h-[46px] rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-bold inline-flex items-center justify-center gap-1.5"
              >
                <span>{currentIndex + 1 >= questions.length ? '查看测验结果' : '下一题'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* PHASE 4: RESULT SUMMARY */}
      {phase === 'result' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-5 text-center space-y-1.5">
            <div className="text-3xl font-black font-mono text-slate-900 dark:text-white">
              <span className="text-emerald-600 dark:text-emerald-400">{correctCount}</span> /{' '}
              {records.length}
            </div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              正确率 {records.length > 0 ? Math.round((correctCount / records.length) * 100) : 0}% ·{' '}
              {correctCount === records.length
                ? '全对满分！本时段内容掌握非常扎实！'
                : '把错题收入错题本，周日复盘一网打尽！'}
            </div>
          </div>

          {unsavedWrongCount > 0 && (
            <button
              type="button"
              onClick={handleSaveAllWrong}
              className="w-full min-h-[46px] px-4 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-jp dark:text-rose-300 text-sm font-bold inline-flex items-center justify-center gap-2 hover:bg-rose-100"
            >
              <BookMarked className="w-4 h-4" />
              <span>一键将 {unsavedWrongCount} 道错题全部收入错题本</span>
            </button>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={startLocalQuiz}
              className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center justify-center gap-1.5 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <RotateCcw className="w-4 h-4" />
              <span>再来一组</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-semibold"
            >
              完成收工
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
