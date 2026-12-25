import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Volume2,
  CheckCircle2,
  XCircle,
  Sparkles,
  Keyboard,
  BookOpen,
  Grid,
  Play,
  RotateCcw,
  Award,
  ArrowRight,
  Flame,
  Eye,
  EyeOff,
  ChevronRight,
} from 'lucide-react';
import {
  KANA_ROWS,
  KANA_ROW_MAP,
  KANA_CONTEXT_WORDS,
  BASIC_GREETINGS,
  buildKanaPlan,
  generateKanaDayExam,
  buildTypingDrillPool,
} from '../../data/kanaCurriculum';
import { speakText } from '../../utils/audio';

const PLAN_OPTIONS = [
  { days: 7, label: '7天速通', desc: '每天3行 · 高强度' },
  { days: 10, label: '10天稳扎', desc: '推荐 · 每天2行+复习' },
  { days: 14, label: '14天轻松', desc: '每天1行 · 零压力' },
];

function normalizeInput(val = '') {
  return String(val)
    .trim()
    .replace(/\s+/g, '')
    .toLowerCase();
}

export function KanaView({ kanaProgress, onUpdateKanaProgress, addToast }) {
  const planDays = kanaProgress?.planDays || 10;
  const completedDays = kanaProgress?.completedDays || {};
  const typingBestStreak = kanaProgress?.typingBestStreak || 0;

  const plan = useMemo(() => buildKanaPlan(planDays), [planDays]);

  // Default selected day: first uncompleted day in current plan
  const firstPendingDay = useMemo(() => {
    const found = plan.find((d) => !completedDays[`${planDays}-${d.day}`]);
    return found ? found.day : plan[plan.length - 1]?.day || 1;
  }, [plan, completedDays, planDays]);

  const [subTab, setSubTab] = useState('plan'); // 'plan' | 'typing' | 'chart'
  const [selectedDay, setSelectedDay] = useState(firstPendingDay);

  useEffect(() => {
    if (selectedDay > plan.length) {
      setSelectedDay(firstPendingDay);
    }
  }, [plan.length, selectedDay, firstPendingDay]);

  const currentDayPlan = useMemo(
    () => plan.find((d) => d.day === selectedDay) || plan[0],
    [plan, selectedDay]
  );

  const completedCount = useMemo(
    () => plan.filter((d) => Boolean(completedDays[`${planDays}-${d.day}`])).length,
    [plan, completedDays, planDays]
  );

  // Audio playback helper
  const [speakingKey, setSpeakingKey] = useState('');
  const playAudio = (text, key = '') => {
    if (key) setSpeakingKey(key);
    const res = speakText(text, 'jp', 0.9, {
      onError: (msg) => addToast?.(msg, 'warning'),
    });
    if (!res.ok && res.reason) {
      addToast?.(res.reason, 'warning');
    }
    if (key) {
      setTimeout(() => setSpeakingKey((cur) => (cur === key ? '' : cur)), 800);
    }
  };

  // ===================== 1. DAILY EXAM STATE =====================
  const [examQuestions, setExamQuestions] = useState(null);
  const [examIndex, setExamIndex] = useState(0);
  const [examSelected, setExamSelected] = useState(null);
  const [examTyped, setExamTyped] = useState('');
  const [examTypingResult, setExamTypingResult] = useState(null); // null | 'correct' | 'wrong'
  const [examScore, setExamScore] = useState(0);
  const [examFinished, setExamFinished] = useState(false);
  const [allowRomajiFallback, setAllowRomajiFallback] = useState(false);
  const examComposingRef = useRef(false);
  const examInputRef = useRef(null);

  const activeExamQ = examQuestions ? examQuestions[examIndex] : null;

  // Auto-focus typing input & play listening question audio smoothly
  useEffect(() => {
    if (!activeExamQ || examFinished) return;
    if (activeExamQ.type === 'ime_typing') {
      setTimeout(() => examInputRef.current?.focus(), 80);
    }
    if (activeExamQ.type === 'listen_pick' && activeExamQ.audioText) {
      playAudio(activeExamQ.audioText, 'exam-auto');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examIndex, examQuestions, examFinished]);

  const handleStartExam = () => {
    const qs = generateKanaDayExam(currentDayPlan);
    setExamQuestions(qs);
    setExamIndex(0);
    setExamSelected(null);
    setExamTyped('');
    setExamTypingResult(null);
    setExamScore(0);
    setExamFinished(false);
  };

  const handleExamPick = (idx) => {
    if (examSelected !== null || !activeExamQ) return;
    setExamSelected(idx);
    if (idx === activeExamQ.answerIndex) {
      setExamScore((s) => s + 1);
    }
  };

  const handleExamTypingSubmit = (e) => {
    e?.preventDefault();
    if (!activeExamQ || examTypingResult !== null) return;
    const norm = normalizeInput(examTyped);
    if (!norm) return;

    const matchKana = (activeExamQ.expectedAnswers || []).some(
      (ans) => normalizeInput(ans) === norm
    );
    const matchRomaji =
      allowRomajiFallback &&
      (activeExamQ.romajiFallback || []).some((ans) => normalizeInput(ans) === norm);

    if (matchKana || matchRomaji) {
      setExamTypingResult('correct');
      setExamScore((s) => s + 1);
    } else {
      // Gentle nudge if they typed romaji while Japanese IME mode is preferred
      const looksLikeRomaji =
        !allowRomajiFallback &&
        (activeExamQ.romajiFallback || []).some((ans) => normalizeInput(ans) === norm);
      if (looksLikeRomaji) {
        addToast?.('检测到罗马音输入，请切换日语输入法输入假名（或开启下方罗马音兼容）', 'info', 2800);
        return;
      }
      setExamTypingResult('wrong');
    }
  };

  const handleExamNext = () => {
    if (!examQuestions) return;
    if (examIndex + 1 < examQuestions.length) {
      setExamIndex((i) => i + 1);
      setExamSelected(null);
      setExamTyped('');
      setExamTypingResult(null);
    } else {
      setExamFinished(true);
      const accuracy = Math.round((examScore / examQuestions.length) * 100);
      if (accuracy >= 70) {
        const dayKey = `${planDays}-${currentDayPlan.day}`;
        onUpdateKanaProgress?.({
          completedDays: {
            ...completedDays,
            [dayKey]: {
              passedAt: Date.now(),
              accuracy,
            },
          },
          currentDay: Math.min(plan.length, currentDayPlan.day + 1),
        });
        addToast?.(`第 ${currentDayPlan.day} 天五十音考察通关（正确率 ${accuracy}%）！`, 'success', 4000);
      }
    }
  };

  // ===================== 2. DEDICATED IME TYPING DRILL =====================
  const [typingMode, setTypingMode] = useState('words'); // 'words' | 'hira' | 'kata' | 'greetings'
  const [blindAudioMode, setBlindAudioMode] = useState(false);
  const [typingPool, setTypingPool] = useState(() => buildTypingDrillPool('words'));
  const [typingIdx, setTypingIdx] = useState(0);
  const [typingInput, setTypingInput] = useState('');
  const [typingStatus, setTypingStatus] = useState(null); // null | 'correct' | 'wrong'
  const [typingStreak, setTypingStreak] = useState(0);
  const [typingStats, setTypingStats] = useState({ right: 0, total: 0 });
  const drillComposingRef = useRef(false);
  const drillInputRef = useRef(null);

  const currentDrill = typingPool[typingIdx % typingPool.length];

  const handleChangeTypingMode = (mode) => {
    setTypingMode(mode);
    setTypingPool(buildTypingDrillPool(mode));
    setTypingIdx(0);
    setTypingInput('');
    setTypingStatus(null);
  };

  const advanceDrill = () => {
    const nextIdx = typingIdx + 1;
    if (nextIdx >= typingPool.length) {
      setTypingPool(buildTypingDrillPool(typingMode));
      setTypingIdx(0);
    } else {
      setTypingIdx(nextIdx);
    }
    setTypingInput('');
    setTypingStatus(null);
    setTimeout(() => {
      drillInputRef.current?.focus();
    }, 50);
  };

  useEffect(() => {
    if (subTab === 'typing' && blindAudioMode && currentDrill?.audio) {
      playAudio(currentDrill.audio, 'drill-auto');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subTab, typingIdx, blindAudioMode]);

  const handleDrillSubmit = (e) => {
    e?.preventDefault();
    if (!currentDrill) return;
    if (typingStatus !== null) {
      advanceDrill();
      return;
    }
    const norm = normalizeInput(typingInput);
    if (!norm) return;

    const ok =
      currentDrill.expected.some((a) => normalizeInput(a) === norm) ||
      (allowRomajiFallback && currentDrill.romaji.some((a) => normalizeInput(a) === norm));

    if (!ok && !allowRomajiFallback && currentDrill.romaji.some((a) => normalizeInput(a) === norm)) {
      addToast?.('当前输入的是罗马音，请切换到日语输入法输入假名再按回车！', 'info', 2500);
      return;
    }

    setTypingStats((st) => ({ right: st.right + (ok ? 1 : 0), total: st.total + 1 }));
    if (ok) {
      const nextStreak = typingStreak + 1;
      setTypingStreak(nextStreak);
      setTypingStatus('correct');
      if (nextStreak > typingBestStreak) {
        onUpdateKanaProgress?.({ typingBestStreak: nextStreak });
      }
      playAudio(currentDrill.audio);
      setTimeout(() => {
        advanceDrill();
      }, 650);
    } else {
      setTypingStreak(0);
      setTypingStatus('wrong');
    }
  };

  // ===================== 3. FULL CHART STATE =====================
  const [chartGroup, setChartGroup] = useState('seion'); // 'seion' | 'dakuon' | 'youon' | 'greetings'
  const [chartScript, setChartScript] = useState('both'); // 'both' | 'hira' | 'kata'
  const [selectedKanaTip, setSelectedKanaTip] = useState(null);

  const dayNewRows = useMemo(
    () => (currentDayPlan?.newRows || []).map((id) => KANA_ROW_MAP.get(id)).filter(Boolean),
    [currentDayPlan]
  );
  const dayReviewRows = useMemo(
    () => (currentDayPlan?.reviewRows || []).map((id) => KANA_ROW_MAP.get(id)).filter(Boolean),
    [currentDayPlan]
  );
  const dayContextWords = useMemo(() => {
    const ids = new Set([
      ...(currentDayPlan?.newRows || []),
      ...(currentDayPlan?.reviewRows || []),
    ]);
    return KANA_CONTEXT_WORDS.filter((w) => ids.has(w.rowId)).slice(0, 6);
  }, [currentDayPlan]);

  const isDayDone = Boolean(completedDays[`${planDays}-${currentDayPlan?.day}`]);

  return (
    <div className="space-y-4">
      {/* Top Sub-tab Switcher (Plan & Exam | IME Typing Drill | Full Interactive Chart) */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-2 shadow-sm">
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { id: 'plan', label: '计划与考察', icon: BookOpen },
            { id: 'typing', label: '日语打字特训', icon: Keyboard },
            { id: 'chart', label: '完整点读表', icon: Grid },
          ].map((item) => {
            const Icon = item.icon;
            const active = subTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSubTab(item.id);
                  if (item.id !== 'plan') setExamQuestions(null);
                }}
                className={`min-h-[44px] px-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-all ${
                  active
                    ? 'bg-jp text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ===================== SUB-TAB 1: STUDY PLAN & MULTI-TYPE EXAM ===================== */}
      {subTab === 'plan' && (
        <div className="space-y-4">
          {/* Plan Duration Selector & Overall Progress */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-jp dark:text-rose-400">
                  <Sparkles className="w-4 h-4" />
                  <span>五十音图独立通关计划</span>
                </div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                  分批新学 + 间隔复习 + 词句打字考察
                </h2>
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-500 dark:text-slate-400">总通关进度</div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  <span className="text-jp">{completedCount}</span> / {plan.length} 天
                </div>
              </div>
            </div>

            {/* 7 / 10 / 14 Day Selector */}
            <div className="grid grid-cols-3 gap-2">
              {PLAN_OPTIONS.map((opt) => {
                const active = planDays === opt.days;
                return (
                  <button
                    key={opt.days}
                    type="button"
                    onClick={() => {
                      onUpdateKanaProgress?.({ planDays: opt.days });
                      setExamQuestions(null);
                      setSelectedDay(1);
                    }}
                    className={`min-h-[52px] p-2 rounded-xl border text-left transition-all ${
                      active
                        ? 'bg-rose-50 dark:bg-rose-950/40 border-jp text-jp dark:text-rose-300'
                        : 'bg-slate-50/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <div className="text-xs sm:text-sm font-bold">{opt.label}</div>
                    <div className="text-[10px] sm:text-[11px] opacity-80 truncate">{opt.desc}</div>
                  </button>
                );
              })}
            </div>

            {/* Progress Bar */}
            <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-jp rounded-full transition-all duration-300"
                style={{ width: `${Math.round((completedCount / plan.length) * 100)}%` }}
              />
            </div>

            {/* Day Chips Strip */}
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {plan.map((d) => {
                const done = Boolean(completedDays[`${planDays}-${d.day}`]);
                const active = selectedDay === d.day;
                return (
                  <button
                    key={d.day}
                    type="button"
                    onClick={() => {
                      setSelectedDay(d.day);
                      setExamQuestions(null);
                    }}
                    className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold shrink-0 inline-flex items-center gap-1 border transition-all ${
                      active
                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-transparent shadow-xs'
                        : done
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                    <span>Day {d.day}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Day: Either Study Preview OR Live 12-Question Exam */}
          {!examQuestions ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-5">
              {/* Day Header */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 dark:bg-rose-950/60 text-jp dark:text-rose-300">
                      Day {currentDayPlan.day} / {plan.length}
                    </span>
                    {isDayDone && (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        已通关（正确率 {completedDays[`${planDays}-${currentDayPlan.day}`]?.accuracy || 100}%）
                      </span>
                    )}
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-1.5">
                    {currentDayPlan.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                    {currentDayPlan.tip}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleStartExam}
                  className="min-h-[46px] w-full sm:w-auto px-5 rounded-xl bg-jp hover:bg-jp-dark text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>{isDayDone ? '再次挑战本日 12 题考察' : '开始本日 12 题综合考察'}</span>
                </button>
              </div>

              {/* Today's New Rows (with Origin + Mnemonic + Audio) */}
              {dayNewRows.length > 0 && (
                <div className="space-y-3">
                  <div className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-jp" />
                    <span>今日新学假名（点击卡片发声跟读 + 查看汉字字源助记）</span>
                  </div>

                  {dayNewRows.map((row) => (
                    <div key={row.id} className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-800 dark:text-slate-100">{row.label}</span>
                        <span className="text-slate-400">{row.subtitle}</span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                        {row.items.map((it) => {
                          const key = `new-${it.hira}`;
                          const active = speakingKey === key;
                          return (
                            <button
                              key={it.hira}
                              type="button"
                              onClick={() => playAudio(it.hira, key)}
                              className={`p-3 rounded-xl border text-left transition-all active:scale-95 ${
                                active
                                  ? 'bg-jp text-white border-jp shadow-sm'
                                  : 'bg-slate-50/80 dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-700 hover:border-jp/60'
                              }`}
                            >
                              <div className="flex items-baseline justify-between gap-1">
                                <div className="font-jp flex items-baseline gap-1.5">
                                  <span className="text-2xl font-black leading-none">{it.hira}</span>
                                  <span
                                    className={`text-sm font-bold ${
                                      active ? 'text-rose-100' : 'text-slate-400'
                                    }`}
                                  >
                                    {it.kata}
                                  </span>
                                </div>
                                <span
                                  className={`text-xs font-mono font-bold ${
                                    active ? 'text-white' : 'text-jp dark:text-rose-400'
                                  }`}
                                >
                                  {it.romaji}
                                </span>
                              </div>
                              <div
                                className={`text-[10px] mt-1.5 font-semibold ${
                                  active ? 'text-rose-100' : 'text-slate-500 dark:text-slate-400'
                                }`}
                              >
                                字源：{it.origin}
                              </div>
                              <p
                                className={`text-[11px] mt-0.5 leading-snug ${
                                  active ? 'text-rose-50' : 'text-slate-600 dark:text-slate-300'
                                }`}
                              >
                                {it.mnemonic}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Today's Spaced Review Rows */}
              {dayReviewRows.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-fr" />
                    <span>今日间隔复习行（速览听读，考察将同步抽测）</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {dayReviewRows.flatMap((r) => r.items).map((it) => {
                      const key = `rev-${it.hira}`;
                      const active = speakingKey === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => playAudio(it.hira, key)}
                          className={`min-h-[40px] px-2.5 rounded-xl border text-xs font-jp inline-flex items-center gap-1.5 transition-all ${
                            active
                              ? 'bg-fr text-white border-fr'
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-fr'
                          }`}
                        >
                          <span className="font-bold text-sm">{it.hira}</span>
                          <span className={active ? 'text-blue-100' : 'text-slate-400'}>{it.kata}</span>
                          <span className={`font-mono text-[10px] ${active ? 'text-blue-100' : 'text-fr'}`}>
                            {it.romaji}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Contextual Words & Example Sentences Preview */}
              {dayContextWords.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>本批真词与例句语境（告别孤立死背，点击整句跟读）</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {dayContextWords.map((w) => {
                      const key = `word-${w.kana}`;
                      const active = speakingKey === key;
                      return (
                        <button
                          key={w.kana}
                          type="button"
                          onClick={() => playAudio(w.sentence, key)}
                          className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2 transition-all ${
                            active
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400'
                              : 'bg-slate-50/70 dark:bg-slate-800/50 border-slate-200/70 dark:border-slate-800 hover:border-emerald-400'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-baseline gap-2">
                              <span className="font-jp font-bold text-base text-slate-900 dark:text-white">
                                {w.kana}
                              </span>
                              <span className="text-xs text-slate-500 dark:text-slate-400">
                                {w.kanji} · {w.zh}
                              </span>
                              <span className="text-[11px] font-mono text-jp dark:text-rose-400">
                                {w.romaji}
                              </span>
                            </div>
                            <div className="font-jp text-xs text-slate-600 dark:text-slate-300 mt-1 truncate">
                              {w.sentence}
                              <span className="font-sans text-slate-400 ml-1.5">({w.sentenceZh})</span>
                            </div>
                          </div>
                          <Volume2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Exam Question Types Banner */}
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
                <span>
                  本日考察含 <strong>5 大题型（12 题）</strong>：听音辨假名 · 平片互译 · 词句语境 ·{' '}
                  <strong className="text-jp dark:text-rose-400">日语输入法打字题</strong> · 易混快判（达 70% 自动通关）
                </span>
              </div>
            </div>
          ) : examFinished ? (
            /* Exam Summary Screen */
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-jp flex items-center justify-center mx-auto">
                <Award className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Day {currentDayPlan.day} 考察完成！
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  本次答对{' '}
                  <strong className="text-jp text-base">
                    {examScore} / {examQuestions.length}
                  </strong>{' '}
                  题（正确率 {Math.round((examScore / examQuestions.length) * 100)}%）
                </p>
                {Math.round((examScore / examQuestions.length) * 100) >= 70 ? (
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold mt-1">
                    已达到 70% 通关线，系统已自动为你点亮 Day {currentDayPlan.day} 勋章！
                  </p>
                ) : (
                  <p className="text-xs text-amber-600 dark:text-amber-400 font-semibold mt-1">
                    未达 70% 通关线，建议回看一眼假名字源助记后重新挑战！
                  </p>
                )}
              </div>
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setExamQuestions(null)}
                  className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-600 dark:text-slate-300"
                >
                  返回本日学习表
                </button>
                <button
                  type="button"
                  onClick={handleStartExam}
                  className="min-h-[44px] px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>再测一套新题</span>
                </button>
                {currentDayPlan.day < plan.length && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDay(currentDayPlan.day + 1);
                      setExamQuestions(null);
                    }}
                    className="min-h-[44px] px-5 rounded-xl bg-jp hover:bg-jp-dark text-white text-sm font-bold inline-flex items-center gap-1.5"
                  >
                    <span>进入 Day {currentDayPlan.day + 1}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ) : (
            /* Live Multi-Type Exam Card */
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-6 shadow-sm space-y-4">
              {/* Exam Top Bar */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-jp text-white">
                    {activeExamQ.typeLabel}
                  </span>
                  <span className="text-xs font-mono font-semibold text-slate-500">
                    第 {examIndex + 1} / {examQuestions.length} 题
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setExamQuestions(null)}
                  className="text-xs font-medium text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  退出考察
                </button>
              </div>

              {/* Exam Progress Bar */}
              <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-jp rounded-full transition-all"
                  style={{ width: `${Math.round(((examIndex + 1) / examQuestions.length) * 100)}%` }}
                />
              </div>

              {/* Question Prompt & Media */}
              <div className="space-y-3 py-1">
                <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                  {activeExamQ.prompt}
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  {activeExamQ.bigSymbol && (
                    <div className="px-5 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-jp text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
                      {activeExamQ.bigSymbol}
                    </div>
                  )}
                  {activeExamQ.audioText && (
                    <button
                      type="button"
                      onClick={() => playAudio(activeExamQ.audioText, 'exam-play')}
                      className="min-h-[46px] px-4 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-jp dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-sm font-semibold inline-flex items-center gap-2 hover:bg-rose-100 transition-colors"
                    >
                      <Volume2 className="w-5 h-5" />
                      <span>{activeExamQ.type === 'listen_pick' ? '重听题目发音' : '播放标准发音'}</span>
                    </button>
                  )}
                </div>

                {activeExamQ.sentence && (
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700 px-3.5 py-2.5 text-xs sm:text-sm space-y-0.5">
                    <div className="font-jp font-semibold text-slate-800 dark:text-slate-100">
                      例句：{activeExamQ.sentence}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400">{activeExamQ.sentenceZh}</div>
                  </div>
                )}
              </div>

              {/* Answer Input Area: IME Typing vs Multiple Choice */}
              {activeExamQ.type === 'ime_typing' ? (
                <form onSubmit={handleExamTypingSubmit} className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      提示：<strong className="text-jp dark:text-rose-400">{activeExamQ.cueText}</strong>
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
                      ref={examInputRef}
                      type="text"
                      lang="ja"
                      autoComplete="off"
                      autoCorrect="off"
                      spellCheck={false}
                      disabled={examTypingResult !== null}
                      value={examTyped}
                      onChange={(e) => setExamTyped(e.target.value)}
                      onCompositionStart={() => {
                        examComposingRef.current = true;
                      }}
                      onCompositionEnd={() => {
                        examComposingRef.current = false;
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && examComposingRef.current) {
                          e.preventDefault();
                        }
                      }}
                      placeholder="切换日语输入法输入假名，如 あさ..."
                      className="flex-1 min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-jp text-lg font-bold text-slate-900 dark:text-white focus:outline-none focus:border-jp"
                    />
                    {examTypingResult === null && (
                      <button
                        type="submit"
                        className="min-h-[48px] px-5 rounded-xl bg-jp hover:bg-jp-dark text-white text-sm font-bold shrink-0"
                      >
                        校验
                      </button>
                    )}
                  </div>

                  {examTypingResult && (
                    <div
                      className={`p-3.5 rounded-xl border text-xs sm:text-sm space-y-1 ${
                        examTypingResult === 'correct'
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                          : 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200'
                      }`}
                    >
                      <div className="font-bold flex items-center gap-1.5">
                        {examTypingResult === 'correct' ? (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            <span>输入完全正确！「{activeExamQ.preferredDisplay}」</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-4 h-4" />
                            <span>正确答案应为：「{activeExamQ.preferredDisplay}」</span>
                          </>
                        )}
                      </div>
                      <p className="opacity-90">{activeExamQ.explanation}</p>
                    </div>
                  )}
                </form>
              ) : (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2.5">
                    {activeExamQ.options.map((opt, idx) => {
                      const answered = examSelected !== null;
                      const isCorrect = idx === activeExamQ.answerIndex;
                      const isPicked = idx === examSelected;
                      let btnCls =
                        'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white hover:border-jp';
                      if (answered) {
                        if (isCorrect) {
                          btnCls =
                            'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-400 text-emerald-800 dark:text-emerald-200';
                        } else if (isPicked) {
                          btnCls =
                            'bg-rose-50 dark:bg-rose-950/50 border-rose-400 text-rose-800 dark:text-rose-200';
                        } else {
                          btnCls =
                            'bg-slate-50/50 dark:bg-slate-900 border-slate-200/60 dark:border-slate-800 text-slate-400';
                        }
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={answered}
                          onClick={() => handleExamPick(idx)}
                          className={`min-h-[54px] px-3 py-2.5 rounded-xl border-2 font-jp font-bold transition-all text-center ${
                            activeExamQ.type === 'context_word' ? 'text-xs sm:text-sm text-left' : 'text-xl sm:text-2xl'
                          } ${btnCls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {examSelected !== null && (
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                      <span className="font-bold mr-1.5">
                        {examSelected === activeExamQ.answerIndex ? '✓ 回答正确！' : '✗ 解析：'}
                      </span>
                      {activeExamQ.explanation}
                    </div>
                  )}
                </div>
              )}

              {/* Next Button */}
              {(examSelected !== null || examTypingResult !== null) && (
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={handleExamNext}
                    className="min-h-[44px] px-5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-bold inline-flex items-center gap-1.5"
                  >
                    <span>{examIndex + 1 < examQuestions.length ? '下一题' : '查看考察结果'}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ===================== SUB-TAB 2: DEDICATED JAPANESE IME TYPING DRILL ===================== */}
      {subTab === 'typing' && currentDrill && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Keyboard className="w-5 h-5 text-jp" />
                <span>日语输入法打字特训</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                配合你的日语输入法盲打输出，把假名形状、发音和手指肌肉记忆彻底打通
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-bold">
              <span className="px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 inline-flex items-center gap-1">
                <Flame className="w-3.5 h-3.5" />
                连击 {typingStreak}（最高 {typingBestStreak}）
              </span>
              {typingStats.total > 0 && (
                <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                  正确率 {Math.round((typingStats.right / typingStats.total) * 100)}%
                </span>
              )}
            </div>
          </div>

          {/* Drill Mode Chips + Blind Dictation Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'words', label: '高频词打字' },
                { id: 'hira', label: '平假名单字' },
                { id: 'kata', label: '片假名特训' },
                { id: 'greetings', label: '日常寒暄句' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleChangeTypingMode(m.id)}
                  className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold transition-colors ${
                    typingMode === m.id
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setBlindAudioMode((v) => !v)}
              className={`min-h-[38px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 ${
                blindAudioMode
                  ? 'bg-rose-50 dark:bg-rose-950/50 border-jp text-jp dark:text-rose-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-500'
              }`}
            >
              {blindAudioMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{blindAudioMode ? '听写盲打：开' : '听写盲打：关'}</span>
            </button>
          </div>

          {/* Active Typing Prompt Card */}
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 p-5 text-center space-y-3">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {currentDrill.prompt}
            </div>
            <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-jp">
              {blindAudioMode ? '🎧 听音盲打中…' : currentDrill.display}
            </div>
            {!blindAudioMode && (
              <div className="text-xs text-slate-500 dark:text-slate-400">{currentDrill.subHint}</div>
            )}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => playAudio(currentDrill.audio, 'drill-btn')}
                className="min-h-[40px] px-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-jp dark:text-rose-300 inline-flex items-center gap-1.5 shadow-xs"
              >
                <Volume2 className="w-4 h-4" />
                <span>播放读音</span>
              </button>
            </div>
          </div>

          {/* Typing Input Form */}
          <form onSubmit={handleDrillSubmit} className="space-y-3">
            <div className="flex gap-2">
              <input
                ref={drillInputRef}
                type="text"
                lang="ja"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                value={typingInput}
                onChange={(e) => setTypingInput(e.target.value)}
                onCompositionStart={() => {
                  drillComposingRef.current = true;
                }}
                onCompositionEnd={() => {
                  drillComposingRef.current = false;
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && drillComposingRef.current) {
                    e.preventDefault();
                  }
                }}
                placeholder="使用日语输入法输入假名后按回车..."
                className="flex-1 min-h-[50px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-jp text-xl font-bold text-slate-900 dark:text-white focus:outline-none focus:border-jp"
              />
              <button
                type="submit"
                className="min-h-[50px] px-5 rounded-xl bg-jp hover:bg-jp-dark text-white text-sm font-bold shrink-0"
              >
                {typingStatus === 'wrong' ? '下一题' : '提交'}
              </button>
            </div>

            {typingStatus === 'correct' && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs sm:text-sm font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>完美！「{currentDrill.preferred}」正在切下一题…</span>
              </div>
            )}

            {typingStatus === 'wrong' && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs sm:text-sm space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <XCircle className="w-4 h-4" />
                  <span>正确答案：{currentDrill.preferred}（{currentDrill.display}）</span>
                </div>
                <div className="opacity-90">{currentDrill.subHint}</div>
              </div>
            )}

            <div className="flex items-center justify-between text-xs text-slate-400">
              <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={allowRomajiFallback}
                  onChange={(e) => setAllowRomajiFallback(e.target.checked)}
                  className="rounded border-slate-300 text-jp focus:ring-jp"
                />
                <span>临时允许罗马音校验</span>
              </label>
              <button
                type="button"
                onClick={advanceDrill}
                className="text-slate-500 hover:text-slate-800 dark:hover:text-white font-medium"
              >
                跳过此题 →
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ===================== SUB-TAB 3: FULL INTERACTIVE KANA CHART ===================== */}
      {subTab === 'chart' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex flex-wrap rounded-xl bg-slate-100 dark:bg-slate-800 p-1 gap-1">
              {[
                { id: 'seion', label: '清音 (46)' },
                { id: 'dakuon', label: '浊/半浊音' },
                { id: 'youon', label: '拗音' },
                { id: 'greetings', label: '寒暄 10 句' },
              ].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setChartGroup(g.id)}
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors ${
                    chartGroup === g.id
                      ? 'bg-jp text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>

            {chartGroup !== 'greetings' && (
              <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden text-[11px] font-semibold">
                {[
                  { id: 'both', label: '平+片' },
                  { id: 'hira', label: '仅平假名' },
                  { id: 'kata', label: '仅片假名' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setChartScript(m.id)}
                    className={`px-2.5 py-1.5 transition-colors ${
                      chartScript === m.id
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                        : 'bg-white dark:bg-slate-900 text-slate-500'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {selectedKanaTip && chartGroup !== 'greetings' && (
            <div className="rounded-xl bg-rose-50/80 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
              <div>
                <span className="font-jp font-black text-base text-jp mr-2">
                  {selectedKanaTip.hira} / {selectedKanaTip.kata} ({selectedKanaTip.romaji})
                </span>
                <span className="text-slate-700 dark:text-slate-200">
                  字源「{selectedKanaTip.origin}」· {selectedKanaTip.mnemonic}
                </span>
              </div>
              <button
                type="button"
                onClick={() => playAudio(selectedKanaTip.hira, 'tip-play')}
                className="p-1.5 rounded-lg bg-jp text-white shrink-0"
                aria-label="再次播放"
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {chartGroup === 'greetings' ? (
            <div className="space-y-2">
              {BASIC_GREETINGS.map((g, idx) => {
                const key = `ch-greet-${idx}`;
                const active = speakingKey === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => playAudio(g.jp, key)}
                    className={`w-full p-3 rounded-xl border text-left flex items-center justify-between gap-3 transition-all ${
                      active
                        ? 'bg-rose-50 dark:bg-rose-950/50 border-jp'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-jp/50'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-jp text-base font-bold text-slate-900 dark:text-white">
                        {g.jp}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        <span className="font-mono text-[11px] mr-2">{g.romaji}</span>
                        <span>{g.zh}</span>
                      </div>
                    </div>
                    <Volume2 className="w-4 h-4 text-jp shrink-0" />
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="space-y-3">
              {KANA_ROWS.filter((r) => r.group === chartGroup).map((row) => (
                <div key={row.id} className="space-y-1.5">
                  <div className="text-[11px] font-bold text-slate-400 flex items-center justify-between">
                    <span>{row.label}</span>
                    <span>{row.subtitle}</span>
                  </div>
                  <div
                    className={`grid gap-1.5 ${
                      chartGroup === 'youon' ? 'grid-cols-3 sm:grid-cols-5' : 'grid-cols-5'
                    }`}
                  >
                    {row.items.map((it) => {
                      const key = `ch-${it.hira}`;
                      const active = speakingKey === key;
                      return (
                        <button
                          key={it.hira}
                          type="button"
                          onClick={() => {
                            setSelectedKanaTip(it);
                            playAudio(it.hira, key);
                          }}
                          className={`h-14 rounded-xl border flex flex-col items-center justify-center transition-all active:scale-95 ${
                            active
                              ? 'bg-jp text-white border-jp shadow-sm'
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-jp/60 text-slate-900 dark:text-white'
                          }`}
                        >
                          <div className="font-jp leading-none flex items-baseline gap-1">
                            {chartScript !== 'kata' && (
                              <span className="text-base sm:text-lg font-bold">{it.hira}</span>
                            )}
                            {chartScript !== 'hira' && (
                              <span
                                className={
                                  chartScript === 'kata'
                                    ? 'text-base sm:text-lg font-bold'
                                    : `text-xs ${active ? 'text-rose-100' : 'text-slate-400'}`
                                }
                              >
                                {it.kata}
                              </span>
                            )}
                          </div>
                          <span
                            className={`text-[10px] font-mono mt-1 ${
                              active ? 'text-rose-100' : 'text-slate-400'
                            }`}
                          >
                            {it.romaji}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
