import React, { useState, useMemo } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import LZString from 'lz-string';
import {
  Cloud,
  UploadCloud,
  DownloadCloud,
  BookOpen,
  Copy,
  Check,
  AlertCircle,
  GitBranch,
  ExternalLink,
  Smartphone,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  ScanLine,
} from 'lucide-react';
import { SUPABASE_SETUP_SQL } from '../../hooks/useCloudSync';
import { copyTextToClipboard } from '../../utils/storage';
import { Modal } from '../common/Modal';

export function CloudSyncPanel({ cloudSync, onOpenScanner, addToast }) {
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
  const [pairModalOpen, setPairModalOpen] = useState(false);
  const [showAdvancedRepo, setShowAdvancedRepo] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);
  const [copiedPairUrl, setCopiedPairUrl] = useState(false);

  const isGitHub = config.provider !== 'supabase';

  // Build mobile 1-scan pairing URL (includes GitHub sync config so phone doesn't need to type Token)
  const pairingUrl = useMemo(() => {
    if (!isGitHub || !config.githubToken) return '';
    try {
      const pairPayload = {
        v: 1,
        provider: 'github',
        githubOwner: config.githubOwner,
        githubRepo: config.githubRepo,
        githubBranch: config.githubBranch,
        githubPath: config.githubPath,
        githubToken: config.githubToken,
        autoSync: true,
      };
      const compressed = LZString.compressToEncodedURIComponent(JSON.stringify(pairPayload));
      const isNative =
        typeof window !== 'undefined' && Boolean(window.Capacitor?.isNativePlatform?.());
      const base = isNative
        ? 'https://k1sfire.github.io/bilingual-study-workbench-2027/'
        : typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}`
        : 'https://k1sfire.github.io/bilingual-study-workbench-2027/';
      return `${base}#ghcfg=${compressed}`;
    } catch {
      return '';
    }
  }, [
    isGitHub,
    config.githubOwner,
    config.githubRepo,
    config.githubBranch,
    config.githubPath,
    config.githubToken,
  ]);

  const handleCopySql = async () => {
    const ok = await copyTextToClipboard(SUPABASE_SETUP_SQL);
    if (ok) {
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 2000);
      addToast('已复制 Supabase 建表与 RLS 权限 SQL！', 'success');
    }
  };

  const handleCopyPairUrl = async () => {
    if (!pairingUrl) return;
    const ok = await copyTextToClipboard(pairingUrl);
    if (ok) {
      setCopiedPairUrl(true);
      setTimeout(() => setCopiedPairUrl(false), 2000);
      addToast('已复制手机配对链接（含同步密钥，请仅发送给自己使用）', 'success');
    }
  };

  return (
    <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
            <Cloud className="w-5 h-5 text-emerald-600" />
            <span>双端自动云同步</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            直连你的独立私有数据仓库（<code className="px-1 rounded bg-slate-100 dark:bg-slate-800">{config.githubOwner}/{config.githubRepo}</code>），与公开代码仓库完全隔离，全年静默自动同步。
          </p>
        </div>
        <button
          type="button"
          onClick={() => setGuideOpen(true)}
          className="min-h-[40px] px-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-emerald-100 dark:hover:bg-emerald-900/50"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>{isGitHub ? '1 分钟获取 Token 指南' : '1 分钟免费配置指南'}</span>
        </button>
      </div>

      {/* Provider Switcher */}
      <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
        <button
          type="button"
          onClick={() => updateConfig({ provider: 'github' })}
          className={`min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-all ${
            isGitHub
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <GitBranch className="w-4 h-4 text-emerald-600" />
          <span>GitHub 私有仓库</span>
        </button>
        <button
          type="button"
          onClick={() => updateConfig({ provider: 'supabase' })}
          className={`min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-all ${
            !isGitHub
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Cloud className="w-4 h-4 text-fr" />
          <span>Supabase 数据库</span>
        </button>
      </div>

      {/* Config Fields: GitHub vs Supabase */}
      {isGitHub ? (
        <div className="space-y-3">
          <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="font-mono text-slate-700 dark:text-slate-200 truncate">
              {config.githubOwner}/{config.githubRepo}
              <span className="ml-1.5 px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                {config.githubBranch}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowAdvancedRepo((v) => !v)}
              className="text-[11px] font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white inline-flex items-center gap-0.5"
            >
              <span>修改仓库</span>
              {showAdvancedRepo ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          {showAdvancedRepo && (
            <div className="grid grid-cols-2 gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  GitHub 用户名
                </label>
                <input
                  type="text"
                  value={config.githubOwner}
                  onChange={(e) => updateConfig({ githubOwner: e.target.value })}
                  className="w-full min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  私有仓库名
                </label>
                <input
                  type="text"
                  value={config.githubRepo}
                  onChange={(e) => updateConfig({ githubRepo: e.target.value })}
                  className="w-full min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  数据分支
                </label>
                <input
                  type="text"
                  value={config.githubBranch}
                  onChange={(e) => updateConfig({ githubBranch: e.target.value })}
                  className="w-full min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  数据文件路径
                </label>
                <input
                  type="text"
                  value={config.githubPath}
                  onChange={(e) => updateConfig({ githubPath: e.target.value })}
                  className="w-full min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono"
                />
              </div>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                GitHub 专属同步 Token（Fine-grained PAT，仅授权此仓库读写）
              </label>
              <a
                href="https://github.com/settings/personal-access-tokens/new"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] font-semibold text-fr hover:underline inline-flex items-center gap-0.5"
              >
                <span>去生成</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <input
              type="password"
              value={config.githubToken}
              onChange={(e) => {
                const raw = e.target.value.trim();
                const ghcfgIdx = raw.indexOf('#ghcfg=');
                if (ghcfgIdx !== -1) {
                  try {
                    const decoded = LZString.decompressFromEncodedURIComponent(
                      raw.slice(ghcfgIdx + 7).trim()
                    );
                    const cfg = JSON.parse(decoded || '');
                    if (cfg?.githubToken) {
                      updateConfig({
                        provider: 'github',
                        githubOwner: cfg.githubOwner || config.githubOwner,
                        githubRepo: cfg.githubRepo || config.githubRepo,
                        githubBranch: cfg.githubBranch || 'main',
                        githubPath: cfg.githubPath || 'study-sync.json',
                        githubToken: cfg.githubToken,
                        autoSync: true,
                      });
                      addToast?.('已识别手机配对链接，自动填入同步配置！', 'success');
                      return;
                    }
                  } catch {
                    // fall through to normal token input
                  }
                }
                updateConfig({ githubToken: e.target.value });
              }}
              placeholder="粘贴 github_pat_... 或直接粘贴电脑端生成的 #ghcfg= 配对链接"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {onOpenScanner && (
            <button
              type="button"
              onClick={onOpenScanner}
              className="md:hidden w-full min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <ScanLine className="w-4 h-4" />
              <span>扫一扫电脑端配对二维码</span>
            </button>
          )}

          {config.githubToken && (
            <button
              type="button"
              onClick={() => setPairModalOpen(true)}
              className="w-full min-h-[42px] px-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-fr dark:text-blue-300 text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-blue-100 dark:hover:bg-blue-900/50"
            >
              <Smartphone className="w-4 h-4" />
              <span>生成手机一键配对二维码（免在手机手输 Token）</span>
            </button>
          )}
        </div>
      ) : (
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
      )}

      {/* Auto-sync Toggle */}
      <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800">
        <div>
          <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">
            开启自动云同步
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            本地更新后 2 秒防抖自动上传；打开或切回页面自动拉取并按 updatedAt 智能合并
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
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>最近同步失败：{lastError}</span>
            </span>
          ) : (
            <span>最近云端同步成功：{new Date(lastSyncedAt).toLocaleString()}</span>
          )}
        </div>
      )}

      {/* Setup Guide Modal (Adapts to GitHub or Supabase) */}
      <Modal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        title={isGitHub ? '1 分钟获取 GitHub 专属同步 Token' : 'Supabase 1 分钟免费配置指南'}
        subtitle={
          isGitHub
            ? '仅授权当前私有仓库读写权限，安全隔离且最长可设 1 年免重登'
            : '无需写后端代码，免费额度足够个人使用数十年'
        }
        maxWidth="max-w-xl"
      >
        {isGitHub ? (
          <div className="space-y-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            <ol className="list-decimal list-inside space-y-2.5 leading-relaxed">
              <li>
                打开 GitHub 细粒度密钥创建页：
                <a
                  href="https://github.com/settings/personal-access-tokens/new"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-1 text-fr font-semibold hover:underline inline-flex items-center gap-0.5"
                >
                  <span>github.com/settings/personal-access-tokens/new</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
              <li>
                <strong>Token name</strong> 填写 <code>study-sync-2027</code>，
                <strong>Expiration</strong> 选 <code>Custom（1 年）</code> 或 <code>No expiration</code>。
              </li>
              <li>
                <strong>Repository access</strong> 选择 <strong>Only select repositories</strong>，在下拉框中仅勾选私有数据仓库{' '}
                <code>
                  {config.githubOwner}/{config.githubRepo}
                </code>
                。
              </li>
              <li>
                往下找到 <strong>Permissions</strong> 区域，点击 <strong>+ Add permissions</strong> 按钮，搜索并勾选{' '}
                <strong>Contents</strong>；然后在下方出现的 <code>Contents</code> 行右侧把权限改为{' '}
                <strong>Read and write</strong>，滑到底部点击绿色 <strong>Generate token</strong> 并复制粘贴到本页即可！
              </li>
            </ol>

            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-3 text-xs text-emerald-800 dark:text-emerald-200 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                你的学习数据保存在独立的<strong>私有数据仓库</strong> <code>{config.githubOwner}/{config.githubRepo}</code> 的{' '}
                <code>{config.githubPath}</code> 中，即使网页代码仓库公开部署在 GitHub Pages 上，你的个人进度也 100% 私密；Token 仅保存在你自己的浏览器本地。
              </span>
            </div>
          </div>
        ) : (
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
                自定义一个「个人同步口令（Sync ID）」，在电脑和手机填入相同配置并开启「自动云同步」即可！
              </li>
            </ol>

            <div className="rounded-xl bg-slate-950 text-slate-100 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono text-slate-400">
                  study_sync 建表与 RLS Policy SQL
                </span>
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
        )}
      </Modal>

      {/* Mobile One-Scan Pairing QR Modal */}
      <Modal
        open={pairModalOpen}
        onClose={() => setPairModalOpen(false)}
        title="手机一键配对（免手输 Token）"
        subtitle="用手机相机扫码或在微信文件传输助手打开配对链接，自动填入云同步配置并立即拉取最新进度"
        maxWidth="max-w-sm"
      >
        <div className="space-y-4 text-center">
          <div className="inline-block p-3.5 bg-white rounded-2xl border border-slate-200 shadow-xs">
            {pairingUrl && <QRCodeSVG value={pairingUrl} size={184} level="L" />}
          </div>
          <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-3 py-2 text-[11px] text-amber-800 dark:text-amber-200 text-left leading-relaxed">
            ⚠️ 此二维码/链接包含你的仓库同步 Token，<strong>仅限本人手机扫码使用</strong>，请勿分享或发给他人。
          </div>
          <button
            type="button"
            onClick={handleCopyPairUrl}
            className="w-full min-h-[44px] px-4 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            {copiedPairUrl ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copiedPairUrl ? '已复制配对链接' : '复制配对链接发给手机'}</span>
          </button>
        </div>
      </Modal>
    </section>
  );
}
