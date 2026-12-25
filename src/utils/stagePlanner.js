import { INITIAL_WEEKDAY_TASKS, INITIAL_SUNDAY_TASKS, INITIAL_SCHEDULE_TS } from '../data/initialSchedule';
import { getStageBilibiliVideos } from '../data/bilibiliVideos';
import { buildKanaPlan, KANA_ROW_MAP } from '../data/kanaCurriculum';

/**
 * Find the first unchecked milestone in the roadmap matching a language predicate.
 * Strictly follows progressive difficulty from Stage 1 (q1-1 Gojuon) -> q1-2 -> q1-3 -> Q2 -> Q3 -> Q4!
 */
function findActiveStage(roadmap = [], matchFn) {
  let lastMatched = null;
  for (const quarter of roadmap || []) {
    for (const item of quarter.items || []) {
      if (matchFn(item)) {
        lastMatched = { quarter, item, completedAll: false };
        if (!item.done) {
          return {
            quarterId: quarter.id,
            quarterLabel: quarter.quarter,
            itemId: item.id,
            week: item.week || '',
            title: item.title,
            completedAll: false,
          };
        }
      }
    }
  }
  if (lastMatched) {
    return {
      quarterId: lastMatched.quarter.id,
      quarterLabel: lastMatched.quarter.quarter,
      itemId: 'all-done',
      week: '已完成',
      title: '当前路线目标已全部打卡完成，进入自由强化与冲刺维持阶段',
      completedAll: true,
    };
  }
  return null;
}

/**
 * Compute today's active Gojuon daily batch from kanaProgress (7/10/14 day plan).
 */
export function getActiveKanaBatch(kanaProgress = {}) {
  const planDays = kanaProgress?.planDays || 10;
  const completedDays = kanaProgress?.completedDays || {};
  const plan = buildKanaPlan(planDays);
  const completedCount = plan.filter((d) => Boolean(completedDays[`${planDays}-${d.day}`])).length;
  const nextPending = plan.find((d) => !completedDays[`${planDays}-${d.day}`]);
  const dayPlan = nextPending || plan[plan.length - 1];
  const allDaysDone = completedCount >= plan.length;

  const newRowLabels = (dayPlan?.newRows || [])
    .map((id) => KANA_ROW_MAP.get(id)?.label)
    .filter(Boolean)
    .join('、');
  const reviewRowLabels = (dayPlan?.reviewRows || [])
    .map((id) => KANA_ROW_MAP.get(id)?.label)
    .filter(Boolean)
    .join('、');

  return {
    planDays,
    plan,
    dayPlan,
    completedCount,
    allDaysDone,
    newRowLabels,
    reviewRowLabels,
  };
}

const JP_STAGE_PLANS = {
  'q1-2': {
    shortTag: '三类动词变形',
    morningJp: '内置刷 8 张日语高频词卡（动词分类/变形反应）',
    eveningTitle: '三类动词变形短视频精学 + 5 题随堂巩固',
    eveningDesc:
      '直接在本页观看 B站 2–5 分钟高赞动词て形短视频精讲，再完成 5 道变形随堂检测自动打卡',
    sundayTitle: '日语四大动词变形词卡复盘 + 综合抽测',
    sundayDesc: '复盘 5 张待复习/顽固词卡，再完成 5 道动词变形混合测验',
    morningPrompt:
      '我现在正在学日语三类动词变形（ます形/て形/ない形/た形），请给我出 3 道动词变形选择题和 2 道法语常用动词变位题。',
    eveningPrompt:
      '我目前在攻克日语三类动词分类与ます形/て形/ない形/た形变形，请用通俗口诀总结规则并给我 5 个练习动词。',
    sundayPrompt:
      '今天是周日复盘，请给我出 5 道覆盖一类、二类、三类动词变形及特例动词的综合辨析题。',
  },
  'q1-3': {
    shortTag: '大家的日语初级1',
    morningJp: '内置刷 8 张《大家的日语》高频词卡',
    eveningTitle: '助词与初级句型 B站短视频精讲 + 5 题巩固',
    eveningDesc:
      '直接在本页观看 3–9 分钟高赞助词辨析短视频（の/は/が/に/で），配合 5 道情景句型题夯实基础',
    sundayTitle: '本周《大家的日语》词卡复习与助词错题抽测',
    sundayDesc: '刷 5 张待复习词卡 + 完成 5 道助词/句型综合检测',
  },
  'q1-6': {
    shortTag: 'Q1 N5摸底自检',
    morningJp: '内置刷 8 张 Q1 高频错词与顽固词卡',
    eveningTitle: 'Q1 核心盲点短视频复盘 + 5 题摸底自测',
    eveningDesc: '用 5 分钟高赞短视频复盘助词与动词音变易错点，再完成 5 道综合摸底检测',
    sundayTitle: 'Q1 阶段词卡复盘与综合自测',
    sundayDesc: '复盘 5 张顽固词卡 + 完成 5 道 Q1 综合题',
  },
  'q2-1': {
    shortTag: '初级2·态与敬语',
    morningJp: '内置刷 8 张 N4 可能形/被动形/使役形词卡',
    eveningTitle: '使役/被动与 N4 条件句 B站精讲 + 5 题巩固',
    eveningDesc: '4–7 分钟内嵌短视频讲透使役/被动、条件句与补助动词，再刷 5 题巩固',
    sundayTitle: 'N4 核心动词态与敬语周日复盘',
    sundayDesc: '复盘 5 张词卡 + 5 道 N4 语法综合复盘测验',
  },
  'q2-2': {
    shortTag: 'N3语法与会话跟读',
    morningJp: '内置刷 8 张 N4–N3 高频词卡',
    eveningTitle: 'N3 影子跟读/语法短视频精讲 + 5 题巩固',
    eveningDesc: '每天 2–4 分钟高赞 N3 影子跟读或易错语法短视频，搭配 5 题巩固练熟语感',
    sundayTitle: 'N3 易混语法辨析与周日复盘',
    sundayDesc: '复盘 5 张词卡 + 5 道 N3 易混句型抽测',
  },
  'q3-1': {
    shortTag: 'N2语法与高频词',
    morningJp: '内置刷 8 张 N2 高频词汇/复合动词词卡',
    eveningTitle: 'N2 高频句型 B站短视频精讲 + 5 题巩固',
    eveningDesc: '5–8 分钟高赞单集攻克 ばかり/もの/よう 等 N2 必考句型系列，再做 5 题验收',
    sundayTitle: 'N2 同义语法辨析与顽固词周日清零',
    sundayDesc: '集中复盘 5 张高错率词卡 + 完成 5 道 N2 综合测验',
  },
  'q3-2': {
    shortTag: 'N2阅读提速与精听',
    morningJp: '内置刷 8 张 N2 接续词与高频副词词卡',
    eveningTitle: 'N2 阅读关键句型短视频精讲 + 5 题巩固',
    eveningDesc: '4–7 分钟聚焦 N2 长句作者态度判别与关键句尾结构，配合 5 题巩固',
    sundayTitle: 'N2 阅读与听力弱项周日复盘',
    sundayDesc: '复盘 5 张词卡 + 完成 5 道综合测验',
  },
  'q4-1': {
    shortTag: 'N2十年真题冲刺',
    morningJp: '内置刷 8 张 N2 真题高频错词词卡',
    eveningTitle: 'N2 真题冲刺策略短视频 + 5 题专项检测',
    eveningDesc: '结合真题提分短视频校准答题节奏，完成 5 道高频易错题强化',
    sundayTitle: '本周 N2 真题错题与词卡总复盘',
    sundayDesc: '复盘 5 张顽固词卡 + 完成 5 道综合复盘测验',
  },
  'q4-2': {
    shortTag: 'N2考前全真模拟',
    morningJp: '清零 8 张顽固词卡（保语感、不贪新）',
    eveningTitle: 'N2 考前防坑短视频速览 + 5 题手感保持',
    eveningDesc: '3–4 分钟速览考前易错点，完成 5 道精选题目稳住考前状态',
    sundayTitle: '考前总复盘与心态校准',
    sundayDesc: '复盘 5 张高频词卡 + 完成 5 道考前定心测验',
  },
};

const FR_STAGE_PLANS = {
  'q1-4': {
    shortTag: '复合过去时 vs 未完成过去时',
    morningFr: '4 道法语动词变位与基础热身题',
    eveningTitle: '法语过去时态 B站短视频精讲 + 3 题巩固',
    eveningDesc: '内嵌 4–9 分钟中法字幕高赞对比课，讲透 Passé Composé vs Imparfait，再刷 3 题自动打卡',
    sundayTitle: '法语过去时态短听精讲 + 4 题周日复盘',
    sundayDesc: '看 1 节短视频，再做 4 道法语综合复盘题',
  },
  'q1-5': {
    shortTag: '简单将来时与COD/COI代词',
    morningFr: '4 道法语代词与常用表达热身题',
    eveningTitle: 'COD/COI 代词与将来时 B站精讲 + 3 题巩固',
    eveningDesc: '4–9 分钟单集破解直宾/间宾代词位置与简单将来时不规则词干，再刷 3 题验收',
    sundayTitle: '代词规则与慢速法语听力周日复盘',
    sundayDesc: '观看 1 节短视频 + 完成 4 道法语复盘题',
  },
  'q1-6': {
    shortTag: 'Q1 慢速法语听力自检',
    morningFr: '4 道法语 A2 核心语法热身题',
    eveningTitle: '法语慢速跟读短视频（2分钟）+ 3 题检测',
    eveningDesc: '直接在本页跟读 2 分钟慢速法语听力，完成 3 道核心语法题自动打卡',
    sundayTitle: 'Q1 法语慢速听力与语法总结',
    sundayDesc: '听读 1 节慢速视频 + 完成 4 道 A2 复盘测验',
  },
  'q2-3': {
    shortTag: '条件式与关系代词',
    morningFr: '4 道法语 A2 进阶语法热身题',
    eveningTitle: '条件式与关系代词 B站精讲 + 3 题巩固',
    eveningDesc: '8–9 分钟名师精讲打通条件式现在时与复合关系代词，配合 3 题验收',
    sundayTitle: '条件式/关系代词周日复盘',
    sundayDesc: '观看 1 节短视频 + 完成 4 道法语巩固题',
  },
  'q3-3': {
    shortTag: 'B1高级时态与社会话题精听',
    morningFr: '4 道法语 B1 表达与语法热身题',
    eveningTitle: 'B1 时态/社会话题精听短视频 + 3 题巩固',
    eveningDesc: '用 2–9 分钟高质量短视频攻克 B1 核心时态与社会话题听力，再做 3 题验收',
    sundayTitle: 'B1 核心语法与新闻表达周日复盘',
    sundayDesc: '观看 1 节短视频 + 完成 4 道 B1 复盘题',
  },
  'q4-3': {
    shortTag: 'DELF B1模拟巩固',
    morningFr: '4 道 DELF B1 高频语法热身题',
    eveningTitle: 'DELF B1 考官实战短视频 + 3 题巩固',
    eveningDesc: '看 1 节高赞考官视角 B1 实战精讲或 2 分钟慢速跟读，刷 3 题保住法语手感',
    sundayTitle: 'DELF B1 冲刺周日复盘',
    sundayDesc: '观看 1 节短视频 + 完成 4 道 B1 综合复盘题',
  },
};

/**
 * Compute active JP & FR roadmap stages (starts from q1-1 Gojuon naturally!).
 */
export function getActiveRoadmapStages(roadmap = []) {
  const jp = findActiveStage(roadmap, (item) => item.lang === 'jp' || item.lang === 'both');
  const fr = findActiveStage(roadmap, (item) => item.lang === 'fr' || item.lang === 'both');
  return { jp, fr };
}

/**
 * Compute live completion percentage & itemized quota checklist for a daily task.
 */
export function computeTaskQuotaStatus(task, progressEntry = {}, isAlreadyCheckedIn = false) {
  const quota = task?.quota || {};
  const items = [];

  if (quota.kanaWarmupTarget > 0) {
    const cur = isAlreadyCheckedIn
      ? Math.max(quota.kanaWarmupTarget, Number(progressEntry.kanaWarmupDone) || 0)
      : Math.min(quota.kanaWarmupTarget, Number(progressEntry.kanaWarmupDone) || 0);
    items.push({
      key: 'kanaWarmup',
      label: '五十音听读热身',
      current: cur,
      target: quota.kanaWarmupTarget,
      unit: '题',
      done: cur >= quota.kanaWarmupTarget,
    });
  }

  if (quota.jpCardsTarget > 0) {
    const cur = isAlreadyCheckedIn
      ? Math.max(quota.jpCardsTarget, Number(progressEntry.jpCardsDone) || 0)
      : Math.min(quota.jpCardsTarget, Number(progressEntry.jpCardsDone) || 0);
    items.push({
      key: 'jpCards',
      label: '日语词卡',
      current: cur,
      target: quota.jpCardsTarget,
      unit: '张',
      done: cur >= quota.jpCardsTarget,
    });
  }

  if (quota.videoTarget > 0) {
    const cur = isAlreadyCheckedIn || progressEntry.videoDone ? 1 : 0;
    items.push({
      key: 'video',
      label: task.stageId === 'q1-1' ? '口诀视频与点读' : 'B站短视频精学',
      current: cur,
      target: quota.videoTarget,
      unit: '节',
      done: cur >= quota.videoTarget,
    });
  }

  if (quota.kanaExamTarget > 0) {
    const cur = isAlreadyCheckedIn
      ? Math.max(quota.kanaExamTarget, Number(progressEntry.kanaExamDone) || 0)
      : Math.min(quota.kanaExamTarget, Number(progressEntry.kanaExamDone) || 0);
    items.push({
      key: 'kanaExam',
      label: '读写与打字考察',
      current: cur,
      target: quota.kanaExamTarget,
      unit: '题',
      done: cur >= quota.kanaExamTarget,
    });
  }

  if (quota.frDrillTarget > 0) {
    const cur = isAlreadyCheckedIn
      ? Math.max(quota.frDrillTarget, Number(progressEntry.frDrillDone) || 0)
      : Math.min(quota.frDrillTarget, Number(progressEntry.frDrillDone) || 0);
    items.push({
      key: 'frDrill',
      label: '法语热身题',
      current: cur,
      target: quota.frDrillTarget,
      unit: '题',
      done: cur >= quota.frDrillTarget,
    });
  }

  if (quota.quizTarget > 0) {
    const cur = isAlreadyCheckedIn
      ? Math.max(quota.quizTarget, Number(progressEntry.quizDone) || 0)
      : Math.min(quota.quizTarget, Number(progressEntry.quizDone) || 0);
    items.push({
      key: 'quiz',
      label: '随堂巩固题',
      current: cur,
      target: quota.quizTarget,
      unit: '题',
      done: cur >= quota.quizTarget,
    });
  }

  const totalUnits = items.reduce((acc, it) => acc + it.target, 0) || 1;
  const doneUnits = items.reduce((acc, it) => acc + Math.min(it.current, it.target), 0);
  const percent = isAlreadyCheckedIn ? 100 : Math.min(100, Math.round((doneUnits / totalUnits) * 100));
  const allDone = isAlreadyCheckedIn || (items.length > 0 && items.every((it) => it.done));

  return {
    items,
    percent,
    allDone,
  };
}

/**
 * Generate daily tasks strictly aligned to the user's progressive learning stage!
 * - In Stage 1 (q1-1 Gojuon): NO hard N5 flashcards! Instead dispatches today's planned
 *   Gojuon batch (new rows + review rows) into Morning (听/读热身) & Evening (视频+点读+日语打字与词句读写考察).
 * - From Stage 2 (q1-2+) onward: progressively unlocks SRS flashcards, verb/grammar Bilibili lessons, and stage quizzes.
 */
export function getAdaptedTasks(roadmap = [], dayMode = 'weekday', kanaProgress = {}) {
  const { jp, fr } = getActiveRoadmapStages(roadmap);
  const isGojuonStage = !jp || jp.itemId === 'q1-1';
  const jpStageId = isGojuonStage ? 'q1-1' : JP_STAGE_PLANS[jp.itemId] ? jp.itemId : 'q1-2';
  const frStageId = fr?.itemId && FR_STAGE_PLANS[fr.itemId] ? fr.itemId : 'q1-4';

  const jpPlan = JP_STAGE_PLANS[jpStageId] || null;
  const frPlan = FR_STAGE_PLANS[frStageId];
  const jpVideos = getStageBilibiliVideos('jp', jpStageId);
  const frVideos = getStageBilibiliVideos('fr', frStageId);
  const kanaBatch = getActiveKanaBatch(kanaProgress);

  const baseTasks = dayMode === 'sunday' ? INITIAL_SUNDAY_TASKS : INITIAL_WEEKDAY_TASKS;

  return baseTasks.map((base) => {
    if (base.id === 'wk-morning') {
      if (isGojuonStage) {
        const dp = kanaBatch.dayPlan;
        const batchSummary = [
          kanaBatch.newRowLabels ? `新学 ${kanaBatch.newRowLabels}` : '全表综合',
          kanaBatch.reviewRowLabels ? `复习 ${kanaBatch.reviewRowLabels}` : '',
        ]
          .filter(Boolean)
          .join(' · ');
        return {
          ...base,
          title: `早间听读热身 · 五十音 Day ${dp.day}/${kanaBatch.planDays}`,
          description: `${batchSummary}：先点读跟读本日假名，完成 6 道听音/平片互译热身 + 4 道法语热身（完成后自动打勾 +25m）`,
          stageBadge: `五十音 Day ${dp.day}/${kanaBatch.planDays}`,
          stageId: 'q1-1',
          kanaBatch,
          quota: { kanaWarmupTarget: 6, frDrillTarget: 4 },
          videos: [],
          resources: [
            {
              id: 'res-duo',
              label: '打开 Duolingo 补充练习',
              url: 'https://www.duolingo.com/',
              type: 'web',
              builtIn: true,
              updatedAt: INITIAL_SCHEDULE_TS,
            },
          ],
        };
      }

      const jpLine = jpPlan?.morningJp || '内置刷 8 张日语 SRS 词卡';
      const frLine = frPlan?.morningFr || '4 道法语热身题';
      return {
        ...base,
        title: `碎片热身 · ${jpPlan?.shortTag || '核心词汇'} + 法语热身`,
        description: `${jpLine} + ${frLine}（全部做完自动打勾并计入日语 15m + 法语 10m）`,
        stageBadge: jp ? `${jp.quarterLabel} ${jp.week}` : '',
        stageId: jpStageId,
        quota: { jpCardsTarget: 8, frDrillTarget: 4 },
        videos: [],
        resources: [
          {
            id: 'res-duo',
            label: '打开 Duolingo 补充练习',
            url: 'https://www.duolingo.com/',
            type: 'web',
            builtIn: true,
            updatedAt: INITIAL_SCHEDULE_TS,
          },
        ],
      };
    }

    if (base.id === 'wk-evening-jp') {
      if (isGojuonStage) {
        const dp = kanaBatch.dayPlan;
        const batchDetail = [
          kanaBatch.newRowLabels ? `新学：${kanaBatch.newRowLabels}` : '全表总验收',
          kanaBatch.reviewRowLabels ? `复习：${kanaBatch.reviewRowLabels}` : '',
        ]
          .filter(Boolean)
          .join(' ｜ ');
        return {
          ...base,
          title: `五十音精学与打字考察 · ${dp.title}`,
          description: `${batchDetail}。先看 B站 1 分钟口诀短视频并跟读本日假名，再完成 8 道读写考察（含日语输入法打字题、词句拼读、易混辨析）自动通关进入下一天`,
          stageBadge: `Q1 五十音 Day ${dp.day}/${kanaBatch.planDays}`,
          stageId: 'q1-1',
          kanaBatch,
          quota: { videoTarget: 1, kanaExamTarget: 8 },
          videos: jpVideos,
          resources: [],
        };
      }

      return {
        ...base,
        title: jpPlan?.eveningTitle || base.title,
        description: jpPlan?.eveningDesc || base.description,
        stageBadge: jp ? `${jp.quarterLabel} ${jp.week} · ${jpPlan?.shortTag || '当前阶段'}` : '',
        stageId: jpStageId,
        quota: { videoTarget: 1, quizTarget: 5 },
        videos: jpVideos,
        resources: [
          {
            id: 'res-nhk',
            label: 'NHK NEWS WEB EASY',
            url: 'https://www3.nhk.or.jp/news/easy/',
            type: 'web',
            builtIn: true,
            updatedAt: INITIAL_SCHEDULE_TS,
          },
        ],
      };
    }

    if (base.id === 'wk-evening-fr') {
      return {
        ...base,
        title: frPlan?.eveningTitle || base.title,
        description: frPlan?.eveningDesc || base.description,
        stageBadge: fr ? `${fr.quarterLabel} ${fr.week} · ${frPlan?.shortTag || '当前阶段'}` : '',
        stageId: frStageId,
        quota: { videoTarget: 1, quizTarget: 3 },
        videos: frVideos,
        resources: [
          {
            id: 'res-rfi',
            label: 'RFI 慢速法语新闻',
            url: 'https://francaisfacile.rfi.fr/fr/',
            type: 'web',
            builtIn: true,
            updatedAt: INITIAL_SCHEDULE_TS,
          },
          {
            id: 'res-tv5',
            label: 'TV5MONDE 练习',
            url: 'https://apprendre.tv5monde.com/fr',
            type: 'web',
            builtIn: true,
            updatedAt: INITIAL_SCHEDULE_TS,
          },
        ],
      };
    }

    if (base.id === 'sun-jp') {
      if (isGojuonStage) {
        return {
          ...base,
          title: '周日五十音听写打字与易混假名总复盘',
          description:
            '针对本周已学五十音行，完成 8 道听音、词句拼读、易混辨析与日语输入法打字复盘题（做完自动打勾 +60m）',
          stageBadge: `五十音 Day ${kanaBatch.dayPlan.day}/${kanaBatch.planDays}`,
          stageId: 'q1-1',
          kanaBatch,
          quota: { kanaExamTarget: 8 },
          videos: jpVideos,
          resources: [],
        };
      }
      return {
        ...base,
        title: jpPlan?.sundayTitle || base.title,
        description: jpPlan?.sundayDesc || base.description,
        stageBadge: jp ? `${jp.quarterLabel} ${jp.week}` : '',
        stageId: jpStageId,
        quota: { jpCardsTarget: 5, quizTarget: 5 },
        videos: jpVideos,
        resources: [
          {
            id: 'res-sun-mistakes',
            label: '查看错题本',
            url: '#internal:mistakes',
            type: 'internal',
            builtIn: true,
            updatedAt: INITIAL_SCHEDULE_TS,
          },
        ],
      };
    }

    if (base.id === 'sun-fr') {
      return {
        ...base,
        title: frPlan?.sundayTitle || base.title,
        description: frPlan?.sundayDesc || base.description,
        stageBadge: fr ? `${fr.quarterLabel} ${fr.week}` : '',
        stageId: frStageId,
        quota: { videoTarget: 1, quizTarget: 4 },
        videos: frVideos,
        resources: [
          {
            id: 'res-rfi-sun',
            label: 'RFI 慢速法语新闻',
            url: 'https://francaisfacile.rfi.fr/fr/',
            type: 'web',
            builtIn: true,
            updatedAt: INITIAL_SCHEDULE_TS,
          },
        ],
      };
    }

    return base;
  });
}
