import React from 'react';
import { Cloud, CloudOff, RefreshCw, AlertCircle, Check } from 'lucide-react';

export function SyncStatusBadge({ cloudSync, onClick }) {
  const { config, isConfigured, syncStatus, lastSyncedAt } = cloudSync;

  let icon = <CloudOff className="w-3.5 h-3.5" />;
  let label = '本地模式';
  let cls =
    'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700';

  if (isConfigured && config.autoSync) {
    if (syncStatus === 'syncing') {
      icon = <RefreshCw className="w-3.5 h-3.5 animate-spin" />;
      label = '云同步中…';
      cls =
        'bg-blue-50 dark:bg-blue-950/60 text-fr dark:text-blue-300 border-blue-200 dark:border-blue-800';
    } else if (syncStatus === 'error') {
      icon = <AlertCircle className="w-3.5 h-3.5" />;
      label = '同步异常';
      cls =
        'bg-rose-50 dark:bg-rose-950/60 text-jp dark:text-rose-300 border-rose-200 dark:border-rose-800';
    } else if (syncStatus === 'synced' || lastSyncedAt) {
      icon = <Check className="w-3.5 h-3.5" />;
      label = '云端已同步';
      cls =
        'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
    } else {
      icon = <Cloud className="w-3.5 h-3.5" />;
      label = '自动云同步';
      cls =
        'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
    }
  } else if (isConfigured) {
    icon = <Cloud className="w-3.5 h-3.5" />;
    label = '云同步就绪';
  }

  return (
    <button
      type="button"
      onClick={onClick}
      title="查看同步与提醒设置"
      className={`min-h-[36px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium transition-colors hover:opacity-90 ${cls}`}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}
