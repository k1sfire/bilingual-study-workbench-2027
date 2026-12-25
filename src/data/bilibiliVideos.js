/**
 * Curated, verified, high-play, short single-episode (1.5–10 min) Bilibili lessons
 * mapped to each roadmap stage so learners can watch directly inside the daily module
 * without leaving the app or getting overwhelmed by 40-minute multi-part playlists.
 */

export function buildBilibiliEmbedUrl(bvid, page = 1) {
  return `https://player.bilibili.com/player.html?bvid=${encodeURIComponent(bvid)}&page=${page}&high_quality=1&danmaku=0&autoplay=0`;
}

export function buildBilibiliWatchUrl(bvid) {
  return `https://www.bilibili.com/video/${bvid}/`;
}

export const JP_STAGE_VIDEOS = {
  'q1-1': [
    {
      bvid: 'BV1TA411e71g',
      title: '1 分钟速记五十音图！清音背诵口诀与记忆法',
      author: '修可人',
      duration: '00:52',
      views: '11.5万播放 · 101评',
      summary: '11 万播放高赞洗脑口诀，1 分钟建立清音整体顺序感，零压力入门',
    },
    {
      bvid: 'BV1354y1U7GH',
      title: '1 分钟速记五十音图第 2 弹：清音+浊音+半浊音口诀',
      author: '修可人',
      duration: '00:47',
      views: '1.7万播放 · 41评',
      summary: '短小精悍串联清浊半浊音规律，适合第 6–7 天学习浊音时跟读',
    },
    {
      bvid: 'BV1Ph411R78j',
      title: '1 分钟速记五十音图：拗音背诵口诀！',
      author: '修可人',
      duration: '00:55',
      views: '26.9万播放 · 143评',
      summary: '27 万播放爆款口诀，1 分钟顺下来全部高频拗音发音节奏',
    },
    {
      bvid: 'BV1zb411M7tS',
      title: '8 分钟五十音图零基础速记方法精讲',
      author: 'you桃花源',
      duration: '08:00',
      views: '3.7k播放',
      summary: '系统拆解平假名/片假名字形关联与记忆技巧，适合晚间精学慢看',
    },
  ],
  'q1-2': [
    {
      bvid: 'BV1KhkdYEEEc',
      title: '【熟肉】日语动词て形变形超直觉记忆法',
      author: 'k鼠子',
      duration: '02:04',
      views: '26.0万播放 · 350评',
      summary: '2 分钟用直觉法彻底打通一类动词て形音变规律，高赞口碑入门首选',
    },
    {
      bvid: 'BV1UX4y1u7jw',
      title: 'て形之歌：洗脑旋律一遍记住日语动词变形',
      author: 'kenntyann123',
      duration: '02:28',
      views: '2.2万播放 · 50评',
      summary: '经典「て形之歌」跟唱速记，适合通勤或精学前热身形成条件反射',
    },
    {
      bvid: 'BV1a8bf6fEjs',
      title: '5 分钟系统详解日语动词て形分类与特例',
      author: '日本通的俊酱',
      duration: '04:52',
      views: '3.5k播放 · 34评',
      summary: '结合动词分类梳理促音便/拨音便/い音便及行く特例，节奏紧凑',
    },
  ],
  'q1-3': [
    {
      bvid: 'BV1hGwKzxEiN',
      title: '日语「の」不等于“的”，你是否还在乱用？',
      author: '教日语的饼子老师',
      duration: '02:47',
      views: '6.9万播放 · 334评',
      summary: '2 分钟纠正初级最容易踩坑的助词「の」用法，评论区高频好评',
    },
    {
      bvid: 'BV1QG411d7kz',
      title: 'が・は・を分不清？日语助词核心逻辑精讲',
      author: '日语朋友YC老师',
      duration: '05:54',
      views: '2.4万播放 · 69评',
      summary: '一针见血讲透主题「は」与主语「が」的底层逻辑与双重助词省略',
    },
    {
      bvid: 'BV1Jh411c7qz',
      title: '基本文法：助词「に」vs「で」场景对比',
      author: 'yuka老师',
      duration: '09:03',
      views: '4.4k播放 · 26评',
      summary: '用「东京有烟花大会」经典例句彻底区分存在场所「に」与动作场所「で」',
    },
  ],
  'q1-6': [
    {
      bvid: 'BV1QG411d7kz',
      title: 'Q1 总复习：が・は・を助词核心逻辑复盘',
      author: '日语朋友YC老师',
      duration: '05:54',
      views: '2.4万播放 · 69评',
      summary: '考前 6 分钟快速复盘 N5 助词核心失分点',
    },
    {
      bvid: 'BV1KhkdYEEEc',
      title: 'Q1 总复习：2 分钟速刷动词て形音变',
      author: 'k鼠子',
      duration: '02:04',
      views: '26.0万播放 · 350评',
      summary: '快速复检动词音变熟练度，确保 N5 摸底零失误',
    },
  ],
  'q2-1': [
    {
      bvid: 'BV19tk7BLEzn',
      title: '1 个视频搞懂使役、被动、使役被动！',
      author: '日语老师kaka',
      duration: '04:11',
      views: '8.7k播放 · 12评',
      summary: '4 分钟串联 N4 最头疼的三大动词态变形与主语切换逻辑',
    },
    {
      bvid: 'BV1Vb4y1X7u2',
      title: '【干货/N4】「と」「ば」「たら」「なら」条件句对比',
      author: 'hitsuji丶',
      duration: '07:08',
      views: '3.1k播放',
      summary: '7 分钟讲透四大假定条件句的语境区别与必考考点',
    },
    {
      bvid: 'BV12f4y1R7bx',
      title: '【干货/N4】「てみる」「てしまう」补助动词精讲',
      author: 'hitsuji丶',
      duration: '07:33',
      views: '2.5k播放',
      summary: '初级 2 高频补助动词用法对比与地道例句拆解',
    },
  ],
  'q2-2': [
    {
      bvid: 'BV17M411C7YS',
      title: '【N3-N4 会话练习】2 分钟影子跟读（含语法解析）',
      author: 'B18号小行星',
      duration: '02:20',
      views: '7.0k播放 · 12评',
      summary: '短小精悍的日语对话影子跟读，兼顾听力磨耳朵与口语反应',
    },
    {
      bvid: 'BV18RSDBHEm3',
      title: '1 个视频搞懂「けど」4 大核心用法',
      author: '日语老师kaka',
      duration: '03:40',
      views: '2.3k播放',
      summary: '3 分钟打通 N3 阅读与口语中最高频的缓冲与转折接续',
    },
    {
      bvid: 'BV15oMP6FEZe',
      title: 'N3 高频错题分析：「せいだ」与原因句辨析',
      author: '教日语的饼子老师',
      duration: '01:58',
      views: '2.1k播放 · 7评',
      summary: '2 分钟精析「せいだ」与「おかげで」在真题中的情感色彩陷阱',
    },
  ],
  'q3-1': [
    {
      bvid: 'BV1tygs61EhG',
      title: '1 个视频记住 N2「ばかり」所有高频用法！',
      author: '日语老师kaka',
      duration: '07:56',
      views: '1.1万播放',
      summary: '将 N2 必考的「ばかり」各接续与语感差异一网打尽',
    },
    {
      bvid: 'BV1hpsnzsEMN',
      title: '1 个视频搞定 N2「もの」系全部句型！',
      author: '日语老师kaka',
      duration: '07:21',
      views: '8.5k播放 · 23评',
      summary: '对比 ものだ / ものではない / ものか / ものなら，告别死记硬背',
    },
    {
      bvid: 'BV1dUs8ztEdK',
      title: '1 个视频搞懂 N2「よう」所有核心用法！',
      author: '日语老师kaka',
      duration: '04:40',
      views: '7.8k播放 · 29评',
      summary: '4 分钟理清 ようだ / ように / ようがない 的高频考点',
    },
  ],
  'q3-2': [
    {
      bvid: 'BV1dUs8ztEdK',
      title: 'N2 阅读高频结构：「よう」全用法精析',
      author: '日语老师kaka',
      duration: '04:40',
      views: '7.8k播放 · 29评',
      summary: '快速识别长难句中的委婉主张与比喻结构',
    },
    {
      bvid: 'BV1hpsnzsEMN',
      title: 'N2 阅读高频句尾：「もの」系作者态度判别',
      author: '日语老师kaka',
      duration: '07:21',
      views: '8.5k播放 · 23评',
      summary: '从句尾「ものだ」系列秒判作者观点与常识论述',
    },
  ],
  'q4-1': [
    {
      bvid: 'BV122qEBWEzX',
      title: 'JLPT N2 通关干货：真题提分与错题复盘策略',
      author: '卡夫卡的熊呀哈',
      duration: '03:09',
      views: '1.0万播放 · 41评',
      summary: '3 分钟理清 N2 冲刺期真题刷题顺序与薄弱点定位',
    },
    {
      bvid: 'BV1tygs61EhG',
      title: 'N2 真题必考语法复盘：「ばかり」全系列',
      author: '日语老师kaka',
      duration: '07:56',
      views: '1.1万播放',
      summary: '考前高频混淆语法点快速查漏补缺',
    },
  ],
  'q4-2': [
    {
      bvid: 'BV122qEBWEzX',
      title: '考前定心：JLPT N2 冲刺策略与时间分配',
      author: '卡夫卡的熊呀哈',
      duration: '03:09',
      views: '1.0万播放 · 41评',
      summary: '3 分钟校准考前节奏，稳抓高频得分点',
    },
    {
      bvid: 'BV19tk7BLEzn',
      title: '考前防坑：4 分钟速览使役/被动/使役被动',
      author: '日语老师kaka',
      duration: '04:11',
      views: '8.7k播放 · 12评',
      summary: '考前巩固听力与文法最容易混淆的动词态陷阱',
    },
  ],
};

export const FR_STAGE_VIDEOS = {
  'q1-4': [
    {
      bvid: 'BV1UT4y1j7pi',
      title: '【中法字幕】5 分钟彻底分清复合过去时 vs 未完成过去时',
      author: 'YuniqueFrance',
      duration: '05:15',
      views: '1.9万播放 · 95评',
      summary: '法语学习者口碑极高的 5 分钟双语精讲，用画面感讲清 PC 与 IMP 区别',
    },
    {
      bvid: 'BV14D4y1D7sN',
      title: '【A2】9 分钟分清楚现在时、复合过去时、未完成过去时',
      author: '詹晨法语课堂实录',
      duration: '09:42',
      views: '8.8k播放 · 57评',
      summary: '经典课堂实录，例句接地气，适合语法日做笔记精学',
    },
    {
      bvid: 'BV1eD4y1S7A4',
      title: '4 分钟速通：如何快速选择复合过去时和未完成过去时',
      author: 'Lola法语',
      duration: '04:13',
      views: '6.8k播放 · 32评',
      summary: '节奏轻快的 4 分钟总结，适合晚间 20 分钟保底快速过一遍',
    },
  ],
  'q1-5': [
    {
      bvid: 'BV1FK411j7Wq',
      title: '【A2】条件式现在时 + 简单将来时核心词根一次搞定',
      author: '詹晨法语课堂实录',
      duration: '08:58',
      views: '1.4万播放 · 36评',
      summary: '把简单将来时不规则词干顺带打通，效率翻倍',
    },
    {
      bvid: 'BV1N5411S7ZS',
      title: '难点小课堂：判断直接宾语(COD)与间接宾语(COI)',
      author: '跟着Marc学法语',
      duration: '07:09',
      views: '5.3k播放 · 20评',
      summary: '7 分钟破解直宾/间宾判断与过去分词配合的头号痛点',
    },
    {
      bvid: 'BV1Cs411z7Cb',
      title: '4 分钟速懂：何时使用直接和间接宾语代词',
      author: 'AnkaLoves1D',
      duration: '04:10',
      views: '1.5k播放',
      summary: '直觉例句演示 le/la/les 与 lui/leur 的替换位置',
    },
  ],
  'q1-6': [
    {
      bvid: 'BV1kU4y1z7uE',
      title: '法语慢速跟读·听力训练 01：水的重要性',
      author: 'xx_channel',
      duration: '02:12',
      views: '7.0k播放',
      summary: '2 分钟纯正慢速法语精听跟读，适合做听写自检与纠音',
    },
    {
      bvid: 'BV1T24y1R7ZH',
      title: '法语慢速跟读·听力训练 23：运动的好处',
      author: 'xx_channel',
      duration: '01:34',
      views: '2.0k播放',
      summary: '1 分半短篇慢速听力，逐句影子跟读零压力',
    },
  ],
  'q2-3': [
    {
      bvid: 'BV1FK411j7Wq',
      title: '【A2】9 分钟干翻条件式现在时入门精讲',
      author: '詹晨法语课堂实录',
      duration: '08:58',
      views: '1.4万播放 · 36评',
      summary: '高效梳理条件式现在时变位与礼貌请求用法',
    },
    {
      bvid: 'BV1Jv4y1N7Ho',
      title: '【法语难点小课堂】复合关系代词入门精讲',
      author: '跟着Marc学法语',
      duration: '08:46',
      views: '6.6k播放 · 19评',
      summary: '清晰拆解关系代词在长句中的指代与介词搭配',
    },
    {
      bvid: 'BV1BS4y1j7ny',
      title: '【你好法语难点小课堂】代词式动词全解析',
      author: '跟着Marc学法语',
      duration: '09:46',
      views: '1.1万播放 · 46评',
      summary: '系统理清代词式动词四大意义与复合过去时配合',
    },
  ],
  'q3-3': [
    {
      bvid: 'BV1oa4y1W7yB',
      title: '【B1】条件式过去时与 Si 假设句搭配精讲',
      author: '詹晨法语课堂实录',
      duration: '09:20',
      views: '6.9k播放 · 33评',
      summary: 'B1 写作与口语表达遗憾、假设的必备高级时态',
    },
    {
      bvid: 'BV1id4y1g7Aj',
      title: '法语慢速跟读·社会话题听力训练',
      author: 'xx_channel',
      duration: '01:53',
      views: '1.6k播放',
      summary: '贴近 RFI 新闻与 B1 社会题材的 2 分钟精听训练',
    },
  ],
  'q4-3': [
    {
      bvid: 'BV1f94y1d7z4',
      title: '法语 DELF B1 口语全真模拟精讲（16.5/25 实战示范）',
      author: '法语考官_马哥和S姐',
      duration: '09:49',
      views: '4.8万播放 · 129评',
      summary: '4.8 万高播考官视角示范，10 分钟看懂 DELF B1 评分与观点组织',
    },
    {
      bvid: 'BV1kU4y1z7uE',
      title: '法语慢速精听维持语感：2 分钟主题跟读',
      author: 'xx_channel',
      duration: '02:12',
      views: '7.0k播放',
      summary: '考前每日 2 分钟保底精听，稳住法语听觉敏锐度',
    },
  ],
};

/**
 * Retrieve curated short Bilibili videos for the current roadmap stage.
 */
export function getStageBilibiliVideos(lang = 'jp', stageId = '') {
  if (lang === 'fr') {
    return FR_STAGE_VIDEOS[stageId] || FR_STAGE_VIDEOS['q1-4'];
  }
  return JP_STAGE_VIDEOS[stageId] || JP_STAGE_VIDEOS['q1-1'];
}
