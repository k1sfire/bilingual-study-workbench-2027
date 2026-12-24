import React, { useState } from 'react';
import { Modal } from '../common/Modal';

export function AddCardModal({ open, onClose, onAddCard }) {
  const [lang, setLang] = useState('jp');
  const [front, setFront] = useState('');
  const [reading, setReading] = useState('');
  const [pos, setPos] = useState('');
  const [back, setBack] = useState('');
  const [example, setExample] = useState('');
  const [exampleZh, setExampleZh] = useState('');
  const [tip, setTip] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!front.trim() || !back.trim()) return;
    onAddCard({
      lang,
      front,
      reading,
      pos: pos || (lang === 'jp' ? '日语词条' : '法语词条'),
      back,
      example,
      exampleZh,
      tip,
    });
    setFront('');
    setReading('');
    setPos('');
    setBack('');
    setExample('');
    setExampleZh('');
    setTip('');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="手动新增 SRS 词卡"
      subtitle="新增后立即加入内置间隔重复（SM-2）复习队列"
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setLang('jp')}
            className={`min-h-[44px] flex-1 rounded-xl text-sm font-semibold border transition-colors ${
              lang === 'jp'
                ? 'bg-jp text-white border-jp'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            日语 (JP)
          </button>
          <button
            type="button"
            onClick={() => setLang('fr')}
            className={`min-h-[44px] flex-1 rounded-xl text-sm font-semibold border transition-colors ${
              lang === 'fr'
                ? 'bg-fr text-white border-fr'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            法语 (FR)
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              外语词条 *
            </label>
            <input
              type="text"
              value={front}
              onChange={(e) => setFront(e.target.value)}
              placeholder={lang === 'jp' ? '如：諦める' : '如：malgré'}
              required
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-jp"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              {lang === 'jp' ? '假名读音' : '音标 / 读音'}
            </label>
            <input
              type="text"
              value={reading}
              onChange={(e) => setReading(e.target.value)}
              placeholder={lang === 'jp' ? '如：あきらめる' : '如：[mal.ɡʁe]'}
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-jp"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              中文释义 *
            </label>
            <input
              type="text"
              value={back}
              onChange={(e) => setBack(e.target.value)}
              placeholder={lang === 'jp' ? '如：放弃、死心' : '如：尽管、不顾'}
              required
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-jp"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              词性 / 标签
            </label>
            <input
              type="text"
              value={pos}
              onChange={(e) => setPos(e.target.value)}
              placeholder={lang === 'jp' ? '如：二类动词 (N3)' : '如：介词 (B1)'}
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-jp"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            双语例句（外语）
          </label>
          <input
            type="text"
            value={example}
            onChange={(e) => setExample(e.target.value)}
            placeholder={lang === 'jp' ? '例：最後まで諦めないでください。' : '例：Il est sorti malgré la pluie.'}
            className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-jp"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            例句中文翻译
          </label>
          <input
            type="text"
            value={exampleZh}
            onChange={(e) => setExampleZh(e.target.value)}
            placeholder="例句对应的中文意思"
            className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-jp"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            语法 / 动词变形提示
          </label>
          <input
            type="text"
            value={tip}
            onChange={(e) => setTip(e.target.value)}
            placeholder="如：て形：諦めて ｜ ない形：諦めない"
            className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-jp"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            取消
          </button>
          <button
            type="submit"
            className={`min-h-[44px] px-5 rounded-xl text-white text-sm font-semibold ${
              lang === 'fr' ? 'bg-fr hover:bg-fr-dark' : 'bg-jp hover:bg-jp-dark'
            }`}
          >
            保存词卡
          </button>
        </div>
      </form>
    </Modal>
  );
}
