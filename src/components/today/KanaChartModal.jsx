import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { Modal } from '../common/Modal';
import { speakText } from '../../utils/audio';

const SEION_ROWS = [
  { row: 'あ行', cells: [['あ', 'ア', 'a'], ['い', 'イ', 'i'], ['う', 'ウ', 'u'], ['え', 'エ', 'e'], ['お', 'オ', 'o']] },
  { row: 'か行', cells: [['か', 'カ', 'ka'], ['き', 'キ', 'ki'], ['く', 'ク', 'ku'], ['け', 'ケ', 'ke'], ['こ', 'コ', 'ko']] },
  { row: 'さ行', cells: [['さ', 'サ', 'sa'], ['し', 'シ', 'shi'], ['す', 'ス', 'su'], ['せ', 'セ', 'se'], ['そ', 'ソ', 'so']] },
  { row: 'た行', cells: [['た', 'タ', 'ta'], ['ち', 'チ', 'chi'], ['つ', 'ツ', 'tsu'], ['て', 'テ', 'te'], ['と', 'ト', 'to']] },
  { row: 'な行', cells: [['な', 'ナ', 'na'], ['に', 'ニ', 'ni'], ['ぬ', 'ヌ', 'nu'], ['ね', 'ネ', 'ne'], ['の', 'ノ', 'no']] },
  { row: 'は行', cells: [['は', 'ハ', 'ha'], ['ひ', 'ヒ', 'hi'], ['ふ', 'フ', 'fu'], ['へ', 'ヘ', 'he'], ['ほ', 'ホ', 'ho']] },
  { row: 'ま行', cells: [['ま', 'マ', 'ma'], ['み', 'ミ', 'mi'], ['む', 'ム', 'mu'], ['め', 'メ', 'me'], ['も', 'モ', 'mo']] },
  { row: 'や行', cells: [['や', 'ヤ', 'ya'], null, ['ゆ', 'ユ', 'yu'], null, ['よ', 'ヨ', 'yo']] },
  { row: 'ら行', cells: [['ら', 'ラ', 'ra'], ['り', 'リ', 'ri'], ['る', 'ル', 'ru'], ['れ', 'レ', 're'], ['ろ', 'ロ', 'ro']] },
  { row: 'わ行', cells: [['わ', 'ワ', 'wa'], null, null, null, ['を', 'ヲ', 'o']] },
  { row: '拨音', cells: [['ん', 'ン', 'n'], null, null, null, null] },
];

const DAKUON_ROWS = [
  { row: 'が行', cells: [['が', 'ガ', 'ga'], ['ぎ', 'ギ', 'gi'], ['ぐ', 'グ', 'gu'], ['げ', 'ゲ', 'ge'], ['ご', 'ゴ', 'go']] },
  { row: 'ざ行', cells: [['ざ', 'ザ', 'za'], ['じ', 'ジ', 'ji'], ['ず', 'ズ', 'zu'], ['ぜ', 'ゼ', 'ze'], ['ぞ', 'ゾ', 'zo']] },
  { row: 'だ行', cells: [['だ', 'ダ', 'da'], ['ぢ', 'ヂ', 'ji'], ['づ', 'ヅ', 'zu'], ['で', 'デ', 'de'], ['ど', 'ド', 'do']] },
  { row: 'ば行', cells: [['ば', 'バ', 'ba'], ['び', 'ビ', 'bi'], ['ぶ', 'ブ', 'bu'], ['べ', 'ベ', 'be'], ['ぼ', 'ボ', 'bo']] },
  { row: 'ぱ行', cells: [['ぱ', 'パ', 'pa'], ['ぴ', 'ピ', 'pi'], ['ぷ', 'プ', 'pu'], ['ぺ', 'ペ', 'pe'], ['ぽ', 'ポ', 'po']] },
];

const GREETINGS = [
  { jp: 'おはようございます', romaji: 'ohayou gozaimasu', zh: '早上好（礼貌）' },
  { jp: 'こんにちは', romaji: 'konnichiwa', zh: '你好（白天）' },
  { jp: 'こんばんは', romaji: 'konbanwa', zh: '晚上好' },
  { jp: 'ありがとうございます', romaji: 'arigatou gozaimasu', zh: '非常感谢' },
  { jp: 'すみません', romaji: 'sumimasen', zh: '不好意思 / 劳驾 / 对不起' },
  { jp: 'はじめまして', romaji: 'hajimemashite', zh: '初次见面' },
  { jp: 'よろしくお願いします', romaji: 'yoroshiku onegaishimasu', zh: '请多多关照' },
  { jp: 'おやすみなさい', romaji: 'oyasuminasai', zh: '晚安' },
  { jp: 'いただきます', romaji: 'itadakimasu', zh: '我开动了（餐前）' },
  { jp: 'ごちそうさまでした', romaji: 'gochisousama deshita', zh: '多谢款待（餐后）' },
];

export function KanaChartModal({ open, onClose, addToast }) {
  const [tab, setTab] = useState('seion'); // 'seion' | 'dakuon' | 'greetings'
  const [scriptMode, setScriptMode] = useState('both'); // 'both' | 'hira' | 'kata'
  const [activeKey, setActiveKey] = useState('');

  const handlePlay = (text, key) => {
    setActiveKey(key);
    const res = speakText(text, 'jp', 0.9, {
      onError: (msg) => addToast?.(msg, 'warning'),
    });
    if (!res.ok && res.reason) {
      addToast?.(res.reason, 'warning');
    }
    setTimeout(() => {
      setActiveKey((cur) => (cur === key ? '' : cur));
    }, 900);
  };

  const rows = tab === 'dakuon' ? DAKUON_ROWS : SEION_ROWS;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="五十音图与基础寒暄点读表"
      subtitle="Q1 第一阶段专项 · 点击任意假名或寒暄句即可发声跟读"
      maxWidth="max-w-2xl"
    >
      <div className="space-y-4">
        {/* Top Mode Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
            {[
              { id: 'seion', label: '清音（46音）' },
              { id: 'dakuon', label: '浊音 / 半浊音' },
              { id: 'greetings', label: '基础寒暄 10 句' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors ${
                  tab === item.id
                    ? 'bg-jp text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {tab !== 'greetings' && (
            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden text-[11px] font-semibold">
              {[
                { id: 'both', label: '平+片' },
                { id: 'hira', label: '仅平假名' },
                { id: 'kata', label: '仅片假名' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setScriptMode(m.id)}
                  className={`px-2.5 py-1.5 transition-colors ${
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

        {/* Kana Grid */}
        {tab !== 'greetings' ? (
          <div className="space-y-1.5">
            {rows.map((r) => (
              <div key={r.row} className="grid grid-cols-6 gap-1.5 items-center">
                <div className="text-[11px] font-bold text-slate-400 text-center">{r.row}</div>
                {r.cells.map((cell, idx) => {
                  if (!cell) {
                    return <div key={idx} className="h-14 rounded-xl bg-slate-50/50 dark:bg-slate-900/30" />;
                  }
                  const [hira, kata, roma] = cell;
                  const key = `${r.row}-${idx}`;
                  const isPlaying = activeKey === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handlePlay(hira, key)}
                      className={`h-14 rounded-xl border flex flex-col items-center justify-center transition-all active:scale-95 ${
                        isPlaying
                          ? 'bg-jp text-white border-jp shadow-sm'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-jp/60 text-slate-900 dark:text-white'
                      }`}
                    >
                      <div className="font-jp leading-none flex items-baseline gap-1">
                        {scriptMode !== 'kata' && (
                          <span className="text-base sm:text-lg font-bold">{hira}</span>
                        )}
                        {scriptMode !== 'hira' && (
                          <span
                            className={
                              scriptMode === 'kata'
                                ? 'text-base sm:text-lg font-bold'
                                : `text-xs ${isPlaying ? 'text-rose-100' : 'text-slate-400'}`
                            }
                          >
                            {kata}
                          </span>
                        )}
                      </div>
                      <span
                        className={`text-[10px] font-mono mt-1 ${
                          isPlaying ? 'text-rose-100' : 'text-slate-400'
                        }`}
                      >
                        {roma}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        ) : (
          /* Essential Greetings List */
          <div className="space-y-2">
            {GREETINGS.map((g, idx) => {
              const key = `greet-${idx}`;
              const isPlaying = activeKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handlePlay(g.jp, key)}
                  className={`w-full p-3 rounded-xl border text-left flex items-center justify-between gap-3 transition-all ${
                    isPlaying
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
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                      isPlaying
                        ? 'bg-jp text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Volume2 className="w-4 h-4" />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </Modal>
  );
}
