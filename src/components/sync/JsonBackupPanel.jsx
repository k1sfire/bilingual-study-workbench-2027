import React, { useRef } from 'react';
import { FileJson, Download, Upload } from 'lucide-react';
import { isValidSyncPayload } from '../../utils/mergeData';
import { getTodayKey } from '../../utils/storage';

export function JsonBackupPanel({ state, onPreviewImport, addToast }) {
  const fileInputRef = useRef(null);

  const handleExportJson = () => {
    try {
      const json = JSON.stringify(state, null, 2);
      const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `2027-bilingual-workbench-backup-${getTodayKey()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      addToast('已导出全量 JSON 备份文件！', 'success');
    } catch {
      addToast('导出 JSON 文件失败，请重试', 'error');
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        if (!isValidSyncPayload(parsed)) {
          throw new Error('JSON 文件结构不匹配');
        }
        onPreviewImport(parsed, `JSON 备份文件（${file.name}）`);
      } catch {
        addToast('所选 JSON 文件格式无效或已损坏', 'error');
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  return (
    <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-3">
      <div>
        <h3 className="text-base font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
          <FileJson className="w-5 h-5 text-slate-500" />
          <span>本地兜底：JSON 文件一键导出与恢复</span>
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          建议每月导出一次 JSON 文件归档到本地网盘，换机或清理浏览器缓存后可随时一键还原。
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={handleExportJson}
          className="min-h-[44px] px-4 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90"
        >
          <Download className="w-4 h-4" />
          <span>导出全量 JSON 备份</span>
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-semibold inline-flex items-center justify-center gap-2"
        >
          <Upload className="w-4 h-4" />
          <span>导入 JSON 文件恢复</span>
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
    </section>
  );
}
