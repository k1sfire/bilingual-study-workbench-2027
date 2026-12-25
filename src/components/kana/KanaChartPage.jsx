import React, { useState } from 'react';
import { ArrowLeft, Volume2 } from 'lucide-react';
import { KANA_ROWS, BASIC_GREETINGS } from '../../data/kanaCurriculum';
import { speakText } from '../../utils/audio';

/**
 * Pure, distraction-free standalone Gojuon reference chart page.
 * Tap any kana or greeting to play pronunciation; zero quizzes or clutter.
 */
export function KanaChartPage({ onBack, addToast }) {
  const [group, setGroup] = useState('seion'); // 'seion' | 'dakuon' | 'youon' | 'greetings'
  const [scriptMode, setScriptMode] = useState('both'); // 'both' | 'hira' | 'kata'
  const [activeKey, setActiveKey] = useState('');
  const [focusedKana, setFocusedKana] = useState(null);

  const handlePlay = (text, key, kanaObj = null) => {
    setActiveKey(key);
    if (kanaObj) setFocusedKana(kanaObj);
    const res = speakText(text, 'jp', 0.9, {
      onError: (msg) => addToast?.(msg, 'warning'),
    });
    if (!res.ok && res.reason) {
      addToast?.(res.reason, 'warning');
    }
    setTimeout(() => {
      setActiveKey((cur) => (cur === key ? '' : cur));
    }, 800);
  };

  return (
    <div className="space-y-4">
      {/* Minimal Top Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 px-4 py-3 shadow-sm flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[40px] px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>返回</span>
          </button>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-tight">
              五十音图点读表
            </h2>
            <p className="text-[11px] text-slate-400">轻点任意假名即可听标准读音</p>
          </div>
        </div>

        {group !== 'greetings' && (
          <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden text-xs font-semibold">
            {[
              { id: 'both', label: '平+片' },
              { id: 'hira', label: '平假名' },
              { id: 'kata', label: '片假名' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setScriptMode(m.id)}
                className={`min-h-[36px] px-2.5 transition-colors ${
                  scriptMode === m.id
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                    : 'bg-white dark:bg-slate-900 text-slate-500'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Category Switcher */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="grid grid-cols-4 gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          {[
            { id: 'seion', label: '清音' },
            { id: 'dakuon', label: '浊/半浊' },
            { id: 'youon', label: '拗音' },
            { id: 'greetings', label: '寒暄句' },
          ].map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setGroup(g.id)}
              className={`min-h-[38px] rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
                group === g.id
                  ? 'bg-jp text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>

        {/* Subtle Origin/Mnemonic Strip when a kana is tapped */}
        {focusedKana && group !== 'greetings' && (
          <div className="rounded-xl bg-rose-50/70 dark:bg-rose-950/40 border border-rose-200/80 dark:border-rose-900 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
            <div className="min-w-0">
              <span className="font-jp font-black text-base text-jp mr-2">
                {focusedKana.hira} / {focusedKana.kata} ({focusedKana.romaji})
              </span>
              <span className="text-slate-700 dark:text-slate-200">
                字源「{focusedKana.origin}」· {focusedKana.mnemonic}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handlePlay(focusedKana.hira, 'tip-replay')}
              aria-label="再听一次"
              className="w-8 h-8 rounded-lg bg-jp text-white inline-flex items-center justify-center shrink-0"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Chart Body */}
        {group === 'greetings' ? (
          <div className="space-y-2">
            {BASIC_GREETINGS.map((g, idx) => {
              const key = `cg-${idx}`;
              const playing = activeKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handlePlay(g.jp, key)}
                  className={`w-full p-3 rounded-xl border text-left flex items-center justify-between gap-3 transition-all ${
                    playing
                      ? 'bg-rose-50 dark:bg-rose-950/50 border-jp'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-jp/50'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-jp text-base font-bold text-slate-900 dark:text-white">
                      {g.jp}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      <span className="font-mono text-[11px] mr-2">{g.romaji}</span>
                      <span>{g.zh}</span>
                    </div>
                  </div>
                  <Volume2 className="w-4 h-4 text-jp shrink-0" />
                </button>
              );
            })}
          </div>
        ) : (
          <div className="space-y-3">
            {KANA_ROWS.filter((r) => r.group === group).map((row) => (
              <div key={row.id} className="space-y-1.5">
                <div className="text-[11px] font-bold text-slate-400 flex items-center justify-between">
                  <span>{row.label}</span>
                  <span>{row.subtitle}</span>
                </div>
                <div
                  className={`grid gap-1.5 ${
                    group === 'youon' ? 'grid-cols-3 sm:grid-cols-5' : 'grid-cols-5'
                  }`}
                >
                  {row.items.map((it) => {
                    const key = `k-${it.hira}`;
                    const playing = activeKey === key;
                    return (
                      <button
                        key={it.hira}
                        type="button"
                        onClick={() => handlePlay(it.hira, key, it)}
                        className={`h-14 sm:h-16 rounded-xl border flex flex-col items-center justify-center transition-all active:scale-95 ${
                          playing
                            ? 'bg-jp text-white border-jp shadow-sm'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-jp/60 text-slate-900 dark:text-white'
                        }`}
                      >
                        <div className="font-jp leading-none flex items-baseline gap-1">
                          {scriptMode !== 'kata' && (
                            <span className="text-lg sm:text-xl font-bold">{it.hira}</span>
                          )}
                          {scriptMode !== 'hira' && (
                            <span
                              className={
                                scriptMode === 'kata'
                                  ? 'text-lg sm:text-xl font-bold'
                                  : `text-xs ${playing ? 'text-rose-100' : 'text-slate-400'}`
                              }
                            >
                              {it.kata}
                            </span>
                          )}
                        </div>
                        <span
                          className={`text-[10px] font-mono mt-1 ${
                            playing ? 'text-rose-100' : 'text-slate-400'
                          }`}
                        >
                          {it.romaji}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
