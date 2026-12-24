import React, { useState, useMemo } from 'react';
import { Upload, AlertTriangle } from 'lucide-react';
import { Modal } from '../common/Modal';
import { parseBatchCards, hasMojibakeText } from '../../hooks/useSRS';

const SAMPLE_JP = `諦める, あきらめる, 放弃, 最後まで諦めないでください。
続ける, つづける, 坚持、继续, 毎日105分勉強を続けています。`;

const SAMPLE_FR = `malgré, [mal.ɡʁe], 尽管、不顾, Il est venu malgré la fatigue.
d'ailleurs, [da.jœʁ], 而且、顺便说一句, Ce livre est utile ; d'ailleurs il est court.`;

export function BatchImportModal({ open, onClose, onImport }) {
  const [lang, setLang] = useState('jp');
  const [rawText, setRawText] = useState('');

  const previewRows = useMemo(() => parseBatchCards(rawText, lang), [rawText, lang]);
  const hasGarbledInput = useMemo(() => hasMojibakeText(rawText), [rawText]);

  const handleConfirmImport = () => {
    if (previewRows.length === 0) return;
    onImport(previewRows);
    setRawText('');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="批量粘贴导入 SRS 词卡"
      subtitle="兼容 Anki 导出文本或表格数据：每行用 Tab 或英文逗号分隔（正面, 读音/音标, 背面释义, 例句）"
      maxWidth="max-w-2xl"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLang('jp')}
              className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold border ${
                lang === 'jp'
                  ? 'bg-jp text-white border-jp'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              导入为日语词卡
            </button>
            <button
              type="button"
              onClick={() => setLang('fr')}
              className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold border ${
                lang === 'fr'
                  ? 'bg-fr text-white border-fr'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              导入为法语词卡
            </button>
          </div>
          <button
            type="button"
            onClick={() => setRawText(lang === 'jp' ? SAMPLE_JP : SAMPLE_FR)}
            className="min-h-[38px] px-3 rounded-xl text-xs font-medium text-fr hover:bg-blue-50 dark:hover:bg-blue-950/50"
          >
            填入格式示例
          </button>
        </div>

        <textarea
          rows={6}
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          placeholder={`每行一条，支持逗号或 Tab 分隔：\n正面, 读音/音标, 中文释义, 例句\n\n也可直接从 Excel / Anki 导出文本复制粘贴`}
          className="w-full p-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-jp"
        />

        {hasGarbledInput && (
          <div className="rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 px-3.5 py-2.5 flex items-start gap-2 text-xs text-amber-800 dark:text-amber-200">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
            <span>
              检测到粘贴内容可能包含乱码或损坏字符（如 <code> / U+FFFD</code> 或非 UTF-8 编码），建议改用 UTF-8 编码重新导出后再导入，避免词卡显示异常。
            </span>
          </div>
        )}

        {/* Preview */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="bg-slate-50 dark:bg-slate-800/70 px-3.5 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center justify-between">
            <span>解析预览（共识别 {previewRows.length} 张有效词卡）</span>
            <span className="text-[11px] text-slate-400">支持 2～5 列自动识别</span>
          </div>
          {previewRows.length > 0 ? (
            <div className="max-h-44 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {previewRows.slice(0, 20).map((row, idx) => (
                <div key={idx} className="px-3.5 py-2 grid grid-cols-12 gap-2">
                  <div className="col-span-3 font-bold text-slate-900 dark:text-white truncate">
                    {row.front}
                  </div>
                  <div className="col-span-3 text-slate-500 truncate">{row.reading || '—'}</div>
                  <div className="col-span-3 text-slate-700 dark:text-slate-200 truncate">
                    {row.back}
                  </div>
                  <div className="col-span-3 text-slate-400 truncate">{row.example || '—'}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-4 text-center text-xs text-slate-400">
              在上方粘贴内容后，此处将实时显示解析结果
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            取消
          </button>
          <button
            type="button"
            disabled={previewRows.length === 0}
            onClick={handleConfirmImport}
            className="min-h-[44px] px-5 rounded-xl bg-jp hover:bg-jp-dark disabled:opacity-40 text-white text-sm font-semibold inline-flex items-center gap-1.5"
          >
            <Upload className="w-4 h-4" />
            <span>确认导入 {previewRows.length} 张</span>
          </button>
        </div>
      </div>
    </Modal>
  );
}
