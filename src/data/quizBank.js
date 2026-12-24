/**
 * Built-in curated bilingual quiz bank (JP N5-N4 + FR A1-B1)
 * Used for instant offline/zero-config post-study consolidation quizzes.
 */

export const QUIZ_BANK = [
  // ===================== 日语 Q1 第一阶段：五十音图与基础寒暄 (10道) =====================
  {
    id: 'q-jp-k01',
    lang: 'jp',
    stageId: 'q1-1',
    category: '五十音图',
    question: '平假名「し」与「つ」对应的片假名分别是哪一组？（最易混淆！）',
    options: ['シ / ツ', 'ツ / シ', 'ソ / ン', 'ン / ソ'],
    answerIndex: 0,
    explanation: '记忆口诀：「し」是竖弯（两点竖排看右边 → シ）；「つ」是横弯（两点横排往下看 → ツ）。',
  },
  {
    id: 'q-jp-k02',
    lang: 'jp',
    stageId: 'q1-1',
    category: '五十音图',
    question: '片假名「ソ」与「ン」分别对应的平假名和读音是？',
    options: ['そ(so) / ん(n)', 'ん(n) / そ(so)', 'し(shi) / つ(tsu)', 'の(no) / め(me)'],
    answerIndex: 0,
    explanation: '「ソ」来自「そ(so)」，笔画从上往下写；「ン」来自「ん(n)」，最后一笔从下往上挑。',
  },
  {
    id: 'q-jp-k03',
    lang: 'jp',
    stageId: 'q1-1',
    category: '五十音图',
    question: '平假名「ぬ」和「め」的正确读音分别是？',
    options: ['nu / me', 'me / nu', 'ne / wa', 're / wa'],
    answerIndex: 0,
    explanation: '「ぬ(nu)」尾巴有个小圈（来自汉字“奴”）；「め(me)」尾巴没有圈（来自汉字“女”）。',
  },
  {
    id: 'q-jp-k04',
    lang: 'jp',
    stageId: 'q1-1',
    category: '五十音图',
    question: '清音「は(ha)」加上浊点「゛」和半浊点「゜」后分别读作什么？',
    options: ['ば(ba) / ぱ(pa)', 'ぱ(pa) / ば(ba)', 'だ(da) / ざ(za)', 'が(ga) / ぱ(pa)'],
    answerIndex: 0,
    explanation: 'は行加两点浊音变 b 行（ば/び/ぶ/べ/ぼ），加小圆圈半浊音变 p 行（ぱ/ぴ/ぷ/ぺ/ぽ）。',
  },
  {
    id: 'q-jp-k05',
    lang: 'jp',
    stageId: 'q1-1',
    category: '五十音图',
    question: '拗音「しゃ・しゅ・しょ」以及「きょ」的正确罗马音是？',
    options: ['sha・shu・sho / kyo', 'siya・siyu・siyo / kiyo', 'cha・chu・cho / gyo', 'ja・ju・jo / kyu'],
    answerIndex: 0,
    explanation: 'い段假名与小写的「ゃ・ゅ・ょ」拼成一个音拍叫拗音：しゃ(sha)、しゅ(shu)、しょ(sho)、きょ(kyo)。',
  },
  {
    id: 'q-jp-k06',
    lang: 'jp',
    stageId: 'q1-1',
    category: '基础寒暄',
    question: '早上在公司或学校见到老师、前辈，最礼貌的问候语是？',
    options: ['おはようございます', 'こんばんは', 'おやすみなさい', 'ごちそうさまでした'],
    answerIndex: 0,
    explanation: '「おはようございます」是早上的礼貌问候；对亲密朋友可简称为「おはよう」。',
  },
  {
    id: 'q-jp-k07',
    lang: 'jp',
    stageId: 'q1-1',
    category: '基础寒暄',
    question: '初次见面自我介绍时，开头和结尾最常用的黄金组合是？',
    options: [
      'はじめまして …… よろしくお願いします',
      'いただきます …… ごちそうさまでした',
      'ただいま …… おかえりなさい',
      'すみません …… おやすみなさい',
    ],
    answerIndex: 0,
    explanation: '初次见面先说「はじめまして」，介绍完姓名后说「よろしくお願いします（请多多关照）」。',
  },
  {
    id: 'q-jp-k08',
    lang: 'jp',
    stageId: 'q1-1',
    category: '基础寒暄',
    question: '在餐厅叫服务员、问路或轻微致歉时，最万能的日语表达是？',
    options: ['すみません', 'おめでとう', 'さようなら', 'いってきます'],
    answerIndex: 0,
    explanation: '「すみません」兼有“打扰一下/劳驾”、“对不起”和“不好意思让你费心了”三种高频用法。',
  },
  {
    id: 'q-jp-k09',
    lang: 'jp',
    stageId: 'q1-1',
    category: '五十音图',
    question: '「きって（切手・邮票）」中较小写的「っ」在发音上表示什么？',
    options: ['促音（停顿一拍再发 t）', '长音（把前面的音拉长）', '拨音（鼻音收尾）', '不发音的装饰符号'],
    answerIndex: 0,
    explanation: '小「っ/ッ」叫促音，发音时憋气停顿整整一拍，再爆破发出后面的辅音（ki-t-te）。',
  },
  {
    id: 'q-jp-k10',
    lang: 'jp',
    stageId: 'q1-1',
    category: '基础寒暄',
    question: '平假名「こんにちは」里的最后一个假名「は」在这里读作什么音？',
    options: ['wa（わ）', 'ha（は）', 'ba（ば）', 'pa（ぱ）'],
    answerIndex: 0,
    explanation: '「こんにちは」和「こんばんは」中的「は」源自古语助词，固定读作「wa」，但书写必须写「は」。',
  },

  // ===================== 日语 N5-N4 核心巩固题 (18道) =====================
  {
    id: 'q-jp-01',
    lang: 'jp',
    category: '动词变形',
    question: '「行く（いく）」的正确「て形」是哪一项？',
    options: ['いいて', '行って（いって）', 'いんで', 'いかて'],
    answerIndex: 1,
    explanation: '「行く」是一类动词中唯一的促音便特例：て形/た形不是「いいて」，而是「行って（いって）/ 行った（いった）」。',
  },
  {
    id: 'q-jp-02',
    lang: 'jp',
    category: '动词变形',
    question: '「来る（くる）」的正确「ない形」读音是哪一项？',
    options: ['きない', 'くらない', 'こない', 'けない'],
    answerIndex: 2,
    explanation: '三类カ变动词「来る」变形时读音会变化：ます形「来ます（きます）」、て形「来て（きて）」、ない形「来ない（こない）」。',
  },
  {
    id: 'q-jp-03',
    lang: 'jp',
    category: '动词变形',
    question: '「帰る（かえる）」属于哪类动词，其「ます形」是什么？',
    options: ['二类动词・帰ます', '一类动词・帰ります', '三类动词・帰します', '二类动词・帰ります'],
    answerIndex: 1,
    explanation: '「帰る」虽然是え段+る结尾，但属于特例一类（五段）动词：帰ります / 帰って / 帰らない。',
  },
  {
    id: 'q-jp-04',
    lang: 'jp',
    category: '动词变形',
    question: '「飲む（のむ）」的「て形」正确写法是？',
    options: ['飲みて', '飲って', '飲んで', '飲いて'],
    answerIndex: 2,
    explanation: '以「む・ぶ・ぬ」结尾的一类动词变て形发生拨音便，变成「んで」：飲む → 飲んで。',
  },
  {
    id: 'q-jp-05',
    lang: 'jp',
    category: '语法',
    question: '填入最恰当的助词：この文法の意味がよく分かりません → 「私___日本語が少し分かります。」',
    options: ['は / を', 'は / が', 'が / を', 'に / で'],
    answerIndex: 1,
    explanation: '「分かる」是表示理解能力的自动词，其理解对象必须用助词「が」，不能用「を」（○ 日本語が分かります）。',
  },
  {
    id: 'q-jp-06',
    lang: 'jp',
    category: '语法',
    question: '「晚饭吃完后再学习一小时日语」最自然的日语表达是？',
    options: [
      '晩ご飯を食べてから、一時間日本語を勉強します。',
      '晩ご飯を食べながら、一時間日本語を勉強します。',
      '晩ご飯を食べる前に、一時間日本語を勉強します。',
      '晩ご飯を食べないで、一時間日本語を勉強します。',
    ],
    answerIndex: 0,
    explanation: '「动词て形 + から」表示做完前一个动作之后再做下一个动作；「ながら」是一边…一边…。',
  },
  {
    id: 'q-jp-07',
    lang: 'jp',
    category: '词汇',
    question: '「急がないと、終電___間に合いませんよ。」括号中应填哪个助词？',
    options: ['を', 'で', 'に', 'へ'],
    answerIndex: 2,
    explanation: '「〜に間に合う」是 N4 高频固定搭配，意为“赶得上某时间/某班车”。',
  },
  {
    id: 'q-jp-08',
    lang: 'jp',
    category: '词汇',
    question: '「记住新单词」与「突然想起旧名字」分别对应哪组动词？',
    options: [
      '覚える / 思い出す',
      '思い出す / 覚える',
      '調べる / 覚える',
      '分かる / 調べる',
    ],
    answerIndex: 0,
    explanation: '「覚える（おぼえる）」是将新信息记入脑中；「思い出す（おもいだす）」是将遗忘的记忆重新想起来。',
  },
  {
    id: 'q-jp-09',
    lang: 'jp',
    category: '语法',
    question: '「最近渐渐能听懂 NHK 慢速新闻了」最恰当的句型是？',
    options: [
      '聞けることにしました',
      '聞けるようになりました',
      '聞くつもりです',
      '聞かなければなりません',
    ],
    answerIndex: 1,
    explanation: '「可能形 + ようになる」表示能力从“不会/不能”逐渐转变为“能够……”，常与「最近 / 少しずつ」连用。',
  },
  {
    id: 'q-jp-10',
    lang: 'jp',
    category: '语法',
    question: '「最好和例句一起背单词」对应的建议句型是？',
    options: [
      '例文と一緒に覚えたほうがいいです',
      '例文と一緒に覚えることがあります',
      '例文と一緒に覚えてしまいます',
      '例文と一緒に覚えるはずです',
    ],
    answerIndex: 0,
    explanation: '「动词た形 + ほうがいいです」用于提出肯定建议（“最好做……”）；否定建议用「ない形 + ほうがいいです」。',
  },
  {
    id: 'q-jp-11',
    lang: 'jp',
    category: '动词变形',
    question: '「書く（かく）」的「て形」和「ない形」分别是？',
    options: [
      '書いて / 書かない',
      '書って / 書かない',
      '書いで / 書くしない',
      '書いて / 書ない',
    ],
    answerIndex: 0,
    explanation: '以「く」结尾的一类动词（除行く外）变て形发生い音便：書く → 書いて；ない形把う段变あ段加ない：書かない。',
  },
  {
    id: 'q-jp-12',
    lang: 'jp',
    category: '语法',
    question: '「早上没喝咖啡就去公司了」最恰当的表达是？',
    options: [
      'コーヒーを飲まなくて会社へ行きました。',
      'コーヒーを飲まないで会社へ行きました。',
      'コーヒーを飲んでから会社へ行きました。',
      'コーヒーを飲みながら会社へ行きました。',
    ],
    answerIndex: 1,
    explanation: '「ない形 + で」表示“在没有做前项的状态下做了后项”（附带状况）；「なくて」多表原因理由。',
  },
  {
    id: 'q-jp-13',
    lang: 'jp',
    category: '语法',
    question: '「你有去过日本的经历吗？」中正确的接续是？',
    options: [
      '日本へ行くことがありますか。',
      '日本へ行ったことがありますか。',
      '日本へ行ってことがありますか。',
      '日本へ行きたいことがありますか。',
    ],
    answerIndex: 1,
    explanation: '「动词た形 + ことがある」表示曾经有过某经历；「基本形 + ことがある」则表示“有时会发生某事”。',
  },
  {
    id: 'q-jp-14',
    lang: 'jp',
    category: '词汇',
    question: '「养成每天学习的习惯」在日语中通常说成？',
    options: ['習慣をつける', '習慣をする', '習慣を調べる', '習慣を待つ'],
    answerIndex: 0,
    explanation: '「習慣をつける」意为“养成习惯”，「習慣になる」意为“成为习惯”，都是 N4-N2 极高频搭配。',
  },
  {
    id: 'q-jp-15',
    lang: 'jp',
    category: '动词变形',
    question: '「待つ（まつ）」的「て形」和「ない形」分别是？',
    options: [
      '待いて / 待たない',
      '待って / 待たない',
      '待んで / 待らない',
      '待して / 待ない',
    ],
    answerIndex: 1,
    explanation: '以「う・つ・る」结尾的一类动词变て形为促音便「って」；「つ」的あ段假名是「た」，故ない形为「待たない」。',
  },
  {
    id: 'q-jp-16',
    lang: 'jp',
    category: '语法',
    question: '「趁朋友还没来，先把房间打扫好」中「先做好准备」应使用哪个补助动词？',
    options: ['掃除してみます', '掃除しておきます', '掃除してしまいます', '掃除してきます'],
    answerIndex: 1,
    explanation: '「动词て形 + おく」表示为了某种目的提前做好准备；「てみる」是尝试，「てしまう」是彻底完成或遗憾。',
  },
  {
    id: 'q-jp-17',
    lang: 'jp',
    category: '词汇',
    question: '「必要（ひつよう）」修饰名词「練習」时，正确形式是？',
    options: ['必要の練習', '必要な練習', '必要い練習', '必要だ練習'],
    answerIndex: 1,
    explanation: '「必要」是な形容词（形容动词），修饰名词必须加「な」：必要な練習。',
  },
  {
    id: 'q-jp-18',
    lang: 'jp',
    category: '动词变形',
    question: '「話す（はなす）」的「て形」是哪一项？',
    options: ['話って', '話いて', '話して', '話んで'],
    answerIndex: 2,
    explanation: '以「す」结尾的一类动词变て形不发生音便，直接变为「して」：話す → 話して。',
  },

  // ===================== 法语 A1-B1 核心巩固题 (18道) =====================
  {
    id: 'q-fr-01',
    lang: 'fr',
    category: '语法',
    question: '选择正确时态描述天气背景：「昨天我出门的时候，天气很好。」→ Hier, il ___ beau quand je suis sorti.',
    options: ['a fait', 'faisait', 'fait', 'fera'],
    answerIndex: 1,
    explanation: '描述过去某事件发生时的天气、环境或持续背景，必须使用未完成过去时（Imparfait：il faisait beau）。',
  },
  {
    id: 'q-fr-02',
    lang: 'fr',
    category: '动词变形',
    question: '「aller（去）」的复合过去时（Passé Composé）第一人称正确形式是？',
    options: ["j'ai allé", 'je suis allé(e)', "j'allais", 'je vais aller'],
    answerIndex: 1,
    explanation: '「aller」属于位移动词，复合过去时以 être 作助动词，且过去分词需与主语性数配合：je suis allé(e)。',
  },
  {
    id: 'q-fr-03',
    lang: 'fr',
    category: '动词变形',
    question: '「devoir（必须）」的复合过去时（阳性单数）正确拼写是？',
    options: ["j'ai du", "j'ai dû", 'je suis dû', "j'ai devu"],
    answerIndex: 1,
    explanation: '「devoir」的过去分词阳性单数带长音符（accent circonflexe）以区分部分冠词 du：j\'ai dû（阴性为 due）。',
  },
  {
    id: 'q-fr-04',
    lang: 'fr',
    category: '语法',
    question: '「多亏了规律练习，我的法语进步了。」中表示积极原因的介词短语是？',
    options: ['à cause de', 'grâce à', 'malgré', 'pendant'],
    answerIndex: 1,
    explanation: '「grâce à」用于积极、正面的原因（多亏了）；「à cause de」多用于负面原因（因为……导致）。',
  },
  {
    id: 'q-fr-05',
    lang: 'fr',
    category: '动词变形',
    question: '「prendre（乘坐/拿）」与「comprendre（理解）」的复合过去时过去分词分别是？',
    options: ['prendu / comprendu', 'pris / compris', 'prenu / comprenu', 'prit / comprit'],
    answerIndex: 1,
    explanation: 'prendre 及所有派生词（comprendre / apprendre）过去分词均以 -is 结尾：j\'ai pris / j\'ai compris。',
  },
  {
    id: 'q-fr-06',
    lang: 'fr',
    category: '语法',
    question: '「我刚刚完成语法课」对应的最近过去时结构是？',
    options: [
      'Je vais finir ma leçon.',
      'Je viens de finir ma leçon.',
      'Je suis en train de finir ma leçon.',
      "J'ai fini ma leçon demain.",
    ],
    answerIndex: 1,
    explanation: '「venir de + 动词不定式」构成最近过去时（刚刚做完某事）；「aller + inf.」是最近将来时；「être en train de」是正在做。',
  },
  {
    id: 'q-fr-07',
    lang: 'fr',
    category: '语法',
    question: '「我在地铁里背了 15 分钟单词」表示动作持续时长应选哪个介词？',
    options: ['depuis', 'dans', 'pendant', 'pour'],
    answerIndex: 2,
    explanation: '「pendant」表示已完结动作持续的时长；「depuis」表“自从…一直持续到现在”；「dans」表“将来…之后”。',
  },
  {
    id: 'q-fr-08',
    lang: 'fr',
    category: '动词变形',
    question: '「être」在未完成过去时（Imparfait）中的唯一不规则词干是？',
    options: ['es-', 'su-', 'ét-', 'ser-'],
    answerIndex: 2,
    explanation: '法语中几乎所有动词的未完成过去时都取 nous 现在时词干，只有 être 例外，词干为 ét-：j\'étais / nous étions。',
  },
  {
    id: 'q-fr-09',
    lang: 'fr',
    category: '语法',
    question: 'RFI 新闻高频书面转折词「然而、可是」（可替代 mais）是哪一项？',
    options: ['cependant', 'pendant', 'au moins', "d'habitude"],
    answerIndex: 0,
    explanation: '「cependant」是 A2-B1 写作与 RFI 新闻高频转折副词（然而、可是），不要与介词「pendant（在…期间）」混淆。',
  },
  {
    id: 'q-fr-10',
    lang: 'fr',
    category: '动词变形',
    question: '代动词「se souvenir de（记得）」的复合过去时助动词必须用？',
    options: ['avoir', 'être', 'faire', 'aller'],
    answerIndex: 1,
    explanation: '法语中所有代动词（se lever, se souvenir 等）构成复合过去时一律使用 être：je me suis souvenu(e) de...。',
  },
  {
    id: 'q-fr-11',
    lang: 'fr',
    category: '语法',
    question: '「Je ne ___ pas que ce mot avait deux sens, mais hier j\'___ la différence.」体会 savoir 两时态差异：',
    options: [
      'savais / ai su',
      'ai su / savais',
      'sais / saurai',
      'savions / ai su',
    ],
    answerIndex: 0,
    explanation: 'savoir 的 Imparfait（je savais）表“原本知道的状态”，而 Passé Composé（j\'ai su）常表“突然得知/发现”。',
  },
  {
    id: 'q-fr-12',
    lang: 'fr',
    category: '语法',
    question: '「我需要它（指代 de + 名词，如 avoir besoin de temps）」用副代词替代应写为？',
    options: ["Je l'ai besoin.", "J'y ai besoin.", "J'en ai besoin.", 'Je lui ai besoin.'],
    answerIndex: 2,
    explanation: '「avoir besoin de + 物」由介词 de 引导，用副代词「en」替代并放在动词前：J\'en ai besoin。',
  },
  {
    id: 'q-fr-13',
    lang: 'fr',
    category: '动词变形',
    question: '「avoir」的复合过去时过去分词是哪一项？',
    options: ['avé', 'eu', 'avu', 'été'],
    answerIndex: 1,
    explanation: '「avoir」的过去分词是「eu」（读 [y]）：j\'ai eu；注意与「être」的过去分词「été」区分。',
  },
  {
    id: 'q-fr-14',
    lang: 'fr',
    category: '语法',
    question: '「你打电话来的时候，我正在听播客。」最标准的时态搭配是？',
    options: [
      "J'étais en train d'écouter un podcast quand tu as appelé.",
      "J'ai été en train d'écouter un podcast quand tu appelais.",
      "J'écoute un podcast quand tu as appelé.",
      "J'ai écouté un podcast quand tu appelais.",
    ],
    answerIndex: 0,
    explanation: '「正在进行的背景（Imparfait：j\'étais en train de）」被「突然发生的动作（Passé Composé：tu as appelé）」打断。',
  },
  {
    id: 'q-fr-15',
    lang: 'fr',
    category: '词汇',
    question: '「每周至少要读一篇短文章」中「至少」对应的法语表达是？',
    options: ['au plus', 'au moins', 'en train de', 'malgré'],
    answerIndex: 1,
    explanation: '「au moins」意为“至少”，其反义词为「au plus（至多）」。',
  },
  {
    id: 'q-fr-16',
    lang: 'fr',
    category: '动词变形',
    question: '「pouvoir（能够）」的复合过去时否定「我没能来」正确形式是？',
    options: [
      "Je n'ai pas pouvu venir.",
      "Je n'ai pas pu venir.",
      'Je ne suis pas pu venir.',
      "Je n'ai pas peux venir.",
    ],
    answerIndex: 1,
    explanation: '「pouvoir」以 avoir 作助动词，过去分词是「pu」：Je n\'ai pas pu venir（表示结果上未能做到）。',
  },
  {
    id: 'q-fr-17',
    lang: 'fr',
    category: '语法',
    question: '当句子出现「D\'habitude（通常）」回忆过去的习惯动作时，动词通常用什么时态？',
    options: ['Passé Composé', 'Imparfait', 'Futur Simple', 'Impératif'],
    answerIndex: 1,
    explanation: '表达过去反复发生、习以为常的动作（常伴 d\'habitude, chaque semaine, toujours）时使用未完成过去时（Imparfait）。',
  },
  {
    id: 'q-fr-18',
    lang: 'fr',
    category: '词汇',
    question: '「提高听力理解能力」中“提高、改善”对应的规则动词是？',
    options: ['souvenir', 'améliorer', 'devoir', 'prendre'],
    answerIndex: 1,
    explanation: '「améliorer」是第一组规则 -er 动词（提高、改善），复合过去时：j\'ai amélioré。',
  },
];

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Pick balanced offline practice questions tailored to a task slot, active roadmap stage, or language.
 * context: { lang: 'jp' | 'fr' | 'both', count?: number, flashcards?: Card[], stageId?: string }
 */
export function pickLocalQuizQuestions({ lang = 'both', count = 5, flashcards = [], stageId = '' } = {}) {
  const allJp = QUIZ_BANK.filter((q) => q.lang === 'jp');
  const stageJp = stageId ? shuffle(allJp.filter((q) => q.stageId === stageId)) : [];
  const otherJp = shuffle(allJp.filter((q) => !stageId || q.stageId !== stageId));
  // If stage is Gojuon (q1-1), prioritize Gojuon/greetings questions exclusively first!
  const jpPool = stageJp.length > 0 ? [...stageJp, ...otherJp] : shuffle(allJp.filter((q) => q.stageId !== 'q1-1'));

  const frPool = shuffle(QUIZ_BANK.filter((q) => q.lang === 'fr'));

  // Optionally mix 1-2 dynamic vocab recall questions from the user's own flashcards (skip when focusing on Gojuon stage)
  const dynamicCards = [];
  if (stageId !== 'q1-1' && Array.isArray(flashcards) && flashcards.length >= 4) {
    const targetCards = shuffle(
      flashcards.filter((c) => lang === 'both' || c.lang === lang)
    ).slice(0, 2);

    targetCards.forEach((card) => {
      const sameLangOthers = shuffle(
        flashcards.filter((o) => o.lang === card.lang && o.id !== card.id && o.back !== card.back)
      ).slice(0, 3);
      if (sameLangOthers.length === 3) {
        const rawOpts = shuffle([
          { text: card.back, correct: true },
          ...sameLangOthers.map((o) => ({ text: o.back, correct: false })),
        ]);
        dynamicCards.push({
          id: `dyn-${card.id}-${Date.now()}`,
          lang: card.lang,
          category: '词卡巩固',
          question: `词卡自测：「${card.front}」${card.reading ? `（${card.reading}）` : ''} 的中文释义是？`,
          options: rawOpts.map((o) => o.text),
          answerIndex: rawOpts.findIndex((o) => o.correct),
          explanation: `${card.front}：${card.back}${card.example ? `。例句：${card.example}` : ''}${
            card.tip ? `（${card.tip}）` : ''
          }`,
        });
      }
    });
  }

  let selected = [];
  if (lang === 'jp') {
    selected = [...dynamicCards.slice(0, 1), ...jpPool].slice(0, count);
  } else if (lang === 'fr') {
    selected = [...dynamicCards.slice(0, 1), ...frPool].slice(0, count);
  } else {
    // Bilingual 3 JP + 2 FR
    const jpTarget = Math.ceil(count * 0.6);
    const frTarget = count - jpTarget;
    selected = [
      ...jpPool.slice(0, jpTarget),
      ...frPool.slice(0, frTarget),
    ];
  }

  return selected.slice(0, count);
}
