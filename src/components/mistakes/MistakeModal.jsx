import React, { useState } from 'react';
import { Modal } from '../common/Modal';

const CATEGORIES = ['语法', '词汇', '动词变形', '听力', '阅读'];

export function MistakeModal({ open, onClose, onSave }) {
  const [lang, setLang] = useState('jp');
  const [category, setCategory] = useState('语法');
  const [sentence, setSentence] = useState('');
  const [analysis, setAnalysis] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!sentence.trim() || !analysis.trim()) return;
    onSave({ lang, category, sentence, analysis, status: 'pending' });
    setSentence('');
    setAnalysis('');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="记一条错题"
      subtitle="录入后支持一键转为内置 SRS 词卡"
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setLang('jp')}
            className={`min-h-[42px] flex-1 rounded-xl text-sm font-semibold border ${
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
            className={`min-h-[42px] flex-1 rounded-xl text-sm font-semibold border ${
              lang === 'fr'
                ? 'bg-fr text-white border-fr'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            法语 (FR)
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold border transition-colors ${
                category === c
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <textarea
          rows={2}
          value={sentence}
          onChange={(e) => setSentence(e.target.value)}
          placeholder="原句或错题（如：× 错句 → ○ 正句）"
          required
          className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-jp"
        />

        <textarea
          rows={3}
          value={analysis}
          onChange={(e) => setAnalysis(e.target.value)}
          placeholder="正确解析或错因备忘…"
          required
          className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-jp"
        />

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            取消
          </button>
          <button
            type="submit"
            className={`min-h-[42px] px-5 rounded-xl text-white text-sm font-semibold ${
              lang === 'fr' ? 'bg-fr hover:bg-fr-dark' : 'bg-jp hover:bg-jp-dark'
            }`}
          >
            保存
          </button>
        </div>
      </form>
    </Modal>
  );
}
