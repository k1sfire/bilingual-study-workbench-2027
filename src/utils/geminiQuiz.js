import { safeGetStorage, safeSetStorage } from './storage';

const GEMINI_CFG_KEY = 'bilingual_workbench_2027_gemini_cfg_v1';

export function getGeminiConfig() {
  return safeGetStorage(GEMINI_CFG_KEY, {
    apiKey: '',
    model: 'gemini-2.5-flash',
  });
}

export function saveGeminiConfig(cfg) {
  return safeSetStorage(GEMINI_CFG_KEY, {
    apiKey: String(cfg?.apiKey || '').trim(),
    model: String(cfg?.model || 'gemini-2.5-flash').trim() || 'gemini-2.5-flash',
  });
}

async function callGeminiJson({ apiKey, model = 'gemini-2.5-flash', prompt, temperature = 0.7 }) {
  const key = String(apiKey || '').trim();
  if (!key) {
    throw new Error('尚未配置 Gemini API Key');
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(key)}`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    let msg = `HTTP ${res.status}`;
    try {
      const parsed = JSON.parse(errText);
      if (parsed?.error?.message) msg = `${msg}: ${parsed.error.message}`;
    } catch {
      if (errText) msg = `${msg}: ${errText.slice(0, 120)}`;
    }
    throw new Error(msg);
  }

  const data = await res.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  return JSON.parse(cleaned);
}

/**
 * Call Gemini REST API directly from the browser to generate structured multiple-choice quiz questions.
 * Supports normal stage quizzes AND targeted mistake-book "举一反三" drills.
 */
export async function generateGeminiQuizQuestions({
  apiKey,
  model = 'gemini-2.5-flash',
  contextTitle = '双语课后巩固',
  lang = 'both',
  count = 5,
  recentWords = [],
  stageId = '',
  mistake = null,
}) {
  let scopeDesc = '';

  if (mistake) {
    const langLabel = mistake.lang === 'fr' ? '法语' : '日语';
    scopeDesc = `用户记录了以下【${langLabel} · ${mistake.category}】错题：
原句/错题：${mistake.sentence}
正确解析：${mistake.analysis}
请专门针对该易错考点，举一反三出 ${count} 道不同生活场景的单选题（lang 字段均为 "${mistake.lang}"），帮助用户彻底攻克该盲区。`;
  } else if (stageId === 'q1-1' && lang !== 'fr') {
    scopeDesc =
      lang === 'jp'
        ? `用户当前处于第一阶段（五十音图平片假名/浊音/拗音与基础寒暄发音），请出 ${count} 道五十音辨析与日常基础寒暄单选题（lang="jp"，不要出超纲的 N4/N3 语法）。`
        : `请出 ${count} 道双语热身单选题：包含 3 道日语五十音图/基础寒暄辨析题（lang="jp"）和 2 道法语 A1-A2 动词变位/过去时态题（lang="fr"）。`;
  } else {
    scopeDesc =
      lang === 'jp'
        ? `请出 ${count} 道日语 JLPT 阶段核心语法、动词变形或高频词辨析单选题（lang 字段均为 "jp"）。`
        : lang === 'fr'
        ? `请出 ${count} 道法语 A1-B1 动词变位、复合过去时/未完成过去时对比或 RFI 高频表达单选题（lang 字段均为 "fr"）。`
        : `请出 ${count} 道双语热身单选题：包含 3 道日语 N5-N4 词汇/变形题（lang="jp"）和 2 道法语 A1-A2 动词变位/语法题（lang="fr"）。`;
  }

  const wordsHint =
    !mistake && recentWords.length > 0
      ? `\n可优先结合用户刚刚复习的词条出题：${recentWords.slice(0, 8).join('、')}。`
      : '';

  const prompt = `你是专业且严谨的日语 N2 + 法语 B1 双语备考老师。当前学习场景：「${contextTitle}」。
${scopeDesc}${wordsHint}

严格输出纯 JSON 数组（不要加 markdown 代码块或多余解释），每项格式如下：
[
  {
    "lang": "jp" 或 "fr",
    "category": "五十音图" | "基础寒暄" | "词汇" | "语法" | "动词变形" | "听力" | "阅读",
    "question": "清晰的中文题干与外语句子",
    "options": ["选项A内容", "选项B内容", "选项C内容", "选项D内容"],
    "answerIndex": 0到3的整数,
    "explanation": "简洁明了的中文错因与考点解析"
  }
]`;

  const list = await callGeminiJson({ apiKey, model, prompt, temperature: 0.7 });

  if (!Array.isArray(list) || list.length === 0) {
    throw new Error('Gemini 返回题目格式异常');
  }

  return list
    .filter(
      (q) =>
        q &&
        typeof q.question === 'string' &&
        Array.isArray(q.options) &&
        q.options.length >= 2 &&
        typeof q.answerIndex === 'number'
    )
    .map((q, idx) => ({
      id: `gem-${Date.now()}-${idx}`,
      lang: q.lang === 'fr' ? 'fr' : 'jp',
      category: q.category || '语法',
      question: q.question.trim(),
      options: q.options.map((o) => String(o).trim()),
      answerIndex: Math.min(q.options.length - 1, Math.max(0, Math.floor(q.answerIndex))),
      explanation: String(q.explanation || '请结合语境与变形规律巩固。').trim(),
      source: 'gemini',
    }));
}

/**
 * Call Gemini REST API directly from the browser for in-app "AI 谐音场景记词".
 */
export async function generateGeminiMnemonic({
  apiKey,
  model = 'gemini-2.5-flash',
  card,
}) {
  if (!card) throw new Error('缺少词卡信息');
  const isJp = card.lang !== 'fr';
  const langLabel = isJp ? '日语' : '法语';

  const prompt = `你是超会讲记忆法的${langLabel}名师。学生背词卡时总是记不住下面这个词：
词条：${card.front}
读音/音标：${card.reading || '无'}
词性：${card.pos || '无'}
中文释义：${card.back}
已有提示：${card.tip || '无'}

请帮学生生成一套“谐音联想 + 词源拆解 + 真实生活对话场景 + 1道速测题”的立体助记卡片。
严格输出纯 JSON 对象（不要加 markdown 代码块），格式如下：
{
  "harmonic": "生动好记的中文谐音或画面联想（2-3句话，有趣且不离谱）",
  "etymology": "词源、汉字构成或词根/变位规律拆解（简洁准确）",
  "memoryHook": "一句不超过20字的顺口溜秒记口诀",
  "sceneTitle": "生活场景小标题（如：便利店结账 / 巴黎咖啡馆）",
  "sceneDialog": [
    { "speaker": "A", "line": "地道${langLabel}短句（尽量用上该词）", "zh": "中文翻译" },
    { "speaker": "B", "line": "自然回复的${langLabel}短句", "zh": "中文翻译" }
  ],
  "miniQuiz": {
    "question": "围绕该词用法的1道中文题干单选题",
    "options": ["选项A", "选项B", "选项C", "选项D"],
    "answerIndex": 0,
    "explanation": "一句话解析"
  }
}`;

  const parsed = await callGeminiJson({ apiKey, model, prompt, temperature: 0.85 });
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Gemini 助记数据格式异常');
  }
  return parsed;
}
