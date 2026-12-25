import LZString from 'lz-string';
import { INITIAL_FLASHCARDS, INITIAL_CARD_TS } from '../data/initialFlashcards';
import { INITIAL_ROADMAP, INITIAL_ROADMAP_TS } from '../data/initialRoadmap';
import { ALL_INITIAL_TASKS, INITIAL_SCHEDULE_TS } from '../data/initialSchedule';
import { INITIAL_MISTAKES, INITIAL_MISTAKE_TS } from '../data/initialMistakes';

/**
 * Cross-device smart merge (by updatedAt), compact delta sync codec, and payload summary inspection.
 */

const BUILTIN_CARD_MAP = new Map(INITIAL_FLASHCARDS.map((c) => [c.id, c]));
const BUILTIN_ROADMAP_IDS = new Set(
  INITIAL_ROADMAP.flatMap((q) => q.items.map((i) => i.id))
);
const BUILTIN_MISTAKE_MAP = new Map(INITIAL_MISTAKES.map((m) => [m.id, m]));
const BUILTIN_TASK_RES_MAP = new Map(
  ALL_INITIAL_TASKS.map((t) => [t.id, t.resources])
);

/**
 * Compact delta encoding so QR code & #sync= URL stay tiny (<1KB typically)
 * while still preserving 100% of user progress, SRS states, custom cards, mistakes, resources, and reminders.
 */
export function encodeCompactSyncCode(state) {
  // 1. Flashcards: store compact SRS progress for built-in cards, full object for custom cards
  const builtInSrs = [];
  const customCards = [];
  const existingCardIds = new Set();

  (state.flashcards || []).forEach((c) => {
    existingCardIds.add(c.id);
    if (BUILTIN_CARD_MAP.has(c.id)) {
      const base = BUILTIN_CARD_MAP.get(c.id);
      const textModified =
        c.front !== base.front ||
        c.reading !== base.reading ||
        c.back !== base.back ||
        c.example !== base.example ||
        c.exampleZh !== base.exampleZh ||
        c.tip !== base.tip ||
        Boolean(c.reported) ||
        Boolean(c.reportInfo);

      if (textModified) {
        // Store full modified/reported built-in card so fixes & reports sync across devices
        customCards.push(c);
      } else if (
        (c.repetitions || 0) > 0 ||
        (c.lapses || 0) > 0 ||
        (c.nextReviewAt || 0) > 0 ||
        (c.updatedAt || 0) > INITIAL_CARD_TS
      ) {
        builtInSrs.push([
          c.id,
          c.interval || 0,
          c.repetitions || 0,
          c.easeFactor || 2.5,
          c.lapses || 0,
          c.isLeech ? 1 : 0,
          c.nextReviewAt || 0,
          c.updatedAt || INITIAL_CARD_TS,
        ]);
      }
    } else {
      customCards.push(c);
    }
  });
  const removedBuiltInCards = INITIAL_FLASHCARDS.filter((c) => !existingCardIds.has(c.id)).map(
    (c) => c.id
  );

  // 2. Roadmap: store toggled built-in items + custom items + deleted built-in ids
  const rmDone = [];
  const rmCustom = [];
  const existingRmIds = new Set();
  (state.roadmap || []).forEach((q) => {
    (q.items || []).forEach((item) => {
      existingRmIds.add(item.id);
      if (BUILTIN_ROADMAP_IDS.has(item.id)) {
        if (item.done || (item.updatedAt || 0) > INITIAL_ROADMAP_TS) {
          rmDone.push([q.id, item.id, item.done ? 1 : 0, item.updatedAt || INITIAL_ROADMAP_TS]);
        }
      } else {
        rmCustom.push({ qid: q.id, ...item });
      }
    });
  });
  const rmRemoved = Array.from(BUILTIN_ROADMAP_IDS).filter((id) => !existingRmIds.has(id));

  // 3. Task resources: only include slots whose resources changed from initial
  const trChanged = {};
  Object.entries(state.taskResources || {}).forEach(([taskId, entry]) => {
    if ((entry?.updatedAt || 0) > INITIAL_SCHEDULE_TS) {
      trChanged[taskId] = entry;
    }
  });

  // 4. Mistakes: only include modified built-ins or custom mistakes
  const mistakesDelta = [];
  const existingMisIds = new Set();
  (state.mistakes || []).forEach((m) => {
    existingMisIds.add(m.id);
    const base = BUILTIN_MISTAKE_MAP.get(m.id);
    if (!base || (m.updatedAt || 0) > INITIAL_MISTAKE_TS) {
      mistakesDelta.push(m);
    }
  });
  const removedMistakes = INITIAL_MISTAKES.filter((m) => !existingMisIds.has(m.id)).map(
    (m) => m.id
  );

  // 5. Reminder settings: compact array of [id, time, enabled] + webhookUrl
  const remItems = (state.reminderSettings?.items || []).map((r) => [
    r.id,
    r.time,
    r.enabled ? 1 : 0,
  ]);

  const compactDeleted = {};
  ['mistakes', 'flashcards', 'roadmap'].forEach((bucket) => {
    const entries = state.deletedIds?.[bucket];
    if (entries && Object.keys(entries).length > 0) {
      compactDeleted[bucket] = entries;
    }
  });

  const compact = {
    v: 2,
    u: state.updatedAt || Date.now(),
    s: state.settings,
    dl: state.dailyLogs || {},
    ci: state.checkIns || {},
    dp: state.dailyTaskProgress || {},
    kp: state.kanaProgress || null,
    tr: trChanged,
    fs: builtInSrs,
    fc: customCards,
    fr: removedBuiltInCards,
    rd: rmDone,
    rc: rmCustom,
    rr: rmRemoved,
    md: mistakesDelta,
    mr: removedMistakes,
    di: compactDeleted,
    rm: {
      i: remItems,
      w: state.reminderSettings?.webhookUrl || '',
      u: state.reminderSettings?.updatedAt || INITIAL_SCHEDULE_TS,
    },
  };

  return LZString.compressToEncodedURIComponent(JSON.stringify(compact));
}

export function decodeCompactSyncCode(code) {
  const decompressed = LZString.decompressFromEncodedURIComponent(code);
  if (!decompressed) return null;
  const parsed = JSON.parse(decompressed);

  // Already full v1 state object
  if (!parsed || parsed.v !== 2) {
    return isValidSyncPayload(parsed) ? parsed : null;
  }

  // Expand compact v2 delta back into full state object
  const removedCardsSet = new Set(parsed.fr || []);
  const srsPatchMap = new Map(
    (parsed.fs || []).map((arr) => [
      arr[0],
      {
        interval: arr[1],
        repetitions: arr[2],
        easeFactor: arr[3],
        lapses: arr[4],
        isLeech: Boolean(arr[5]),
        nextReviewAt: arr[6],
        updatedAt: arr[7],
      },
    ])
  );

  const customOverrideIds = new Set((parsed.fc || []).map((c) => c.id));
  const expandedCards = [
    ...(parsed.fc || []),
    ...INITIAL_FLASHCARDS.filter(
      (c) => !removedCardsSet.has(c.id) && !customOverrideIds.has(c.id)
    ).map((c) => {
      const patch = srsPatchMap.get(c.id);
      return patch ? { ...c, ...patch } : { ...c };
    }),
  ];

  // Expand roadmap
  const rmRemovedSet = new Set(parsed.rr || []);
  const rmDoneMap = new Map(
    (parsed.rd || []).map((arr) => [arr[1], { done: Boolean(arr[2]), updatedAt: arr[3] }])
  );
  const rmCustomByQ = new Map();
  (parsed.rc || []).forEach(({ qid, ...item }) => {
    if (!rmCustomByQ.has(qid)) rmCustomByQ.set(qid, []);
    rmCustomByQ.get(qid).push(item);
  });
  const expandedRoadmap = INITIAL_ROADMAP.map((q) => ({
    ...q,
    items: [
      ...q.items
        .filter((i) => !rmRemovedSet.has(i.id))
        .map((i) => {
          const patch = rmDoneMap.get(i.id);
          return patch ? { ...i, ...patch } : { ...i };
        }),
      ...(rmCustomByQ.get(q.id) || []),
    ],
  }));

  // Expand taskResources
  const expandedTaskResources = {};
  BUILTIN_TASK_RES_MAP.forEach((items, taskId) => {
    expandedTaskResources[taskId] =
      parsed.tr && parsed.tr[taskId]
        ? parsed.tr[taskId]
        : { items: items.map((r) => ({ ...r })), updatedAt: INITIAL_SCHEDULE_TS };
  });

  // Expand mistakes
  const removedMisSet = new Set(parsed.mr || []);
  const deltaMisMap = new Map((parsed.md || []).map((m) => [m.id, m]));
  const customMistakes = (parsed.md || []).filter((m) => !BUILTIN_MISTAKE_MAP.has(m.id));
  const expandedMistakes = [
    ...customMistakes,
    ...INITIAL_MISTAKES.filter((m) => !removedMisSet.has(m.id)).map((m) =>
      deltaMisMap.has(m.id) ? deltaMisMap.get(m.id) : { ...m }
    ),
  ];

  // Expand reminders
  const defaultRemItems = [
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
  ];
  const remPatchMap = new Map(
    (parsed.rm?.i || []).map((arr) => [arr[0], { time: arr[1], enabled: Boolean(arr[2]) }])
  );
  const expandedReminders = {
    items: defaultRemItems.map((item) => {
      const p = remPatchMap.get(item.id);
      return p ? { ...item, ...p } : item;
    }),
    webhookUrl: parsed.rm?.w || '',
    updatedAt: parsed.rm?.u || INITIAL_SCHEDULE_TS,
  };

  return {
    version: 1,
    settings: parsed.s,
    dailyLogs: parsed.dl || {},
    checkIns: parsed.ci || {},
    dailyTaskProgress: parsed.dp || {},
    kanaProgress: parsed.kp || {
      planDays: 10,
      currentDay: 1,
      completedDays: {},
      typingBestStreak: 0,
      updatedAt: INITIAL_SCHEDULE_TS,
    },
    taskResources: expandedTaskResources,
    flashcards: expandedCards,
    roadmap: expandedRoadmap,
    mistakes: expandedMistakes,
    deletedIds: normalizeDeletedIds(parsed.di),
    reminderSettings: expandedReminders,
    updatedAt: parsed.u || Date.now(),
  };
}

export function isValidSyncPayload(data) {
  if (!data || typeof data !== 'object') return false;
  return (
    typeof data.dailyLogs === 'object' ||
    Array.isArray(data.flashcards) ||
    Array.isArray(data.mistakes) ||
    Array.isArray(data.roadmap)
  );
}

export function computePayloadSummary(data) {
  const dailyLogs = data?.dailyLogs || {};
  let jpMins = 0;
  let frMins = 0;
  let activeDays = 0;

  Object.values(dailyLogs).forEach((entry) => {
    if (!entry) return;
    const jp = Number(entry.jpMinutes) || 0;
    const fr = Number(entry.frMinutes) || 0;
    jpMins += jp;
    frMins += fr;
    if (jp + fr > 0) activeDays += 1;
  });

  return {
    jpHours: Number((jpMins / 60).toFixed(1)),
    frHours: Number((frMins / 60).toFixed(1)),
    jpMins,
    frMins,
    activeDays,
    cardCount: Array.isArray(data?.flashcards) ? data.flashcards.length : 0,
    mistakeCount: Array.isArray(data?.mistakes) ? data.mistakes.length : 0,
    updatedAt: data?.updatedAt || Date.now(),
  };
}

export function normalizeDeletedIds(deletedIds) {
  return {
    mistakes: { ...(deletedIds?.mistakes || {}) },
    flashcards: { ...(deletedIds?.flashcards || {}) },
    roadmap: { ...(deletedIds?.roadmap || {}) },
  };
}

function mergeTombstoneBucket(localMap = {}, remoteMap = {}) {
  const out = { ...(localMap || {}) };
  Object.entries(remoteMap || {}).forEach(([id, ts]) => {
    const numTs = Number(ts) || 0;
    if (numTs > (Number(out[id]) || 0)) {
      out[id] = numTs;
    }
  });
  return out;
}

function mergeTombstones(localDel = {}, remoteDel = {}) {
  return {
    mistakes: mergeTombstoneBucket(localDel?.mistakes, remoteDel?.mistakes),
    flashcards: mergeTombstoneBucket(localDel?.flashcards, remoteDel?.flashcards),
    roadmap: mergeTombstoneBucket(localDel?.roadmap, remoteDel?.roadmap),
  };
}

function mergeById(localArr = [], remoteArr = [], tombstones = {}) {
  const map = new Map();
  localArr.forEach((item) => {
    if (item && item.id) map.set(item.id, item);
  });
  remoteArr.forEach((item) => {
    if (!item || !item.id) return;
    const existing = map.get(item.id);
    if (!existing) {
      map.set(item.id, item);
    } else {
      const localTs = Number(existing.updatedAt) || 0;
      const remoteTs = Number(item.updatedAt) || 0;
      if (remoteTs >= localTs) {
        map.set(item.id, item);
      }
    }
  });
  return Array.from(map.values()).filter((item) => {
    const deletedTs = Number(tombstones?.[item.id]) || 0;
    if (!deletedTs) return true;
    return (Number(item.updatedAt) || 0) > deletedTs;
  });
}

function mergeRecordMap(localMap = {}, remoteMap = {}) {
  const result = { ...localMap };
  Object.entries(remoteMap || {}).forEach(([key, remoteVal]) => {
    if (!remoteVal) return;
    const localVal = result[key];
    if (!localVal) {
      result[key] = remoteVal;
    } else {
      const localTs = Number(localVal.updatedAt) || 0;
      const remoteTs = Number(remoteVal.updatedAt) || 0;
      if (remoteTs >= localTs) {
        result[key] = remoteVal;
      }
    }
  });
  return result;
}

function mergeRoadmap(localRoadmap = [], remoteRoadmap = [], roadmapTombstones = {}) {
  if (!Array.isArray(remoteRoadmap) || remoteRoadmap.length === 0) return localRoadmap;
  if (!Array.isArray(localRoadmap) || localRoadmap.length === 0) return remoteRoadmap;

  const remoteMap = new Map(remoteRoadmap.map((q) => [q.id, q]));
  return localRoadmap.map((localQ) => {
    const remoteQ = remoteMap.get(localQ.id);
    if (!remoteQ) return localQ;
    return {
      ...localQ,
      items: mergeById(localQ.items || [], remoteQ.items || [], roadmapTombstones),
    };
  });
}

function mergeTaskResources(localMap = {}, remoteMap = {}) {
  const keys = new Set([...Object.keys(localMap || {}), ...Object.keys(remoteMap || {})]);
  const out = {};
  keys.forEach((taskId) => {
    const lEntry = localMap?.[taskId];
    const rEntry = remoteMap?.[taskId];
    if (!lEntry) {
      out[taskId] = rEntry;
    } else if (!rEntry) {
      out[taskId] = lEntry;
    } else {
      const lTs = Number(lEntry.updatedAt) || 0;
      const rTs = Number(rEntry.updatedAt) || 0;
      out[taskId] = rTs >= lTs ? rEntry : lEntry;
    }
  });
  return out;
}

export function smartMergeState(localState, remoteState) {
  if (!remoteState || typeof remoteState !== 'object') return localState;

  const localSettingsTs = Number(localState.settings?.updatedAt) || 0;
  const remoteSettingsTs = Number(remoteState.settings?.updatedAt) || 0;
  const mergedSettings =
    remoteSettingsTs >= localSettingsTs
      ? { ...localState.settings, ...remoteState.settings }
      : localState.settings;

  const localRemTs = Number(localState.reminderSettings?.updatedAt) || 0;
  const remoteRemTs = Number(remoteState.reminderSettings?.updatedAt) || 0;
  const mergedReminders =
    remoteRemTs >= localRemTs && remoteState.reminderSettings
      ? { ...localState.reminderSettings, ...remoteState.reminderSettings }
      : localState.reminderSettings;

  const mergedDeletedIds = mergeTombstones(localState.deletedIds, remoteState.deletedIds);

  const localKp = localState.kanaProgress || {
    planDays: 10,
    currentDay: 1,
    completedDays: {},
    typingBestStreak: 0,
    updatedAt: 0,
  };
  const remoteKp = remoteState.kanaProgress || null;
  const mergedKanaProgress = remoteKp
    ? {
        ...(Number(remoteKp.updatedAt || 0) >= Number(localKp.updatedAt || 0) ? remoteKp : localKp),
        completedDays: {
          ...(localKp.completedDays || {}),
          ...(remoteKp.completedDays || {}),
        },
        typingBestStreak: Math.max(
          Number(localKp.typingBestStreak) || 0,
          Number(remoteKp.typingBestStreak) || 0
        ),
        updatedAt: Math.max(Number(localKp.updatedAt) || 0, Number(remoteKp.updatedAt) || 0),
      }
    : localKp;

  return {
    ...localState,
    settings: mergedSettings,
    dailyLogs: mergeRecordMap(localState.dailyLogs, remoteState.dailyLogs),
    checkIns: mergeRecordMap(localState.checkIns, remoteState.checkIns),
    dailyTaskProgress: mergeRecordMap(
      localState.dailyTaskProgress || {},
      remoteState.dailyTaskProgress || {}
    ),
    kanaProgress: mergedKanaProgress,
    taskResources: mergeTaskResources(localState.taskResources, remoteState.taskResources),
    flashcards: mergeById(localState.flashcards, remoteState.flashcards, mergedDeletedIds.flashcards),
    roadmap: mergeRoadmap(localState.roadmap, remoteState.roadmap, mergedDeletedIds.roadmap),
    mistakes: mergeById(localState.mistakes, remoteState.mistakes, mergedDeletedIds.mistakes),
    deletedIds: mergedDeletedIds,
    reminderSettings: mergedReminders,
    updatedAt: Math.max(Number(localState.updatedAt) || 0, Number(remoteState.updatedAt) || 0, Date.now()),
  };
}
