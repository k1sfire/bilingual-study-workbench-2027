import React, { useState } from 'react';
import { Cloud, UploadCloud, DownloadCloud, BookOpen, Copy, Check, AlertCircle } from 'lucide-react';
import { SUPABASE_SETUP_SQL } from '../../hooks/useCloudSync';
import { copyTextToClipboard } from '../../utils/storage';
import { Modal } from '../common/Modal';

export function CloudSyncPanel({ cloudSync, addToast }) {
  const {
    config,
    isConfigured,
    syncStatus,
    lastSyncedAt,
    lastError,
    updateConfig,
    pushToCloud,
    pullFromCloud,
  } = cloudSync;

  const [guideOpen, setGuideOpen] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  const handleCopySql = async () => {
    const ok = await copyTextToClipboard(SUPABASE_SETUP_SQL);
    if (ok) {
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 2000);
      addToast('已复制 Supabase 建表与 RLS 权限 SQL！', 'success');
    }
  };

  return (
    <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
            <Cloud className="w-5 h-5 text-emerald-600" />
            <span>自动云端同步（零代码 Supabase REST API）</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            纯前端 fetch 直连你自己的免费 Supabase 数据库，打卡/刷词卡/改错题 2 秒防抖自动上云，打开即自动合并。
          </p>
        </div>
        <button
          type="button"
          onClick={() => setGuideOpen(true)}
          className="min-h-[40px] px-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-emerald-100 dark:hover:bg-emerald-900/50"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>1 分钟免费配置指南</span>
        </button>
      </div>

      {/* Config Fields */}
      <div className="space-y-3">
        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Supabase Project URL
          </label>
          <input
            type="url"
            value={config.supabaseUrl}
            onChange={(e) => updateConfig({ supabaseUrl: e.target.value })}
            placeholder="https://xxxxxxxxxxxx.supabase.co"
            className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Anon Public Key
          </label>
          <input
            type="password"
            value={config.anonKey}
            onChange={(e) => updateConfig({ anonKey: e.target.value })}
            placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
            className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            个人同步口令（Sync ID，两端填写同一口令即可配对）
          </label>
          <input
            type="text"
            value={config.syncId}
            onChange={(e) => updateConfig({ syncId: e.target.value })}
            placeholder="例如：my-2027-n2-b1-secret-886"
            className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* Auto-sync Toggle */}
      <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800">
        <div>
          <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">
            开启自动云同步
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            本地更新后防抖 2 秒自动上传；打开页面自动拉取云端并按 updatedAt 智能合并
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={config.autoSync}
          onClick={() => updateConfig({ autoSync: !config.autoSync })}
          className={`min-h-[42px] px-4 rounded-xl text-xs font-bold border shrink-0 transition-colors ${
            config.autoSync
              ? 'bg-emerald-600 text-white border-emerald-600'
              : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700'
          }`}
        >
          {config.autoSync ? '已开启' : '未开启'}
        </button>
      </div>

      {/* Manual Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          type="button"
          disabled={!isConfigured || syncStatus === 'syncing'}
          onClick={() => pushToCloud({ silent: false })}
          className="min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5"
        >
          <UploadCloud className="w-4 h-4" />
          <span>立即上传到云端</span>
        </button>

        <button
          type="button"
          disabled={!isConfigured || syncStatus === 'syncing'}
          onClick={() => pullFromCloud({ silent: false })}
          className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 disabled:opacity-40 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-semibold inline-flex items-center justify-center gap-1.5"
        >
          <DownloadCloud className="w-4 h-4 text-fr" />
          <span>从云端拉取并合并</span>
        </button>
      </div>

      {/* Status info */}
      {(lastSyncedAt || lastError) && (
        <div className="text-xs flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
          {lastError ? (
            <span className="text-jp inline-flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" />
              最近同步失败：{lastError}
            </span>
          ) : (
            <span>最近云端同步成功：{new Date(lastSyncedAt).toLocaleString()}</span>
          )}
        </div>
      )}

      {/* 1-Minute Setup Guide Modal */}
      <Modal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        title="Supabase 1 分钟免费配置指南"
        subtitle="无需写后端代码，免费额度足够个人使用数十年"
        maxWidth="max-w-xl"
      >
        <div className="space-y-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
          <ol className="list-decimal list-inside space-y-2 leading-relaxed">
            <li>
              前往 <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">supabase.com</code> 免费注册并创建一个新 Project。
            </li>
            <li>
              在左侧菜单进入 <strong>SQL Editor</strong>，点击下方按钮复制建表与权限 SQL，粘贴并点击 <strong>Run</strong>。
            </li>
            <li>
              进入 <strong>Project Settings → API</strong>，复制 <code>Project URL</code> 和 <code>anon public</code> Key 填入本页。
            </li>
            <li>
              自定义一个只有你知道的「个人同步口令（Sync ID）」，在电脑和手机填入相同配置并开启「自动云同步」即可！
            </li>
          </ol>

          <div className="rounded-xl bg-slate-950 text-slate-100 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono text-slate-400">study_sync 建表与 RLS Policy SQL</span>
              <button
                type="button"
                onClick={handleCopySql}
                className="min-h-[34px] px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold inline-flex items-center gap-1"
              >
                {copiedSql ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedSql ? '已复制 SQL' : '一键复制 SQL'}</span>
              </button>
            </div>
            <pre className="text-[11px] sm:text-xs font-mono overflow-x-auto leading-relaxed text-emerald-300">
              {SUPABASE_SETUP_SQL}
            </pre>
          </div>
        </div>
      </Modal>
    </section>
  );
}
