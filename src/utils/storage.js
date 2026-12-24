export function safeGetStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null || raw === undefined) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`[storage] Failed to read key "${key}":`, err);
    return fallback;
  }
}

export function safeSetStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.warn(`[storage] Failed to write key "${key}":`, err);
    return false;
  }
}

export function formatDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayKey() {
  return formatDateKey(new Date());
}

export function daysUntil(targetDateStr) {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const parts = String(targetDateStr || '2027-12-05').split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return 0;
  const targetStart = new Date(parts[0], parts[1] - 1, parts[2]).getTime();
  return Math.max(0, Math.ceil((targetStart - todayStart) / 86400000));
}

export function generateId(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export async function copyTextToClipboard(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fallback below
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    ta.style.top = '-9999px';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export async function launchGeminiWithPrompt(promptText, addToast) {
  const copied = await copyTextToClipboard(promptText);
  if (addToast) {
    addToast(
      copied
        ? '已复制专属 Prompt，正在打开 Gemini，直接粘贴即可提问！'
        : '正在打开 Gemini（如未自动复制，请手动复制指令）',
      'success'
    );
  }
  window.open('https://gemini.google.com/', '_blank', 'noopener,noreferrer');
  return copied;
}
