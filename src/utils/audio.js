let sharedAudioCtx = null;

function getAudioContext() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

/**
 * Play a gentle pleasant chime via Web Audio API.
 * type: 'complete' | 'reminder'
 */
export function playGentleChime(type = 'complete') {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes =
      type === 'reminder'
        ? [523.25, 659.25, 783.99] // C5 - E5 - G5
        : [523.25, 659.25, 783.99, 1046.5]; // C5 - E5 - G5 - C6

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.16);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.16 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.16 + 0.6);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.16);
      osc.stop(now + idx * 0.16 + 0.65);
    });
  } catch (err) {
    console.warn('[audio] Web Audio playback skipped:', err);
  }
}

/**
 * Speak text using browser Web Speech API (ja-JP or fr-FR).
 */
export function speakText(text, lang = 'jp', rate = 1.0) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return { ok: false, reason: '当前浏览器不支持语音合成（Web Speech API）' };
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const targetLang = lang === 'jp' ? 'ja-JP' : 'fr-FR';
    utterance.lang = targetLang;
    utterance.rate = rate;

    const voices = window.speechSynthesis.getVoices();
    if (voices && voices.length > 0) {
      const prefix = lang === 'jp' ? 'ja' : 'fr';
      const exact = voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase());
      const partial = voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
      if (exact) utterance.voice = exact;
      else if (partial) utterance.voice = partial;
    }

    window.speechSynthesis.speak(utterance);
    return { ok: true };
  } catch (err) {
    console.warn('[speech] TTS failed:', err);
    return { ok: false, reason: '语音朗读启动失败，请重试' };
  }
}
