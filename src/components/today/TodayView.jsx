import React, { useMemo } from 'react';
import {
  Briefcase,
  Coffee,
  CheckCircle2,
  Compass,
  ChevronRight,
  Grid,
} from 'lucide-react';
import {
  getAdaptedTasks,
  getActiveRoadmapStages,
  getActiveKanaBatch,
} from '../../utils/stagePlanner';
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
  onOpenKanaChart,
  onUpdateTaskProgress,
  onAutoCompleteTask,
  onUpdateKanaProgress,
  onGraduateGojuonStage,
  activeTimerTaskId,
  isTimerRunning,
  onStartFocusTimer,
  onNavigateInternal,
  srs,
  onAddMistake,
  onAddCard,
  addToast,
}) {
  const tasks = useMemo(
    () => getAdaptedTasks(state.roadmap, dayMode, state.kanaProgress),
    [state.roadmap, dayMode, state.kanaProgress]
  );
  const activeStages = useMemo(
    () => getActiveRoadmapStages(state.roadmap),
    [state.roadmap]
  );
  const isGojuonStage = !activeStages.jp || activeStages.jp.itemId === 'q1-1';
  const kanaBatch = useMemo(
    () => getActiveKanaBatch(state.kanaProgress),
    [state.kanaProgress]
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
        onOpenKanaChart={onOpenKanaChart}
        onUpdateTaskProgress={onUpdateTaskProgress}
        onAutoCompleteTask={onAutoCompleteTask}
        onUpdateKanaProgress={onUpdateKanaProgress}
        onGraduateGojuonStage={onGraduateGojuonStage}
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
      {/* Clean Top Bar: Mode Switch + Completion Count + Pure Gojuon Chart Reference Button */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 px-3.5 py-2.5 shadow-sm">
        <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
          <button
            type="button"
            onClick={() => onDayModeChange('weekday')}
            className={`min-h-[38px] px-3 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-all ${
              dayMode === 'weekday'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5 text-jp" />
            <span>工作日（105m）</span>
          </button>
          <button
            type="button"
            onClick={() => onDayModeChange('sunday')}
            className={`min-h-[38px] px-3 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-all ${
              dayMode === 'sunday'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Coffee className="w-3.5 h-3.5 text-fr" />
            <span>周日复盘（90m）</span>
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>
              <strong className="text-slate-900 dark:text-white">{completedCount}</strong>/{tasks.length}
            </span>
          </span>
          <button
            type="button"
            onClick={onOpenKanaChart}
            className="min-h-[38px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 hover:border-jp/60 transition-colors"
          >
            <Grid className="w-3.5 h-3.5 text-jp" />
            <span>五十音图</span>
          </button>
        </div>
      </div>

      {/* Slim Stage & Pace Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 px-4 py-3 shadow-sm flex flex-wrap items-center justify-between gap-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
          <span className="inline-flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-200 shrink-0">
            <Compass className="w-4 h-4 text-jp" />
            <span>当前进程</span>
          </span>

          {isGojuonStage ? (
            <span className="text-slate-600 dark:text-slate-300">
              <strong className="text-jp dark:text-rose-400">
                五十音 Day {kanaBatch.dayPlan.day}/{kanaBatch.planDays}
              </strong>
              <span className="mx-1.5 text-slate-300 dark:text-slate-700">|</span>
              <span>
                {kanaBatch.newRowLabels ? `新学 ${kanaBatch.newRowLabels}` : '全表总验收'}
                {kanaBatch.reviewRowLabels ? ` · 复习 ${kanaBatch.reviewRowLabels}` : ''}
              </span>
            </span>
          ) : (
            activeStages.jp && (
              <span className="text-slate-600 dark:text-slate-300 truncate max-w-[260px] sm:max-w-md">
                <strong className="text-jp dark:text-rose-400 mr-1">{activeStages.jp.week}</strong>
                {activeStages.jp.title}
              </span>
            )
          )}
        </div>

        {/* If in Stage 1 (Gojuon), let user pick 7 / 10 / 14 day pace right here cleanly */}
        {isGojuonStage ? (
          <div className="inline-flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg shrink-0">
            {[7, 10, 14].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => onUpdateKanaProgress?.({ planDays: d })}
                className={`px-2 py-1 rounded-md text-[11px] font-bold transition-colors ${
                  kanaBatch.planDays === d
                    ? 'bg-white dark:bg-slate-900 text-jp shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {d}天计划
              </button>
            ))}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onNavigateInternal?.('roadmap')}
            className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white inline-flex items-center gap-0.5 shrink-0"
          >
            <span>查看路线</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Focused Daily Task Cards (Clean, Uncluttered, No Manual Checkboxes) */}
      <div className="space-y-3.5">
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
    </div>
  );
}
