let sharedAudioCtx = null;
let activeTtsAudio = null;
let activeWatchdogTimer = null;

// Pre-warm system speech synthesis voices where supported
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  try {
    window.speechSynthesis.getVoices();
  } catch {
    // ignore
  }
}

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

export function stopSpeaking() {
  if (activeWatchdogTimer) {
    clearTimeout(activeWatchdogTimer);
    activeWatchdogTimer = null;
  }
  if (activeTtsAudio) {
    try {
      activeTtsAudio.pause();
      activeTtsAudio.src = '';
    } catch {
      // ignore
    }
    activeTtsAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

/**
 * Build online HTML5 Audio TTS URLs with China-accessible primary + global fallback.
 * Works inside Android WebView / Capacitor / WeChat where Web Speech API is missing.
 */
function buildOnlineTtsUrls(text, lang) {
  const encoded = encodeURIComponent(text);
  const youdaoLang = lang === 'jp' ? 'jap' : 'fr';
  const googleLang = lang === 'jp' ? 'ja' : 'fr';
  return [
    `https://dict.youdao.com/dictvoice?audio=${encoded}&le=${youdaoLang}`,
    `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${googleLang}&q=${encoded}`,
  ];
}

function playOnlineAudioTTS(text, lang = 'jp', rate = 1.0, onError) {
  if (typeof Audio === 'undefined') {
    onError?.('当前环境不支持音频播放');
    return { ok: false, reason: '当前环境不支持音频播放' };
  }

  const urls = buildOnlineTtsUrls(text, lang);
  let idx = 0;

  const tryPlay = () => {
    if (idx >= urls.length) {
      activeTtsAudio = null;
      onError?.('发音加载失败，请检查网络连接后重试');
      return;
    }

    const audio = new Audio();
    activeTtsAudio = audio;
    audio.preload = 'auto';
    audio.referrerPolicy = 'no-referrer';
    try {
      audio.playbackRate = rate;
      if ('preservesPitch' in audio) audio.preservesPitch = true;
    } catch {
      // ignore
    }

    let handled = false;
    const handleFailure = () => {
      if (handled || activeTtsAudio !== audio) return;
      handled = true;
      idx += 1;
      tryPlay();
    };

    audio.onerror = handleFailure;
    audio.onended = () => {
      if (activeTtsAudio === audio) {
        activeTtsAudio = null;
      }
    };
    audio.onloadedmetadata = () => {
      try {
        audio.playbackRate = rate;
      } catch {
        // ignore
      }
    };

    audio.src = urls[idx];
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        handleFailure();
      });
    }
  };

  tryPlay();
  return { ok: true, engine: 'online-audio' };
}

/**
 * Speak Japanese or French text reliably across Desktop, iOS Safari, and Android WebView/Capacitor.
 * Tier 1: Native Web Speech API (when genuinely available with voices)
 * Tier 2: Online HTML5 Audio TTS (Youdao DictVoice primary -> Google Translate TTS fallback)
 */
export function speakText(text, lang = 'jp', rate = 1.0, options = {}) {
  const cleanText = String(text || '').trim();
  if (!cleanText) {
    return { ok: false, reason: '无可朗读内容' };
  }

  stopSpeaking();

  const onError = typeof options === 'function' ? options : options?.onError;
  const hasSpeech =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance === 'function';

  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  const isAndroid = /Android/i.test(ua);
  const isCapacitorWebView =
    typeof window !== 'undefined' && Boolean(window.Capacitor?.isNativePlatform?.());

  const prefix = lang === 'jp' ? 'ja' : 'fr';
  const targetLang = lang === 'jp' ? 'ja-JP' : 'fr-FR';

  let voices = [];
  if (hasSpeech) {
    try {
      voices = window.speechSynthesis.getVoices() || [];
    } catch {
      voices = [];
    }
  }

  const exactVoice = voices.find((v) => v.lang?.toLowerCase() === targetLang.toLowerCase());
  const partialVoice = voices.find((v) => v.lang?.toLowerCase().startsWith(prefix));
  const matchedVoice = exactVoice || partialVoice || null;

  // Android WebView & Capacitor frequently lack Web Speech API or matching JP/FR system TTS voices.
  // Use online HTML5 <audio> TTS directly inside the click gesture so it plays reliably on mobile.
  const shouldUseOnlineDirectly =
    !hasSpeech ||
    isCapacitorWebView ||
    (isAndroid && !matchedVoice);

  if (shouldUseOnlineDirectly) {
    return playOnlineAudioTTS(cleanText, lang, rate, onError);
  }

  try {
    const utterance = new window.SpeechSynthesisUtterance(cleanText);
    utterance.lang = targetLang;
    utterance.rate = rate;
    if (matchedVoice) utterance.voice = matchedVoice;

    let startedOrFinished = false;
    const fallbackToAudio = () => {
      if (startedOrFinished) return;
      startedOrFinished = true;
      if (activeWatchdogTimer) {
        clearTimeout(activeWatchdogTimer);
        activeWatchdogTimer = null;
      }
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
      playOnlineAudioTTS(cleanText, lang, rate, onError);
    };

    utterance.onstart = () => {
      startedOrFinished = true;
      if (activeWatchdogTimer) {
        clearTimeout(activeWatchdogTimer);
        activeWatchdogTimer = null;
      }
    };
    utterance.onend = () => {
      startedOrFinished = true;
      if (activeWatchdogTimer) {
        clearTimeout(activeWatchdogTimer);
        activeWatchdogTimer = null;
      }
    };
    utterance.onerror = () => {
      fallbackToAudio();
    };

    window.speechSynthesis.speak(utterance);

    // Watchdog: if system speechSynthesis silently hangs (>1.2s without starting), fall back to online audio
    activeWatchdogTimer = setTimeout(() => {
      if (!startedOrFinished && !window.speechSynthesis.speaking) {
        fallbackToAudio();
      }
    }, 1200);

    return { ok: true, engine: 'web-speech' };
  } catch (err) {
    console.warn('[speech] Web Speech failed, falling back to online audio:', err);
    return playOnlineAudioTTS(cleanText, lang, rate, onError);
  }
}
