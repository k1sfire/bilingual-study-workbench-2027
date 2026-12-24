import React, { useState } from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';
import { ReminderPanel } from './ReminderPanel';
import { QuickTransferPanel } from './QuickTransferPanel';
import { CloudSyncPanel } from './CloudSyncPanel';
import { JsonBackupPanel } from './JsonBackupPanel';

/* global __APP_BUILD_TIME__ */
const BUILD_VERSION = typeof __APP_BUILD_TIME__ !== 'undefined' ? __APP_BUILD_TIME__ : 'dev';

export function SyncReminderView({
  state,
  reminder,
  cloudSync,
  onUpdateReminderItem,
  onUpdateWebhookUrl,
  onPreviewImport,
  addToast,
}) {
  const [refreshing, setRefreshing] = useState(false);

  const handleCheckUpdate = async () => {
    setRefreshing(true);
    try {
      if ('caches' in window) {
        const keys = await window.caches.keys();
        await Promise.all(keys.map((k) => window.caches.delete(k)));
      }
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.update().catch(() => {})));
      }
      addToast?.('正在拉取云端最新版本…', 'info', 1800);
      setTimeout(() => {
        window.location.reload();
      }, 400);
    } catch {
      window.location.reload();
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left column: Mobile Push Reminders + JSON Backup */}
        <div className="lg:col-span-6 space-y-4">
          <ReminderPanel
            reminderSettings={state.reminderSettings}
            reminder={reminder}
            onUpdateReminderItem={onUpdateReminderItem}
            onUpdateWebhookUrl={onUpdateWebhookUrl}
            addToast={addToast}
          />
          <JsonBackupPanel state={state} onPreviewImport={onPreviewImport} addToast={addToast} />
        </div>

        {/* Right column: Cloud Sync + Quick Transfer (QR / Code) */}
        <div className="lg:col-span-6 space-y-4">
          <CloudSyncPanel cloudSync={cloudSync} addToast={addToast} />
          <QuickTransferPanel
            state={state}
            onPreviewImport={onPreviewImport}
            addToast={addToast}
          />
        </div>
      </div>

      {/* Live App Version & Instant Update Check Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 px-4 py-3.5 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          <Sparkles className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>
            云端热更新版 · 构建时间：
            <strong className="font-mono text-slate-900 dark:text-white ml-1">
              {BUILD_VERSION}
            </strong>
          </span>
        </div>
        <button
          type="button"
          disabled={refreshing}
          onClick={handleCheckUpdate}
          className="min-h-[40px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>{refreshing ? '正在刷新…' : '检查并刷新最新版本'}</span>
        </button>
      </div>
    </div>
  );
}
