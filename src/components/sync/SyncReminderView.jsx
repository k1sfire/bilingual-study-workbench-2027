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
  Layers,
  ExternalLink,
  Check,
} from 'lucide-react';
import { ReminderPanel } from './ReminderPanel';
import { QuickTransferPanel } from './QuickTransferPanel';
import { CloudSyncPanel } from './CloudSyncPanel';
import { JsonBackupPanel } from './JsonBackupPanel';
import { DeckManagerPanel } from './DeckManagerPanel';
import { getGeminiConfig, saveGeminiConfig } from '../../utils/geminiQuiz';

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
  srs,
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
  const [geminiCfg, setGeminiCfg] = useState(getGeminiConfig);
  const [geminiSaved, setGeminiSaved] = useState(false);

  useEffect(() => {
    if (initialSection) {
      setOpenSection(initialSection);
    }
  }, [initialSection]);

  const toggleSection = (id) => {
    setOpenSection((prev) => (prev === id ? null : id));
  };

  const handleSaveGemini = (e) => {
    e.preventDefault();
    saveGeminiConfig(geminiCfg);
    setGeminiSaved(true);
    setTimeout(() => setGeminiSaved(false), 2000);
    addToast?.(
      geminiCfg.apiKey.trim()
        ? '已保存 Gemini API 配置，课后巩固测验已解锁 AI 实时出题！'
        : '已清除 Gemini API Key（课后测验将继续使用内置双语精选 36 题库）',
      'success'
    );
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

  const hasGeminiKey = Boolean(geminiCfg.apiKey?.trim());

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
        {/* 1. Bilingual Deck Management & Import (Moved from Flashcards page) */}
        {srs && (
          <SettingsAccordionItem
            id="deck"
            icon={Layers}
            iconTone="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
            title="双语词库管理与导入"
            subtitle={`共 ${srs.stats.total} 张词卡（日语 ${srs.stats.jpCount} · 法语 ${srs.stats.frCount}）· 新增、批量导入、搜索与修正`}
            badge={
              srs.stats.reportedCount > 0 ? (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                  {srs.stats.reportedCount} 条待修
                </span>
              ) : null
            }
            expanded={openSection === 'deck'}
            onToggle={toggleSection}
          >
            <DeckManagerPanel flashcards={state.flashcards} srs={srs} addToast={addToast} />
          </SettingsAccordionItem>
        )}

        {/* 2. Cloud Sync (Expandable) */}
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

        {/* 2. Gemini AI Post-Study Quiz API (Optional, Expandable) */}
        <SettingsAccordionItem
          id="gemini"
          icon={Sparkles}
          iconTone="bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400"
          title="Gemini AI 课后出题配置"
          subtitle={
            hasGeminiKey
              ? `已配置后台 API（${geminiCfg.model}）· 课后测验支持实时 AI 出题`
              : '默认自带 36 道精选离线题库；填入免费 Gemini API Key 可开启后台实时出题'
          }
          badge={
            hasGeminiKey ? (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                AI 已就绪
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-500">
                可选
              </span>
            )
          }
          expanded={openSection === 'gemini'}
          onToggle={toggleSection}
        >
          <form onSubmit={handleSaveGemini} className="space-y-3.5">
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              完成每个学习时段或背完词卡后，工作台会自动询问是否做巩固题。不填 Key 可直接使用内置 36 道双语精选分级题库；填入免费 Google AI Studio Key 后可在应用内实时生成无限新题。
            </p>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Gemini API Key（仅存本机浏览器）
                </label>
                <a
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-semibold text-fr hover:underline inline-flex items-center gap-0.5"
                >
                  <span>免费获取 Key</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <input
                type="password"
                value={geminiCfg.apiKey}
                onChange={(e) => setGeminiCfg((prev) => ({ ...prev, apiKey: e.target.value }))}
                placeholder="AIzaSy..."
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                出题模型
              </label>
              <select
                value={geminiCfg.model}
                onChange={(e) => setGeminiCfg((prev) => ({ ...prev, model: e.target.value }))}
                className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono"
              >
                <option value="gemini-2.5-flash">gemini-2.5-flash（推荐 · 速度快额度高）</option>
                <option value="gemini-2.0-flash">gemini-2.0-flash</option>
              </select>
            </div>

            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold inline-flex items-center gap-1.5"
            >
              {geminiSaved ? <Check className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
              <span>{geminiSaved ? '已保存配置' : '保存 Gemini 出题配置'}</span>
            </button>
          </form>
        </SettingsAccordionItem>

        {/* 3. Mobile Reminders (Expandable) */}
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

        {/* 4. Quick Transfer QR & Sync Code (Expandable) */}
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

        {/* 5. Local JSON Backup (Expandable) */}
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
