import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Volume2,
  Loader2,
  RefreshCw,
  Settings,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Lightbulb,
} from 'lucide-react';
import { Modal } from './Modal';
import { getGeminiConfig, generateGeminiMnemonic } from '../../utils/geminiQuiz';
import { speakText } from '../../utils/audio';
import { launchGeminiWithPrompt } from '../../utils/storage';
import { getExtraUsageForCard } from '../../data/extraCardExamples';

export function GeminiMnemonicModal({
  open,
  onClose,
  card,
  onOpenGeminiSettings,
  addToast,
}) {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [quizChoice, setQuizChoice] = useState(null);

  const geminiCfg = getGeminiConfig();
  const hasKey = Boolean(geminiCfg?.apiKey);

  const runGenerate = async () => {
    if (!card) return;
    const cfg = getGeminiConfig();
    if (!cfg?.apiKey) return;
    setLoading(true);
    setErrorMsg('');
    setQuizChoice(null);
    try {
      const result = await generateGeminiMnemonic({
        apiKey: cfg.apiKey,
        model: cfg.model || 'gemini-2.5-flash',
        card,
      });
      setData(result);
    } catch (err) {
      setErrorMsg(
        `内置 Gemini 调用失败（${err?.message || '网络异常'}）。请确认 Key 有效且当前网络可访问 Google API。`
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open || !card) return;
    setData(null);
    setErrorMsg('');
    setQuizChoice(null);
    if (getGeminiConfig()?.apiKey) {
      runGenerate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, card?.id]);

  if (!open || !card) return null;

  const isJp = card.lang !== 'fr';
  const extraUsage = getExtraUsageForCard(card);

  const handlePlay = (text) => {
    const res = speakText(text, card.lang, 0.9, {
      onError: (msg) => addToast?.(msg, 'warning'),
    });
    if (!res.ok && res.reason) addToast?.(res.reason, 'warning');
  };

  const handleFallbackWeb = () => {
    const langLabel = isJp ? '日语' : '法语';
    const prompt = `我在背诵${langLabel}词卡时总是忘记这个词：「${card.front}」（读音：${
      card.reading || '无'
    }，释义：${card.back}）。请用生动有趣的谐音联想、词源拆解或日常生活对话场景帮我彻底记住它，并给我2道小测验巩固！`;
    launchGeminiWithPrompt(prompt, addToast);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="AI 谐音与场景助记"
      subtitle={`词条：「${card.front}」${card.reading ? `（${card.reading}）` : ''} · ${card.back}`}
      maxWidth="max-w-lg"
    >
      <div className="space-y-4">
        {/* Loading state */}
        {loading && (
          <div className="py-10 text-center space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-fr mx-auto" />
            <div className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              正在应用内直连 Gemini 生成谐音联想与场景对话…
            </div>
            <p className="text-xs text-slate-400">无需额外后台端口，直接调用官方 REST API</p>
          </div>
        )}

        {/* Error banner */}
        {!loading && errorMsg && (
          <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-3.5 text-xs text-amber-800 dark:text-amber-200 leading-relaxed space-y-2">
            <div>{errorMsg}</div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={runGenerate}
                className="min-h-[34px] px-3 rounded-lg bg-amber-600 text-white font-semibold inline-flex items-center gap-1"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>重试</span>
              </button>
              <button
                type="button"
                onClick={handleFallbackWeb}
                className="min-h-[34px] px-3 rounded-lg border border-amber-300 dark:border-amber-700 font-semibold inline-flex items-center gap-1"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>改用网页版 Gemini</span>
              </button>
            </div>
          </div>
        )}

        {/* No API Key configured yet: show instant local breakdown + 1-click setup */}
        {!loading && !hasKey && !data && (
          <div className="space-y-3.5">
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 p-4 space-y-2.5">
              <div className="text-xs font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4 text-amber-500" />
                <span>本地离线记忆拆解</span>
              </div>
              <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed space-y-1.5">
                {card.tip && (
                  <p>
                    <strong className="text-slate-800 dark:text-slate-100">核心规律：</strong>
                    {card.tip}
                  </p>
                )}
                {extraUsage?.usage && (
                  <p>
                    <strong className="text-slate-800 dark:text-slate-100">场景用法：</strong>
                    {extraUsage.usage}
                  </p>
                )}
                {(extraUsage?.sentence || card.example) && (
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className={isJp ? 'font-jp font-medium' : 'font-medium'}>
                      {extraUsage?.sentence || card.example}
                    </span>
                    <button
                      type="button"
                      onClick={() => handlePlay(extraUsage?.sentence || card.example)}
                      className="min-h-[32px] min-w-[32px] rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/60 p-4 space-y-2.5">
              <div className="text-xs font-bold text-fr dark:text-blue-300 inline-flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                <span>开启应用内直连 Gemini 谐音场景助记</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                只需在设置中填入免费 Google AI Studio API Key（无需搭建服务器或开放端口），即可在本页直接生成谐音梗、词源拆解、可点读情景对话与速测题。
              </p>
              <div className="flex flex-wrap gap-2">
                {onOpenGeminiSettings && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenGeminiSettings();
                    }}
                    className="min-h-[40px] px-3.5 rounded-xl bg-fr hover:bg-fr-dark text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    <span>去配置免费 Gemini Key</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleFallbackWeb}
                  className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-600 dark:text-slate-300 inline-flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>先用网页版 Gemini</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Live Gemini Generated Mnemonic Card */}
        {!loading && data && (
          <div className="space-y-3.5">
            {data.memoryHook && (
              <div className="rounded-2xl bg-gradient-to-r from-rose-50 to-blue-50 dark:from-rose-950/40 dark:to-blue-950/40 border border-slate-200/80 dark:border-slate-800 px-4 py-3 text-center">
                <div className="text-[11px] font-semibold text-slate-400">一句话秒记口诀</div>
                <div className="text-sm sm:text-base font-black text-slate-900 dark:text-white mt-0.5">
                  「{data.memoryHook}」
                </div>
              </div>
            )}

            {data.harmonic && (
              <div className="rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/50 p-3.5 space-y-1">
                <div className="text-xs font-bold text-amber-800 dark:text-amber-300">
                  🎯 谐音 / 画面联想
                </div>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {data.harmonic}
                </p>
              </div>
            )}

            {data.etymology && (
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 p-3.5 space-y-1">
                <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  🧩 词源 / 构词拆解
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {data.etymology}
                </p>
              </div>
            )}

            {Array.isArray(data.sceneDialog) && data.sceneDialog.length > 0 && (
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-3.5 space-y-2.5">
                <div className="text-xs font-bold text-fr dark:text-blue-300">
                  💬 情景对话：{data.sceneTitle || '日常生活场景'}
                </div>
                <div className="space-y-2">
                  {data.sceneDialog.map((turn, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl bg-slate-50 dark:bg-slate-950/60 p-2.5 flex items-start justify-between gap-2"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-bold text-slate-400">
                            {turn.speaker || (idx % 2 === 0 ? 'A' : 'B')}:
                          </span>
                          <span
                            lang={isJp ? 'ja' : 'fr'}
                            className={`text-xs sm:text-sm font-semibold text-slate-900 dark:text-white ${
                              isJp ? 'font-jp' : ''
                            }`}
                          >
                            {turn.line}
                          </span>
                        </div>
                        {turn.zh && (
                          <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 pl-4">
                            {turn.zh}
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handlePlay(turn.line)}
                        aria-label="朗读对话"
                        className="min-h-[32px] min-w-[32px] rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0 hover:text-jp"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Mini Interactive Check */}
            {data.miniQuiz?.question && Array.isArray(data.miniQuiz.options) && (
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 p-3.5 space-y-2.5">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                  ⚡ 即学即测：{data.miniQuiz.question}
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  {data.miniQuiz.options.map((opt, idx) => {
                    const answered = quizChoice !== null;
                    const isCorrect = idx === data.miniQuiz.answerIndex;
                    const isPicked = idx === quizChoice;
                    let cls =
                      'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200';
                    if (answered) {
                      if (isCorrect) {
                        cls =
                          'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-800 dark:text-emerald-200 font-semibold';
                      } else if (isPicked) {
                        cls =
                          'bg-rose-50 dark:bg-rose-950/50 border-jp text-jp dark:text-rose-200 font-semibold';
                      } else {
                        cls = 'bg-slate-50 dark:bg-slate-900/40 border-slate-200/50 text-slate-400';
                      }
                    }
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={answered}
                        onClick={() => setQuizChoice(idx)}
                        className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-left text-xs sm:text-sm flex items-center justify-between gap-2 ${cls}`}
                      >
                        <span>
                          {String.fromCharCode(65 + idx)}. {opt}
                        </span>
                        {answered && isCorrect && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        )}
                        {answered && isPicked && !isCorrect && (
                          <XCircle className="w-4 h-4 text-jp shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
                {quizChoice !== null && data.miniQuiz.explanation && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 pt-1">
                    {data.miniQuiz.explanation}
                  </p>
                )}
              </div>
            )}

            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={runGenerate}
                className="min-h-[42px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>换个脑洞再生成</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] px-5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold"
              >
                记住了
              </button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
