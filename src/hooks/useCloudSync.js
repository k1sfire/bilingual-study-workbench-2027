import { useState, useEffect, useCallback, useRef } from 'react';
import { safeGetStorage, safeSetStorage } from '../utils/storage';
import { isValidSyncPayload } from '../utils/mergeData';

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

function normalizeSupabaseUrl(url) {
  return String(url || '').trim().replace(/\/+$/, '');
}

export function useCloudSync({ state, localMutationCount, applyRemoteState, addToast }) {
  const [config, setConfig] = useState(() =>
    safeGetStorage(CLOUD_CONFIG_KEY, {
      supabaseUrl: '',
      anonKey: '',
      syncId: '',
      autoSync: false,
    })
  );

  // status: 'idle' | 'syncing' | 'synced' | 'error'
  const [syncStatus, setSyncStatus] = useState('idle');
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [lastError, setLastError] = useState('');

  const stateRef = useRef(state);
  stateRef.current = state;

  const isConfigured = Boolean(
    normalizeSupabaseUrl(config.supabaseUrl) &&
      String(config.anonKey || '').trim() &&
      String(config.syncId || '').trim()
  );

  useEffect(() => {
    safeSetStorage(CLOUD_CONFIG_KEY, config);
  }, [config]);

  const updateConfig = useCallback((patch) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  }, []);

  const pushToCloud = useCallback(
    async ({ silent = false } = {}) => {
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
      }
    },
    [config.supabaseUrl, config.anonKey, config.syncId, addToast]
  );

  const pullFromCloud = useCallback(
    async ({ silent = false } = {}) => {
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
    [config.supabaseUrl, config.anonKey, config.syncId, applyRemoteState, addToast]
  );

  // Auto-pull on startup when autoSync is enabled & configured
  const didInitialPullRef = useRef(false);
  useEffect(() => {
    if (config.autoSync && isConfigured && !didInitialPullRef.current) {
      didInitialPullRef.current = true;
      pullFromCloud({ silent: true });
    }
  }, [config.autoSync, isConfigured, pullFromCloud]);

  // Debounced 2-second auto-upload after any local user mutation
  useEffect(() => {
    if (!config.autoSync || !isConfigured || localMutationCount === 0) return;
    const timer = setTimeout(() => {
      pushToCloud({ silent: true });
    }, 2000);
    return () => clearTimeout(timer);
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
