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

/**
 * Call Gemini REST API directly from the browser to generate structured multiple-choice quiz questions.
 */
export async function generateGeminiQuizQuestions({
  apiKey,
  model = 'gemini-2.5-flash',
  contextTitle = '双语课后巩固',
  lang = 'both',
  count = 5,
  recentWords = [],
}) {
  const key = String(apiKey || '').trim();
  if (!key) {
    throw new Error('尚未配置 Gemini API Key');
  }

  const scopeDesc =
    lang === 'jp'
      ? `请出 ${count} 道日语 JLPT N5-N4 核心语法、动词变形或高频词辨析单选题（lang 字段均为 "jp"）。`
      : lang === 'fr'
      ? `请出 ${count} 道法语 A1-B1 动词变位、复合过去时/未完成过去时对比或 RFI 高频表达单选题（lang 字段均为 "fr"）。`
      : `请出 ${count} 道双语热身单选题：包含 3 道日语 N5-N4 词汇/变形题（lang="jp"）和 2 道法语 A1-A2 动词变位/语法题（lang="fr"）。`;

  const wordsHint =
    recentWords.length > 0
      ? `\n可优先结合用户刚刚复习的词条出题：${recentWords.slice(0, 8).join('、')}。`
      : '';

  const prompt = `你是专业且严谨的日语 N2 + 法语 B1 双语备考老师。当前学习场景：「${contextTitle}」。
${scopeDesc}${wordsHint}

严格输出纯 JSON 数组（不要加 markdown 代码块或多余解释），每项格式如下：
[
  {
    "lang": "jp" 或 "fr",
    "category": "词汇" | "语法" | "动词变形" | "听力" | "阅读",
    "question": "清晰的中文题干与外语句子",
    "options": ["选项A内容", "选项B内容", "选项C内容", "选项D内容"],
    "answerIndex": 0到3的整数,
    "explanation": "简洁明了的中文错因与考点解析"
  }
]`;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(key)}`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7,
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
  const list = JSON.parse(cleaned);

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
      explanation: String(q.explanation || '请结合语境与动词变形规律巩固。').trim(),
      source: 'gemini',
    }));
}
