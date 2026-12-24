import React, { useState, useMemo, useRef } from 'react';
import { Briefcase, Coffee, Video, BookOpenCheck, CheckCircle2 } from 'lucide-react';
import { INITIAL_WEEKDAY_TASKS, INITIAL_SUNDAY_TASKS } from '../../data/initialSchedule';
import { TaskCard } from './TaskCard';
import { FocusTimerPanel } from './FocusTimerPanel';
import { VideoDrawer } from './VideoDrawer';

export function TodayView({
  dayMode,
  onDayModeChange,
  state,
  metrics,
  onToggleTask,
  onSettleTimerTask,
  onAddTaskResource,
  onRemoveTaskResource,
  onNavigateInternal,
  onAddMistake,
  onAddCard,
  onTriggerPostStudyQuiz,
  addToast,
}) {
  const tasks = dayMode === 'sunday' ? INITIAL_SUNDAY_TASKS : INITIAL_WEEKDAY_TASKS;
  const todayCheckIns = state.checkIns?.[metrics.todayKey]?.tasks || {};

  const [selectedTaskId, setSelectedTaskId] = useState(tasks[0]?.id || 'wk-morning');
  const [videoDrawerState, setVideoDrawerState] = useState({
    open: false,
    resource: null,
    lang: 'jp',
  });
  const timerSectionRef = useRef(null);

  const activeTask = useMemo(() => {
    return tasks.find((t) => t.id === selectedTaskId) || tasks[0];
  }, [tasks, selectedTaskId]);

  const completedCount = tasks.filter((t) => todayCheckIns[t.id]?.done).length;

  const handleStartTimer = (task) => {
    setSelectedTaskId(task.id);
    if (window.innerWidth < 1024 && timerSectionRef.current) {
      timerSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    addToast(`已将专注计时器切换至「${task.slot} · ${task.title}」`, 'info', 2200);
  };

  const handleToggleTaskWithQuiz = (task) => {
    const wasDone = Boolean(todayCheckIns[task.id]?.done);
    onToggleTask(task);
    if (!wasDone) {
      onTriggerPostStudyQuiz?.({
        title: `${task.slot} · ${task.title}`,
        subtitle: `已完成「${task.slot}」，要不要趁热做 5 道巩固练习题检验一下？`,
        lang: task.lang,
        geminiPrompt: task.geminiPrompt,
      });
    }
  };

  const handleSettleTimerWithQuiz = (task) => {
    onSettleTimerTask(task);
    onTriggerPostStudyQuiz?.({
      title: `${task.slot} · ${task.title}`,
      subtitle: `专注计时完成！要不要做 5 道课后巩固题强化记忆？`,
      lang: task.lang,
      geminiPrompt: task.geminiPrompt,
    });
  };

  const handleOpenVideo = (resource, lang) => {
    setVideoDrawerState({
      open: true,
      resource,
      lang: lang === 'fr' ? 'fr' : 'jp',
    });
  };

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
            今日打卡进度：<strong className="text-slate-900 dark:text-white">{completedCount}</strong> /{' '}
            {tasks.length} 项
          </span>
        </div>
      </div>

      {/* Desktop 2-column layout / Mobile stacked */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: Schedule Task Cards */}
        <div className="lg:col-span-7 space-y-3.5">
          {tasks.map((task) => {
            const resources = state.taskResources?.[task.id]?.items || task.resources;
            const isDone = Boolean(todayCheckIns[task.id]?.done);
            return (
              <TaskCard
                key={task.id}
                task={task}
                resources={resources}
                isDone={isDone}
                isActiveTimer={activeTask?.id === task.id}
                onToggleDone={handleToggleTaskWithQuiz}
                onStartTimer={handleStartTimer}
                onOpenVideo={handleOpenVideo}
                onNavigateInternal={onNavigateInternal}
                onAddResource={onAddTaskResource}
                onRemoveResource={onRemoveTaskResource}
              />
            );
          })}
        </div>

        {/* Right: Sticky Focus Timer + Video Drawer Launcher & Gemini Coach */}
        <div ref={timerSectionRef} className="lg:col-span-5 space-y-3.5 lg:sticky lg:top-20">
          <FocusTimerPanel
            activeTask={activeTask}
            onSettleTask={handleSettleTimerWithQuiz}
            isTaskDone={Boolean(activeTask && todayCheckIns[activeTask.id]?.done)}
            addToast={addToast}
          />

          {/* Quick In-App Video & Consolidation Quiz Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 inline-flex items-center gap-1.5">
                <Video className="w-4 h-4 text-jp" />
                <span>视频精学与课后巩固</span>
              </h4>
              <span className="text-[11px] text-slate-400">内置题库 + Gemini AI</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              每完成一个学习时段会自动弹出课后巩固测验；也可随时打开视频抽屉边看边记，或直接随机抽 5 道题自测。
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  handleOpenVideo(
                    {
                      label: '日本語の森 JLPT 视频',
                      url: 'https://www.youtube.com/@nihongonomori2013/videos',
                    },
                    'jp'
                  )
                }
                className="min-h-[44px] px-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-jp dark:text-rose-300 text-xs font-semibold hover:bg-rose-100 dark:hover:bg-rose-900/50 inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Video className="w-4 h-4" />
                <span>打开视频抽屉</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onTriggerPostStudyQuiz?.({
                    title: activeTask ? `${activeTask.slot} · ${activeTask.title}` : '双语随堂自测',
                    subtitle: '随时检验日语 N5-N4 与法语 A1-B1 核心掌握度',
                    lang: activeTask?.lang || 'both',
                    geminiPrompt: activeTask?.geminiPrompt,
                  })
                }
                className="min-h-[44px] px-3 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-fr dark:text-blue-300 text-xs font-semibold hover:bg-blue-100 dark:hover:bg-blue-900/50 inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <BookOpenCheck className="w-4 h-4" />
                <span>随堂巩固测验</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Embedded Video Focus Drawer */}
      <VideoDrawer
        open={videoDrawerState.open}
        onClose={() => setVideoDrawerState((prev) => ({ ...prev, open: false }))}
        resource={videoDrawerState.resource}
        defaultLang={videoDrawerState.lang}
        onAddMistake={onAddMistake}
        onAddCard={onAddCard}
        addToast={addToast}
      />
    </div>
  );
}
