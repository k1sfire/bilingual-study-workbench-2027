export const INITIAL_MISTAKE_TS = 1735000000000;

export const INITIAL_MISTAKES = [
  {
    id: 'mis-jp-1',
    lang: 'jp',
    category: '动词变形',
    sentence: '× 昨日、図書館へいいて本を読みました。 → ○ 昨日、図書館へ行って（いって）本を読みました。',
    analysis:
      '「行く（いく）」虽然以「く」结尾，但它是日语一类动词中唯一的促音便特例：て形/た形不是「いいて/いいた」，而是「行って（いって）/ 行った（いった）」。其他く结尾的一类动词如「書く→書いて」「聞く→聞いて」仍遵循い音便。',
    status: 'pending',
    convertedToCard: false,
    updatedAt: INITIAL_MISTAKE_TS,
  },
  {
    id: 'mis-fr-1',
    lang: 'fr',
    category: '语法',
    sentence: '× Hier, il a fait beau quand je suis sorti. → ○ Hier, il faisait beau quand je suis sorti.',
    analysis:
      '描述过去某事件发生时的天气、背景状态或持续场景时，必须使用未完成过去时（Imparfait：il faisait beau）；而突然发生或已完结的主体动作（出门）用复合过去时（Passé Composé：je suis sorti）。',
    status: 'pending',
    convertedToCard: false,
    updatedAt: INITIAL_MISTAKE_TS,
  },
];
