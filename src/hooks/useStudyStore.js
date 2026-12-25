import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { ALL_INITIAL_TASKS, INITIAL_SCHEDULE_TS } from '../data/initialSchedule';
import { INITIAL_FLASHCARDS } from '../data/initialFlashcards';
import { INITIAL_ROADMAP } from '../data/initialRoadmap';
import { INITIAL_MISTAKES } from '../data/initialMistakes';
import { safeGetStorage, safeSetStorage, getTodayKey, formatDateKey, generateId } from '../utils/storage';
import { smartMergeState, normalizeDeletedIds } from '../utils/mergeData';
import { playGentleChime } from '../utils/audio';

const STORAGE_KEY = 'bilingual_workbench_2027_state_v1';

function buildInitialTaskResources() {
  const map = {};
  ALL_INITIAL_TASKS.forEach((task) => {
    map[task.id] = {
      items: task.resources.map((r) => ({ ...r })),
      updatedAt: INITIAL_SCHEDULE_TS,
    };
  });
  return map;
}

export function createInitialState() {
  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;

  return {
    version: 1,
    settings: {
      examDate: '2027-12-05',
      jpGoalHours: 500,
      frGoalHours: 180,
      jpLevels: ['N5', 'N4', 'N3', 'N2'],
      frLevels: ['A1', 'A2', 'B1'],
      theme: prefersDark ? 'dark' : 'light',
      updatedAt: INITIAL_SCHEDULE_TS,
    },
    dailyLogs: {},
    checkIns: {},
    dailyTaskProgress: {},
    kanaProgress: {
      planDays: 10,
      currentDay: 1,
      completedDays: {},
      typingBestStreak: 0,
      updatedAt: INITIAL_SCHEDULE_TS,
    },
    taskResources: buildInitialTaskResources(),
    flashcards: INITIAL_FLASHCARDS,
    roadmap: INITIAL_ROADMAP,
    mistakes: INITIAL_MISTAKES,
    deletedIds: {
      mistakes: {},
      flashcards: {},
      roadmap: {},
    },
    reminderSettings: {
      items: [
        {
          id: 'rem-morning',
          label: '早间/通勤碎片热身',
          time: '07:45',
          duration: 25,
          enabled: true,
          tip: '日语 SRS 词卡 15m + Duolingo 法语 10m，快速激活双语语感！',
        },
        {
          id: 'rem-jp',
          label: '晚间日语主攻 (N2)',
          time: '19:30',
          duration: 60,
          enabled: true,
          tip: '新课精学 40m + 听力跟读 20m：《大家的日语》/《新标日》→《新完全掌握》',
        },
        {
          id: 'rem-fr',
          label: '晚间法语保底 (B1)',
          time: '20:45',
          duration: 20,
          enabled: true,
          tip: '周一三五《法语渐进语法》/ 周二四六 RFI 慢速新闻精听，每天 20 分钟保底！',
        },
      ],
      webhookUrl: '',
      updatedAt: INITIAL_SCHEDULE_TS,
    },
    updatedAt: INITIAL_SCHEDULE_TS,
  };
}

function hydrateState() {
  const base = createInitialState();
  const saved = safeGetStorage(STORAGE_KEY, null);
  if (!saved || typeof saved !== 'object') return base;

  const deletedIds = normalizeDeletedIds(saved.deletedIds);
  const rawFlashcards =
    Array.isArray(saved.flashcards) && saved.flashcards.length > 0 ? saved.flashcards : base.flashcards;
  const rawRoadmap =
    Array.isArray(saved.roadmap) && saved.roadmap.length > 0 ? saved.roadmap : base.roadmap;
  const rawMistakes = Array.isArray(saved.mistakes) ? saved.mistakes : base.mistakes;

  return {
    ...base,
    ...saved,
    settings: { ...base.settings, ...(saved.settings || {}) },
    dailyLogs: saved.dailyLogs || {},
    checkIns: saved.checkIns || {},
    dailyTaskProgress: saved.dailyTaskProgress || {},
    kanaProgress: { ...base.kanaProgress, ...(saved.kanaProgress || {}) },
    taskResources: { ...base.taskResources, ...(saved.taskResources || {}) },
    flashcards: rawFlashcards.filter(
      (c) => !deletedIds.flashcards[c.id] || (Number(c.updatedAt) || 0) > Number(deletedIds.flashcards[c.id])
    ),
    roadmap: rawRoadmap.map((q) => ({
      ...q,
      items: (q.items || []).filter(
        (i) => !deletedIds.roadmap[i.id] || (Number(i.updatedAt) || 0) > Number(deletedIds.roadmap[i.id])
      ),
    })),
    mistakes: rawMistakes.filter(
      (m) => !deletedIds.mistakes[m.id] || (Number(m.updatedAt) || 0) > Number(deletedIds.mistakes[m.id])
    ),
    deletedIds,
    reminderSettings: {
      ...base.reminderSettings,
      ...(saved.reminderSettings || {}),
      items:
        Array.isArray(saved.reminderSettings?.items) && saved.reminderSettings.items.length > 0
          ? saved.reminderSettings.items
          : base.reminderSettings.items,
    },
    updatedAt: saved.updatedAt || base.updatedAt,
  };
}

export function useStudyStore() {
  const [state, setState] = useState(hydrateState);
  const [toasts, setToasts] = useState([]);
  const [localMutationCount, setLocalMutationCount] = useState(0);
  const burnoutNotifiedRef = useRef(false);

  const addToast = useCallback((message, type = 'info', duration = 3600) => {
    const id = generateId('toast');
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    }
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Persist to localStorage
  useEffect(() => {
    safeSetStorage(STORAGE_KEY, state);
  }, [state]);

  // Apply light/dark theme to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.settings.theme]);

  // Helper for user-driven state updates (bumps updatedAt and triggers cloud debounce)
  const mutateState = useCallback((updater) => {
    setState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      return { ...next, updatedAt: Date.now() };
    });
    setLocalMutationCount((c) => c + 1);
  }, []);

  // Derived metrics
  const todayKey = getTodayKey();

  const metrics = useMemo(() => {
    let totalJpMinutes = 0;
    let totalFrMinutes = 0;

    Object.values(state.dailyLogs || {}).forEach((log) => {
      if (!log) return;
      totalJpMinutes += Number(log.jpMinutes) || 0;
      totalFrMinutes += Number(log.frMinutes) || 0;
    });

    const todayLog = state.dailyLogs?.[todayKey] || { jpMinutes: 0, frMinutes: 0 };
    const todayJpMinutes = Number(todayLog.jpMinutes) || 0;
    const todayFrMinutes = Number(todayLog.frMinutes) || 0;
    const todayTotalMinutes = todayJpMinutes + todayFrMinutes;

    // Streak calculation
    let streak = 0;
    const cursor = new Date();
    const todayDone = todayTotalMinutes > 0;
    if (!todayDone) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (true) {
      const key = formatDateKey(cursor);
      const entry = state.dailyLogs?.[key];
      if (entry && (Number(entry.jpMinutes) || 0) + (Number(entry.frMinutes) || 0) > 0) {
        streak += 1;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }

    return {
      todayKey,
      todayJpMinutes,
      todayFrMinutes,
      todayTotalMinutes,
      totalJpHours: Number((totalJpMinutes / 60).toFixed(1)),
      totalFrHours: Number((totalFrMinutes / 60).toFixed(1)),
      totalJpMinutes,
      totalFrMinutes,
      streak,
    };
  }, [state.dailyLogs, todayKey]);

  // Anti-burnout gentle alert when exceeding 120 mins today
  useEffect(() => {
    if (metrics.todayTotalMinutes > 120 && !burnoutNotifiedRef.current) {
      burnoutNotifiedRef.current = true;
      addToast(
        `今日已累计学习 ${metrics.todayTotalMinutes} 分钟（超过 120 分钟防倦怠阈值），语言学习贵在细水长流，记得适度休息保护专注力！`,
        'warning',
        6000
      );
    } else if (metrics.todayTotalMinutes <= 120) {
      burnoutNotifiedRef.current = false;
    }
  }, [metrics.todayTotalMinutes, addToast]);

  // --- Settings actions ---
  const toggleTheme = useCallback(() => {
    mutateState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === 'dark' ? 'light' : 'dark',
        updatedAt: Date.now(),
      },
    }));
  }, [mutateState]);

  const updateExamDate = useCallback(
    (newDate) => {
      if (!newDate) return;
      mutateState((prev) => ({
        ...prev,
        settings: { ...prev.settings, examDate: newDate, updatedAt: Date.now() },
      }));
      addToast(`已更新 JLPT N2 目标考试日期为 ${newDate}`, 'success');
    },
    [mutateState, addToast]
  );

  const updateDifficultyLevels = useCallback(
    ({ jpLevels, frLevels }) => {
      mutateState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          jpLevels:
            Array.isArray(jpLevels) && jpLevels.length > 0
              ? jpLevels
              : prev.settings.jpLevels || ['N5', 'N4', 'N3', 'N2'],
          frLevels:
            Array.isArray(frLevels) && frLevels.length > 0
              ? frLevels
              : prev.settings.frLevels || ['A1', 'A2', 'B1'],
          updatedAt: Date.now(),
        },
      }));
    },
    [mutateState]
  );

  // --- Today Check-in & Timer Settlement ---
  const toggleTaskCheckIn = useCallback(
    (task) => {
      const dateKey = getTodayKey();
      const now = Date.now();
      mutateState((prev) => {
        const dayCheckIns = prev.checkIns[dateKey]?.tasks || {};
        const current = dayCheckIns[task.id];
        const prevLog = prev.dailyLogs[dateKey] || { date: dateKey, jpMinutes: 0, frMinutes: 0 };

        let nextJp = Number(prevLog.jpMinutes) || 0;
        let nextFr = Number(prevLog.frMinutes) || 0;
        let nextTaskEntry;

        if (current?.done) {
          // Uncheck: subtract previously credited minutes
          nextJp = Math.max(0, nextJp - (Number(current.jpMinutes) || 0));
          nextFr = Math.max(0, nextFr - (Number(current.frMinutes) || 0));
          nextTaskEntry = { done: false, jpMinutes: 0, frMinutes: 0, completedAt: 0 };
        } else {
          // Check: credit planned minutes
          nextJp += task.jpMinutes;
          nextFr += task.frMinutes;
          nextTaskEntry = {
            done: true,
            jpMinutes: task.jpMinutes,
            frMinutes: task.frMinutes,
            completedAt: now,
          };
        }

        return {
          ...prev,
          dailyLogs: {
            ...prev.dailyLogs,
            [dateKey]: { date: dateKey, jpMinutes: nextJp, frMinutes: nextFr, updatedAt: now },
          },
          checkIns: {
            ...prev.checkIns,
            [dateKey]: {
              tasks: { ...dayCheckIns, [task.id]: nextTaskEntry },
              updatedAt: now,
            },
          },
        };
      });
    },
    [mutateState]
  );

  const settleTimerTask = useCallback(
    (task, customJpMins = null, customFrMins = null) => {
      const dateKey = getTodayKey();
      const now = Date.now();
      const addJp = customJpMins !== null ? customJpMins : task.jpMinutes;
      const addFr = customFrMins !== null ? customFrMins : task.frMinutes;

      mutateState((prev) => {
        const dayCheckIns = prev.checkIns[dateKey]?.tasks || {};
        const current = dayCheckIns[task.id];
        const prevLog = prev.dailyLogs[dateKey] || { date: dateKey, jpMinutes: 0, frMinutes: 0 };

        const nextJp = (Number(prevLog.jpMinutes) || 0) + addJp;
        const nextFr = (Number(prevLog.frMinutes) || 0) + addFr;

        const nextTaskEntry = {
          done: true,
          jpMinutes: (Number(current?.jpMinutes) || 0) + addJp,
          frMinutes: (Number(current?.frMinutes) || 0) + addFr,
          completedAt: now,
        };

        return {
          ...prev,
          dailyLogs: {
            ...prev.dailyLogs,
            [dateKey]: { date: dateKey, jpMinutes: nextJp, frMinutes: nextFr, updatedAt: now },
          },
          checkIns: {
            ...prev.checkIns,
            [dateKey]: {
              tasks: { ...dayCheckIns, [task.id]: nextTaskEntry },
              updatedAt: now,
            },
          },
        };
      });

      const parts = [];
      if (addJp > 0) parts.push(`日语 +${addJp} 分钟`);
      if (addFr > 0) parts.push(`法语 +${addFr} 分钟`);
      addToast(`专注计时完成！已自动勾选「${task.title}」并累计 ${parts.join('、')}`, 'success', 4500);
    },
    [mutateState, addToast]
  );

  // --- Dedicated Study Session Quota Progress & Idempotent Auto-Completion ---
  const updateDailyTaskProgress = useCallback(
    (taskId, patch) => {
      const dateKey = getTodayKey();
      const now = Date.now();
      mutateState((prev) => {
        const dayMap = prev.dailyTaskProgress?.[dateKey] || {};
        const currentEntry = dayMap[taskId] || {};
        return {
          ...prev,
          dailyTaskProgress: {
            ...(prev.dailyTaskProgress || {}),
            [dateKey]: {
              ...dayMap,
              [taskId]: {
                ...currentEntry,
                ...patch,
                updatedAt: now,
              },
              updatedAt: now,
            },
          },
        };
      });
    },
    [mutateState]
  );

  const completeTaskAutomatically = useCallback(
    (task) => {
      if (!task?.id) return;
      const dateKey = getTodayKey();
      const now = Date.now();
      let credited = false;

      mutateState((prev) => {
        const dayCheckIns = prev.checkIns[dateKey]?.tasks || {};
        if (dayCheckIns[task.id]?.done) {
          return prev;
        }
        credited = true;
        const prevLog = prev.dailyLogs[dateKey] || { date: dateKey, jpMinutes: 0, frMinutes: 0 };
        const addJp = Number(task.jpMinutes) || 0;
        const addFr = Number(task.frMinutes) || 0;

        return {
          ...prev,
          dailyLogs: {
            ...prev.dailyLogs,
            [dateKey]: {
              date: dateKey,
              jpMinutes: (Number(prevLog.jpMinutes) || 0) + addJp,
              frMinutes: (Number(prevLog.frMinutes) || 0) + addFr,
              updatedAt: now,
            },
          },
          checkIns: {
            ...prev.checkIns,
            [dateKey]: {
              tasks: {
                ...dayCheckIns,
                [task.id]: {
                  done: true,
                  jpMinutes: addJp,
                  frMinutes: addFr,
                  completedAt: now,
                  autoCompleted: true,
                },
              },
              updatedAt: now,
            },
          },
        };
      });

      if (credited) {
        playGentleChime('complete');
        const parts = [];
        if (task.jpMinutes > 0) parts.push(`日语 +${task.jpMinutes} 分钟`);
        if (task.frMinutes > 0) parts.push(`法语 +${task.frMinutes} 分钟`);
        addToast(
          `任务量已达标！系统已自动打勾「${task.slot}」并累计 ${parts.join('、')}`,
          'success',
          4800
        );
      }
    },
    [mutateState, addToast]
  );

  // --- Standalone Gojuon Plan Progress ---
  const updateKanaProgress = useCallback(
    (patch) => {
      const now = Date.now();
      mutateState((prev) => ({
        ...prev,
        kanaProgress: {
          ...(prev.kanaProgress || {
            planDays: 10,
            currentDay: 1,
            completedDays: {},
            typingBestStreak: 0,
          }),
          ...patch,
          completedDays: {
            ...(prev.kanaProgress?.completedDays || {}),
            ...(patch.completedDays || {}),
          },
          updatedAt: now,
        },
      }));
    },
    [mutateState]
  );

  // --- Custom Resource Management ---
  const addTaskResource = useCallback(
    (taskId, label, url) => {
      const trimmedUrl = url.trim();
      const trimmedLabel = label.trim() || '自定义学习资源';
      const normalizedUrl = /^https?:\/\//i.test(trimmedUrl) ? trimmedUrl : `https://${trimmedUrl}`;
      const isVideo = /(?:youtube\.com|youtu\.be|bilibili\.com\/video\/BV)/i.test(normalizedUrl);
      const now = Date.now();
      const newRes = {
        id: generateId('res'),
        label: trimmedLabel,
        url: normalizedUrl,
        type: isVideo ? 'youtube' : 'web',
        builtIn: false,
        updatedAt: now,
      };
      mutateState((prev) => {
        const existing = prev.taskResources[taskId]?.items || [];
        return {
          ...prev,
          taskResources: {
            ...prev.taskResources,
            [taskId]: {
              items: [...existing, newRes],
              updatedAt: now,
            },
          },
        };
      });
      addToast(`已添加资源「${trimmedLabel}」`, 'success');
    },
    [mutateState, addToast]
  );

  const removeTaskResource = useCallback(
    (taskId, resourceId) => {
      const now = Date.now();
      mutateState((prev) => {
        const existing = prev.taskResources[taskId]?.items || [];
        return {
          ...prev,
          taskResources: {
            ...prev.taskResources,
            [taskId]: {
              items: existing.filter((r) => r.id !== resourceId),
              updatedAt: now,
            },
          },
        };
      });
      addToast('已移除该学习资源链接', 'info');
    },
    [mutateState, addToast]
  );

  // --- Flashcards updater (used by useSRS) ---
  const setFlashcards = useCallback(
    (updater) => {
      mutateState((prev) => ({
        ...prev,
        flashcards: typeof updater === 'function' ? updater(prev.flashcards) : updater,
      }));
    },
    [mutateState]
  );

  const deleteFlashcard = useCallback(
    (cardId) => {
      const now = Date.now();
      mutateState((prev) => ({
        ...prev,
        flashcards: prev.flashcards.filter((c) => c.id !== cardId),
        deletedIds: {
          ...normalizeDeletedIds(prev.deletedIds),
          flashcards: {
            ...(prev.deletedIds?.flashcards || {}),
            [cardId]: now,
          },
        },
      }));
    },
    [mutateState]
  );

  // --- Roadmap actions ---
  const toggleRoadmapItem = useCallback(
    (quarterId, itemId) => {
      const now = Date.now();
      mutateState((prev) => ({
        ...prev,
        roadmap: prev.roadmap.map((q) =>
          q.id !== quarterId
            ? q
            : {
                ...q,
                items: q.items.map((item) =>
                  item.id === itemId ? { ...item, done: !item.done, updatedAt: now } : item
                ),
              }
        ),
      }));
    },
    [mutateState]
  );

  const addRoadmapItem = useCallback(
    (quarterId, { title, lang = 'jp', week = '自定义' }) => {
      const now = Date.now();
      const newItem = {
        id: generateId('rm'),
        lang,
        week: week.trim() || '自定义',
        title: title.trim(),
        done: false,
        updatedAt: now,
      };
      mutateState((prev) => ({
        ...prev,
        roadmap: prev.roadmap.map((q) =>
          q.id !== quarterId ? q : { ...q, items: [...q.items, newItem] }
        ),
      }));
      addToast('已新增阶段里程碑节点', 'success');
    },
    [mutateState, addToast]
  );

  const deleteRoadmapItem = useCallback(
    (quarterId, itemId) => {
      const now = Date.now();
      mutateState((prev) => ({
        ...prev,
        roadmap: prev.roadmap.map((q) =>
          q.id !== quarterId ? q : { ...q, items: q.items.filter((i) => i.id !== itemId) }
        ),
        deletedIds: {
          ...normalizeDeletedIds(prev.deletedIds),
          roadmap: {
            ...(prev.deletedIds?.roadmap || {}),
            [itemId]: now,
          },
        },
      }));
      addToast('已删除该路线节点', 'info');
    },
    [mutateState, addToast]
  );

  // --- Mistake Book actions ---
  const addMistake = useCallback(
    (payload) => {
      const now = Date.now();
      const newMistake = {
        id: generateId('mis'),
        lang: payload.lang || 'jp',
        category: payload.category || '语法',
        sentence: payload.sentence.trim(),
        analysis: payload.analysis.trim(),
        status: payload.status || 'pending',
        convertedToCard: false,
        updatedAt: now,
      };
      mutateState((prev) => ({
        ...prev,
        mistakes: [newMistake, ...prev.mistakes],
      }));
      addToast('已录入双语错题本', 'success');
      return newMistake;
    },
    [mutateState, addToast]
  );

  const updateMistake = useCallback(
    (id, updates) => {
      const now = Date.now();
      mutateState((prev) => ({
        ...prev,
        mistakes: prev.mistakes.map((m) => (m.id === id ? { ...m, ...updates, updatedAt: now } : m)),
      }));
    },
    [mutateState]
  );

  const deleteMistake = useCallback(
    (id) => {
      const now = Date.now();
      mutateState((prev) => ({
        ...prev,
        mistakes: prev.mistakes.filter((m) => m.id !== id),
        deletedIds: {
          ...normalizeDeletedIds(prev.deletedIds),
          mistakes: {
            ...(prev.deletedIds?.mistakes || {}),
            [id]: now,
          },
        },
      }));
      addToast('已删除该错题记录', 'info');
    },
    [mutateState, addToast]
  );

  const convertMistakeToCard = useCallback(
    (mistake) => {
      const now = Date.now();
      const newCard = {
        id: generateId('card-mis'),
        lang: mistake.lang,
        front: mistake.sentence.length > 60 ? `${mistake.sentence.slice(0, 60)}…` : mistake.sentence,
        reading: `错题本 · ${mistake.category}`,
        pos: `错题转化 (${mistake.category})`,
        back: mistake.analysis,
        example: mistake.sentence,
        exampleZh: mistake.analysis,
        tip: '来自双语错题本一键转化，建议结合语境反复跟读。',
        interval: 0,
        repetitions: 0,
        easeFactor: 2.5,
        lapses: 0,
        isLeech: false,
        nextReviewAt: now,
        updatedAt: now,
      };

      mutateState((prev) => ({
        ...prev,
        flashcards: [newCard, ...prev.flashcards],
        mistakes: prev.mistakes.map((m) =>
          m.id === mistake.id ? { ...m, convertedToCard: true, updatedAt: now } : m
        ),
      }));
      addToast('已一键转为 SRS 词卡，立即加入今日待复习队列！', 'success');
    },
    [mutateState, addToast]
  );

  // --- Reminder Settings actions ---
  const updateReminderItem = useCallback(
    (id, patch) => {
      const now = Date.now();
      mutateState((prev) => ({
        ...prev,
        reminderSettings: {
          ...prev.reminderSettings,
          items: prev.reminderSettings.items.map((item) =>
            item.id === id ? { ...item, ...patch } : item
          ),
          updatedAt: now,
        },
      }));
    },
    [mutateState]
  );

  const updateWebhookUrl = useCallback(
    (webhookUrl) => {
      const now = Date.now();
      mutateState((prev) => ({
        ...prev,
        reminderSettings: {
          ...prev.reminderSettings,
          webhookUrl: webhookUrl.trim(),
          updatedAt: now,
        },
      }));
    },
    [mutateState]
  );

  const updateDailyLog = useCallback(
    (dateKey, jpMinutes, frMinutes) => {
      const safeJp = Math.max(0, Math.round(Number(jpMinutes) || 0));
      const safeFr = Math.max(0, Math.round(Number(frMinutes) || 0));
      const now = Date.now();
      mutateState((prev) => ({
        ...prev,
        dailyLogs: {
          ...prev.dailyLogs,
          [dateKey]: {
            date: dateKey,
            jpMinutes: safeJp,
            frMinutes: safeFr,
            updatedAt: now,
          },
        },
      }));
      addToast(
        safeJp + safeFr > 0
          ? `已更新 ${dateKey} 打卡记录：日语 ${safeJp}m · 法语 ${safeFr}m`
          : `已清除 ${dateKey} 的打卡时长记录`,
        'success'
      );
    },
    [mutateState, addToast]
  );

  // --- Sync Import / Replace (does NOT falsely trigger immediate cloud bounce loop) ---
  const applyRemoteState = useCallback(
    (remotePayload, mode = 'merge', silent = false) => {
      setState((prev) => {
        if (mode === 'overwrite') {
          const base = createInitialState();
          return {
            ...base,
            ...remotePayload,
            settings: { ...base.settings, ...(remotePayload.settings || {}) },
            taskResources: { ...base.taskResources, ...(remotePayload.taskResources || {}) },
            deletedIds: normalizeDeletedIds(remotePayload.deletedIds),
            reminderSettings: {
              ...base.reminderSettings,
              ...(remotePayload.reminderSettings || {}),
            },
            updatedAt: remotePayload.updatedAt || Date.now(),
          };
        }
        return smartMergeState(prev, remotePayload);
      });
      if (!silent) {
        addToast(
          mode === 'overwrite'
            ? '已完全覆盖为导入数据！'
            : '已完成智能合并（按 updatedAt 保留两端最新记录）！',
          'success'
        );
      }
    },
    [addToast]
  );

  return {
    state,
    metrics,
    toasts,
    localMutationCount,
    addToast,
    dismissToast,
    toggleTheme,
    updateExamDate,
    updateDifficultyLevels,
    toggleTaskCheckIn,
    settleTimerTask,
    updateDailyTaskProgress,
    completeTaskAutomatically,
    updateKanaProgress,
    addTaskResource,
    removeTaskResource,
    setFlashcards,
    deleteFlashcard,
    toggleRoadmapItem,
    addRoadmapItem,
    deleteRoadmapItem,
    addMistake,
    updateMistake,
    deleteMistake,
    convertMistakeToCard,
    updateReminderItem,
    updateWebhookUrl,
    updateDailyLog,
    applyRemoteState,
  };
}
