import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';

const CATEGORIES = ['词汇', '语法', '动词变形', '听力', '阅读'];

export function MistakeModal({ open, onClose, initialData, onSave }) {
  const [lang, setLang] = useState('jp');
  const [category, setCategory] = useState('语法');
  const [sentence, setSentence] = useState('');
  const [analysis, setAnalysis] = useState('');
  const [status, setStatus] = useState('pending');

  useEffect(() => {
    if (initialData) {
      setLang(initialData.lang || 'jp');
      setCategory(initialData.category || '语法');
      setSentence(initialData.sentence || '');
      setAnalysis(initialData.analysis || '');
      setStatus(initialData.status || 'pending');
    } else {
      setLang('jp');
      setCategory('语法');
      setSentence('');
      setAnalysis('');
      setStatus('pending');
    }
  }, [initialData, open]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!sentence.trim() || !analysis.trim()) return;
    onSave({ lang, category, sentence, analysis, status });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initialData ? '编辑错题记录' : '录入新错题'}
      subtitle="录入后支持一键转为内置 SRS 词卡，或让 Gemini 针对该考点举一反三出题"
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setLang('jp')}
            className={`min-h-[44px] flex-1 rounded-xl text-sm font-semibold border ${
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
            className={`min-h-[44px] flex-1 rounded-xl text-sm font-semibold border ${
              lang === 'fr'
                ? 'bg-fr text-white border-fr'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            法语 (FR)
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              分类标签
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              掌握状态
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            >
              <option value="pending">待复习</option>
              <option value="mastered">已掌握</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            原句或错题 *
          </label>
          <textarea
            rows={3}
            value={sentence}
            onChange={(e) => setSentence(e.target.value)}
            placeholder="例如：× 错误表达 → ○ 正确表达，或摘录听力/阅读错题原句"
            required
            className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-jp"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            正确解析 *
          </label>
          <textarea
            rows={4}
            value={analysis}
            onChange={(e) => setAnalysis(e.target.value)}
            placeholder="写下错因、语法规则对比或正确变形逻辑…"
            required
            className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-jp"
          />
        </div>

        <div className="flex justify-end gap-2">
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
            保存错题
          </button>
        </div>
      </form>
    </Modal>
  );
}
