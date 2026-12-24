import React, { useState, useEffect } from 'react';
import {
  RefreshCw,
  Sparkles,
  Cloud,
  BellRing,
  QrCode,
  FileJson,
  ChevronDown,
  Sun,
  Moon,
  Settings,
} from 'lucide-react';
import { ReminderPanel } from './ReminderPanel';
import { QuickTransferPanel } from './QuickTransferPanel';
import { CloudSyncPanel } from './CloudSyncPanel';
import { JsonBackupPanel } from './JsonBackupPanel';

/* global __APP_BUILD_TIME__ */
const BUILD_VERSION = typeof __APP_BUILD_TIME__ !== 'undefined' ? __APP_BUILD_TIME__ : 'dev';

function SettingsAccordionItem({
  id,
  icon: Icon,
  iconTone,
  title,
  subtitle,
  badge,
  expanded,
  onToggle,
  children,
}) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden transition-colors">
      <button
        type="button"
        onClick={() => onToggle(id)}
        aria-expanded={expanded}
        className="w-full min-h-[68px] px-4 py-3.5 sm:px-5 text-left flex items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconTone}`}
          >
            <Icon className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                {title}
              </span>
              {badge}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">{subtitle}</p>
          </div>
        </div>

        <ChevronDown
          className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
            expanded ? 'rotate-180 text-slate-700 dark:text-slate-200' : ''
          }`}
        />
      </button>

      {expanded && (
        <div className="border-t border-slate-100 dark:border-slate-800 px-4 py-4 sm:px-5 sm:py-5 [&>section]:border-0 [&>section]:shadow-none [&>section]:p-0 [&>section]:rounded-none [&>section]:bg-transparent">
          {children}
        </div>
      )}
    </div>
  );
}

export function SyncReminderView({
  state,
  reminder,
  cloudSync,
  theme,
  onToggleTheme,
  initialSection = null,
  onOpenScanner,
  onUpdateReminderItem,
  onUpdateWebhookUrl,
  onPreviewImport,
  addToast,
}) {
  const [openSection, setOpenSection] = useState(initialSection);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (initialSection) {
      setOpenSection(initialSection);
    }
  }, [initialSection]);

  const toggleSection = (id) => {
    setOpenSection((prev) => (prev === id ? null : id));
  };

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

  const enabledRemindersCount = (state.reminderSettings?.items || []).filter((i) => i.enabled).length;
  const totalRemindersCount = (state.reminderSettings?.items || []).length;

  const cloudSubtitle = cloudSync.isConfigured
    ? cloudSync.config.provider === 'github'
      ? `${cloudSync.config.githubOwner}/${cloudSync.config.githubRepo}（${
          cloudSync.config.autoSync ? '自动同步已开启' : '手动同步'
        }）`
      : `Supabase 云端（${cloudSync.config.autoSync ? '自动同步已开启' : '手动同步'}）`
    : '配置 GitHub 私有仓库或 Supabase，实现电脑与手机实时共享进度';

  const cloudBadge = cloudSync.isConfigured ? (
    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
      {cloudSync.syncStatus === 'syncing'
        ? '同步中'
        : cloudSync.syncStatus === 'error'
        ? '同步异常'
        : '已连接'}
    </span>
  ) : (
    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-500">
      未配置
    </span>
  );

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      {/* Settings Header */}
      <div className="flex items-center justify-between gap-3 px-1">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center shadow-xs">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              应用设置
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              点击下方任意菜单项展开配置，保持日常界面简洁专注
            </p>
          </div>
        </div>
      </div>

      {/* Expandable Settings Menu List */}
      <div className="space-y-3">
        {/* 1. Cloud Sync (Expandable) */}
        <SettingsAccordionItem
          id="cloud"
          icon={Cloud}
          iconTone="bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400"
          title="双端云同步设置"
          subtitle={cloudSubtitle}
          badge={cloudBadge}
          expanded={openSection === 'cloud'}
          onToggle={toggleSection}
        >
          <CloudSyncPanel
            cloudSync={cloudSync}
            onOpenScanner={onOpenScanner}
            addToast={addToast}
          />
        </SettingsAccordionItem>

        {/* 2. Mobile Reminders (Expandable) */}
        <SettingsAccordionItem
          id="reminders"
          icon={BellRing}
          iconTone="bg-rose-50 dark:bg-rose-950/50 text-jp dark:text-rose-400"
          title="手机弹窗与日历提醒"
          subtitle={`已开启 ${enabledRemindersCount}/${totalRemindersCount} 个每日时段 · 支持 .ics 锁屏闹钟与 Webhook`}
          expanded={openSection === 'reminders'}
          onToggle={toggleSection}
        >
          <ReminderPanel
            reminderSettings={state.reminderSettings}
            reminder={reminder}
            onUpdateReminderItem={onUpdateReminderItem}
            onUpdateWebhookUrl={onUpdateWebhookUrl}
            addToast={addToast}
          />
        </SettingsAccordionItem>

        {/* 3. Quick Transfer QR & Sync Code (Expandable) */}
        <SettingsAccordionItem
          id="transfer"
          icon={QrCode}
          iconTone="bg-blue-50 dark:bg-blue-950/50 text-fr dark:text-blue-400"
          title="二维码秒传与同步口令"
          subtitle="无需配置云端，扫码或粘贴压缩同步码即可一次性合并双端数据"
          expanded={openSection === 'transfer'}
          onToggle={toggleSection}
        >
          <QuickTransferPanel
            state={state}
            onPreviewImport={onPreviewImport}
            onOpenScanner={onOpenScanner}
            addToast={addToast}
          />
        </SettingsAccordionItem>

        {/* 4. Local JSON Backup (Expandable) */}
        <SettingsAccordionItem
          id="backup"
          icon={FileJson}
          iconTone="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
          title="本地 JSON 导出与恢复"
          subtitle="下载全量本地备份文件，或从历史 JSON 归档一键恢复"
          expanded={openSection === 'backup'}
          onToggle={toggleSection}
        >
          <JsonBackupPanel state={state} onPreviewImport={onPreviewImport} addToast={addToast} />
        </SettingsAccordionItem>
      </div>

      {/* Appearance & Live Version Footer Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 shadow-sm overflow-hidden">
        {onToggleTheme && (
          <div className="px-4 py-3.5 sm:px-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200">
              {theme === 'dark' ? (
                <Moon className="w-4 h-4 text-indigo-400" />
              ) : (
                <Sun className="w-4 h-4 text-amber-500" />
              )}
              <span>外观主题</span>
            </div>
            <button
              type="button"
              onClick={onToggleTheme}
              className="min-h-[38px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              {theme === 'dark' ? '当前：深色模式' : '当前：浅色模式'}
            </button>
          </div>
        )}

        <div className="px-4 py-3.5 sm:px-5 flex flex-wrap items-center justify-between gap-3">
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
    </div>
  );
}
