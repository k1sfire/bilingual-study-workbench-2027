import React, { useMemo } from 'react';
import {
  Briefcase,
  Coffee,
  BookOpenCheck,
  CheckCircle2,
  Compass,
  ChevronRight,
  Languages,
} from 'lucide-react';
import { getAdaptedTasks, getActiveRoadmapStages } from '../../utils/stagePlanner';
import { TaskCard } from './TaskCard';
import { TaskSessionView } from './TaskSessionView';

export function TodayView({
  dayMode,
  onDayModeChange,
  state,
  metrics,
  activeSessionTaskId,
  onEnterSession,
  onExitSession,
  onUpdateTaskProgress,
  onAutoCompleteTask,
  activeTimerTaskId,
  isTimerRunning,
  onStartFocusTimer,
  onNavigateInternal,
  srs,
  onAddMistake,
  onAddCard,
  onTriggerPostStudyQuiz,
  addToast,
}) {
  const tasks = useMemo(
    () => getAdaptedTasks(state.roadmap, dayMode),
    [state.roadmap, dayMode]
  );
  const activeStages = useMemo(
    () => getActiveRoadmapStages(state.roadmap),
    [state.roadmap]
  );

  const todayCheckIns = state.checkIns?.[metrics.todayKey]?.tasks || {};
  const todayProgressMap = state.dailyTaskProgress?.[metrics.todayKey] || {};

  const activeSessionTask = useMemo(() => {
    if (!activeSessionTaskId) return null;
    return tasks.find((t) => t.id === activeSessionTaskId) || null;
  }, [tasks, activeSessionTaskId]);

  const completedCount = tasks.filter((t) => todayCheckIns[t.id]?.done).length;

  // Dedicated Focused Study Page for a specific daily module
  if (activeSessionTask) {
    return (
      <TaskSessionView
        task={activeSessionTask}
        progressEntry={todayProgressMap[activeSessionTask.id] || {}}
        isDone={Boolean(todayCheckIns[activeSessionTask.id]?.done)}
        isActiveTimer={activeTimerTaskId === activeSessionTask.id}
        isTimerRunning={activeTimerTaskId === activeSessionTask.id && isTimerRunning}
        onStartTimer={onStartFocusTimer}
        onBack={onExitSession}
        onUpdateTaskProgress={onUpdateTaskProgress}
        onAutoCompleteTask={onAutoCompleteTask}
        flashcards={state.flashcards}
        srs={srs}
        onAddMistake={onAddMistake}
        onAddCard={onAddCard}
        onNavigateInternal={onNavigateInternal}
        addToast={addToast}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Mode Switch Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 px-4 py-3 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
            <button
              type="button"
              onClick={() => onDayModeChange('weekday')}
              className={`min-h-[40px] px-3.5 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-all ${
                dayMode === 'weekday'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Briefcase className="w-4 h-4 text-jp" />
              <span>工作日模式（105m）</span>
            </button>
            <button
              type="button"
              onClick={() => onDayModeChange('sunday')}
              className={`min-h-[40px] px-3.5 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-all ${
                dayMode === 'sunday'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Coffee className="w-4 h-4 text-fr" />
              <span>周日复盘模式（90m）</span>
            </button>
          </div>
        </div>

        <div className="text-xs font-medium text-slate-500 dark:text-slate-400 inline-flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          <span>
            今日自动达成：<strong className="text-slate-900 dark:text-white">{completedCount}</strong> /{' '}
            {tasks.length} 项
          </span>
        </div>
      </div>

      {/* Active Roadmap Stage Sync Strip */}
      {(activeStages.jp || activeStages.fr) && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 px-4 py-3 shadow-sm flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 min-w-0 text-xs">
            <span className="inline-flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-200 shrink-0">
              <Compass className="w-4 h-4 text-jp" />
              <span>当前阶段</span>
            </span>
            {activeStages.jp && (
              <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 min-w-0">
                <span className="w-2 h-2 rounded-full bg-jp shrink-0" />
                <span className="font-semibold text-jp dark:text-rose-400 shrink-0">
                  {activeStages.jp.week}
                </span>
                <span className="truncate max-w-[220px] sm:max-w-[300px]">
                  {activeStages.jp.title}
                </span>
              </span>
            )}
            {activeStages.fr && (
              <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 min-w-0">
                <span className="w-2 h-2 rounded-full bg-fr shrink-0" />
                <span className="font-semibold text-fr dark:text-blue-400 shrink-0">
                  {activeStages.fr.week}
                </span>
                <span className="truncate max-w-[200px] sm:max-w-[250px]">
                  {activeStages.fr.title}
                </span>
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => onNavigateInternal?.('roadmap')}
            className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white inline-flex items-center gap-0.5 shrink-0"
          >
            <span>查看路线</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Content: Task Module Cards + Compact Right Sidebar on Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-8 space-y-3.5">
          {tasks.map((task) => {
            const isDone = Boolean(todayCheckIns[task.id]?.done);
            const isActiveTimer = activeTimerTaskId === task.id;
            return (
              <TaskCard
                key={task.id}
                task={task}
                progressEntry={todayProgressMap[task.id] || {}}
                isDone={isDone}
                isActiveTimer={isActiveTimer}
                isTimerRunning={isActiveTimer && isTimerRunning}
                onEnterSession={(t) => onEnterSession?.(t.id)}
                onStartTimer={onStartFocusTimer}
              />
            );
          })}
        </div>

        {/* Right Sticky Quick Cards */}
        <div className="lg:col-span-4 space-y-3.5 lg:sticky lg:top-20">
          {/* Permanent Gojuon Quick Entrance */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 inline-flex items-center gap-1.5">
                <Languages className="w-4 h-4 text-jp" />
                <span>五十音图已独立常驻</span>
              </h4>
              <span className="text-[11px] font-semibold text-jp bg-rose-50 dark:bg-rose-950/60 px-2 py-0.5 rounded-full">
                含打字题
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              五十音图已拆分为独立常驻模块，内置 7/10/14 天计划、每日分批新学复习、词句语境与日语输入法打字特训。
            </p>
            <button
              type="button"
              onClick={() => onNavigateInternal?.('kana')}
              className="w-full min-h-[42px] px-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-jp dark:text-rose-300 text-xs font-bold hover:bg-rose-100 dark:hover:bg-rose-900/50 inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>前往五十音计划与打字考察</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Extra Random Consolidation Quiz */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 inline-flex items-center gap-1.5">
                <BookOpenCheck className="w-4 h-4 text-fr" />
                <span>自由随堂加练</span>
              </h4>
              <span className="text-[11px] text-slate-400">内置题库 + Gemini</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              每个学习模块完成后都会自动打勾累计时长；若想额外巩固，可随时随机抽 5 道双语题加练。
            </p>
            <button
              type="button"
              onClick={() =>
                onTriggerPostStudyQuiz?.({
                  title: '双语随堂自由加练',
                  subtitle: '随时检验当前路线阶段的核心掌握度',
                  lang: 'both',
                  stageId: activeStages.jp?.itemId || '',
                })
              }
              className="w-full min-h-[42px] px-3 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-fr dark:text-blue-300 text-xs font-bold hover:bg-blue-100 dark:hover:bg-blue-900/50 inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <BookOpenCheck className="w-4 h-4" />
              <span>随机抽 5 道双语巩固题</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
