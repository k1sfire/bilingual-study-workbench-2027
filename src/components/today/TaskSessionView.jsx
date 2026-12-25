import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Timer,
  Video,
  Volume2,
  RotateCcw,
  BookOpenCheck,
  ExternalLink,
  PlusCircle,
  BookmarkPlus,
  Layers,
  Award,
  Sparkles,
  ChevronRight,
  Grid,
  Keyboard,
} from 'lucide-react';
import { computeTaskQuotaStatus } from '../../utils/stagePlanner';
import { buildBilibiliEmbedUrl, buildBilibiliWatchUrl } from '../../data/bilibiliVideos';
import {
  KANA_ROW_MAP,
  KANA_CONTEXT_WORDS,
  generateKanaMorningWarmup,
  generateKanaEveningExam,
} from '../../data/kanaCurriculum';
import { parseVideoEmbed } from '../../utils/youtube';
import { pickLocalQuizQuestions } from '../../data/quizBank';
import { speakText } from '../../utils/audio';

function normalizeKanaInput(val = '') {
  return String(val).trim().replace(/\s+/g, '').toLowerCase();
}

export function TaskSessionView({
  task,
  progressEntry,
  isDone,
  isActiveTimer,
  isTimerRunning,
  onStartTimer,
  onBack,
  onOpenKanaChart,
  onUpdateTaskProgress,
  onAutoCompleteTask,
  onUpdateKanaProgress,
  onGraduateGojuonStage,
  flashcards,
  srs,
  onAddMistake,
  onAddCard,
  onNavigateInternal,
  addToast,
}) {
  const quota = task?.quota || {};
  const quotaStatus = computeTaskQuotaStatus(task, progressEntry, isDone);
  const isGojuonTask = task.stageId === 'q1-1' && Boolean(task.kanaBatch);
  const dayPlan = task.kanaBatch?.dayPlan || null;

  const kanaAdvancedRef = useRef(false);

  // Trigger automatic check-off & minute credit the instant all quotas finish!
  useEffect(() => {
    if (!isDone && quotaStatus.allDone) {
      onAutoCompleteTask?.(task);
      // If Evening Gojuon exam finished, automatically mark today's Day X passed in kanaProgress
      if (isGojuonTask && quota.kanaExamTarget > 0 && dayPlan && !kanaAdvancedRef.current) {
        kanaAdvancedRef.current = true;
        const planDays = task.kanaBatch.planDays || 10;
        const dayKey = `${planDays}-${dayPlan.day}`;
        onUpdateKanaProgress?.({
          completedDays: {
            [dayKey]: { passedAt: Date.now(), accuracy: 100 },
          },
          currentDay: Math.min(planDays, dayPlan.day + 1),
        });
      }
    }
  }, [
    isDone,
    quotaStatus.allDone,
    onAutoCompleteTask,
    task,
    isGojuonTask,
    quota.kanaExamTarget,
    dayPlan,
    onUpdateKanaProgress,
  ]);

  const [speakingKey, setSpeakingKey] = useState('');
  const playJpAudio = (text, key = '') => {
    if (key) setSpeakingKey(key);
    const res = speakText(text, 'jp', 0.9, {
      onError: (msg) => addToast?.(msg, 'warning'),
    });
    if (!res.ok && res.reason) addToast?.(res.reason, 'warning');
    if (key) setTimeout(() => setSpeakingKey((c) => (c === key ? '' : c)), 750);
  };

  // ===================== 1. EMBEDDED SHORT BILIBILI VIDEO STATE =====================
  const curatedVideos = task.videos || [];
  const [selectedVideoIdx, setSelectedVideoIdx] = useState(0);
  const [customVideoUrl, setCustomVideoUrl] = useState('');
  const [activeCustomEmbed, setActiveCustomEmbed] = useState(null);
  const [quickNoteOpen, setQuickNoteOpen] = useState(false);
  const [noteSentence, setNoteSentence] = useState('');
  const [noteAnalysis, setNoteAnalysis] = useState('');

  const activeVideo = curatedVideos[selectedVideoIdx] || curatedVideos[0] || null;
  const activeEmbedUrl = activeCustomEmbed
    ? activeCustomEmbed.embedUrl
    : activeVideo
    ? buildBilibiliEmbedUrl(activeVideo.bvid, 1)
    : null;

  const handleLoadCustomVideo = (e) => {
    e.preventDefault();
    const raw = customVideoUrl.trim();
    if (!raw) return;
    const normalized = /^BV[0-9A-Za-z]+$/i.test(raw)
      ? `https://www.bilibili.com/video/${raw}/`
      : raw;
    const parsed = parseVideoEmbed(normalized);
    if (!parsed.embedUrl) {
      addToast?.('请粘贴有效的 B站 BV 号/视频链接或 YouTube 单集链接', 'warning');
      return;
    }
    setActiveCustomEmbed({
      embedUrl: parsed.embedUrl,
      title: `自定义视频 (${parsed.videoId || '已加载'})`,
      originalUrl: parsed.originalUrl,
    });
    setCustomVideoUrl('');
    addToast?.('已直接内嵌加载自定义视频！', 'success');
  };

  const handleSaveQuickNote = (type) => {
    if (!noteSentence.trim()) {
      addToast?.('请先输入想记录的例句或生词', 'warning');
      return;
    }
    const lang = task.lang === 'fr' ? 'fr' : 'jp';
    if (type === 'mistake') {
      onAddMistake?.({
        lang,
        category: '视频笔记',
        sentence: noteSentence.trim(),
        analysis: noteAnalysis.trim() || `来自「${activeVideo?.title || task.title}」学习笔记`,
      });
    } else {
      onAddCard?.({
        lang,
        front: noteSentence.trim(),
        reading: '',
        pos: '视频生词',
        back: noteAnalysis.trim() || '来自 B站短视频精学笔记',
        example: noteSentence.trim(),
        exampleZh: noteAnalysis.trim(),
      });
      addToast?.('已一键收入双语 SRS 词卡库！', 'success');
    }
    setNoteSentence('');
    setNoteAnalysis('');
    setQuickNoteOpen(false);
  };

  const handleMarkVideoDone = () => {
    onUpdateTaskProgress?.(task.id, { videoDone: true });
    addToast?.(
      isGojuonTask ? '已完成本节口诀视频与假名点读，继续下方读写打字考察吧！' : '已记录本节短视频精学完成！',
      'success',
      2400
    );
  };

  // ===================== 2. GOJUON BATCH PREVIEW + INTERACTIVE EXAM (listen / read / IME typing!) =====================
  const dayNewRows = useMemo(
    () => (dayPlan?.newRows || []).map((id) => KANA_ROW_MAP.get(id)).filter(Boolean),
    [dayPlan]
  );
  const dayReviewRows = useMemo(
    () => (dayPlan?.reviewRows || []).map((id) => KANA_ROW_MAP.get(id)).filter(Boolean),
    [dayPlan]
  );
  const dayContextWords = useMemo(() => {
    if (!dayPlan) return [];
    const ids = new Set([...(dayPlan.newRows || []), ...(dayPlan.reviewRows || [])]);
    return KANA_CONTEXT_WORDS.filter((w) => ids.has(w.rowId)).slice(0, 4);
  }, [dayPlan]);

  const kanaTargetCount = quota.kanaWarmupTarget || quota.kanaExamTarget || 0;
  const kanaProgressKey = quota.kanaWarmupTarget > 0 ? 'kanaWarmupDone' : 'kanaExamDone';

  const [kanaQuestions, setKanaQuestions] = useState(() => {
    if (!isGojuonTask || !dayPlan || kanaTargetCount <= 0) return [];
    return quota.kanaWarmupTarget > 0
      ? generateKanaMorningWarmup(dayPlan)
      : generateKanaEveningExam(dayPlan);
  });
  const [kanaIdx, setKanaIdx] = useState(0);
  const [kanaPicked, setKanaPicked] = useState(null);
  const [kanaTyped, setKanaTyped] = useState('');
  const [kanaTypingState, setKanaTypingState] = useState(null); // null | 'correct' | 'wrong'
  const [kanaCorrectCount, setKanaCorrectCount] = useState(0);
  const [allowRomajiFallback, setAllowRomajiFallback] = useState(false);
  const kanaComposingRef = useRef(false);
  const kanaInputRef = useRef(null);

  const currentKanaQ = kanaQuestions[kanaIdx] || null;
  const kanaDoneCount = isDone
    ? kanaTargetCount
    : Math.min(kanaTargetCount, Number(progressEntry?.[kanaProgressKey]) || 0);
  const kanaAllDone = kanaTargetCount > 0 && kanaDoneCount >= kanaTargetCount;

  useEffect(() => {
    if (!currentKanaQ) return;
    if (currentKanaQ.type === 'ime_typing') {
      setTimeout(() => kanaInputRef.current?.focus(), 80);
    }
  }, [kanaIdx, currentKanaQ]);

  const handleKanaPick = (idx) => {
    if (kanaPicked !== null || !currentKanaQ) return;
    setKanaPicked(idx);
    if (idx === currentKanaQ.answerIndex) {
      setKanaCorrectCount((c) => c + 1);
    }
    const nextDone = Math.min(kanaTargetCount, kanaDoneCount + 1);
    onUpdateTaskProgress?.(task.id, { [kanaProgressKey]: nextDone });
  };

  const handleKanaTypingSubmit = (e) => {
    e?.preventDefault();
    if (!currentKanaQ || kanaTypingState !== null) return;
    const norm = normalizeKanaInput(kanaTyped);
    if (!norm) return;

    const matchKana = (currentKanaQ.expectedAnswers || []).some(
      (a) => normalizeKanaInput(a) === norm
    );
    const matchRomaji =
      allowRomajiFallback &&
      (currentKanaQ.romajiFallback || []).some((a) => normalizeKanaInput(a) === norm);

    if (!matchKana && !matchRomaji) {
      const looksRomaji =
        !allowRomajiFallback &&
        (currentKanaQ.romajiFallback || []).some((a) => normalizeKanaInput(a) === norm);
      if (looksRomaji) {
        addToast?.('请切换日语输入法输入假名（或勾选右侧「允许罗马音」）', 'info', 2600);
        return;
      }
      setKanaTypingState('wrong');
    } else {
      setKanaTypingState('correct');
      setKanaCorrectCount((c) => c + 1);
      playJpAudio(currentKanaQ.audioText);
    }
    const nextDone = Math.min(kanaTargetCount, kanaDoneCount + 1);
    onUpdateTaskProgress?.(task.id, { [kanaProgressKey]: nextDone });
  };

  const handleKanaNext = () => {
    if (kanaIdx + 1 < kanaQuestions.length) {
      setKanaIdx((i) => i + 1);
      setKanaPicked(null);
      setKanaTyped('');
      setKanaTypingState(null);
    }
  };

  const handleKanaRestart = () => {
    if (!dayPlan) return;
    setKanaQuestions(
      quota.kanaWarmupTarget > 0
        ? generateKanaMorningWarmup(dayPlan)
        : generateKanaEveningExam(dayPlan)
    );
    setKanaIdx(0);
    setKanaPicked(null);
    setKanaTyped('');
    setKanaTypingState(null);
    setKanaCorrectCount(0);
  };

  // ===================== 3. INLINE JP FLASHCARD REVIEW (Stage 2+ ONLY: q1-2 onward!) =====================
  const jpCardsPool = useMemo(() => {
    if (!quota.jpCardsTarget) return [];
    const now = Date.now();
    const jpOnly = (flashcards || []).filter((c) => c.lang === 'jp');
    const due = jpOnly.filter((c) => (c.nextReviewAt || 0) <= now);
    const rest = jpOnly.filter((c) => (c.nextReviewAt || 0) > now);
    return [...due, ...rest];
  }, [flashcards, quota.jpCardsTarget]);

  const [cardCursor, setCardCursor] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);
  const currentJpCard = jpCardsPool.length > 0 ? jpCardsPool[cardCursor % jpCardsPool.length] : null;
  const jpCardsDone = isDone
    ? quota.jpCardsTarget || 0
    : Number(progressEntry?.jpCardsDone) || 0;

  const handleRateInlineCard = (quality) => {
    if (!currentJpCard) return;
    srs?.reviewCard?.(currentJpCard.id, quality);
    setCardFlipped(false);
    setCardCursor((c) => c + 1);
    onUpdateTaskProgress?.(task.id, { jpCardsDone: jpCardsDone + 1 });
  };

  // ===================== 4. INLINE QUIZ / FR WARM-UP RUNNER =====================
  const quizTargetCount = quota.quizTarget || quota.frDrillTarget || 0;
  const quizLang = quota.frDrillTarget > 0 ? 'fr' : task.lang === 'fr' ? 'fr' : 'jp';
  const quizFieldKey = quota.frDrillTarget > 0 ? 'frDrillDone' : 'quizDone';

  const [quizList, setQuizList] = useState(() =>
    quizTargetCount > 0
      ? pickLocalQuizQuestions({
          lang: quizLang,
          count: quizTargetCount,
          flashcards,
          stageId: task.stageId || '',
        })
      : []
  );
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizPicked, setQuizPicked] = useState(null);
  const [quizCorrectCount, setQuizCorrectCount] = useState(0);

  const currentQuizQ = quizList[quizIdx] || null;
  const quizAnsweredCount = isDone
    ? quizTargetCount
    : Math.min(quizTargetCount, Number(progressEntry?.[quizFieldKey]) || 0);
  const quizAllDone = quizTargetCount > 0 && quizAnsweredCount >= quizTargetCount;

  const handlePickQuizOption = (idx) => {
    if (quizPicked !== null || !currentQuizQ) return;
    setQuizPicked(idx);
    if (idx === currentQuizQ.answerIndex) {
      setQuizCorrectCount((c) => c + 1);
    }
    const nextDone = Math.min(quizTargetCount, quizAnsweredCount + 1);
    onUpdateTaskProgress?.(task.id, { [quizFieldKey]: nextDone });
  };

  const handleNextQuizQuestion = () => {
    if (quizIdx + 1 < quizList.length) {
      setQuizIdx((i) => i + 1);
      setQuizPicked(null);
    }
  };

  const handleRestartQuiz = () => {
    setQuizList(
      pickLocalQuizQuestions({
        lang: quizLang,
        count: quizTargetCount,
        flashcards,
        stageId: task.stageId || '',
      })
    );
    setQuizIdx(0);
    setQuizPicked(null);
    setQuizCorrectCount(0);
  };

  const accentBorder =
    task.lang === 'jp'
      ? 'border-jp/30'
      : task.lang === 'fr'
      ? 'border-fr/30'
      : 'border-slate-200 dark:border-slate-800';

  const isLastGojuonDay =
    isGojuonTask && dayPlan && task.kanaBatch && dayPlan.day >= task.kanaBatch.planDays;

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      {/* Top Focused Session Header */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[40px] px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>返回今日任务</span>
          </button>

          <div className="flex items-center gap-1.5">
            {task.lang !== 'fr' && onOpenKanaChart && (
              <button
                type="button"
                onClick={onOpenKanaChart}
                className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Grid className="w-3.5 h-3.5 text-jp" />
                <span>五十音图</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onStartTimer?.(task)}
              className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                isActiveTimer
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                  : 'bg-rose-50 dark:bg-rose-950/50 text-jp dark:text-rose-300 border border-rose-200 dark:border-rose-800'
              }`}
            >
              <Timer className={`w-4 h-4 ${isTimerRunning ? 'animate-pulse' : ''}`} />
              <span>
                {isActiveTimer
                  ? isTimerRunning
                    ? '计时中'
                    : '已暂停'
                  : `${task.minutes}m 计时`}
              </span>
            </button>
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-bold text-slate-500">{task.slot}</span>
            {task.stageBadge && (
              <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium">
                {task.stageBadge}
              </span>
            )}
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-1">
            {task.title}
          </h2>
        </div>

        {/* Live Auto-Check Quota Progress Bar */}
        <div className="space-y-2 pt-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {quotaStatus.items.map((it) => (
                <span
                  key={it.key}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border ${
                    it.done
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {it.done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                  <span>
                    {it.label}：{it.current}/{it.target}
                    {it.unit}
                  </span>
                </span>
              ))}
            </div>
            <span className="text-xs font-mono font-bold text-slate-500">{quotaStatus.percent}%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isDone ? 'bg-emerald-500' : task.lang === 'fr' ? 'bg-fr' : 'bg-jp'
              }`}
              style={{ width: `${quotaStatus.percent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Auto-Completed Celebration Banner */}
      {isDone && (
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <div className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                本节任务量已全部达成，系统已自动打勾！
              </div>
              <div className="text-xs text-emerald-700 dark:text-emerald-300 mt-0.5">
                已自动累计{' '}
                {[
                  task.jpMinutes > 0 ? `日语 +${task.jpMinutes}m` : '',
                  task.frMinutes > 0 ? `法语 +${task.frMinutes}m` : '',
                ]
                  .filter(Boolean)
                  .join(' · ')}
                {isGojuonTask && quota.kanaExamTarget > 0
                  ? '，并已为你点亮今日五十音进度！'
                  : '。'}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {isLastGojuonDay && onGraduateGojuonStage && (
              <button
                type="button"
                onClick={onGraduateGojuonStage}
                className="min-h-[40px] px-4 rounded-xl bg-jp hover:bg-jp-dark text-white text-xs font-bold"
              >
                五十音已毕业 → 进阶动词变形
              </button>
            )}
            <button
              type="button"
              onClick={onBack}
              className="min-h-[40px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shrink-0"
            >
              返回今日任务
            </button>
          </div>
        </div>
      )}

      {/* ===================== MODULE A: EMBEDDED SHORT BILIBILI VIDEO (+ Gojuon Batch Preview) ===================== */}
      {quota.videoTarget > 0 && (
        <section className={`bg-white dark:bg-slate-900 rounded-2xl border ${accentBorder} p-4 sm:p-5 shadow-sm space-y-4`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-jp dark:text-rose-400">
                <Video className="w-4 h-4" />
                <span>
                  步骤 1 · {isGojuonTask ? 'B站口诀短视频 + 今日新学假名点读' : 'B站高赞短视频直接内嵌精学'}
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                {activeCustomEmbed ? activeCustomEmbed.title : activeVideo?.title || '精选短视频'}
              </h3>
            </div>

            {progressEntry?.videoDone || isDone ? (
              <span className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs font-bold inline-flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                已完成精学
              </span>
            ) : (
              <button
                type="button"
                onClick={handleMarkVideoDone}
                className="min-h-[40px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isGojuonTask ? '我已看完并跟读完毕' : '我已看完本节精讲'}</span>
              </button>
            )}
          </div>

          {/* Curated Short Video Switcher Chips */}
          {curatedVideos.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {curatedVideos.slice(0, 3).map((vid, idx) => {
                const selected = !activeCustomEmbed && selectedVideoIdx === idx;
                return (
                  <button
                    key={vid.bvid}
                    type="button"
                    onClick={() => {
                      setActiveCustomEmbed(null);
                      setSelectedVideoIdx(idx);
                    }}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      selected
                        ? 'bg-rose-50/80 dark:bg-rose-950/40 border-jp text-slate-900 dark:text-white shadow-xs'
                        : 'bg-slate-50/70 dark:bg-slate-800/50 border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-400'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 text-[11px] font-bold">
                      <span className={selected ? 'text-jp dark:text-rose-400' : 'text-slate-500'}>
                        ⏱ {vid.duration}
                      </span>
                      <span className="text-[10px] text-slate-400 truncate">{vid.views}</span>
                    </div>
                    <div className="text-xs font-bold mt-1 line-clamp-2 leading-snug">
                      {vid.title}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Direct Embedded Bilibili Player */}
          {activeEmbedUrl && (
            <div className="space-y-2">
              <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-inner">
                <iframe
                  key={activeEmbedUrl}
                  src={activeEmbedUrl}
                  title={activeVideo?.title || 'Bilibili 精讲视频'}
                  className="w-full h-full border-0"
                  scrolling="no"
                  frameBorder="0"
                  allowFullScreen
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  referrerPolicy="no-referrer"
                />
              </div>

              {activeVideo && !activeCustomEmbed && (
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 px-1">
                  <span>{activeVideo.summary}</span>
                  <a
                    href={buildBilibiliWatchUrl(activeVideo.bvid)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-jp hover:underline font-medium shrink-0"
                  >
                    <span>去B站原页</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
            </div>
          )}

          {/* If Gojuon Evening: Show Today's New Rows + Review Rows + Context Words right below the short video */}
          {isGojuonTask && dayPlan && (
            <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              {dayNewRows.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    今日新学行（点按听发音 · 记字源助记）
                  </div>
                  {dayNewRows.map((row) => (
                    <div key={row.id} className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      {row.items.map((it) => {
                        const key = `eve-new-${it.hira}`;
                        const playing = speakingKey === key;
                        return (
                          <button
                            key={it.hira}
                            type="button"
                            onClick={() => playJpAudio(it.hira, key)}
                            className={`p-2.5 rounded-xl border text-left transition-all active:scale-95 ${
                              playing
                                ? 'bg-jp text-white border-jp'
                                : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-jp/60'
                            }`}
                          >
                            <div className="flex items-baseline justify-between">
                              <span className="font-jp font-black text-xl leading-none">
                                {it.hira}
                                <span className={`text-xs ml-1 font-bold ${playing ? 'text-rose-100' : 'text-slate-400'}`}>
                                  {it.kata}
                                </span>
                              </span>
                              <span className={`text-xs font-mono font-bold ${playing ? 'text-white' : 'text-jp'}`}>
                                {it.romaji}
                              </span>
                            </div>
                            <p className={`text-[10px] mt-1 leading-snug ${playing ? 'text-rose-50' : 'text-slate-500 dark:text-slate-400'}`}>
                              {it.mnemonic}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              )}

              {dayReviewRows.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-slate-500">今日复习行（轻点回顾）</div>
                  <div className="flex flex-wrap gap-1.5">
                    {dayReviewRows.flatMap((r) => r.items).map((it) => {
                      const key = `eve-rev-${it.hira}`;
                      const playing = speakingKey === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => playJpAudio(it.hira, key)}
                          className={`min-h-[36px] px-2.5 rounded-lg border text-xs font-jp inline-flex items-center gap-1 ${
                            playing
                              ? 'bg-fr text-white border-fr'
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          <span className="font-bold">{it.hira}</span>
                          <span className={playing ? 'text-blue-100' : 'text-slate-400'}>{it.kata}</span>
                          <span className="font-mono text-[10px] opacity-80">{it.romaji}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {dayContextWords.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {dayContextWords.map((w) => (
                    <button
                      key={w.kana}
                      type="button"
                      onClick={() => playJpAudio(w.sentence, `w-${w.kana}`)}
                      className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700 text-left flex items-center justify-between gap-2 hover:border-emerald-400"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          <span className="font-jp text-sm mr-1.5">{w.kana}</span>
                          <span className="text-slate-500 font-normal">
                            {w.kanji} · {w.zh} ({w.romaji})
                          </span>
                        </div>
                        <div className="font-jp text-[11px] text-slate-500 truncate mt-0.5">
                          {w.sentence} ({w.sentenceZh})
                        </div>
                      </div>
                      <Volume2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Custom BV Swap + Quick Note Capture */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <form onSubmit={handleLoadCustomVideo} className="flex-1 min-w-[200px] flex gap-1.5">
              <input
                type="text"
                value={customVideoUrl}
                onChange={(e) => setCustomVideoUrl(e.target.value)}
                placeholder="粘贴 B站 BV号/链接 可替换内嵌视频..."
                className="flex-1 min-h-[38px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-jp"
              />
              <button
                type="submit"
                className="min-h-[38px] px-3 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold shrink-0"
              >
                换课
              </button>
            </form>

            <button
              type="button"
              onClick={() => setQuickNoteOpen((v) => !v)}
              className="min-h-[38px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5"
            >
              <BookmarkPlus className="w-4 h-4 text-jp" />
              <span>{quickNoteOpen ? '收起笔记' : '记笔记/错题'}</span>
            </button>
          </div>

          {quickNoteOpen && (
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3 space-y-2.5">
              <input
                type="text"
                value={noteSentence}
                onChange={(e) => setNoteSentence(e.target.value)}
                placeholder="记下视频里的生词、句型或例句..."
                className="w-full min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm"
              />
              <input
                type="text"
                value={noteAnalysis}
                onChange={(e) => setNoteAnalysis(e.target.value)}
                placeholder="中文释义或避坑解析（选填）..."
                className="w-full min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm"
              />
              <div className="flex flex-wrap gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => handleSaveQuickNote('card')}
                  className="min-h-[38px] px-3 rounded-xl bg-jp text-white text-xs font-semibold inline-flex items-center gap-1"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>存为词卡</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveQuickNote('mistake')}
                  className="min-h-[38px] px-3 rounded-xl bg-fr text-white text-xs font-semibold inline-flex items-center gap-1"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>记入错题本</span>
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* ===================== MODULE B: GOJUON INTERACTIVE DRILL & IME TYPING EXAM (q1-1) ===================== */}
      {isGojuonTask && kanaTargetCount > 0 && (
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-jp dark:text-rose-400">
                <Keyboard className="w-4 h-4" />
                <span>
                  {quota.kanaWarmupTarget > 0
                    ? `步骤 1 · 今日五十音听读热身（Day ${dayPlan?.day}）`
                    : `步骤 2 · 五十音读写与日语打字考察（Day ${dayPlan?.day}）`}
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                完成 {kanaTargetCount} 题即达标（进度 {kanaDoneCount}/{kanaTargetCount} 题）
              </h3>
            </div>

            {kanaAllDone && (
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs font-bold inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  考察达标
                </span>
                <button
                  type="button"
                  onClick={handleKanaRestart}
                  className="min-h-[34px] px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>再练一轮</span>
                </button>
              </div>
            )}
          </div>

          {/* Morning Gojuon quick row preview (so beginner sees today's rows before answering!) */}
          {quota.kanaWarmupTarget > 0 && dayNewRows.length > 0 && (
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700 p-3 space-y-2">
              <div className="text-[11px] font-bold text-slate-500">
                本日新学假名速览（点按听读后再做下方热身题）：
              </div>
              <div className="flex flex-wrap gap-1.5">
                {dayNewRows.flatMap((r) => r.items).map((it) => {
                  const key = `m-new-${it.hira}`;
                  const playing = speakingKey === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => playJpAudio(it.hira, key)}
                      className={`min-h-[40px] px-2.5 rounded-xl border font-jp inline-flex items-center gap-1.5 text-sm transition-all ${
                        playing
                          ? 'bg-jp text-white border-jp'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white'
                      }`}
                    >
                      <span className="font-bold">{it.hira}</span>
                      <span className={`text-xs ${playing ? 'text-rose-100' : 'text-slate-400'}`}>
                        {it.kata}
                      </span>
                      <span className={`font-mono text-[10px] ${playing ? 'text-white' : 'text-jp'}`}>
                        {it.romaji}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Active Kana Question Card */}
          {currentKanaQ && (
            <div className="space-y-3.5 pt-1">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="px-2.5 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/60 text-jp dark:text-rose-300 font-bold">
                  {currentKanaQ.typeLabel}
                </span>
                <span className="font-mono">
                  第 {kanaIdx + 1} / {kanaQuestions.length} 题 · 答对 {kanaCorrectCount} 题
                </span>
              </div>

              <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                {currentKanaQ.prompt}
              </p>

              <div className="flex flex-wrap items-center gap-3">
                {currentKanaQ.bigSymbol && (
                  <div className="px-5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-jp text-3xl font-black text-slate-900 dark:text-white">
                    {currentKanaQ.bigSymbol}
                  </div>
                )}
                {currentKanaQ.audioText && (
                  <button
                    type="button"
                    onClick={() => playJpAudio(currentKanaQ.audioText, 'q-audio')}
                    className="min-h-[44px] px-4 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-jp dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-xs sm:text-sm font-semibold inline-flex items-center gap-2"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>播放标准读音</span>
                  </button>
                )}
              </div>

              {currentKanaQ.sentence && (
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700 px-3.5 py-2 text-xs">
                  <div className="font-jp font-semibold text-slate-800 dark:text-slate-100">
                    例句：{currentKanaQ.sentence}
                  </div>
                  <div className="text-slate-500">{currentKanaQ.sentenceZh}</div>
                </div>
              )}

              {/* IME Typing Input vs Multiple Choice */}
              {currentKanaQ.type === 'ime_typing' ? (
                <form onSubmit={handleKanaTypingSubmit} className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>
                      提示：<strong className="text-jp dark:text-rose-400">{currentKanaQ.cueText}</strong>
                    </span>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={allowRomajiFallback}
                        onChange={(e) => setAllowRomajiFallback(e.target.checked)}
                        className="rounded border-slate-300 text-jp focus:ring-jp"
                      />
                      <span>允许罗马音</span>
                    </label>
                  </div>

                  <div className="flex gap-2">
                    <input
                      ref={kanaInputRef}
                      type="text"
                      lang="ja"
                      autoComplete="off"
                      autoCorrect="off"
                      spellCheck={false}
                      disabled={kanaTypingState !== null}
                      value={kanaTyped}
                      onChange={(e) => setKanaTyped(e.target.value)}
                      onCompositionStart={() => {
                        kanaComposingRef.current = true;
                      }}
                      onCompositionEnd={() => {
                        kanaComposingRef.current = false;
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && kanaComposingRef.current) {
                          e.preventDefault();
                        }
                      }}
                      placeholder="用日语输入法打出假名后按回车..."
                      className="flex-1 min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-jp text-lg font-bold text-slate-900 dark:text-white focus:outline-none focus:border-jp"
                    />
                    {kanaTypingState === null && (
                      <button
                        type="submit"
                        className="min-h-[48px] px-5 rounded-xl bg-jp hover:bg-jp-dark text-white text-sm font-bold shrink-0"
                      >
                        校验
                      </button>
                    )}
                  </div>

                  {kanaTypingState && (
                    <div
                      className={`p-3 rounded-xl border text-xs sm:text-sm space-y-1 ${
                        kanaTypingState === 'correct'
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                          : 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200'
                      }`}
                    >
                      <div className="font-bold flex items-center gap-1.5">
                        {kanaTypingState === 'correct' ? (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            <span>打字完全正确！「{currentKanaQ.preferredDisplay}」</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-4 h-4" />
                            <span>正确答案：「{currentKanaQ.preferredDisplay}」</span>
                          </>
                        )}
                      </div>
                      <p className="opacity-90">{currentKanaQ.explanation}</p>
                    </div>
                  )}
                </form>
              ) : (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2.5">
                    {currentKanaQ.options.map((opt, idx) => {
                      const answered = kanaPicked !== null;
                      const isCorrect = idx === currentKanaQ.answerIndex;
                      const isPicked = idx === kanaPicked;
                      let cls =
                        'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white hover:border-jp';
                      if (answered) {
                        if (isCorrect) {
                          cls =
                            'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-400 text-emerald-800 dark:text-emerald-200';
                        } else if (isPicked) {
                          cls =
                            'bg-rose-50 dark:bg-rose-950/50 border-rose-400 text-rose-800 dark:text-rose-200';
                        } else {
                          cls =
                            'bg-slate-50/50 dark:bg-slate-900 border-slate-200/50 dark:border-slate-800 text-slate-400';
                        }
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={answered}
                          onClick={() => handleKanaPick(idx)}
                          className={`min-h-[52px] px-3 py-2 rounded-xl border-2 font-jp font-bold transition-all ${
                            currentKanaQ.type === 'context_word'
                              ? 'text-xs sm:text-sm text-left'
                              : 'text-xl sm:text-2xl text-center'
                          } ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {kanaPicked !== null && (
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                      <span className="font-bold mr-1.5">
                        {kanaPicked === currentKanaQ.answerIndex ? '✓ 回答正确！' : '✗ 解析：'}
                      </span>
                      {currentKanaQ.explanation}
                    </div>
                  )}
                </div>
              )}

              {(kanaPicked !== null || kanaTypingState !== null) && kanaIdx + 1 < kanaQuestions.length && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleKanaNext}
                    className="min-h-[42px] px-5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs sm:text-sm font-bold inline-flex items-center gap-1"
                  >
                    <span>下一题</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* ===================== MODULE C: INLINE JP FLASHCARD REVIEW (q1-2+ ONLY) ===================== */}
      {quota.jpCardsTarget > 0 && currentJpCard && (
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-jp dark:text-rose-400">
                <Layers className="w-4 h-4" />
                <span>步骤 1 · 内置日语 SRS 词卡速刷</span>
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                完成 {quota.jpCardsTarget} 张词卡复习（进度 {Math.min(jpCardsDone, quota.jpCardsTarget)}/{quota.jpCardsTarget}）
              </h3>
            </div>
            {jpCardsDone >= quota.jpCardsTarget && (
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs font-bold inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                词卡达标
              </span>
            )}
          </div>

          <div
            role="button"
            tabIndex={0}
            onClick={() => setCardFlipped((f) => !f)}
            onKeyDown={(e) => {
              if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                setCardFlipped((f) => !f);
              }
            }}
            className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-5 text-center space-y-3 cursor-pointer hover:border-jp/60 transition-all"
          >
            <div className="flex items-center justify-center gap-2">
              <span className="font-jp text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                {currentJpCard.front}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  speakText(currentJpCard.front, 'jp', 0.9);
                }}
                aria-label="朗读词条"
                className="w-9 h-9 rounded-full bg-rose-50 dark:bg-rose-950/60 text-jp inline-flex items-center justify-center"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
            {currentJpCard.reading && (
              <div className="font-jp text-sm text-slate-500">{currentJpCard.reading}</div>
            )}
            {!cardFlipped ? (
              <div className="text-xs text-slate-400 pt-2">点击卡片翻转查看释义与例句</div>
            ) : (
              <div className="pt-3 border-t border-slate-200 dark:border-slate-700 space-y-2 text-left">
                <div className="text-base font-bold text-jp dark:text-rose-400 text-center">
                  {currentJpCard.back}
                </div>
                {currentJpCard.example && (
                  <div className="rounded-xl bg-white dark:bg-slate-900 p-3 text-xs space-y-1 border border-slate-200/70 dark:border-slate-800">
                    <div className="font-jp font-semibold text-slate-800 dark:text-slate-100">
                      {currentJpCard.example}
                    </div>
                    <div className="text-slate-500">{currentJpCard.exampleZh}</div>
                  </div>
                )}
              </div>
            )}
          </div>

          {cardFlipped ? (
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleRateInlineCard(1)}
                className="min-h-[46px] rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-jp dark:text-rose-300 text-xs font-bold"
              >
                没记住（重现）
              </button>
              <button
                type="button"
                onClick={() => handleRateInlineCard(3)}
                className="min-h-[46px] rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 text-xs font-bold"
              >
                有印象（1天后）
              </button>
              <button
                type="button"
                onClick={() => handleRateInlineCard(5)}
                className="min-h-[46px] rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-bold"
              >
                秒懂（4天后）
              </button>
            </div>
          ) : (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setCardFlipped(true)}
                className="min-h-[44px] px-6 rounded-xl bg-jp hover:bg-jp-dark text-white text-xs sm:text-sm font-bold"
              >
                翻转查看答案
              </button>
            </div>
          )}
        </section>
      )}

      {/* ===================== MODULE D: INLINE CONSOLIDATION QUIZ / FR WARM-UP ===================== */}
      {quizTargetCount > 0 && (
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div
                className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                  quizLang === 'fr' ? 'text-fr dark:text-blue-400' : 'text-jp dark:text-rose-400'
                }`}
              >
                <BookOpenCheck className="w-4 h-4" />
                <span>
                  步骤 2 · {quota.frDrillTarget > 0 ? '法语热身随堂小测' : '本阶段随堂巩固测验'}
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                完成 {quizTargetCount} 道题即达标（当前 {quizAnsweredCount}/{quizTargetCount} 题）
              </h3>
            </div>

            {quizAllDone && (
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs font-bold inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  巩固题达标
                </span>
                <button
                  type="button"
                  onClick={handleRestartQuiz}
                  className="min-h-[34px] px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>再刷一套</span>
                </button>
              </div>
            )}
          </div>

          {currentQuizQ && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 font-semibold">
                  {currentQuizQ.category}
                </span>
                <span className="font-mono">
                  第 {quizIdx + 1} / {quizList.length} 题 · 答对 {quizCorrectCount} 题
                </span>
              </div>

              <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-relaxed">
                {currentQuizQ.question}
              </p>

              <div className="space-y-2">
                {currentQuizQ.options.map((opt, idx) => {
                  const answered = quizPicked !== null;
                  const isCorrect = idx === currentQuizQ.answerIndex;
                  const isPicked = idx === quizPicked;
                  let cls =
                    'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-slate-400';
                  if (answered) {
                    if (isCorrect) {
                      cls =
                        'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-400 text-emerald-800 dark:text-emerald-200';
                    } else if (isPicked) {
                      cls =
                        'bg-rose-50 dark:bg-rose-950/50 border-rose-400 text-rose-800 dark:text-rose-200';
                    } else {
                      cls =
                        'bg-slate-50/50 dark:bg-slate-900 border-slate-200/50 dark:border-slate-800 text-slate-400';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={answered}
                      onClick={() => handlePickQuizOption(idx)}
                      className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border-2 text-left text-xs sm:text-sm font-semibold transition-all ${cls}`}
                    >
                      {String.fromCharCode(65 + idx)}. {opt}
                    </button>
                  );
                })}
              </div>

              {quizPicked !== null && (
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2 text-xs sm:text-sm">
                  <div className="font-bold text-slate-800 dark:text-slate-100">
                    {quizPicked === currentQuizQ.answerIndex ? '✓ 回答正确！' : '✗ 回答有误 · 解析：'}
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    {currentQuizQ.explanation}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    {quizPicked !== currentQuizQ.answerIndex ? (
                      <button
                        type="button"
                        onClick={() =>
                          onAddMistake?.({
                            lang: currentQuizQ.lang,
                            category: currentQuizQ.category || '语法',
                            sentence: currentQuizQ.question,
                            analysis: `正确答案：${currentQuizQ.options[currentQuizQ.answerIndex]}。${currentQuizQ.explanation}`,
                          })
                        }
                        className="min-h-[36px] px-3 rounded-lg bg-rose-50 dark:bg-rose-950/60 text-jp dark:text-rose-300 text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <BookmarkPlus className="w-3.5 h-3.5" />
                        <span>收入错题本</span>
                      </button>
                    ) : (
                      <span />
                    )}

                    {quizIdx + 1 < quizList.length && (
                      <button
                        type="button"
                        onClick={handleNextQuizQuestion}
                        className="min-h-[40px] px-4 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold inline-flex items-center gap-1"
                      >
                        <span>下一题</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Supplementary External Links */}
      {(task.resources || []).length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>拓展学习工具</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {task.resources.map((res) => (
              <button
                key={res.id}
                type="button"
                onClick={() => {
                  if (res.url.startsWith('#internal:')) {
                    onNavigateInternal?.(res.url.replace('#internal:', ''));
                  } else {
                    window.open(res.url, '_blank', 'noopener,noreferrer');
                  }
                }}
                className="min-h-[38px] px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 hover:bg-slate-100"
              >
                <ExternalLink className="w-3.5 h-3.5 text-fr" />
                <span>{res.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
