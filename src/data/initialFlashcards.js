export const INITIAL_CARD_TS = 1735000000000;

export const JP_LEVELS = ['N5', 'N4', 'N3', 'N2'];
export const FR_LEVELS = ['A1', 'A2', 'B1'];

export const CARD_LEVEL_MAP = {
  'jp-01': 'N5', 'jp-02': 'N5', 'jp-03': 'N5', 'jp-04': 'N5', 'jp-05': 'N5',
  'jp-06': 'N5', 'jp-07': 'N5', 'jp-08': 'N5', 'jp-09': 'N5', 'jp-10': 'N5',
  'jp-11': 'N5', 'jp-12': 'N4', 'jp-13': 'N5', 'jp-14': 'N5', 'jp-15': 'N4',
  'jp-16': 'N4', 'jp-17': 'N4', 'jp-18': 'N4', 'jp-19': 'N4', 'jp-20': 'N4',
  'fr-01': 'A1', 'fr-02': 'A1', 'fr-03': 'A1', 'fr-04': 'A1', 'fr-05': 'A1',
  'fr-06': 'A1', 'fr-07': 'A1', 'fr-08': 'A1', 'fr-09': 'A2', 'fr-10': 'A2',
  'fr-11': 'A1', 'fr-12': 'A2', 'fr-13': 'B1', 'fr-14': 'A2', 'fr-15': 'A2',
  'fr-16': 'A1', 'fr-17': 'A2', 'fr-18': 'A1', 'fr-19': 'A2', 'fr-20': 'A2',
};

const createCard = (id, lang, front, reading, pos, back, example, exampleZh, tip) => ({
  id,
  lang,
  level: CARD_LEVEL_MAP[id] || (lang === 'jp' ? 'N4' : 'A2'),
  front,
  reading,
  pos,
  back,
  example,
  exampleZh,
  tip,
  interval: 0,
  repetitions: 0,
  easeFactor: 2.5,
  lapses: 0,
  isLeech: false,
  nextReviewAt: 0,
  updatedAt: INITIAL_CARD_TS,
});

export const INITIAL_FLASHCARDS = [
  // ===================== 日语 N5-N4 核心词与动词变形卡 (20张) =====================
  createCard(
    'jp-01',
    'jp',
    '行く',
    'いく',
    '一类动词 (特例)',
    '去、前往',
    '明日、図書館へ行って勉強します。',
    '明天去图书馆学习。',
    'ます形：行きます ｜ て形：行って（促音便特例，非いいて）｜ ない形：行かない'
  ),
  createCard(
    'jp-02',
    'jp',
    '書く',
    'かく',
    '一类动词 (く结尾)',
    '写、画',
    '毎日、日本語で短い日記を書いています。',
    '我每天都用日语写简短的日记。',
    'ます形：書きます ｜ て形：書いて（い音便）｜ ない形：書かない'
  ),
  createCard(
    'jp-03',
    'jp',
    '飲む',
    'のむ',
    '一类动词 (む结尾)',
    '喝、服用',
    '朝、コーヒーを飲まないで会社へ行きました。',
    '早上没喝咖啡就去公司了。',
    'ます形：飲みます ｜ て形：飲んで（拨音便）｜ ない形：飲まない'
  ),
  createCard(
    'jp-04',
    'jp',
    '待つ',
    'まつ',
    '一类动词 (つ结尾)',
    '等待',
    'すみません、ここでちょっと待ってください。',
    '不好意思，请在这里稍微等一下。',
    'ます形：待ちます ｜ て形：待って（促音便）｜ ない形：待たない'
  ),
  createCard(
    'jp-05',
    'jp',
    '話す',
    'はなす',
    '一类动词 (す结尾)',
    '说、交谈',
    'もっとゆっくり話してもらえますか。',
    '能让您说得更慢一点吗？',
    'ます形：話します ｜ て形：話して ｜ ない形：話さない'
  ),
  createCard(
    'jp-06',
    'jp',
    '食べる',
    'たべる',
    '二类动词 (一段)',
    '吃',
    '晩ご飯を食べてから、一時間日本語を勉強します。',
    '吃完晚饭后，学习一小时日语。',
    '二类动词直接去る：ます形：食べます ｜ て形：食べて ｜ ない形：食べない'
  ),
  createCard(
    'jp-07',
    'jp',
    '覚える',
    'おぼえる',
    '二类动词 (一段)',
    '记住、背诵',
    '新しい単語は例文と一緒に覚えたほうがいいです。',
    '新单词最好和例句一起记住。',
    'ます形：覚えます ｜ て形：覚えて ｜ ない形：覚えない（注意与「思い出す 想起」区分）'
  ),
  createCard(
    'jp-08',
    'jp',
    '見る',
    'みる',
    '二类动词 (一段)',
    '看、观看',
    '週末は日本語の森の動画を見て復習します。',
    '周末看“日本语之森”的视频来复习。',
    'ます形：見ます ｜ て形：見て ｜ ない形：見ない'
  ),
  createCard(
    'jp-09',
    'jp',
    '起きる',
    'おきる',
    '二类动词 (一段)',
    '起床、发生',
    '毎朝七時に起きて、単語カードを復習します。',
    '每天早上七点起床，复习单词卡。',
    'ます形：起きます ｜ て形：起きて ｜ ない形：起きない（い段+る多为二类）'
  ),
  createCard(
    'jp-10',
    'jp',
    '来る',
    'くる',
    '三类动词 (カ变)',
    '来、到来',
    '友達が来ないうちに、部屋を掃除しておきます。',
    '趁朋友还没来，先把房间打扫好。',
    'ます形：来ます（きます）｜ て形：来て（きて）｜ ない形：来ない（こない，读音变化重点！）'
  ),
  createCard(
    'jp-11',
    'jp',
    '勉強する',
    'べんきょうする',
    '三类动词 (サ变)',
    '学习',
    '2027年のN2合格を目指して、毎日勉強しています。',
    '以2027年通过N2为目标，每天都在学习。',
    'ます形：勉強します ｜ て形：勉強して ｜ ない形：勉強しない'
  ),
  createCard(
    'jp-12',
    'jp',
    '準備する',
    'じゅんびする',
    '三类动词 (サ变)',
    '准备',
    '試験の準備がまだ終わっていません。',
    '考试的准备还没有完成。',
    'ます形：準備します ｜ て形：準備して ｜ ない形：準備しない'
  ),
  createCard(
    'jp-13',
    'jp',
    '帰る',
    'かえる',
    '一类动词 (特例る)',
    '回家、回去',
    '家へ帰って、すぐシャワーを浴びました。',
    '回到家后立刻洗了个澡。',
    '虽为え段+る，但属一类动词！ます形：帰ります ｜ て形：帰って ｜ ない形：帰らない'
  ),
  createCard(
    'jp-14',
    'jp',
    '分かる',
    'わかる',
    '一类动词 (自动词)',
    '明白、懂',
    'この文法の意味がよく分かりません。',
    '不太明白这个语法的意思。',
    '对象用助词「が」表示（×を分かります → ○が分かります）；て形：分かって'
  ),
  createCard(
    'jp-15',
    'jp',
    '調べる',
    'しらべる',
    '二类动词 (N4高频)',
    '调查、查阅',
    '分からない言葉があったら、辞書で調べてください。',
    '如果有不懂的词，请用词典查一下。',
    'ます形：調べます ｜ て形：調べて ｜ ない形：調べない'
  ),
  createCard(
    'jp-16',
    'jp',
    '間に合う',
    'まにあう',
    '一类动词 (N4高频)',
    '来得及、赶得上',
    '急がないと、終電に間に合いませんよ。',
    '不快点的话就赶不上末班车了哦。',
    '固定搭配「〜に間に合う」；ます形：間に合います ｜ て形：間に合って ｜ ない形：間に合わない'
  ),
  createCard(
    'jp-17',
    'jp',
    '習慣',
    'しゅうかん',
    '名词 (N4高频)',
    '习惯、风俗',
    '毎日少しでも勉強する習慣をつけたいです。',
    '想养成每天哪怕学一点点的习惯。',
    '常用搭配：習慣をつける（养成习惯）、習慣になる（成为习惯）'
  ),
  createCard(
    'jp-18',
    'jp',
    '経験',
    'けいけん',
    '名词 / サ变动词',
    '经验、经历',
    '日本へ行った経験がありますか。',
    '你有去过日本的经历吗？',
    '搭配「〜たことがある」表示曾经有过某经历，N4阅读高频词'
  ),
  createCard(
    'jp-19',
    'jp',
    '必要',
    'ひつよう',
    'な形容词 / 名词',
    '必要、必需',
    'N2に合格するためには、計画的な練習が必要です。',
    '为了通过N2，有计划的练习是必要的。',
    '接名词用「必要な〜」；固定搭配「〜が必要だ」'
  ),
  createCard(
    'jp-20',
    'jp',
    '最近',
    'さいきん',
    '名词 / 副词',
    '最近、近来',
    '最近、NHKのやさしいニュースが少しずつ聞けるようになりました。',
    '最近，渐渐能听懂一点NHK慢速新闻了。',
    '常与「〜ようになった（变得能够……）」或「〜ている」共现'
  ),

  // ===================== 法语 A1-A2 核心词与动词变位卡 (20张) =====================
  createCard(
    'fr-01',
    'fr',
    'avoir',
    '[a.vwaʁ]',
    '核心助动词 (第三组)',
    '有；作复合过去时助动词',
    "Hier soir, j'ai eu une très bonne idée pour réviser.",
    '昨晚我想到了一个很棒的复习点子。',
    "现在时：j'ai / tu as / il a ｜ 复合过去时：j'ai eu ｜ 未完成过去时：j'avais"
  ),
  createCard(
    'fr-02',
    'fr',
    'être',
    '[ɛtʁ]',
    '核心助动词 (第三组)',
    '是、在；位移/代动词助动词',
    "Quand j'étais étudiant, j'ai été très motivé.",
    '我当学生那会儿非常积极。',
    "现在时：je suis / nous sommes ｜ 复合过去时：j'ai été ｜ 未完成过去时：j'étais（唯一不规则词干ét-）"
  ),
  createCard(
    'fr-03',
    'fr',
    'aller',
    '[a.le]',
    '不规则动词 (être助动词)',
    '去；构成最近将来时',
    'Dimanche dernier, je suis allé(e) à la bibliothèque.',
    '上周日我去了图书馆。',
    '复合过去时用 être（需性数配合）：je suis allé(e) ｜ 未完成过去时：j\'allais ｜ 最近将来时：aller + inf.'
  ),
  createCard(
    'fr-04',
    'fr',
    'faire',
    '[fɛʁ]',
    '核心动词 (第三组)',
    '做、干；天气表达',
    "Il faisait beau, alors j'ai fait une promenade.",
    '当时天气很好，所以我去散了步。',
    "现在时：je fais / vous faites ｜ 复合过去时：j'ai fait ｜ 未完成过去时：je faisais（读 [fə.zɛ]）"
  ),
  createCard(
    'fr-05',
    'fr',
    'pouvoir',
    '[pu.vwaʁ]',
    '情态动词 (第三组)',
    '能够、可以',
    "Je n'ai pas pu venir parce que j'étais malade.",
    '我没能来，因为当时生病了。',
    "现在时：je peux / nous pouvons ｜ 复合过去时：j'ai pu（表示结果做到/没做到）｜ 未完成过去时：je pouvais"
  ),
  createCard(
    'fr-06',
    'fr',
    'vouloir',
    '[vu.lwaʁ]',
    '情态动词 (第三组)',
    '想要、愿意',
    'Je voulais apprendre le français, et je voudrais atteindre le niveau B1.',
    '我以前就想学法语，现在希望能达到B1水平。',
    "复合过去时：j'ai voulu（曾试图/决意）｜ 未完成过去时：je voulais（当时的愿望）｜ 礼貌请求：je voudrais"
  ),
  createCard(
    'fr-07',
    'fr',
    'prendre',
    '[pʁɑ̃dʁ]',
    '高频动词 (第三组)',
    '拿、乘坐、吃喝',
    "Ce matin, j'ai pris le métro tout en écoutant RFI.",
    '今天早上我坐地铁时顺便听了RFI。',
    "现在时：je prends / nous prenons ｜ 复合过去时：j'ai pris ｜ 未完成过去时：je prenais"
  ),
  createCard(
    'fr-08',
    'fr',
    'venir',
    '[və.niʁ]',
    '位移动词 (être助动词)',
    '来；venir de + inf. 刚刚',
    'Je viens de finir ma leçon de grammaire.',
    '我刚刚完成我的语法课。',
    '复合过去时用 être：je suis venu(e) ｜ 未完成过去时：je venais ｜ 固定结构：venir de faire（刚做完）'
  ),
  createCard(
    'fr-09',
    'fr',
    'devoir',
    '[də.vwaʁ]',
    '情态动词 (第三组)',
    '必须、应该；欠',
    "J'ai dû réviser ce chapitre deux fois pour tout comprendre.",
    '我不得不把这个章节复习了两遍才全懂。',
    "复合过去时过去分词带长音符：j'ai dû（阳性单数）/ due ｜ 未完成过去时：je devais"
  ),
  createCard(
    'fr-10',
    'fr',
    'savoir',
    '[sa.vwaʁ]',
    '高频动词 (第三组)',
    '知道（事实/技能）、会',
    "Je ne savais pas que ce mot avait deux sens, mais hier j'ai su la différence.",
    '我之前不知道这个词有两个意思，昨天才得知它们的区别。',
    "Imparfait（je savais）表“原本知道”，Passé Composé（j'ai su）常表“突然得知”！"
  ),
  createCard(
    'fr-11',
    'fr',
    'comprendre',
    '[kɔ̃.pʁɑ̃dʁ]',
    '动词 (同 prendre 变位)',
    '理解、听懂、包含',
    "Grâce au journal en français facile, j'ai compris presque tout l'article.",
    '多亏了慢速法语新闻，我几乎听懂了整篇报道。',
    "变位完全同 prendre：nous comprenons ｜ 复合过去时：j'ai compris ｜ 未完成过去时：je comprenais"
  ),
  createCard(
    'fr-12',
    'fr',
    'se souvenir de',
    '[sə suv.niʁ də]',
    '代动词 (être助动词)',
    '记得、回想起',
    'Je me souviens très bien de mon premier voyage.',
    '我清楚地记得我的第一次旅行。',
    '代动词复合过去时一律用 être：je me suis souvenu(e) de + 名词'
  ),
  createCard(
    'fr-13',
    'fr',
    'cependant',
    '[sə.pɑ̃.dɑ̃]',
    '副词 / 连词 (A2-B1)',
    '然而、可是',
    "Le français semble difficile au début ; cependant, il devient passionnant.",
    '法语一开始看起来很难，但后来会变得非常迷人。',
    'RFI新闻与DELF B1写作高频转折词，比 mais 更书面，可与 pourtant / toutefois 互换'
  ),
  createCard(
    'fr-14',
    'fr',
    'grâce à',
    '[ɡʁɑs a]',
    '介词短语 (A2)',
    '多亏了、由于（积极原因）',
    'Grâce à une pratique régulière, mes progrès sont visibles.',
    '多亏了规律练习，我的进步清晰可见。',
    '注意区分：grâce à 用于正面结果；à cause de 用于负面原因'
  ),
  createCard(
    'fr-15',
    'fr',
    'en train de',
    '[ɑ̃ tʁɛ̃ də]',
    '固定短语 (A1-A2)',
    '正在做某事',
    "J'étais en train d'écouter un podcast quand tu as appelé.",
    '你打电话来的时候，我正在听播客。',
    '经典时态背景句型：être (imparfait) en train de + inf. + quand + passé composé'
  ),
  createCard(
    'fr-16',
    'fr',
    'avoir besoin de',
    '[a.vwaʁ bə.zwɛ̃ də]',
    '动词短语 (A1-A2)',
    '需要……',
    "J'ai besoin de vingt minutes par jour pour garder le rythme.",
    '我每天需要二十分钟来保持节奏。',
    "后接名词（去掉不定冠词 un/une/des）或动词不定式；代词替代时用 en（j'en ai besoin）"
  ),
  createCard(
    'fr-17',
    'fr',
    "d'habitude",
    '[da.bi.tyd]',
    '副词短语 (A2)',
    '通常、习惯上',
    "D'habitude, je révise la grammaire le lundi, le mercredi et le vendredi.",
    '通常我在周一、周三和周五复习语法。',
    '描述过去习惯时，常触发未完成过去时（Imparfait）'
  ),
  createCard(
    'fr-18',
    'fr',
    'pendant',
    '[pɑ̃.dɑ̃]',
    '介词 (A1-A2)',
    '在……期间（持续时长）',
    "J'ai étudié le vocabulaire pendant quinze minutes dans le métro.",
    '我在地铁里背了十五分钟单词。',
    '区分时间介词：pendant（持续多久）、depuis（自从…至今）、dans（将来…之后）'
  ),
  createCard(
    'fr-19',
    'fr',
    'améliorer',
    '[a.me.ljɔ.ʁe]',
    '第一组规则动词 (A2)',
    '提高、改善',
    'Écouter RFI chaque semaine aide à améliorer sa compréhension orale.',
    '每周听RFI有助于提高听力理解能力。',
    "规则 -er 动词：j'améliore ｜ 复合过去时：j'ai amélioré ｜ 自反 s'améliorer（自我提升）"
  ),
  createCard(
    'fr-20',
    'fr',
    'au moins',
    '[o mwɛ̃]',
    '副词短语 (A2-B1)',
    '至少',
    'Il faut lire au moins un article court par semaine.',
    '每周至少要读一篇短文章。',
    '反义词：au plus（至多）；听力与日常口语极高频表达'
  ),
];
