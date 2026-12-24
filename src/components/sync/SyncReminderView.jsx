import React, { useState, useEffect } from 'react';
import {
  RefreshCw,
  Sparkles,
  Cloud,
  BellRing,
  QrCode,
  ChevronRight,
  ChevronLeft,
  Sun,
  Moon,
  Layers,
  ExternalLink,
  Check,
  SlidersHorizontal,
} from 'lucide-react';
import { ReminderPanel } from './ReminderPanel';
import { QuickTransferPanel } from './QuickTransferPanel';
import { CloudSyncPanel } from './CloudSyncPanel';
import { JsonBackupPanel } from './JsonBackupPanel';
import { DeckManagerPanel } from './DeckManagerPanel';
import { JP_LEVELS, FR_LEVELS } from '../../data/initialFlashcards';
import { getGeminiConfig, saveGeminiConfig } from '../../utils/geminiQuiz';

/* global __APP_VERSION__, __APP_BUILD_TIME__ */
const APP_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'v0.1';
const BUILD_VERSION = typeof __APP_BUILD_TIME__ !== 'undefined' ? __APP_BUILD_TIME__ : 'dev';

const SUBPAGE_META = {
  deck: {
    title: '词库管理',
    subtitle: '新增、批量导入、搜索与修正双语 SRS 词卡',
  },
  levels: {
    title: '词卡难度等级',
    subtitle: '勾选日语 JLPT 与法语 CEFR 等级，自动筛选刷卡范围',
  },
  gemini: {
    title: '内置 Gemini AI 助记与出题',
    subtitle: '前端直连官方 REST API（无需额外端口），解锁谐音助记与实时出题',
  },
  cloud: {
    title: '云端同步',
    subtitle: 'GitHub 私有数据仓库或 Supabase 自动双向同步',
  },
  transfer: {
    title: '快传与本地备份',
    subtitle: '二维码扫码秒传、压缩口令与本地 JSON 导出恢复',
  },
  reminders: {
    title: '手机提醒与日历闹钟',
    subtitle: '自定义每日学习提醒、导出 .ics 锁屏闹钟与 Webhook 推送',
  },
};

function SettingsMenuRow({ icon: Icon, iconTone, title, subtitle, badge, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full min-h-[64px] px-4 py-3.5 sm:px-5 text-left flex items-center justify-between gap-3 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors"
    >
      <div className="flex items-center gap-3.5 min-w-0">
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${iconTone}`}
        >
          <Icon className="w-[18px] h-[18px]" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold text-slate-900 dark:text-white">{title}</span>
            {badge}
          </div>
          {subtitle && (
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>

      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
    </button>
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
  onSectionChange,
  onOpenScanner,
  onUpdateDifficultyLevels,
  onUpdateReminderItem,
  onUpdateWebhookUrl,
  onPreviewImport,
  addToast,
}) {
  // null = Level 1 Settings Home; 'deck' | 'gemini' | 'cloud' | 'transfer' | 'reminders' = Level 2 Subpage
  const [activeSubPage, setActiveSubPage] = useState(
    initialSection && SUBPAGE_META[initialSection] ? initialSection : null
  );
  const [refreshing, setRefreshing] = useState(false);
  const [geminiCfg, setGeminiCfg] = useState(getGeminiConfig);
  const [geminiSaved, setGeminiSaved] = useState(false);

  useEffect(() => {
    if (initialSection && SUBPAGE_META[initialSection]) {
      setActiveSubPage(initialSection);
    } else if (initialSection === null) {
      setActiveSubPage(null);
    }
  }, [initialSection]);

  const openSubPage = (id) => {
    setActiveSubPage(id);
    onSectionChange?.(id);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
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

  // ===================== LEVEL 2: SUBPAGE VIEW =====================
  if (activeSubPage && SUBPAGE_META[activeSubPage]) {
    const meta = SUBPAGE_META[activeSubPage];
    return (
      <div className="max-w-3xl mx-auto space-y-4">
        {/* Subpage Top Back Header */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setActiveSubPage(null);
              onSectionChange?.(null);
            }}
            className="min-h-[42px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 shadow-xs shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>返回设置</span>
          </button>
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
              {meta.title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{meta.subtitle}</p>
          </div>
        </div>

        {/* Subpage Body */}
        {activeSubPage === 'deck' && srs && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-sm">
            <DeckManagerPanel flashcards={state.flashcards} srs={srs} addToast={addToast} />
          </div>
        )}

        {activeSubPage === 'levels' && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-5">
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              选择你当前阶段要背诵的词卡难度等级；词卡页会自动按所选等级筛选出题（自定义新增和错题转化的词卡始终保留显示）。
            </p>

            {/* Japanese Levels */}
            <div className="space-y-2.5">
              <div className="text-xs font-bold text-jp">日语 JLPT 难度等级</div>
              <div className="grid grid-cols-4 gap-2">
                {JP_LEVELS.map((lvl) => {
                  const selected = (state.settings?.jpLevels || JP_LEVELS).includes(lvl);
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => {
                        const cur = state.settings?.jpLevels || JP_LEVELS;
                        const next = selected
                          ? cur.length > 1
                            ? cur.filter((x) => x !== lvl)
                            : cur
                          : [...cur, lvl];
                        if (selected && cur.length === 1) {
                          addToast?.('请至少保留一个日语难度等级', 'warning');
                          return;
                        }
                        onUpdateDifficultyLevels?.({ jpLevels: next });
                      }}
                      className={`min-h-[44px] rounded-xl text-sm font-bold border transition-all ${
                        selected
                          ? 'bg-jp text-white border-jp shadow-xs'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {lvl}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* French Levels */}
            <div className="space-y-2.5">
              <div className="text-xs font-bold text-fr">法语 CEFR 难度等级</div>
              <div className="grid grid-cols-3 gap-2">
                {FR_LEVELS.map((lvl) => {
                  const selected = (state.settings?.frLevels || FR_LEVELS).includes(lvl);
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => {
                        const cur = state.settings?.frLevels || FR_LEVELS;
                        const next = selected
                          ? cur.length > 1
                            ? cur.filter((x) => x !== lvl)
                            : cur
                          : [...cur, lvl];
                        if (selected && cur.length === 1) {
                          addToast?.('请至少保留一个法语难度等级', 'warning');
                          return;
                        }
                        onUpdateDifficultyLevels?.({ frLevels: next });
                      }}
                      className={`min-h-[44px] rounded-xl text-sm font-bold border transition-all ${
                        selected
                          ? 'bg-fr text-white border-fr shadow-xs'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {lvl}
                    </button>
                  );
                })}
              </div>
            </div>

            {srs && (
              <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 px-3.5 py-2.5 text-xs text-slate-600 dark:text-slate-300">
                当前生效范围内待复习词卡：
                <strong className="text-slate-900 dark:text-white ml-1">{srs.stats.dueCount} 张</strong>
              </div>
            )}
          </div>
        )}

        {activeSubPage === 'gemini' && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-sm">
            <form onSubmit={handleSaveGemini} className="space-y-4">
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                工作台直接通过浏览器调用官方 Gemini REST API，<strong>无需搭建后端或开放本地端口</strong>。不填 Key 可直接使用内置 46 题双语精选库（含五十音专项）与离线记忆拆解；填入免费 Google AI Studio Key 后即可在应用内原生使用「课后实时出题」「词卡谐音场景助记」「错题举一反三」。
              </p>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Gemini API Key（仅存本机浏览器）
                  </label>
                  <a
                    href="https://aistudio.google.com/apikey"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-fr hover:underline inline-flex items-center gap-0.5"
                  >
                    <span>免费获取 Key</span>
                    <ExternalLink className="w-3.5 h-3.5" />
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
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  出题模型
                </label>
                <select
                  value={geminiCfg.model}
                  onChange={(e) => setGeminiCfg((prev) => ({ ...prev, model: e.target.value }))}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono"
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
          </div>
        )}

        {activeSubPage === 'cloud' && (
          <CloudSyncPanel
            cloudSync={cloudSync}
            onOpenScanner={onOpenScanner}
            addToast={addToast}
          />
        )}

        {activeSubPage === 'transfer' && (
          <div className="space-y-4">
            <QuickTransferPanel
              state={state}
              onPreviewImport={onPreviewImport}
              onOpenScanner={onOpenScanner}
              addToast={addToast}
            />
            <JsonBackupPanel state={state} onPreviewImport={onPreviewImport} addToast={addToast} />
          </div>
        )}

        {activeSubPage === 'reminders' && (
          <ReminderPanel
            reminderSettings={state.reminderSettings}
            reminder={reminder}
            onUpdateReminderItem={onUpdateReminderItem}
            onUpdateWebhookUrl={onUpdateWebhookUrl}
            addToast={addToast}
          />
        )}
      </div>
    );
  }

  // ===================== LEVEL 1: SETTINGS HOME MENU =====================
  const enabledRemindersCount = (state.reminderSettings?.items || []).filter((i) => i.enabled).length;
  const totalRemindersCount = (state.reminderSettings?.items || []).length;
  const hasGeminiKey = Boolean(geminiCfg.apiKey?.trim());

  const cloudSubtitle = cloudSync.isConfigured
    ? cloudSync.config.provider === 'github'
      ? `${cloudSync.config.githubOwner}/${cloudSync.config.githubRepo}`
      : 'Supabase 云端自动同步'
    : '配置 GitHub 私有仓库或 Supabase';

  const cloudBadge = cloudSync.isConfigured ? (
    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
      {cloudSync.syncStatus === 'syncing'
        ? '同步中'
        : cloudSync.syncStatus === 'error'
        ? '异常'
        : '已连接'}
    </span>
  ) : (
    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-500">
      未配置
    </span>
  );

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Group 1: Learning & Deck */}
      <section className="space-y-1.5">
        <h3 className="px-1.5 text-xs font-semibold text-slate-400 dark:text-slate-500 tracking-wide">
          学习与词库
        </h3>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 shadow-sm overflow-hidden">
          {srs && (
            <SettingsMenuRow
              icon={Layers}
              iconTone="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
              title="词库管理"
              subtitle={`共 ${srs.stats.total} 张词卡（日语 ${srs.stats.jpCount} · 法语 ${srs.stats.frCount}）· 新增、导入与报错修正`}
              badge={
                srs.stats.reportedCount > 0 ? (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                    {srs.stats.reportedCount} 条报错
                  </span>
                ) : null
              }
              onClick={() => openSubPage('deck')}
            />
          )}
          <SettingsMenuRow
            icon={SlidersHorizontal}
            iconTone="bg-rose-50 dark:bg-rose-950/50 text-jp dark:text-rose-400"
            title="词卡难度等级"
            subtitle={`日语 ${(state.settings?.jpLevels || JP_LEVELS).join('/')} · 法语 ${(
              state.settings?.frLevels || FR_LEVELS
            ).join('/')}`}
            onClick={() => openSubPage('levels')}
          />
          <SettingsMenuRow
            icon={Sparkles}
            iconTone="bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400"
            title="内置 Gemini AI 助记与出题"
            subtitle={
              hasGeminiKey
                ? `已直连 ${geminiCfg.model} · 支持谐音助记/举一反三/课后出题`
                : '默认自带 46 题离线库 · 填免费 Key 解锁应用内谐音助记与实时出题'
            }
            badge={
              hasGeminiKey ? (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                  已就绪
                </span>
              ) : null
            }
            onClick={() => openSubPage('gemini')}
          />
        </div>
      </section>

      {/* Group 2: Sync & Backup */}
      <section className="space-y-1.5">
        <h3 className="px-1.5 text-xs font-semibold text-slate-400 dark:text-slate-500 tracking-wide">
          同步与数据备份
        </h3>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 shadow-sm overflow-hidden">
          <SettingsMenuRow
            icon={Cloud}
            iconTone="bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400"
            title="云端同步"
            subtitle={cloudSubtitle}
            badge={cloudBadge}
            onClick={() => openSubPage('cloud')}
          />
          <SettingsMenuRow
            icon={QrCode}
            iconTone="bg-blue-50 dark:bg-blue-950/50 text-fr dark:text-blue-400"
            title="快传与本地备份"
            subtitle="二维码秒传、同步口令及 JSON 文件导出恢复"
            onClick={() => openSubPage('transfer')}
          />
        </div>
      </section>

      {/* Group 3: Reminders & Preferences */}
      <section className="space-y-1.5">
        <h3 className="px-1.5 text-xs font-semibold text-slate-400 dark:text-slate-500 tracking-wide">
          提醒与偏好
        </h3>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 shadow-sm overflow-hidden">
          <SettingsMenuRow
            icon={BellRing}
            iconTone="bg-rose-50 dark:bg-rose-950/50 text-jp dark:text-rose-400"
            title="手机提醒与日历闹钟"
            subtitle={`已开启 ${enabledRemindersCount}/${totalRemindersCount} 个每日时段 · 支持 .ics 与推送`}
            onClick={() => openSubPage('reminders')}
          />

          {onToggleTheme && (
            <div className="px-4 py-3.5 sm:px-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                  {theme === 'dark' ? (
                    <Moon className="w-[18px] h-[18px] text-indigo-400" />
                  ) : (
                    <Sun className="w-[18px] h-[18px] text-amber-500" />
                  )}
                </div>
                <span className="text-sm font-semibold text-slate-900 dark:text-white">
                  外观主题
                </span>
              </div>
              <button
                type="button"
                onClick={onToggleTheme}
                className="min-h-[36px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                {theme === 'dark' ? '深色模式' : '浅色模式'}
              </button>
            </div>
          )}

          <div className="px-4 py-3.5 sm:px-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>
                版本{' '}
                <strong className="font-mono text-slate-900 dark:text-white">
                  {APP_VERSION}
                </strong>
                <span className="mx-1.5 opacity-40">·</span>
                构建于 {BUILD_VERSION}
              </span>
            </div>
            <button
              type="button"
              disabled={refreshing}
              onClick={handleCheckUpdate}
              className="min-h-[36px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span>{refreshing ? '正在刷新…' : '检查更新'}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
