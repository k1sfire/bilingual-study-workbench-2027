import { INITIAL_WEEKDAY_TASKS, INITIAL_SUNDAY_TASKS, INITIAL_SCHEDULE_TS } from '../data/initialSchedule';

/**
 * Find the first unchecked milestone in the roadmap matching a language predicate.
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

const JP_STAGE_PLANS = {
  'q1-1': {
    shortTag: '五十音与基础寒暄',
    morningJp: '听音辨认五十音图（平/片假名）+ 跟读 5 句日常寒暄 15m',
    eveningTitle: '五十音图精学 40m + 基础寒暄发音跟读 20m',
    eveningDesc:
      '按行手写默写平/片假名与浊音/拗音规则，大声跟读打招呼、自我介绍与数字时间表达（切勿死背语法，先把假名反应练到 1 秒内认出）',
    eveningMethod: '方法：听音写假名 → 易混字对比（ぬ/め、シ/ツ）→ 开口跟读寒暄',
    sundayTitle: '五十音图打乱听写测验 + 本周寒暄纠音复盘',
    sundayDesc:
      '打乱顺序抽测平假名与片假名，把卡壳的假名与浊音/拗音集中强化，重听本周基础寒暄发音并纠偏',
    morningPrompt:
      '我现在处于日语第一阶段（五十音图与基础寒暄发音），请给我出 3 道五十音平片假名/浊音认读辨析选择题和 2 道法语初级动词变位填空题，我答完你再批改。',
    eveningPrompt:
      '我现在正在攻克日语第一阶段：五十音图（平假名/片假名/浊音/拗音）与基础寒暄发音。请帮我整理最容易混淆的 5 组假名记忆口诀，并给出 5 句日常实用寒暄（带假名和中文），最后出 3 道小测验考考我。',
    sundayPrompt:
      '今天是周日复盘，我本周主攻五十音图和基础寒暄发音。请给我出 5 道覆盖易混假名（如シ/ツ、ソ/ン、ぬ/め）、清浊音变化与日常寒暄场景的综合选择题，帮我查漏补缺。',
    morningResources: [
      {
        id: 'res-kana-chart',
        label: '五十音图点读表',
        url: '#internal:kana-chart',
        type: 'internal',
        builtIn: true,
        updatedAt: INITIAL_SCHEDULE_TS,
      },
      {
        id: 'res-srs',
        label: '寒暄/基础词卡',
        url: '#internal:flashcards',
        type: 'internal',
        builtIn: true,
        updatedAt: INITIAL_SCHEDULE_TS,
      },
    ],
    eveningResources: [
      {
        id: 'res-kana-chart-eve',
        label: '打开五十音图点读表',
        url: '#internal:kana-chart',
        type: 'internal',
        builtIn: true,
        updatedAt: INITIAL_SCHEDULE_TS,
      },
      {
        id: 'res-nhk-lesson',
        label: 'NHK 简明日语入门',
        url: 'https://www.nhk.or.jp/lesson/zh/',
        type: 'web',
        builtIn: true,
        updatedAt: INITIAL_SCHEDULE_TS,
      },
      {
        id: 'res-bili-gojuon',
        label: 'B站找五十音保姆课',
        url: 'https://search.bilibili.com/all?keyword=%E6%97%A5%E8%AF%AD%E4%BA%94%E5%8D%81%E9%9F%B3%E5%9B%BE%E9%9B%B6%E5%9F%BA%E7%A1%80',
        type: 'web',
        builtIn: true,
        updatedAt: INITIAL_SCHEDULE_TS,
      },
    ],
    sundayResources: [
      {
        id: 'res-sun-kana',
        label: '五十音图听读自测',
        url: '#internal:kana-chart',
        type: 'internal',
        builtIn: true,
        updatedAt: INITIAL_SCHEDULE_TS,
      },
      {
        id: 'res-sun-mistakes',
        label: '进入错题本复盘',
        url: '#internal:mistakes',
        type: 'internal',
        builtIn: true,
        updatedAt: INITIAL_SCHEDULE_TS,
      },
    ],
  },
  'q1-2': {
    shortTag: '三类动词变形',
    morningJp: '刷动词分类与ます形/て形 SRS 词卡 15m（练条件反射）',
    eveningTitle: '三类动词变形精学 40m + 音变口诀跟读 20m',
    eveningDesc:
      '系统区分一/二/三类动词与特例词（帰る/走る/行く/来る），重点攻克ます形、て形音变、ない形与た形，结合短句开口套用',
    eveningMethod: '方法：分类判断 → 变形口诀速练 → 造句连接（〜てください / 〜ないで）',
    sundayTitle: '日语四大动词变形混合抽测与错题复盘',
    sundayDesc:
      '清空本周变形错题与顽固词卡，随机抽 15 个高频动词一口气说出ます/て/ない/た四形，确保音变零卡顿',
    morningPrompt:
      '我现在正在学日语三类动词变形（ます形/て形/ない形/た形），请给我出 3 道动词变形选择题和 2 道法语常用动词变位题，我答完再批改。',
    eveningPrompt:
      '我目前在攻克日语三类动词分类与ます形/て形/ない形/た形变形（特别是促音便、拨音便、い音便和行く/帰る等特例）。请用通俗口诀总结规则，并给我 5 个常用动词做变形练习。',
    sundayPrompt:
      '今天是周日复盘，请给我出 5 道覆盖一类、二类、三类动词ます形/て形/ない形/た形及特例动词的综合辨析题。',
    morningResources: [
      {
        id: 'res-srs',
        label: '刷动词变形词卡',
        url: '#internal:flashcards',
        type: 'internal',
        builtIn: true,
        updatedAt: INITIAL_SCHEDULE_TS,
      },
    ],
    eveningResources: [
      {
        id: 'res-mori',
        label: '日本語の森 JLPT 视频',
        url: 'https://www.youtube.com/@nihongonomori2013/videos',
        type: 'youtube',
        builtIn: true,
        updatedAt: INITIAL_SCHEDULE_TS,
      },
      {
        id: 'res-bili-verb',
        label: 'B站找日语动词变形课',
        url: 'https://search.bilibili.com/all?keyword=%E6%97%A5%E8%AF%AD%E5%8A%A8%E8%AF%8D%E5%8F%98%E5%BD%A2%E3%81%A6%E5%BD%A2',
        type: 'web',
        builtIn: true,
        updatedAt: INITIAL_SCHEDULE_TS,
      },
    ],
    sundayResources: [
      {
        id: 'res-sun-mistakes',
        label: '进入错题本复盘',
        url: '#internal:mistakes',
        type: 'internal',
        builtIn: true,
        updatedAt: INITIAL_SCHEDULE_TS,
      },
      {
        id: 'res-sun-leech',
        label: '顽固词专项攻克',
        url: '#internal:flashcards-leech',
        type: 'internal',
        builtIn: true,
        updatedAt: INITIAL_SCHEDULE_TS,
      },
    ],
  },
  'q1-3': {
    shortTag: '大家的日语初级1',
    morningJp: '刷《大家的日语》高频词卡 15m + 课文例句听读',
    eveningTitle: '《大家的日语》初级 1 新课 40m + 课文跟读 20m',
    eveningDesc:
      '每天精学 1 课核心句型与助词用法（は/が/を/に/で），做完课后练习 B/C 并盲听课文音频影子跟读 3 遍',
    eveningMethod: '方法：精读文型例文 → 助词替换造句 → 脱稿听课文跟读',
    sundayTitle: '本周《大家的日语》句型串讲与助词错题复盘',
    sundayDesc:
      '把本周学过的 4–5 课核心语法串成生活对话，清空助词与句型错题本，复习顽固词卡',
    morningPrompt:
      '我正在学《大家的日语》初级1（1-25课），请给我出 3 道初级核心助词/句型选择题和 2 道法语初级填空题。',
    eveningPrompt:
      '我今天在学《大家的日语》初级1，请帮我对比核心助词（は/が/に/で/を）在日常句子里的区别，并给出 3 个贴近生活的造句练习：',
    sundayPrompt:
      '今天是周日复盘，请围绕《大家的日语》初级1（N5范围）的核心句型和助词，给我出 5 道情景选择题并逐题讲解。',
    morningResources: [
      {
        id: 'res-srs',
        label: '进入词卡开刷',
        url: '#internal:flashcards',
        type: 'internal',
        builtIn: true,
        updatedAt: INITIAL_SCHEDULE_TS,
      },
    ],
    eveningResources: [
      {
        id: 'res-mori',
        label: '日本語の森 JLPT 视频',
        url: 'https://www.youtube.com/@nihongonomori2013/videos',
        type: 'youtube',
        builtIn: true,
        updatedAt: INITIAL_SCHEDULE_TS,
      },
      {
        id: 'res-nhk',
        label: 'NHK NEWS WEB EASY',
        url: 'https://www3.nhk.or.jp/news/easy/',
        type: 'web',
        builtIn: true,
        updatedAt: INITIAL_SCHEDULE_TS,
      },
    ],
    sundayResources: [
      {
        id: 'res-sun-mistakes',
        label: '进入错题本复盘',
        url: '#internal:mistakes',
        type: 'internal',
        builtIn: true,
        updatedAt: INITIAL_SCHEDULE_TS,
      },
      {
        id: 'res-sun-leech',
        label: '顽固词专项攻克',
        url: '#internal:flashcards-leech',
        type: 'internal',
        builtIn: true,
        updatedAt: INITIAL_SCHEDULE_TS,
      },
    ],
  },
  'q1-6': {
    shortTag: 'Q1 N5摸底自检',
    morningJp: '刷 Q1 高频错词与顽固词卡 15m',
    eveningTitle: 'JLPT N5 摸底自测 40m + 错题精析 20m',
    eveningDesc:
      '按考试时间完成 1 套 N5 文字词汇/语法/听力摸底卷，把每一道犹豫或做错的题目收入错题本，检验 Q1 筑基成果',
    eveningMethod: '方法：限时模考 → 逐题查因 → 错题转词卡',
    sundayTitle: 'Q1 阶段复盘与错题归零',
    sundayDesc: '总结 Q1 最薄弱的语法/听力环节，清空错题本与顽固词，准备切入 Q2 初级 2',
  },
  'q2-1': {
    shortTag: '初级2·态与敬语',
    morningJp: '刷 N4 可能形/被动形/使役形词卡 15m',
    eveningTitle: '《大家的日语》初级 2 精学 40m + 听力跟读 20m',
    eveningDesc:
      '推进 26–50 课核心语法：重点突破可能形、被动形、使役形、授受表达（あげる/もらう/くれる）与基础尊他/自谦语',
    eveningMethod: '方法：态变形造句 → 授受关系画图 → 课后听力跟读',
    sundayTitle: 'N4 核心动词态与敬语错题总复盘',
    sundayDesc: '系统梳理被动/使役/授受与敬语易错点，清空本周错题与顽固词卡',
  },
  'q2-2': {
    shortTag: 'N3语法与NHK精读',
    morningJp: '刷 N4–N3 高频词卡 15m + 速览 1 篇 NHK 标题',
    eveningTitle: '《新完全掌握 N3》精学 40m + NHK Easy 精读跟读 20m',
    eveningDesc:
      '系统推进 N3 语法接续与中短篇读解，每天精读 1 篇 NHK NEWS WEB EASY 并跟读音频，训练长句切分能力',
    eveningMethod: '方法：语法接续对比 → 长句找主干 → NHK 音频跟读',
    sundayTitle: 'N3 易混语法辨析与长句复盘',
    sundayDesc: '归类本周学过的相近 N3 句型（如 わけ/はず/べき），整理 NHK 生词入 SRS 词卡',
  },
  'q3-1': {
    shortTag: 'N2语法与高频词',
    morningJp: '刷 N2 高频词汇/复合动词 SRS 词卡 15m',
    eveningTitle: '《新完全掌握 N2 语法》精学 40m + 听力跟读 20m',
    eveningDesc:
      '按功能分类攻克 N2 核心语法（接续形式 + 书面/口语语感差异），搭配每天 20 分钟 N2 真题听力精听复述',
    eveningMethod: '方法：按语义分组记忆 → 接续专项刷题 → 听力精听复述',
    sundayTitle: 'N2 同义语法辨析与顽固词清零复盘',
    sundayDesc: '集中复盘本周易混 N2 语法与高错率词卡，强化近义句型辨析',
  },
  'q3-2': {
    shortTag: 'N2阅读提速与精听',
    morningJp: '刷 N2 接续词与高频副词词卡 15m',
    eveningTitle: 'N2 阅读限时提速 40m + 听力影子跟读 20m',
    eveningDesc:
      '限时刷 N2 短/中/长篇与信息检索题，训练抓作者主张与指示代词的能力；20 分钟 JLPT 听力影子跟读攻克连读与敬语对话',
    eveningMethod: '方法：先看题干再定位 → 限时刷篇 → 影子跟读纠听觉盲区',
    sundayTitle: 'N2 阅读失分题型与听力盲区复盘',
    sundayDesc: '统计本周阅读失分类型（主旨/细节/因果），重听 2 段未听清的听力原文直至全懂',
  },
  'q4-1': {
    shortTag: 'N2十年真题冲刺',
    morningJp: '刷 N2 真题高频错词与顽固词卡 15m',
    eveningTitle: '近 10 年 JLPT N2 真题限时训练 40m + 精析 20m',
    eveningDesc:
      '严格计时分模块刷历年 N2 真题，逐题定位错误原因（词汇盲区/语法接续/干扰项陷阱），建立真题错题闭环',
    eveningMethod: '方法：严格卡表 → 干扰项排错 → 高频错点转词卡',
    sundayTitle: '本周 N2 真题套卷总复盘与弱项补漏',
    sundayDesc: '复盘本周真题得分曲线，针对最薄弱题型集中补漏并清空顽固词卡',
  },
  'q4-2': {
    shortTag: 'N2考前全真模拟',
    morningJp: '清零顽固词卡 15m（保语感、不贪新）',
    eveningTitle: 'N2 全真模拟演练 40m + 高频错题速览 20m',
    eveningDesc:
      '模拟考场节奏完成计时演练，校准各题型时间分配，睡前只看错题本与高频语法总结，稳住心态迎战 JLPT N2',
    eveningMethod: '方法：卡表模拟 → 只复盘错题 → 保持听觉语感',
    sundayTitle: '考前总复盘与时间分配校准',
    sundayDesc: '通览错题本重点与易错敬语/接续，调整作息以最佳状态上考场',
  },
};

const FR_STAGE_PLANS = {
  'q1-4': {
    shortTag: '复合过去时 vs 未完成过去时',
    morningFr: 'Duolingo 法语 + 过去分词/高频动词变位 10m',
    eveningTitle: '过去时态对比专项（隔日语法 / 精听）',
    eveningDesc:
      '周一三五《法语渐进语法》专攻 Passé Composé vs Imparfait 选型与 avoir/être 助动词；周二四六 RFI 慢速新闻圈出过去时态精听',
    eveningMethod: '方法：事件动作(PC) vs 背景习惯(IMP) 对比造句 + RFI 慢速精听',
    sundayTitle: '法语过去时态错题与 RFI 笔记复盘',
    sundayDesc: '复盘本周复合过去时 / 未完成过去时易错句，重听本周 1 篇 RFI 慢速新闻并跟读 2 遍',
  },
  'q1-5': {
    shortTag: '简单将来时与COD/COI代词',
    morningFr: 'Duolingo 法语 + 直宾/间宾代词位置速记 10m',
    eveningTitle: '简单将来时与 COD/COI 代词专项',
    eveningDesc:
      '周一三五专练 Futur Simple 不规则词干与 le/la/les/lui/leur/y/en 代词顺序替换；周二四六 RFI 新闻精听辨认代词指代对象',
    eveningMethod: '方法：名词替换成代词改写句子 → 否定与复合时态位置核对',
    sundayTitle: '代词位置规则与本周 RFI 笔记复盘',
    sundayDesc: '集中复盘双代词顺序与过去分词配合错题，回顾本周 RFI 核心表达',
  },
  'q1-6': {
    shortTag: 'Q1 RFI听写自检',
    morningFr: '法语 A2 高频词卡热身 10m',
    eveningTitle: 'RFI 慢速新闻听写与语法自检',
    eveningDesc:
      '听写 1–2 段 RFI 慢速新闻短句，逐词对照原文核对动词时态、代词拼写与连诵，检验 Q1 法语 A2 阶段成果',
    eveningMethod: '方法：盲听写句 → 对照原文标错 → 影子跟读',
    sundayTitle: 'RFI 听写纠错与 A2 语法总结',
    sundayDesc: '整理 Q1 听写与时态高频错点，收尾 A2 夯实阶段',
  },
  'q2-3': {
    shortTag: '条件式与关系代词',
    morningFr: '法语 A2 核心词卡与高频短语 10m',
    eveningTitle: '条件式与关系代词精学 + TV5MONDE',
    eveningDesc:
      '周一三五完结《法语渐进语法》初级：攻克条件式现在时与关系代词 qui/que/où/dont；周二四六刷 TV5MONDE A2 视听练习',
    eveningMethod: '方法：两句合并为关系从句 → TV5MONDE 视听精练',
    sundayTitle: '关系代词长句拆解与听力笔记复盘',
    sundayDesc: '复习本周条件式礼貌表达与 dont/où 错题，重听 1 篇 TV5MONDE 音频',
  },
  'q3-3': {
    shortTag: 'B1虚拟式与逻辑连接词',
    morningFr: '法语 B1 连接词与虚拟式触发词卡 10m',
    eveningTitle: 'B1 虚拟式精学 + RFI 慢速新闻精听',
    eveningDesc:
      '攻克 Subjonctif 常见触发句型（il faut que / bien que）与因果/让步逻辑连接词，保持每周精听 3 篇 RFI 新闻',
    eveningMethod: '方法：触发词配虚拟式造句 → RFI 提炼逻辑连接词',
    sundayTitle: '虚拟式错题与 RFI 时政表达复盘',
    sundayDesc: '整理本周虚拟式变位特例与 RFI 高频观点连接词，尝试口头复述 1 篇新闻大意',
  },
  'q4-3': {
    shortTag: 'DELF B1模拟巩固',
    morningFr: 'DELF B1 高频表达与错题词卡 10m',
    eveningTitle: 'DELF B1 听读模拟专项',
    eveningDesc:
      '限时完成 1 篇 DELF B1 阅读理解或听力真题片段，保持每天 20 分钟纯法语输入，确保 B1 稳过不掉线',
    eveningMethod: '方法：限时做题 → 核对同义替换 → 口头总结段落主旨',
    sundayTitle: 'B1 模拟卷错题与表达复盘',
    sundayDesc: '复盘本周 B1 模拟失分点，梳理 1 个常见 B1 社会话题的观点表达',
  },
};

/**
 * Compute active JP & FR roadmap stages.
 */
export function getActiveRoadmapStages(roadmap = []) {
  const jp = findActiveStage(roadmap, (item) => item.lang === 'jp' || item.lang === 'both');
  const fr = findActiveStage(roadmap, (item) => item.lang === 'fr' || item.lang === 'both');
  return { jp, fr };
}

/**
 * Return weekday or sunday tasks dynamically tailored to the current unchecked roadmap stages.
 */
export function getAdaptedTasks(roadmap = [], dayMode = 'weekday') {
  const { jp, fr } = getActiveRoadmapStages(roadmap);
  const jpPlan = jp ? JP_STAGE_PLANS[jp.itemId] : null;
  const frPlan = fr ? FR_STAGE_PLANS[fr.itemId] : null;

  const baseTasks = dayMode === 'sunday' ? INITIAL_SUNDAY_TASKS : INITIAL_WEEKDAY_TASKS;

  return baseTasks.map((base) => {
    if (base.id === 'wk-morning') {
      const jpLine = jpPlan?.morningJp || '刷内置日语 SRS 词卡 15m';
      const frLine = frPlan?.morningFr || 'Duolingo 法语 10m';
      const stageTag =
        jp?.itemId === 'q1-1'
          ? '五十音 + 法语热身'
          : jpPlan?.shortTag
          ? `${jpPlan.shortTag} + 法语热身`
          : base.title;

      const resources = [
        ...(jpPlan?.morningResources || [base.resources[0]]),
        base.resources.find((r) => r.id === 'res-duo') || base.resources[1],
      ].filter(Boolean);

      return {
        ...base,
        title: `碎片热身 · ${stageTag}`,
        description: `${jpLine} + ${frLine}（计时完成自动计入日语 15m + 法语 10m）`,
        stageBadge: jp ? `${jp.quarterLabel} ${jp.week}` : '',
        stageId: jp?.itemId || '',
        geminiPrompt: jpPlan?.morningPrompt || base.geminiPrompt,
        resources,
      };
    }

    if (base.id === 'wk-evening-jp') {
      return {
        ...base,
        title: jpPlan?.eveningTitle || base.title,
        description: jpPlan?.eveningDesc || base.description,
        studyMethod: jpPlan?.eveningMethod || '',
        stageBadge: jp ? `${jp.quarterLabel} ${jp.week} · ${jpPlan?.shortTag || '当前阶段'}` : '',
        stageId: jp?.itemId || '',
        geminiPrompt: jpPlan?.eveningPrompt || base.geminiPrompt,
        resources: jpPlan?.eveningResources || base.resources,
      };
    }

    if (base.id === 'wk-evening-fr') {
      return {
        ...base,
        title: frPlan?.eveningTitle || base.title,
        description: frPlan?.eveningDesc || base.description,
        studyMethod: frPlan?.eveningMethod || '',
        stageBadge: fr ? `${fr.quarterLabel} ${fr.week} · ${frPlan?.shortTag || '当前阶段'}` : '',
        stageId: fr?.itemId || '',
        resources: base.resources,
      };
    }

    if (base.id === 'sun-jp') {
      return {
        ...base,
        title: jpPlan?.sundayTitle || base.title,
        description: jpPlan?.sundayDesc || base.description,
        stageBadge: jp ? `${jp.quarterLabel} ${jp.week}` : '',
        stageId: jp?.itemId || '',
        geminiPrompt: jpPlan?.sundayPrompt || base.geminiPrompt,
        resources: jpPlan?.sundayResources || base.resources,
      };
    }

    if (base.id === 'sun-fr') {
      return {
        ...base,
        title: frPlan?.sundayTitle || base.title,
        description: frPlan?.sundayDesc || base.description,
        stageBadge: fr ? `${fr.quarterLabel} ${fr.week}` : '',
        stageId: fr?.itemId || '',
        resources: base.resources,
      };
    }

    return base;
  });
}
