/**
 * Standalone Gojuon (五十音图) Pedagogical Curriculum & Multi-Type Exam Engine
 *
 * Teaching methodology (combining Tofugu origin-mnemonics + spaced row batching +
 * real word/sentence contextualization + Japanese IME typing reinforcement):
 * - Every kana carries its Chinese-character origin (字源) and visual mnemonic (助记).
 * - Daily plans split Gojuon into manageable batches: learn 1-2 new rows + review prior rows.
 * - Every daily assessment mixes 5 proven question types:
 *   1. listen_pick   : 听音辨假名 (audio -> pick kana)
 *   2. script_match  : 平片假名互译 (hiragana <-> katakana)
 *   3. context_word  : 词句语境拼读 (real word + example sentence + audio)
 *   4. ime_typing    : 日语输入法打字题 (active production with Japanese IME!)
 *   5. confusable    : 易混假名快判 (シ/ツ, ソ/ン, ぬ/め, わ/れ/ね ...)
 */

export const KANA_ROWS = [
  // ===================== 清音 (11 groups / 46 kana) =====================
  {
    id: 'seion-a',
    group: 'seion',
    label: 'あ行',
    subtitle: '元音基石（a i u e o）',
    items: [
      { hira: 'あ', kata: 'ア', romaji: 'a', accept: ['a'], origin: '安 / 阿', mnemonic: '“安”字草书戴个圆帽；片假名“ア”取自“阿”的左耳旁' },
      { hira: 'い', kata: 'イ', romaji: 'i', accept: ['i'], origin: '以 / 伊', mnemonic: '“以”字左右两笔；片假名“イ”像单人旁（伊）' },
      { hira: 'う', kata: 'ウ', romaji: 'u', accept: ['u'], origin: '宇', mnemonic: '“宇”字宝盖头拉弯，像人弯腰喊“呜(u)”' },
      { hira: 'え', kata: 'エ', romaji: 'e', accept: ['e'], origin: '衣 / 江', mnemonic: '像“元”字飞奔；片假名“エ”就是“工”字（江的右半）' },
      { hira: 'お', kata: 'オ', romaji: 'o', accept: ['o'], origin: '於', mnemonic: '“术”字打个圆结加一点；片假名“オ”像“才”字' },
    ],
  },
  {
    id: 'seion-ka',
    group: 'seion',
    label: 'か行',
    subtitle: '清辅音 k（ka ki ku ke ko）',
    items: [
      { hira: 'か', kata: 'カ', romaji: 'ka', accept: ['ka'], origin: '加', mnemonic: '“加”字去口加一点（か），片假名就是“力”（カ）' },
      { hira: 'き', kata: 'キ', romaji: 'ki', accept: ['ki'], origin: '幾', mnemonic: '像一把钥匙（key = ki），上面两横加斜竖' },
      { hira: 'く', kata: 'ク', romaji: 'ku', accept: ['ku'], origin: '久', mnemonic: '像折弯的嘴在哭（ku）；片假名“ク”像“久”字上半' },
      { hira: 'け', kata: 'ケ', romaji: 'ke', accept: ['ke'], origin: '計 / 介', mnemonic: '“计”字言字旁化作弧线；片假名“ケ”像“介”字右半' },
      { hira: 'こ', kata: 'コ', romaji: 'ko', accept: ['ko'], origin: '己', mnemonic: '像两个并排的括号（ko）；片假名“コ”像半个方框' },
    ],
  },
  {
    id: 'seion-sa',
    group: 'seion',
    label: 'さ行',
    subtitle: '注意 し(shi) 的特殊发音',
    items: [
      { hira: 'さ', kata: 'サ', romaji: 'sa', accept: ['sa'], origin: '左 / 散', mnemonic: '像草书“杀”的上半；片假名“サ”像草字头' },
      { hira: 'し', kata: 'シ', romaji: 'shi', accept: ['shi', 'si'], origin: '之', mnemonic: '像一根吸管（xi/shi）；片假名“シ”两点竖排往右挑（对比ツ）' },
      { hira: 'す', kata: 'ス', romaji: 'su', accept: ['su'], origin: '寸 / 須', mnemonic: '像丝瓜藤打个卷；片假名“ス”像“经”字右上角' },
      { hira: 'せ', kata: 'セ', romaji: 'se', accept: ['se'], origin: '世', mnemonic: '就是“世”字简化（世界 = せかい）' },
      { hira: 'そ', kata: 'ソ', romaji: 'so', accept: ['so'], origin: '曽', mnemonic: '像“曾”字一笔连写；片假名“ソ”两点横排往下撇（对比ン）' },
    ],
  },
  {
    id: 'seion-ta',
    group: 'seion',
    label: 'た行',
    subtitle: '注意 ち(chi) 与 つ(tsu)',
    items: [
      { hira: 'た', kata: 'タ', romaji: 'ta', accept: ['ta'], origin: '太 / 多', mnemonic: '像汉字“太”或字母 ta；片假名“タ”就是“夕”（多的一半）' },
      { hira: 'ち', kata: 'チ', romaji: 'chi', accept: ['chi', 'ti'], origin: '知 / 千', mnemonic: '像数字 5 戴帽（七 chi）；片假名“チ”就是汉字“千”' },
      { hira: 'つ', kata: 'ツ', romaji: 'tsu', accept: ['tsu', 'tu'], origin: '川', mnemonic: '像海浪卷起（tsunami）；片假名“ツ”两点横排往下看（对比シ）' },
      { hira: 'て', kata: 'テ', romaji: 'te', accept: ['te'], origin: '天', mnemonic: '像拉长的字母 T 或“飞”字弯；片假名“テ”取自“天”' },
      { hira: 'と', kata: 'ト', romaji: 'to', accept: ['to'], origin: '止', mnemonic: '像脚趾（toe）或萝卜头；片假名“ト”就是“卜”字' },
    ],
  },
  {
    id: 'seion-na',
    group: 'seion',
    label: 'な行',
    subtitle: '鼻音 n（重点区分 ぬ/め、ね/れ/わ）',
    items: [
      { hira: 'な', kata: 'ナ', romaji: 'na', accept: ['na'], origin: '奈', mnemonic: '左上“十”+右下绕结（奈）；片假名“ナ”就是“十”字微弯' },
      { hira: 'に', kata: 'ニ', romaji: 'ni', accept: ['ni'], origin: '仁 / 二', mnemonic: '像“仁”字去掉撇；片假名“ニ”就是汉字“二”' },
      { hira: 'ぬ', kata: 'ヌ', romaji: 'nu', accept: ['nu'], origin: '奴', mnemonic: '“奴”字草书，尾巴有小圈（对比无圈的 め）' },
      { hira: 'ね', kata: 'ネ', romaji: 'ne', accept: ['ne'], origin: '祢', mnemonic: '像猫（ねこ）翘起卷尾；片假名“ネ”像示字旁' },
      { hira: 'の', kata: 'ノ', romaji: 'no', accept: ['no'], origin: '乃', mnemonic: '一笔画圆像“禁止(NO)”标志；片假名“ノ”是一撇' },
    ],
  },
  {
    id: 'seion-ha',
    group: 'seion',
    label: 'は行',
    subtitle: '注意 ふ(fu) 为双唇轻吹音',
    items: [
      { hira: 'は', kata: 'ハ', romaji: 'ha', accept: ['ha'], origin: '波 / 八', mnemonic: '像“仗”字右边打结；片假名“ハ”就是“八”字（哈哈大笑）' },
      { hira: 'ひ', kata: 'ヒ', romaji: 'hi', accept: ['hi'], origin: '比', mnemonic: '像一张咧嘴笑“嘻(hi)”的脸；片假名“ヒ”像“匕”' },
      { hira: 'ふ', kata: 'フ', romaji: 'fu', accept: ['fu', 'hu'], origin: '不', mnemonic: '像富士山（ふじさん）的山峰与白云；片假名“フ”是“不”的左上' },
      { hira: 'へ', kata: 'ヘ', romaji: 'he', accept: ['he'], origin: '部', mnemonic: '平片假名长得几乎一模一样，像一座小山坡' },
      { hira: 'ほ', kata: 'ホ', romaji: 'ho', accept: ['ho'], origin: '保', mnemonic: '比「は」多了一顶横帽（保）；片假名“ホ”像“木”' },
    ],
  },
  {
    id: 'seion-ma',
    group: 'seion',
    label: 'ま行',
    subtitle: '双唇鼻音 m（ma mi mu me mo）',
    items: [
      { hira: 'ま', kata: 'マ', romaji: 'ma', accept: ['ma'], origin: '末', mnemonic: '“末”字草书下面打圈；片假名“マ”像“妈”的简写钩' },
      { hira: 'み', kata: 'ミ', romaji: 'mi', accept: ['mi'], origin: '美 / 三', mnemonic: '像数字 21（21岁很美 mi）；片假名“ミ”像三斜杠（咪）' },
      { hira: 'む', kata: 'ム', romaji: 'mu', accept: ['mu'], origin: '武 / 牟', mnemonic: '像牛头哞哞叫（mu）；片假名“ム”就是“牟”字头' },
      { hira: 'め', kata: 'メ', romaji: 'me', accept: ['me'], origin: '女', mnemonic: '“女”字草书，尾巴没打圈（区别于有圈的 ぬ）' },
      { hira: 'も', kata: 'モ', romaji: 'mo', accept: ['mo'], origin: '毛', mnemonic: '就是汉字“毛”去掉上面一撇，毛绒绒（mo）' },
    ],
  },
  {
    id: 'seion-ya',
    group: 'seion',
    label: 'や行',
    subtitle: '半元音 y（仅 ya yu yo 三音）',
    items: [
      { hira: 'や', kata: 'ヤ', romaji: 'ya', accept: ['ya'], origin: '也', mnemonic: '汉字“也”的圆滑草书；片假名“ヤ”是硬朗的“也”' },
      { hira: 'ゆ', kata: 'ユ', romaji: 'yu', accept: ['yu'], origin: '由', mnemonic: '像游动的鱼（ゆ）；片假名“ユ”像倒过来的 U' },
      { hira: 'よ', kata: 'ヨ', romaji: 'yo', accept: ['yo'], origin: '与', mnemonic: '像“上”字下面打圈；片假名“ヨ”就是倒写的 E' },
    ],
  },
  {
    id: 'seion-ra',
    group: 'seion',
    label: 'ら行',
    subtitle: '舌尖轻弹音 r/l（注意 わ/れ/ね、る/ろ）',
    items: [
      { hira: 'ら', kata: 'ラ', romaji: 'ra', accept: ['ra'], origin: '良', mnemonic: '像数字 5（拉 ra）；片假名“ラ”像拉面碗盖' },
      { hira: 'り', kata: 'リ', romaji: 'ri', accept: ['ri'], origin: '利', mnemonic: '平片假名都是“利”的立刀旁，左边短右边长' },
      { hira: 'る', kata: 'ル', romaji: 'ru', accept: ['ru'], origin: '留 / 流', mnemonic: '像数字 3 结尾打个圆圈（对比不打圈的 ろ）；片假名“ル”像“儿”' },
      { hira: 'れ', kata: 'レ', romaji: 're', accept: ['re'], origin: '礼', mnemonic: '右边向外甩尾（累了往外躺 re），区别于内卷的 わ、打结的 ね' },
      { hira: 'ろ', kata: 'ロ', romaji: 'ro', accept: ['ro'], origin: '呂', mnemonic: '就是「る」去掉底部的圆圈；片假名“ロ”就是“口”字' },
    ],
  },
  {
    id: 'seion-wa',
    group: 'seion',
    label: 'わ行 + 拨音ん',
    subtitle: 'を 仅作宾格助词读 o，ん 为独立鼻音拍',
    items: [
      { hira: 'わ', kata: 'ワ', romaji: 'wa', accept: ['wa'], origin: '和', mnemonic: '右边圆润向内收（哇 wa，对比外甩的 れ）' },
      { hira: 'を', kata: 'ヲ', romaji: 'wo', accept: ['wo', 'o'], origin: '遠 / 乎', mnemonic: '语法专用助词，读作 o，打字必须输入 wo' },
      { hira: 'ん', kata: 'ン', romaji: 'n', accept: ['n', 'nn'], origin: '无 / 尔', mnemonic: '像字母 h；片假名“ン”从下往上提（对比从上往下写的 ソ），打字输入 nn' },
    ],
  },

  // ===================== 浊音 / 半浊音 (5 rows / 25 kana) =====================
  {
    id: 'daku-ga',
    group: 'dakuon',
    label: 'が行（浊音）',
    subtitle: 'か行加两点「゛」变 g 音',
    items: [
      { hira: 'が', kata: 'ガ', romaji: 'ga', accept: ['ga'], origin: 'か + ゛', mnemonic: 'か 加浊点变 ga（主语助词）' },
      { hira: 'ぎ', kata: 'ギ', romaji: 'gi', accept: ['gi'], origin: 'き + ゛', mnemonic: 'き 加浊点变 gi（ぎんこう 银行）' },
      { hira: 'ぐ', kata: 'グ', romaji: 'gu', accept: ['gu'], origin: 'く + ゛', mnemonic: 'く 加浊点变 gu（すぐ 马上）' },
      { hira: 'げ', kata: 'ゲ', romaji: 'ge', accept: ['ge'], origin: 'け + ゛', mnemonic: 'け 加浊点变 ge（げんき 元气）' },
      { hira: 'ご', kata: 'ゴ', romaji: 'go', accept: ['go'], origin: 'こ + ゛', mnemonic: 'こ 加浊点变 go（にほんご 日语）' },
    ],
  },
  {
    id: 'daku-za',
    group: 'dakuon',
    label: 'ざ行（浊音）',
    subtitle: 'さ行加两点，じ 读作 ji',
    items: [
      { hira: 'ざ', kata: 'ザ', romaji: 'za', accept: ['za'], origin: 'さ + ゛', mnemonic: 'さ 加浊点变 za（ざっし 杂志）' },
      { hira: 'じ', kata: 'ジ', romaji: 'ji', accept: ['ji', 'zi'], origin: 'し + ゛', mnemonic: 'し 加浊点变 ji（じかん 时间）' },
      { hira: 'ず', kata: 'ズ', romaji: 'zu', accept: ['zu'], origin: 'す + ゛', mnemonic: 'す 加浊点变 zu（ちず 地图）' },
      { hira: 'ぜ', kata: 'ゼ', romaji: 'ze', accept: ['ze'], origin: 'せ + ゛', mnemonic: 'せ 加浊点变 ze（かぜ 风/感冒）' },
      { hira: 'ぞ', kata: 'ゾ', romaji: 'zo', accept: ['zo'], origin: 'そ + ゛', mnemonic: 'そ 加浊点变 zo（かぞく 家族）' },
    ],
  },
  {
    id: 'daku-da',
    group: 'dakuon',
    label: 'だ行（浊音）',
    subtitle: 'た行加两点（ぢ/づ 发音同 じ/ず）',
    items: [
      { hira: 'だ', kata: 'ダ', romaji: 'da', accept: ['da'], origin: 'た + ゛', mnemonic: 'た 加浊点变 da（だいがく 大学）' },
      { hira: 'ぢ', kata: 'ヂ', romaji: 'di', accept: ['di', 'ji'], origin: 'ち + ゛', mnemonic: '发音同 じ，打字需输 di（はなぢ 鼻血）' },
      { hira: 'づ', kata: 'ヅ', romaji: 'du', accept: ['du', 'zu'], origin: 'つ + ゛', mnemonic: '发音同 ず，打字需输 du（つづく 继续）' },
      { hira: 'で', kata: 'デ', romaji: 'de', accept: ['de'], origin: 'て + ゛', mnemonic: 'て 加浊点变 de（でんしゃ 电车）' },
      { hira: 'ど', kata: 'ド', romaji: 'do', accept: ['do'], origin: 'と + ゛', mnemonic: 'と 加浊点变 do（まど 窗户）' },
    ],
  },
  {
    id: 'daku-ba',
    group: 'dakuon',
    label: 'ば行（浊音）',
    subtitle: 'は行加两点「゛」变 b 音',
    items: [
      { hira: 'ば', kata: 'バ', romaji: 'ba', accept: ['ba'], origin: 'は + ゛', mnemonic: 'は 加浊点变 ba（バス 巴士）' },
      { hira: 'び', kata: 'ビ', romaji: 'bi', accept: ['bi'], origin: 'ひ + ゛', mnemonic: 'ひ 加浊点变 bi（テレビ 电视）' },
      { hira: 'ぶ', kata: 'ブ', romaji: 'bu', accept: ['bu'], origin: 'ふ + ゛', mnemonic: 'ふ 加浊点变 bu（ぶた 猪）' },
      { hira: 'べ', kata: 'ベ', romaji: 'be', accept: ['be'], origin: 'へ + ゛', mnemonic: 'へ 加浊点变 be（べんきょう 学习）' },
      { hira: 'ぼ', kata: 'ボ', romaji: 'bo', accept: ['bo'], origin: 'ほ + ゛', mnemonic: 'ほ 加浊点变 bo（ぼうし 帽子）' },
    ],
  },
  {
    id: 'daku-pa',
    group: 'dakuon',
    label: 'ぱ行（半浊音）',
    subtitle: 'は行加小圆圈「゜」变 p 音',
    items: [
      { hira: 'ぱ', kata: 'パ', romaji: 'pa', accept: ['pa'], origin: 'は + ゜', mnemonic: 'は 加半浊圈变 pa（パン 面包）' },
      { hira: 'ぴ', kata: 'ピ', romaji: 'pi', accept: ['pi'], origin: 'ひ + ゜', mnemonic: 'ひ 加半浊圈变 pi（ピンク 粉色）' },
      { hira: 'ぷ', kata: 'プ', romaji: 'pu', accept: ['pu'], origin: 'ふ + ゜', mnemonic: 'ふ 加半浊圈变 pu（きっぷ 车票）' },
      { hira: 'ぺ', kata: 'ペ', romaji: 'pe', accept: ['pe'], origin: 'へ + ゜', mnemonic: 'へ 加半浊圈变 pe（ペン 钢笔）' },
      { hira: 'ぽ', kata: 'ポ', romaji: 'po', accept: ['po'], origin: 'ほ + ゜', mnemonic: 'ほ 加半浊圈变 po（さんぽ 散步）' },
    ],
  },

  // ===================== 拗音 (3 grouped batches / 18 core high-freq) =====================
  {
    id: 'youon-1',
    group: 'youon',
    label: '拗音（きゃ/しゃ/ちゃ）',
    subtitle: 'い段 + 小写 ゃ/ゅ/ょ 拼成一拍',
    items: [
      { hira: 'きゃ', kata: 'キャ', romaji: 'kya', accept: ['kya'], origin: 'き + ゃ', mnemonic: '一拍速拼 kya（きゃく 客人）' },
      { hira: 'きゅ', kata: 'キュ', romaji: 'kyu', accept: ['kyu'], origin: 'き + ゅ', mnemonic: '一拍速拼 kyu（きゅう 九）' },
      { hira: 'きょ', kata: 'キョ', romaji: 'kyo', accept: ['kyo'], origin: 'き + ょ', mnemonic: '一拍速拼 kyo（きょう 今天）' },
      { hira: 'しゃ', kata: 'シャ', romaji: 'sha', accept: ['sha', 'sya'], origin: 'し + ゃ', mnemonic: '一拍速拼 sha（しゃしん 照片）' },
      { hira: 'しゅ', kata: 'シュ', romaji: 'shu', accept: ['shu', 'syu'], origin: 'し + ゅ', mnemonic: '一拍速拼 shu（しゅみ 兴趣）' },
      { hira: 'しょ', kata: 'ショ', romaji: 'sho', accept: ['sho', 'syo'], origin: 'し + ょ', mnemonic: '一拍速拼 sho（としょかん 图书馆）' },
      { hira: 'ちゃ', kata: 'チャ', romaji: 'cha', accept: ['cha', 'tya'], origin: 'ち + ゃ', mnemonic: '一拍速拼 cha（おちゃ 茶）' },
      { hira: 'ちゅ', kata: 'チュ', romaji: 'chu', accept: ['chu', 'tyu'], origin: 'ち + ゅ', mnemonic: '一拍速拼 chu（ちゅうごく 中国）' },
      { hira: 'ちょ', kata: 'チョ', romaji: 'cho', accept: ['cho', 'tyo'], origin: 'ち + ょ', mnemonic: '一拍速拼 cho（ちょっと 稍微）' },
    ],
  },
  {
    id: 'youon-2',
    group: 'youon',
    label: '拗音（にゃ/ひゃ/りゃ/じゃ）',
    subtitle: '高频外来语与常用词必备拗音',
    items: [
      { hira: 'にゃ', kata: 'ニャ', romaji: 'nya', accept: ['nya'], origin: 'に + ゃ', mnemonic: '小猫叫声「にゃー」' },
      { hira: 'にゅ', kata: 'ニュ', romaji: 'nyu', accept: ['nyu'], origin: 'に + ゅ', mnemonic: 'ニュース（新闻）' },
      { hira: 'ひゃ', kata: 'ヒャ', romaji: 'hya', accept: ['hya'], origin: 'ひ + ゃ', mnemonic: 'ひゃく（一百）' },
      { hira: 'りょ', kata: 'リョ', romaji: 'ryo', accept: ['ryo'], origin: 'り + ょ', mnemonic: 'りょこう（旅行）' },
      { hira: 'じゃ', kata: 'ジャ', romaji: 'ja', accept: ['ja', 'zya'], origin: 'じ + ゃ', mnemonic: 'じゃあね（再见）' },
      { hira: 'じゅ', kata: 'ジュ', romaji: 'ju', accept: ['ju', 'zyu'], origin: 'じ + ゅ', mnemonic: 'じゅぎょう（上课）' },
      { hira: 'じょ', kata: 'ジョ', romaji: 'jo', accept: ['jo', 'zyo'], origin: 'じ + ょ', mnemonic: 'じょうず（擅长）' },
      { hira: 'びょ', kata: 'ビョ', romaji: 'byo', accept: ['byo'], origin: 'び + ょ', mnemonic: 'びょういん（医院）' },
      { hira: 'ぴょ', kata: 'ピョ', romaji: 'pyo', accept: ['pyo'], origin: 'ぴ + ょ', mnemonic: 'はっぴょう（发表）' },
    ],
  },
];

export const KANA_ROW_MAP = new Map(KANA_ROWS.map((r) => [r.id, r]));

// Essential greetings for full chart sub-tab & typing drills
export const BASIC_GREETINGS = [
  { jp: 'おはようございます', romaji: 'ohayou gozaimasu', zh: '早上好（礼貌）' },
  { jp: 'こんにちは', romaji: 'konnichiwa', zh: '你好（白天）' },
  { jp: 'こんばんは', romaji: 'konbanwa', zh: '晚上好' },
  { jp: 'ありがとうございます', romaji: 'arigatou gozaimasu', zh: '非常感谢' },
  { jp: 'すみません', romaji: 'sumimasen', zh: '不好意思 / 劳驾 / 对不起' },
  { jp: 'はじめまして', romaji: 'hajimemashite', zh: '初次见面' },
  { jp: 'よろしくおねがいします', romaji: 'yoroshiku onegaishimasu', zh: '请多多关照' },
  { jp: 'おやすみなさい', romaji: 'oyasuminasai', zh: '晚安' },
  { jp: 'いただきます', romaji: 'itadakimasu', zh: '我开动了（餐前）' },
  { jp: 'ごちそうさまでした', romaji: 'gochisousama deshita', zh: '多谢款待（餐后）' },
];

// Real contextual vocabulary + short natural sentences unlocked per row!
export const KANA_CONTEXT_WORDS = [
  { rowId: 'seion-a', kana: 'あい', romaji: 'ai', kanji: '愛', zh: '爱', sentence: 'あいがあります。', sentenceZh: '有爱。' },
  { rowId: 'seion-a', kana: 'いえ', romaji: 'ie', kanji: '家', zh: '家、房子', sentence: 'あおい いえ です。', sentenceZh: '是蓝色的房子。' },
  { rowId: 'seion-a', kana: 'うえ', romaji: 'ue', kanji: '上', zh: '上面', sentence: 'うえ を みます。', sentenceZh: '看上面。' },
  { rowId: 'seion-ka', kana: 'えき', romaji: 'eki', kanji: '駅', zh: '车站', sentence: 'えき に いきます。', sentenceZh: '去车站。' },
  { rowId: 'seion-ka', kana: 'いけ', romaji: 'ike', kanji: '池', zh: '池塘', sentence: 'おおきい いけ です。', sentenceZh: '是很大的池塘。' },
  { rowId: 'seion-ka', kana: 'こえ', romaji: 'koe', kanji: '声', zh: '声音', sentence: 'いい こえ です。', sentenceZh: '声音真好听。' },
  { rowId: 'seion-sa', kana: 'あさ', romaji: 'asa', kanji: '朝', zh: '早上', sentence: 'あさ おきます。', sentenceZh: '早上起床。' },
  { rowId: 'seion-sa', kana: 'すし', romaji: 'sushi', kanji: '寿司', zh: '寿司', sentence: 'すし が すき です。', sentenceZh: '喜欢吃寿司。' },
  { rowId: 'seion-sa', kana: 'せかい', romaji: 'sekai', kanji: '世界', zh: '世界', sentence: 'せかい は ひろい。', sentenceZh: '世界很广阔。' },
  { rowId: 'seion-ta', kana: 'くつ', romaji: 'kutsu', kanji: '靴', zh: '鞋子', sentence: 'あたらしい くつ です。', sentenceZh: '是新鞋子。' },
  { rowId: 'seion-ta', kana: 'ちかてつ', romaji: 'chikatetsu', kanji: '地下鉄', zh: '地铁', sentence: 'ちかてつ に のります。', sentenceZh: '坐地铁。' },
  { rowId: 'seion-ta', kana: 'とけい', romaji: 'tokei', kanji: '時計', zh: '手表/时钟', sentence: 'きれいな とけい です。', sentenceZh: '漂亮的手表。' },
  { rowId: 'seion-na', kana: 'いぬ', romaji: 'inu', kanji: '犬', zh: '小狗', sentence: 'かわいい いぬ です。', sentenceZh: '可爱的小狗。' },
  { rowId: 'seion-na', kana: 'ねこ', romaji: 'neko', kanji: '猫', zh: '猫咪', sentence: 'ねこ が ねています。', sentenceZh: '猫咪正在睡觉。' },
  { rowId: 'seion-na', kana: 'なつ', romaji: 'natsu', kanji: '夏', zh: '夏天', sentence: 'なつ は あつい です。', sentenceZh: '夏天很热。' },
  { rowId: 'seion-ha', kana: 'はな', romaji: 'hana', kanji: '花', zh: '花朵', sentence: 'あかい はな が さきます。', sentenceZh: '红色的花盛开。' },
  { rowId: 'seion-ha', kana: 'ひと', romaji: 'hito', kanji: '人', zh: '人', sentence: 'やさしい ひと です。', sentenceZh: '是温柔的人。' },
  { rowId: 'seion-ha', kana: 'ふゆ', romaji: 'fuyu', kanji: '冬', zh: '冬天', sentence: 'ふゆ は さむい です。', sentenceZh: '冬天很冷。' },
  { rowId: 'seion-ma', kana: 'あめ', romaji: 'ame', kanji: '雨', zh: '雨', sentence: 'あめ が ふります。', sentenceZh: '下雨了。' },
  { rowId: 'seion-ma', kana: 'うみ', romaji: 'umi', kanji: '海', zh: '大海', sentence: 'あおい うみ を みます。', sentenceZh: '看蔚蓝的大海。' },
  { rowId: 'seion-ma', kana: 'みみ', romaji: 'mimi', kanji: '耳', zh: '耳朵', sentence: 'みみ で ききます。', sentenceZh: '用耳朵听。' },
  { rowId: 'seion-ya', kana: 'やま', romaji: 'yama', kanji: '山', zh: '山', sentence: 'たかい やま に のぼります。', sentenceZh: '爬高山。' },
  { rowId: 'seion-ya', kana: 'ゆめ', romaji: 'yume', kanji: '夢', zh: '梦想/梦', sentence: 'おおきい ゆめ が あります。', sentenceZh: '有远大的梦想。' },
  { rowId: 'seion-ya', kana: 'よる', romaji: 'yoru', kanji: '夜', zh: '夜晚', sentence: 'よる べんきょう します。', sentenceZh: '晚上学习。' },
  { rowId: 'seion-ra', kana: 'そら', romaji: 'sora', kanji: '空', zh: '天空', sentence: 'きょう の そら は あおい。', sentenceZh: '今天的天空真蓝。' },
  { rowId: 'seion-ra', kana: 'くるま', romaji: 'kuruma', kanji: '車', zh: '汽车', sentence: 'くるま で いきます。', sentenceZh: '开车去。' },
  { rowId: 'seion-ra', kana: 'はる', romaji: 'haru', kanji: '春', zh: '春天', sentence: 'はる が きました。', sentenceZh: '春天来了。' },
  { rowId: 'seion-wa', kana: 'わたし', romaji: 'watashi', kanji: '私', zh: '我', sentence: 'わたし は がくせい です。', sentenceZh: '我是学生。' },
  { rowId: 'seion-wa', kana: 'ほん', romaji: 'hon', kanji: '本', zh: '书', sentence: 'ほん を よみます。', sentenceZh: '读书。' },
  { rowId: 'seion-wa', kana: 'にほん', romaji: 'nihon', kanji: '日本', zh: '日本', sentence: 'にほん へ いきたい です。', sentenceZh: '想去日本。' },
  { rowId: 'daku-ga', kana: 'がくせい', romaji: 'gakusei', kanji: '学生', zh: '学生', sentence: 'にほんご の がくせい です。', sentenceZh: '是学日语的学生。' },
  { rowId: 'daku-ga', kana: 'げんき', romaji: 'genki', kanji: '元気', zh: '精神/健康', sentence: 'おげんき です か。', sentenceZh: '您身体好吗？' },
  { rowId: 'daku-za', kana: 'かぜ', romaji: 'kaze', kanji: '風', zh: '风 / 感冒', sentence: 'かぜ が つよい です。', sentenceZh: '风很大。' },
  { rowId: 'daku-za', kana: 'かぞく', romaji: 'kazoku', kanji: '家族', zh: '家人', sentence: 'かぞく と ごはん を たべます。', sentenceZh: '和家人一起吃饭。' },
  { rowId: 'daku-da', kana: 'でんしゃ', romaji: 'densha', kanji: '電車', zh: '电车', sentence: 'でんしゃ で かいしゃ に いきます。', sentenceZh: '坐电车去公司。' },
  { rowId: 'daku-da', kana: 'まど', romaji: 'mado', kanji: '窓', zh: '窗户', sentence: 'まど を あけます。', sentenceZh: '打开窗户。' },
  { rowId: 'daku-ba', kana: 'たべます', romaji: 'tabemasu', kanji: '食べます', zh: '吃', sentence: 'あさごはん を たべます。', sentenceZh: '吃早饭。' },
  { rowId: 'daku-ba', kana: 'べんきょう', romaji: 'benkyou', kanji: '勉強', zh: '学习', sentence: 'まいにち べんきょう します。', sentenceZh: '每天都学习。' },
  { rowId: 'daku-pa', kana: 'さんぽ', romaji: 'sanpo', kanji: '散歩', zh: '散步', sentence: 'こうえん を さんぽ します。', sentenceZh: '在公园散步。' },
  { rowId: 'daku-pa', kana: 'パン', romaji: 'pan', kanji: '面包', zh: '面包（片假名）', sentence: 'あさ パン を たべます。', sentenceZh: '早上吃面包。', isKata: true },
  { rowId: 'youon-1', kana: 'きょう', romaji: 'kyou', kanji: '今日', zh: '今天', sentence: 'きょう は いい てんき です。', sentenceZh: '今天天气真好。' },
  { rowId: 'youon-1', kana: 'しゃしん', romaji: 'shashin', kanji: '写真', zh: '照片', sentence: 'しゃしん を とります。', sentenceZh: '拍照片。' },
  { rowId: 'youon-1', kana: 'おちゃ', romaji: 'ocha', kanji: 'お茶', zh: '茶', sentence: 'あつい おちゃ を のみます。', sentenceZh: '喝热茶。' },
  { rowId: 'youon-2', kana: 'りょこう', romaji: 'ryokou', kanji: '旅行', zh: '旅行', sentence: 'にほん へ りょこう します。', sentenceZh: '去日本旅行。' },
  { rowId: 'youon-2', kana: 'びょういん', romaji: 'byouin', kanji: '病院', zh: '医院', sentence: 'びょういん に いきます。', sentenceZh: '去医院。' },
  { rowId: 'youon-2', kana: 'コーヒー', romaji: 'ko-hi-', kanji: '咖啡', zh: '咖啡（片假名）', sentence: 'コーヒー を のみます。', sentenceZh: '喝咖啡。', isKata: true },
];

// High-frequency confusable pairs (proven pain points for Chinese learners)
export const CONFUSABLE_DRILLS = [
  {
    id: 'conf-shitsu',
    prompt: '哪个片假名读作「shi（し）」？（注意两点的排列方向！）',
    audio: 'し',
    options: ['シ', 'ツ', 'ソ', 'ン'],
    answerIndex: 0,
    tip: '口诀：「し」竖弯 → 「シ」两点竖排向右上挑；「つ」横弯 → 「ツ」两点横排往下看。',
  },
  {
    id: 'conf-tson',
    prompt: '哪个片假名对应平假名「そ（so）」？',
    audio: 'そ',
    options: ['ン', 'ソ', 'シ', 'ツ'],
    answerIndex: 1,
    tip: '「ソ(so)」像“曾”字头，从上往下撇；「ン(n)」最后一笔从下往上挑。',
  },
  {
    id: 'conf-nume',
    prompt: '哪个平假名读作「nu」（来自汉字“奴”）？',
    audio: 'ぬ',
    options: ['め', 'ぬ', 'の', 'ね'],
    answerIndex: 1,
    tip: '「ぬ(nu)」尾巴有个小圆圈；「め(me)」尾巴光滑不打圈。',
  },
  {
    id: 'conf-warene',
    prompt: '「わ / れ / ね」三胞胎中，读作「re（礼）」的是哪一个？',
    audio: 'れ',
    options: ['わ', 'ね', 'れ', 'ぬ'],
    answerIndex: 2,
    tip: '「わ」往内抱、「れ」往外甩（累了躺外边）、「ね」末尾打圆结（猫卷尾）。',
  },
  {
    id: 'conf-ruro',
    prompt: '「る / ろ」两兄弟中，读作「ro」的是哪一个？',
    audio: 'ろ',
    options: ['る', 'ろ', 'ら', 'そ'],
    answerIndex: 1,
    tip: '「る(ru)」尾巴兜个圈像口袋；「ろ(ro)」直接收笔没圈。',
  },
  {
    id: 'conf-haho',
    prompt: '哪个平假名读作「ho（保）」（比「は」多一横帽）？',
    audio: 'ほ',
    options: ['は', 'ほ', 'ま', 'け'],
    answerIndex: 1,
    tip: '「は(ha)」只有一横；「ほ(ho)」头顶多了一横像戴帽子（“保”字）。',
  },
  {
    id: 'conf-ao',
    prompt: '「あ / お」中，右上角带一点且一笔成圈读作「o」的是？',
    audio: 'お',
    options: ['あ', 'お', 'め', 'ぬ'],
    answerIndex: 1,
    tip: '「あ(a)」来自“安”，中间是十字交叉；「お(o)」右上角有独立一点。',
  },
  {
    id: 'conf-sachi',
    prompt: '方向相反的一对「さ / ち」中，开口朝右读作「chi」的是？',
    audio: 'ち',
    options: ['さ', 'ち', 'き', 'ら'],
    answerIndex: 1,
    tip: '「ち(chi)」像数字 5（开口向右）；「さ(sa)」开口向左。',
  },
];

/**
 * Dynamic study schedule builder: supports 7-day intensive, 10-day recommended, 14-day steady plans.
 * Every day assigns concrete new rows + prior review rows + contextual exam quota!
 */
export function buildKanaPlan(planDays = 10) {
  const days = Number(planDays) || 10;

  if (days === 7) {
    return [
      { day: 1, title: '清音起步：あ・か・さ行', newRows: ['seion-a', 'seion-ka', 'seion-sa'], reviewRows: [], tip: '先吃透 5 个元音与 k/s 行，重点区分 し(shi)' },
      { day: 2, title: '清音加速：た・な・は行', newRows: ['seion-ta', 'seion-na', 'seion-ha'], reviewRows: ['seion-a', 'seion-ka', 'seion-sa'], tip: '攻克 ち/つ/ふ 发音，顺带复习前 3 行' },
      { day: 3, title: '清音收官：ま・や・ら・わ行 + ん', newRows: ['seion-ma', 'seion-ya', 'seion-ra', 'seion-wa'], reviewRows: ['seion-ta', 'seion-na', 'seion-ha'], tip: '完结全部 46 清音，重点区分 ぬ/め、わ/れ/ね' },
      { day: 4, title: '浊音全通：が・ざ・だ行', newRows: ['daku-ga', 'daku-za', 'daku-da'], reviewRows: ['seion-ka', 'seion-sa', 'seion-ta'], tip: '对照清音加两点记浊音，じ/ず 最常用' },
      { day: 5, title: '浊音半浊音：ば・ぱ行 + 清音混测', newRows: ['daku-ba', 'daku-pa'], reviewRows: ['seion-ha', 'daku-ga', 'daku-za'], tip: '清音 は → 浊音 ば → 半浊音 ぱ 三连对比' },
      { day: 6, title: '拗音全套：きゃ〜ぴょ', newRows: ['youon-1', 'youon-2'], reviewRows: ['daku-ba', 'daku-pa', 'seion-ya'], tip: '练熟小 ゃ/ゅ/ょ 拼读与日语输入法连打（kya/sha/ryo）' },
      { day: 7, title: '五十音终极通关大考', newRows: [], reviewRows: ['seion-sa', 'seion-ta', 'seion-na', 'seion-ra', 'daku-ga', 'youon-1'], tip: '综合听音、易混假名、词句拼读与打字全通关！' },
    ];
  }

  if (days === 14) {
    return [
      { day: 1, title: '元音入门：あ行', newRows: ['seion-a'], reviewRows: [], tip: '用汉字字源记住 5 个最核心的元音，练熟发音与打字' },
      { day: 2, title: '清音推进：か行', newRows: ['seion-ka'], reviewRows: ['seion-a'], tip: '搭配 あ行 拼出真实单词：えき(车站)、いけ(池塘)' },
      { day: 3, title: '清音推进：さ行', newRows: ['seion-sa'], reviewRows: ['seion-a', 'seion-ka'], tip: '牢记 し(shi) 与片假名 シ/ソ 的笔顺方向' },
      { day: 4, title: '清音推进：た行', newRows: ['seion-ta'], reviewRows: ['seion-ka', 'seion-sa'], tip: '攻克 ち(chi)、つ(tsu)，区分 シ vs ツ' },
      { day: 5, title: '清音推进：な行', newRows: ['seion-na'], reviewRows: ['seion-sa', 'seion-ta'], tip: '记住 ぬ(有圈) 和 ね(猫卷尾)，学会 いぬ/ねこ' },
      { day: 6, title: '清音推进：は行', newRows: ['seion-ha'], reviewRows: ['seion-ta', 'seion-na'], tip: '注意 ふ(fu) 不咬唇，对比 は vs ほ' },
      { day: 7, title: '清音推进：ま行 + 阶段复盘', newRows: ['seion-ma'], reviewRows: ['seion-na', 'seion-ha'], tip: '重点区分 ぬ vs め，巩固前 7 行清音' },
      { day: 8, title: '清音推进：や行 + ら行', newRows: ['seion-ya', 'seion-ra'], reviewRows: ['seion-ma', 'seion-na'], tip: '突破 れ/わ/ね 与 る/ろ，舌尖轻弹发 r 音' },
      { day: 9, title: '清音收尾：わ行 + 拨音 ん', newRows: ['seion-wa'], reviewRows: ['seion-ya', 'seion-ra'], tip: '掌握助词 を(wo) 与拨音 ん(nn)，46 清音全通关！' },
      { day: 10, title: '浊音入门：が・ざ行', newRows: ['daku-ga', 'daku-za'], reviewRows: ['seion-ka', 'seion-sa'], tip: '清音加两点秒记浊音，结合 がくせい/かぞく 记忆' },
      { day: 11, title: '浊音推进：だ・ば行', newRows: ['daku-da', 'daku-ba'], reviewRows: ['seion-ta', 'seion-ha', 'daku-ga'], tip: '结合 でんしゃ/たべます 实战打字练习' },
      { day: 12, title: '半浊音：ぱ行 + 易混巩固', newRows: ['daku-pa'], reviewRows: ['daku-ba', 'seion-sa', 'seion-ta'], tip: '掌握 ぱ/ぴ/ぷ/ぺ/ぽ，专项清扫易混片假名' },
      { day: 13, title: '拗音全套：きゃ〜ぴょ', newRows: ['youon-1', 'youon-2'], reviewRows: ['daku-za', 'daku-pa'], tip: '熟悉きょう/しゃしん/りょこう 的一拍发音与输入法连打' },
      { day: 14, title: '14 天毕业总验收', newRows: [], reviewRows: ['seion-sa', 'seion-na', 'seion-ra', 'daku-da', 'youon-1', 'youon-2'], tip: '混合考察全部清浊拗音 + 词句语境 + 日语打字！' },
    ];
  }

  // Default 10-day recommended plan (optimal cognitive load: 2 rows/day + spaced review)
  return [
    { day: 1, title: '清音筑基：あ行 + か行', newRows: ['seion-a', 'seion-ka'], reviewRows: [], tip: '用字源秒记 10 个基础音，马上拼出 あい/えき/こえ' },
    { day: 2, title: '清音进阶：さ行 + た行', newRows: ['seion-sa', 'seion-ta'], reviewRows: ['seion-a', 'seion-ka'], tip: '搞定 し/ち/つ 三个特殊读音，第一时间区分 シ vs ツ' },
    { day: 3, title: '清音进阶：な行 + は行', newRows: ['seion-na', 'seion-ha'], reviewRows: ['seion-sa', 'seion-ta'], tip: '记住 いぬ/ねこ/はな/ひと，同步复习 さ・た行' },
    { day: 4, title: '清音进阶：ま行 + や行', newRows: ['seion-ma', 'seion-ya'], reviewRows: ['seion-na', 'seion-ha'], tip: '对比 ぬ vs め，用 あめ/うみ/やま 串联词句记忆' },
    { day: 5, title: '清音收官：ら行 + わ行 + ん', newRows: ['seion-ra', 'seion-wa'], reviewRows: ['seion-ma', 'seion-ya', 'seion-na'], tip: '突破 わ/れ/ね 与 る/ろ，46 清音全部拿下！' },
    { day: 6, title: '浊音攻克：が行 + ざ行', newRows: ['daku-ga', 'daku-za'], reviewRows: ['seion-ka', 'seion-sa', 'seion-ra'], tip: 'か→が、さ→ざ，用 がくせい/かぞく 实战拼写' },
    { day: 7, title: '浊音与半浊音：だ・ば・ぱ行', newRows: ['daku-da', 'daku-ba', 'daku-pa'], reviewRows: ['seion-ha', 'daku-ga', 'daku-za'], tip: '一次打通 は/ば/ぱ 三连音与 でんしゃ/べんきょう' },
    { day: 8, title: '拗音核心：きゃ・しゃ・ちゃ组', newRows: ['youon-1'], reviewRows: ['seion-sa', 'seion-ta', 'daku-da'], tip: '掌握小 ゃ/ゅ/ょ 拼读与 きょう/しゃしん/おちゃ 打字' },
    { day: 9, title: '拗音收尾：にゃ・ひゃ・りゃ・じゃ组', newRows: ['youon-2'], reviewRows: ['youon-1', 'daku-ba', 'daku-pa'], tip: '攻克高频外来语与 りょこう/びょういん/コーヒー' },
    { day: 10, title: '五十音图全表结业大考', newRows: [], reviewRows: ['seion-sa', 'seion-ta', 'seion-na', 'seion-ra', 'daku-ga', 'youon-1', 'youon-2'], tip: '听音 + 平片互译 + 词句语境 + 日语打字 + 易混快判全通关！' },
  ];
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getAllKanaItems() {
  return KANA_ROWS.flatMap((r) => r.items.map((it) => ({ ...it, rowId: r.id, rowLabel: r.label })));
}

/**
 * Generate a 12-question multi-type exam for a specific Day in the Gojuon plan.
 */
export function generateKanaDayExam(dayPlan) {
  const targetRowIds = [
    ...(dayPlan?.newRows || []),
    ...(dayPlan?.reviewRows || []),
  ];
  const activeRows = targetRowIds.length > 0 ? targetRowIds : ['seion-a', 'seion-ka'];
  const newItems = (dayPlan?.newRows || []).flatMap((id) =>
    (KANA_ROW_MAP.get(id)?.items || []).map((it) => ({ ...it, rowId: id }))
  );
  const reviewItems = (dayPlan?.reviewRows || []).flatMap((id) =>
    (KANA_ROW_MAP.get(id)?.items || []).map((it) => ({ ...it, rowId: id }))
  );
  const pool = [...newItems, ...reviewItems];
  const allItems = getAllKanaItems();
  const distractorPool = pool.length >= 6 ? pool : allItems;

  const questions = [];
  const pickItems = (count) => {
    const prioritized = [...shuffle(newItems), ...shuffle(reviewItems)];
    return (prioritized.length >= count ? prioritized : shuffle(allItems)).slice(0, count);
  };

  // 1. Listen & Pick (3 questions) — 听音辨假名
  pickItems(3).forEach((item, idx) => {
    const useKata = idx === 2;
    const distractors = shuffle(
      distractorPool.filter((o) => o.romaji !== item.romaji && o.hira !== item.hira)
    ).slice(0, 3);
    const opts = shuffle([item, ...distractors]);
    questions.push({
      id: `k-listen-${idx}-${item.hira}`,
      type: 'listen_pick',
      typeLabel: '听音辨假名',
      audioText: item.hira,
      prompt: useKata ? '点击播放发音，选出对应的片假名' : '点击播放发音，选出对应的平假名',
      displayHint: `字源提示可答后查看`,
      options: opts.map((o) => (useKata ? o.kata : o.hira)),
      answerIndex: opts.findIndex((o) => o.hira === item.hira),
      explanation: `「${item.hira} / ${item.kata}」读作 ${item.romaji}。助记：${item.mnemonic}`,
    });
  });

  // 2. Hiragana <-> Katakana Script Match (2 questions) — 平片假名互译
  pickItems(5)
    .slice(3, 5)
    .forEach((item, idx) => {
      const hiraToKata = idx % 2 === 0;
      const distractors = shuffle(
        distractorPool.filter((o) => o.romaji !== item.romaji && o.hira !== item.hira)
      ).slice(0, 3);
      const opts = shuffle([item, ...distractors]);
      questions.push({
        id: `k-script-${idx}-${item.hira}`,
        type: 'script_match',
        typeLabel: '平片互译',
        audioText: item.hira,
        prompt: hiraToKata
          ? `平假名「${item.hira}」对应的片假名是哪一个？`
          : `片假名「${item.kata}」对应的平假名是哪一个？`,
        bigSymbol: hiraToKata ? item.hira : item.kata,
        options: opts.map((o) => (hiraToKata ? o.kata : o.hira)),
        answerIndex: opts.findIndex((o) => o.hira === item.hira),
        explanation: `平假名「${item.hira}」↔ 片假名「${item.kata}」（${item.romaji}）。${item.mnemonic}`,
      });
    });

  // 3. Contextual Word & Sentence Reading (2 questions) — 词句语境拼读
  const matchingWords = shuffle(
    KANA_CONTEXT_WORDS.filter((w) => activeRows.includes(w.rowId))
  );
  const chosenWords = (matchingWords.length >= 2 ? matchingWords : shuffle(KANA_CONTEXT_WORDS)).slice(0, 2);
  chosenWords.forEach((word, idx) => {
    const otherWords = shuffle(KANA_CONTEXT_WORDS.filter((w) => w.kana !== word.kana)).slice(0, 3);
    const opts = shuffle([word, ...otherWords]);
    questions.push({
      id: `k-ctx-${idx}-${word.kana}`,
      type: 'context_word',
      typeLabel: '词句语境',
      audioText: word.sentence,
      wordAudio: word.kana,
      prompt: `听读单词与例句，选出「${word.kana}」的正确含义与读音`,
      bigSymbol: word.kana,
      sentence: word.sentence,
      sentenceZh: word.sentenceZh,
      options: opts.map((o) => `${o.romaji} · ${o.zh}（${o.kanji}）`),
      answerIndex: opts.findIndex((o) => o.kana === word.kana),
      explanation: `「${word.kana}（${word.kanji}）」读作 ${word.romaji}，意为“${word.zh}”。例句：${word.sentence}（${word.sentenceZh}）`,
    });
  });

  // 4. Japanese IME Typing Questions (3 questions!) — 日语输入法打字题
  const typingWords = shuffle(
    KANA_CONTEXT_WORDS.filter((w) => activeRows.includes(w.rowId))
  );
  const typingKana = pickItems(2);
  // Question A: Single kana IME typing (listen + romaji cue -> type hiragana)
  if (typingKana[0]) {
    const it = typingKana[0];
    questions.push({
      id: `k-type-single-1-${it.hira}`,
      type: 'ime_typing',
      typeLabel: '日语打字题',
      audioText: it.hira,
      prompt: `请切换日语输入法，输入读音「${it.romaji}」对应的平假名`,
      cueText: it.romaji,
      expectedAnswers: [it.hira, it.kata],
      preferredDisplay: it.hira,
      romajiFallback: it.accept,
      explanation: `读音「${it.romaji}」对应平假名「${it.hira}」、片假名「${it.kata}」。${it.mnemonic}`,
    });
  }
  // Question B & C: Real Japanese Word IME Typing (context + audio -> type full kana word!)
  const wordTypingTargets = (typingWords.length >= 2 ? typingWords : shuffle(KANA_CONTEXT_WORDS)).slice(0, 2);
  wordTypingTargets.forEach((w, idx) => {
    questions.push({
      id: `k-type-word-${idx}-${w.kana}`,
      type: 'ime_typing',
      typeLabel: '日语打字题',
      audioText: w.kana,
      prompt: `请用日语输入法打出「${w.zh}（${w.kanji}）」的假名拼写`,
      cueText: `${w.zh} · 读音提示 ${w.romaji}`,
      sentence: w.sentence,
      sentenceZh: w.sentenceZh,
      expectedAnswers: [w.kana],
      preferredDisplay: w.kana,
      romajiFallback: [w.romaji.replace(/-/g, '')],
      explanation: `「${w.kana}（${w.kanji} / ${w.romaji}）」= ${w.zh}。例句：${w.sentence}（${w.sentenceZh}）`,
    });
  });

  // 5. Confusable Kana Quick-Judge (2 questions) — 易混假名快判
  shuffle(CONFUSABLE_DRILLS)
    .slice(0, 2)
    .forEach((drill) => {
      questions.push({
        id: `k-conf-${drill.id}`,
        type: 'confusable',
        typeLabel: '易混快判',
        audioText: drill.audio,
        prompt: drill.prompt,
        options: drill.options,
        answerIndex: drill.answerIndex,
        explanation: drill.tip,
      });
    });

  return shuffle(questions);
}

/**
 * Morning warm-up (6 questions: Listening & Recognition) — gentle entry for Gojuon stage.
 * 3 x listen_pick + 3 x script_match strictly from today's new + review rows.
 */
export function generateKanaMorningWarmup(dayPlan) {
  const newItems = (dayPlan?.newRows || []).flatMap((id) =>
    (KANA_ROW_MAP.get(id)?.items || []).map((it) => ({ ...it, rowId: id }))
  );
  const reviewItems = (dayPlan?.reviewRows || []).flatMap((id) =>
    (KANA_ROW_MAP.get(id)?.items || []).map((it) => ({ ...it, rowId: id }))
  );
  const pool = [...newItems, ...reviewItems];
  const allItems = getAllKanaItems();
  const distractorPool = pool.length >= 5 ? pool : allItems;

  const picked = [...shuffle(newItems), ...shuffle(reviewItems)];
  const source = picked.length >= 6 ? picked : [...picked, ...shuffle(allItems)];

  const questions = [];

  // 3 x Listening recognition
  source.slice(0, 3).forEach((item, idx) => {
    const useKata = idx === 2;
    const distractors = shuffle(
      distractorPool.filter((o) => o.romaji !== item.romaji && o.hira !== item.hira)
    ).slice(0, 3);
    const opts = shuffle([item, ...distractors]);
    questions.push({
      id: `km-listen-${idx}-${item.hira}`,
      type: 'listen_pick',
      typeLabel: '听音辨假名',
      audioText: item.hira,
      prompt: useKata ? '听发音，选出对应的片假名' : '听发音，选出对应的平假名',
      options: opts.map((o) => (useKata ? o.kata : o.hira)),
      answerIndex: opts.findIndex((o) => o.hira === item.hira),
      explanation: `「${item.hira} / ${item.kata}」读作 ${item.romaji}。${item.mnemonic}`,
    });
  });

  // 3 x Hiragana <-> Katakana match
  source.slice(3, 6).forEach((item, idx) => {
    const hiraToKata = idx % 2 === 0;
    const distractors = shuffle(
      distractorPool.filter((o) => o.romaji !== item.romaji && o.hira !== item.hira)
    ).slice(0, 3);
    const opts = shuffle([item, ...distractors]);
    questions.push({
      id: `km-script-${idx}-${item.hira}`,
      type: 'script_match',
      typeLabel: '平片互译',
      audioText: item.hira,
      prompt: hiraToKata
        ? `平假名「${item.hira}」对应的片假名是？`
        : `片假名「${item.kata}」对应的平假名是？`,
      bigSymbol: hiraToKata ? item.hira : item.kata,
      options: opts.map((o) => (hiraToKata ? o.kata : o.hira)),
      answerIndex: opts.findIndex((o) => o.hira === item.hira),
      explanation: `「${item.hira}」↔「${item.kata}」（${item.romaji}）。${item.mnemonic}`,
    });
  });

  return shuffle(questions);
}

/**
 * Evening writing/reading/typing exam (8 questions) — integrates Japanese IME typing
 * + contextual words/sentences + confusable contrast directly into the daily task!
 */
export function generateKanaEveningExam(dayPlan) {
  const activeRows = [
    ...(dayPlan?.newRows || []),
    ...(dayPlan?.reviewRows || []),
  ];
  const newItems = (dayPlan?.newRows || []).flatMap((id) =>
    (KANA_ROW_MAP.get(id)?.items || []).map((it) => ({ ...it, rowId: id }))
  );
  const reviewItems = (dayPlan?.reviewRows || []).flatMap((id) =>
    (KANA_ROW_MAP.get(id)?.items || []).map((it) => ({ ...it, rowId: id }))
  );
  const allItems = getAllKanaItems();
  const prioritized = [...shuffle(newItems), ...shuffle(reviewItems)];
  const kanaSource = prioritized.length >= 4 ? prioritized : shuffle(allItems);

  const questions = [];

  // 1. Single Kana IME Typing (2 questions)
  kanaSource.slice(0, 2).forEach((it, idx) => {
    questions.push({
      id: `ke-type-k-${idx}-${it.hira}`,
      type: 'ime_typing',
      typeLabel: '日语打字（写）',
      audioText: it.hira,
      prompt: `听音并用日语输入法打出读音「${it.romaji}」对应的平假名`,
      cueText: `读音 ${it.romaji} · 字源「${it.origin}」`,
      expectedAnswers: [it.hira, it.kata],
      preferredDisplay: it.hira,
      romajiFallback: it.accept,
      explanation: `「${it.romaji}」= ${it.hira} / ${it.kata}。${it.mnemonic}`,
    });
  });

  // 2. Real Word IME Typing (2 questions)
  const matchingWords = shuffle(
    KANA_CONTEXT_WORDS.filter((w) => activeRows.includes(w.rowId))
  );
  const wordPool = matchingWords.length >= 4 ? matchingWords : [...matchingWords, ...shuffle(KANA_CONTEXT_WORDS)];
  wordPool.slice(0, 2).forEach((w, idx) => {
    questions.push({
      id: `ke-type-w-${idx}-${w.kana}`,
      type: 'ime_typing',
      typeLabel: '词句打字（写）',
      audioText: w.kana,
      prompt: `听音并用日语输入法打出单词「${w.zh}（${w.kanji}）」的假名`,
      cueText: `读音提示：${w.romaji}`,
      sentence: w.sentence,
      sentenceZh: w.sentenceZh,
      expectedAnswers: [w.kana],
      preferredDisplay: w.kana,
      romajiFallback: [w.romaji.replace(/-/g, '')],
      explanation: `「${w.kana}（${w.kanji}）」读作 ${w.romaji}。例句：${w.sentence}（${w.sentenceZh}）`,
    });
  });

  // 3. Contextual Word & Sentence Reading (2 questions)
  wordPool.slice(2, 4).forEach((word, idx) => {
    const otherWords = shuffle(KANA_CONTEXT_WORDS.filter((w) => w.kana !== word.kana)).slice(0, 3);
    const opts = shuffle([word, ...otherWords]);
    questions.push({
      id: `ke-ctx-${idx}-${word.kana}`,
      type: 'context_word',
      typeLabel: '词句拼读（读）',
      audioText: word.sentence,
      prompt: `听例句并选出「${word.kana}」对应的含义与读音`,
      bigSymbol: word.kana,
      sentence: word.sentence,
      sentenceZh: word.sentenceZh,
      options: opts.map((o) => `${o.romaji} · ${o.zh}（${o.kanji}）`),
      answerIndex: opts.findIndex((o) => o.kana === word.kana),
      explanation: `「${word.kana}（${word.kanji}）」= ${word.zh}。例句：${word.sentence}（${word.sentenceZh}）`,
    });
  });

  // 4. Confusable Kana Quick-Judge (2 questions)
  shuffle(CONFUSABLE_DRILLS)
    .slice(0, 2)
    .forEach((drill) => {
      questions.push({
        id: `ke-conf-${drill.id}`,
        type: 'confusable',
        typeLabel: '易混辨析',
        audioText: drill.audio,
        prompt: drill.prompt,
        options: drill.options,
        answerIndex: drill.answerIndex,
        explanation: drill.tip,
      });
    });

  return shuffle(questions);
}

/**
 * Pool for the standalone "打字特训" mode inside the Gojuon module.
 */
export function buildTypingDrillPool(mode = 'words') {
  if (mode === 'hira') {
    return shuffle(
      KANA_ROWS.filter((r) => r.group === 'seion' || r.group === 'dakuon').flatMap((r) =>
        r.items.map((it) => ({
          id: `th-${it.hira}`,
          prompt: `输入平假名（${r.label}）`,
          display: it.romaji,
          subHint: `片假名参考：${it.kata} · ${it.mnemonic}`,
          audio: it.hira,
          expected: [it.hira],
          preferred: it.hira,
          romaji: it.accept,
        }))
      )
    );
  }
  if (mode === 'kata') {
    return shuffle(
      KANA_ROWS.filter((r) => r.group === 'seion' || r.group === 'dakuon').flatMap((r) =>
        r.items.map((it) => ({
          id: `tk-${it.kata}`,
          prompt: `看平假名「${it.hira}」，输入对应的片假名`,
          display: `${it.hira} (${it.romaji})`,
          subHint: it.mnemonic,
          audio: it.hira,
          expected: [it.kata],
          preferred: it.kata,
          romaji: it.accept,
        }))
      )
    );
  }
  if (mode === 'greetings') {
    return shuffle(
      BASIC_GREETINGS.map((g, i) => ({
        id: `tg-${i}`,
        prompt: `听读并用日语输入法打出寒暄句`,
        display: g.zh,
        subHint: `罗马音参考：${g.romaji}`,
        audio: g.jp,
        expected: [g.jp],
        preferred: g.jp,
        romaji: [g.romaji.replace(/\s+/g, '')],
      }))
    );
  }
  // default: 'words'
  return shuffle(
    KANA_CONTEXT_WORDS.map((w, i) => ({
      id: `tw-${i}`,
      prompt: `听音/看词义，用日语输入法打出假名`,
      display: `${w.zh}（${w.kanji}）`,
      subHint: `读音：${w.romaji} · 例句：${w.sentence}`,
      audio: w.kana,
      expected: [w.kana],
      preferred: w.kana,
      romaji: [w.romaji.replace(/-/g, '')],
    }))
  );
}
