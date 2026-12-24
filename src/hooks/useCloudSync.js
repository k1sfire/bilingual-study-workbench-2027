import { useState, useEffect, useCallback, useRef } from 'react';
import { safeGetStorage, safeSetStorage } from '../utils/storage';
import { isValidSyncPayload, smartMergeState } from '../utils/mergeData';

const CLOUD_CONFIG_KEY = 'bilingual_workbench_2027_cloud_cfg_v1';

export const SUPABASE_SETUP_SQL = `-- 1. 创建双端同步表
create table if not exists study_sync (
  sync_id text primary key,
  payload jsonb not null,
  updated_at timestamptz default now()
);

-- 2. 开启行级安全策略 (RLS) 并允许匿名客户端按口令读写
alter table study_sync enable row level security;

create policy "Allow public select on study_sync"
  on study_sync for select
  using (true);

create policy "Allow public insert on study_sync"
  on study_sync for insert
  with check (true);

create policy "Allow public update on study_sync"
  on study_sync for update
  using (true)
  with check (true);`;

const DEFAULT_CONFIG = {
  provider: 'github', // 'github' | 'supabase'
  // GitHub Private Data Repo Sync (dedicated private repo keeps personal logs private even if code repo is public)
  githubOwner: 'k1sfire',
  githubRepo: 'bilingual-study-data',
  githubBranch: 'main',
  githubPath: 'study-sync.json',
  githubToken: '',
  // Supabase REST API Sync
  supabaseUrl: '',
  anonKey: '',
  syncId: '',
  // Shared toggle
  autoSync: true,
};

function normalizeSupabaseUrl(url) {
  return String(url || '').trim().replace(/\/+$/, '');
}

function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64ToUtf8(b64) {
  const cleaned = String(b64 || '').replace(/\s+/g, '');
  const binary = atob(cleaned);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder('utf-8').decode(bytes);
}

async function fetchGitHubFile({ owner, repo, branch, path, token }) {
  const url = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(
    repo
  )}/contents/${path}?ref=${encodeURIComponent(branch)}`;

  const res = await fetch(url, {
    method: 'GET',
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    },
  });

  if (res.status === 404) {
    return { exists: false, sha: null, payload: null };
  }
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    let message = `HTTP ${res.status}`;
    try {
      const parsed = JSON.parse(errText);
      if (parsed?.message) message = `${message}: ${parsed.message}`;
    } catch {
      if (errText) message = `${message}: ${errText.slice(0, 100)}`;
    }
    throw new Error(message);
  }

  const data = await res.json();
  const decoded = base64ToUtf8(data.content || '');
  let payload = null;
  try {
    const parsed = JSON.parse(decoded);
    if (isValidSyncPayload(parsed)) {
      payload = parsed;
    }
  } catch {
    payload = null;
  }

  return { exists: true, sha: data.sha || null, payload };
}

async function putGitHubFile({ owner, repo, branch, path, token, payload, sha }) {
  const url = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(
    repo
  )}/contents/${path}`;

  const body = {
    message: `sync: update bilingual study progress (${new Date().toISOString()})`,
    content: utf8ToBase64(JSON.stringify(payload)),
    branch,
  };
  if (sha) body.sha = sha;

  const res = await fetch(url, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    const err = new Error(`HTTP ${res.status} ${errText.slice(0, 120)}`);
    err.status = res.status;
    throw err;
  }

  const data = await res.json();
  return data?.content?.sha || null;
}

export function useCloudSync({ state, localMutationCount, applyRemoteState, addToast }) {
  const [config, setConfig] = useState(() => {
    const saved = safeGetStorage(CLOUD_CONFIG_KEY, null);
    if (!saved || typeof saved !== 'object') return DEFAULT_CONFIG;
    // Preserve previous Supabase user preference if already filled
    const inferredProvider =
      saved.provider ||
      (saved.supabaseUrl && saved.anonKey && saved.syncId ? 'supabase' : 'github');
    // Auto-migrate legacy unconfigured default pointing at the public code repo -> private data repo
    const isLegacyDefault =
      saved.githubRepo === 'bilingual-study-workbench-2027' &&
      saved.githubBranch === 'sync-data' &&
      !saved.githubToken;
    return {
      ...DEFAULT_CONFIG,
      ...saved,
      ...(isLegacyDefault
        ? { githubRepo: 'bilingual-study-data', githubBranch: 'main' }
        : {}),
      provider: inferredProvider,
    };
  });

  // status: 'idle' | 'syncing' | 'synced' | 'error'
  const [syncStatus, setSyncStatus] = useState('idle');
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [lastError, setLastError] = useState('');

  const stateRef = useRef(state);
  stateRef.current = state;
  const lastFocusPullRef = useRef(0);
  const isPushingRef = useRef(false);
  const repushNeededRef = useRef(false);
  const pendingMutationRef = useRef(false);
  const debounceTimerRef = useRef(null);

  const isGitHubConfigured = Boolean(
    String(config.githubOwner || '').trim() &&
      String(config.githubRepo || '').trim() &&
      String(config.githubBranch || '').trim() &&
      String(config.githubPath || '').trim() &&
      String(config.githubToken || '').trim()
  );

  const isSupabaseConfigured = Boolean(
    normalizeSupabaseUrl(config.supabaseUrl) &&
      String(config.anonKey || '').trim() &&
      String(config.syncId || '').trim()
  );

  const isConfigured =
    config.provider === 'github' ? isGitHubConfigured : isSupabaseConfigured;

  useEffect(() => {
    safeSetStorage(CLOUD_CONFIG_KEY, config);
  }, [config]);

  const updateConfig = useCallback((patch) => {
    if (patch.githubToken !== undefined || patch.syncId !== undefined) {
      didInitialPullRef.current = false;
    }
    setConfig((prev) => ({ ...prev, ...patch }));
  }, []);

  const pushToCloud = useCallback(
    async ({ silent = false } = {}) => {
      if (isPushingRef.current) {
        repushNeededRef.current = true;
        return true;
      }

      if (config.provider === 'github') {
        const owner = String(config.githubOwner || '').trim();
        const repo = String(config.githubRepo || '').trim();
        const branch = String(config.githubBranch || 'main').trim();
        const path = String(config.githubPath || 'study-sync.json').trim();
        const token = String(config.githubToken || '').trim();

        if (!owner || !repo || !branch || !path || !token) {
          if (!silent) addToast('请先填写 GitHub 专属同步 Token', 'warning');
          return false;
        }

        isPushingRef.current = true;
        repushNeededRef.current = false;
        pendingMutationRef.current = false;
        setSyncStatus('syncing');
        setLastError('');

        const attemptPush = async () => {
          // Read latest remote first so we merge safely (with deletion tombstones) and always have fresh sha
          const remote = await fetchGitHubFile({ owner, repo, branch, path, token });
          const payloadToUpload = remote.payload
            ? smartMergeState(stateRef.current, remote.payload)
            : stateRef.current;

          await putGitHubFile({
            owner,
            repo,
            branch,
            path,
            token,
            payload: payloadToUpload,
            sha: remote.sha,
          });

          if (remote.payload) {
            applyRemoteState(payloadToUpload, 'merge', true);
          }
        };

        try {
          try {
            await attemptPush();
          } catch (err) {
            if (err?.status === 409) {
              // Concurrent edit from the other device: retry once with fresh remote merge
              await attemptPush();
            } else {
              throw err;
            }
          }
          setSyncStatus('synced');
          setLastSyncedAt(Date.now());
          if (!silent) addToast('已同步上传最新学习进度到 GitHub 私有仓库！', 'success');
          return true;
        } catch (err) {
          const msg = err?.message || 'GitHub 同步请求失败';
          setSyncStatus('error');
          setLastError(msg);
          if (!silent) addToast(`GitHub 上传失败：${msg}`, 'error');
          return false;
        } finally {
          isPushingRef.current = false;
          if (repushNeededRef.current) {
            repushNeededRef.current = false;
            setTimeout(() => {
              pushToCloud({ silent: true });
            }, 350);
          }
        }
      }

      // Supabase path
      const baseUrl = normalizeSupabaseUrl(config.supabaseUrl);
      const key = String(config.anonKey || '').trim();
      const syncId = String(config.syncId || '').trim();

      if (!baseUrl || !key || !syncId) {
        if (!silent) addToast('请先完整填写 Supabase URL、Anon Key 与个人同步口令', 'warning');
        return false;
      }

      isPushingRef.current = true;
      repushNeededRef.current = false;
      pendingMutationRef.current = false;
      setSyncStatus('syncing');
      setLastError('');

      try {
        const res = await fetch(`${baseUrl}/rest/v1/study_sync?on_conflict=sync_id`, {
          method: 'POST',
          headers: {
            apikey: key,
            Authorization: `Bearer ${key}`,
            'Content-Type': 'application/json',
            Prefer: 'resolution=merge-duplicates,return=minimal',
          },
          body: JSON.stringify({
            sync_id: syncId,
            payload: stateRef.current,
            updated_at: new Date().toISOString(),
          }),
        });

        if (!res.ok) {
          const errBody = await res.text().catch(() => '');
          throw new Error(`HTTP ${res.status} ${errBody.slice(0, 120)}`);
        }

        setSyncStatus('synced');
        setLastSyncedAt(Date.now());
        if (!silent) addToast('已成功上传最新学习数据到 Supabase 云端！', 'success');
        return true;
      } catch (err) {
        const msg = err?.message || '网络请求失败';
        setSyncStatus('error');
        setLastError(msg);
        if (!silent) addToast(`云端上传失败：${msg}`, 'error');
        return false;
      } finally {
        isPushingRef.current = false;
        if (repushNeededRef.current) {
          repushNeededRef.current = false;
          setTimeout(() => {
            pushToCloud({ silent: true });
          }, 350);
        }
      }
    },
    [
      config.provider,
      config.githubOwner,
      config.githubRepo,
      config.githubBranch,
      config.githubPath,
      config.githubToken,
      config.supabaseUrl,
      config.anonKey,
      config.syncId,
      applyRemoteState,
      addToast,
    ]
  );

  const pullFromCloud = useCallback(
    async ({ silent = false } = {}) => {
      if (config.provider === 'github') {
        const owner = String(config.githubOwner || '').trim();
        const repo = String(config.githubRepo || '').trim();
        const branch = String(config.githubBranch || 'main').trim();
        const path = String(config.githubPath || 'study-sync.json').trim();
        const token = String(config.githubToken || '').trim();

        if (!owner || !repo || !branch || !path || !token) {
          if (!silent) addToast('请先填写 GitHub 专属同步 Token', 'warning');
          return false;
        }

        setSyncStatus('syncing');
        setLastError('');

        try {
          const remote = await fetchGitHubFile({ owner, repo, branch, path, token });
          if (!remote.exists || !remote.payload) {
            // Remote sync file is empty/initial -> push local state to seed cloud
            await putGitHubFile({
              owner,
              repo,
              branch,
              path,
              token,
              payload: stateRef.current,
              sha: remote.sha,
            });
            setSyncStatus('synced');
            setLastSyncedAt(Date.now());
            if (!silent) addToast('云端数据已由当前设备初始化上传！', 'success');
            return true;
          }

          applyRemoteState(remote.payload, 'merge', silent);
          setSyncStatus('synced');
          setLastSyncedAt(Date.now());
          return true;
        } catch (err) {
          const msg = err?.message || 'GitHub 拉取失败';
          setSyncStatus('error');
          setLastError(msg);
          if (!silent) addToast(`GitHub 拉取失败：${msg}`, 'error');
          return false;
        }
      }

      // Supabase path
      const baseUrl = normalizeSupabaseUrl(config.supabaseUrl);
      const key = String(config.anonKey || '').trim();
      const syncId = String(config.syncId || '').trim();

      if (!baseUrl || !key || !syncId) {
        if (!silent) addToast('请先完整填写 Supabase URL、Anon Key 与个人同步口令', 'warning');
        return false;
      }

      setSyncStatus('syncing');
      setLastError('');

      try {
        const res = await fetch(
          `${baseUrl}/rest/v1/study_sync?sync_id=eq.${encodeURIComponent(syncId)}&select=payload,updated_at`,
          {
            method: 'GET',
            headers: {
              apikey: key,
              Authorization: `Bearer ${key}`,
              Accept: 'application/json',
            },
          }
        );

        if (!res.ok) {
          const errBody = await res.text().catch(() => '');
          throw new Error(`HTTP ${res.status} ${errBody.slice(0, 120)}`);
        }

        const rows = await res.json();
        if (!Array.isArray(rows) || rows.length === 0) {
          setSyncStatus('synced');
          setLastSyncedAt(Date.now());
          if (!silent) addToast('云端暂无该口令的备份记录，可点击「立即上传」初始化。', 'info');
          return true;
        }

        const remotePayload = rows[0]?.payload;
        if (isValidSyncPayload(remotePayload)) {
          applyRemoteState(remotePayload, 'merge', silent);
          setSyncStatus('synced');
          setLastSyncedAt(Date.now());
          return true;
        }
        throw new Error('云端数据格式无效');
      } catch (err) {
        const msg = err?.message || '网络请求失败';
        setSyncStatus('error');
        setLastError(msg);
        if (!silent) addToast(`云端拉取失败：${msg}`, 'error');
        return false;
      }
    },
    [
      config.provider,
      config.githubOwner,
      config.githubRepo,
      config.githubBranch,
      config.githubPath,
      config.githubToken,
      config.supabaseUrl,
      config.anonKey,
      config.syncId,
      applyRemoteState,
      addToast,
    ]
  );

  // Auto-pull on startup when autoSync is enabled & configured
  const didInitialPullRef = useRef(false);
  useEffect(() => {
    if (config.autoSync && isConfigured && !didInitialPullRef.current) {
      didInitialPullRef.current = true;
      pullFromCloud({ silent: true });
    }
  }, [config.autoSync, isConfigured, pullFromCloud]);

  // Auto-pull when returning to app (throttled >= 30s), and flush pending upload when leaving app
  useEffect(() => {
    if (!config.autoSync || !isConfigured) return;
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        if (pendingMutationRef.current) {
          if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
            debounceTimerRef.current = null;
          }
          pushToCloud({ silent: true });
        }
        return;
      }
      if (document.visibilityState !== 'visible') return;
      const now = Date.now();
      if (now - lastFocusPullRef.current < 30000) return;
      lastFocusPullRef.current = now;
      pullFromCloud({ silent: true });
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, [config.autoSync, isConfigured, pullFromCloud, pushToCloud]);

  // Debounced 2-second auto-upload after any local user mutation
  useEffect(() => {
    if (!config.autoSync || !isConfigured || localMutationCount === 0) return;
    pendingMutationRef.current = true;
    debounceTimerRef.current = setTimeout(() => {
      debounceTimerRef.current = null;
      pushToCloud({ silent: true });
    }, 2000);
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
    };
  }, [localMutationCount, config.autoSync, isConfigured, pushToCloud]);

  return {
    config,
    isConfigured,
    syncStatus,
    lastSyncedAt,
    lastError,
    updateConfig,
    pushToCloud,
    pullFromCloud,
  };
}
