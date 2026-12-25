import React, { useState, useEffect, useCallback, useRef } from 'react';
import LZString from 'lz-string';
import { useStudyStore } from './hooks/useStudyStore';
import { useSRS } from './hooks/useSRS';
import { useReminder } from './hooks/useReminder';
import { useCloudSync } from './hooks/useCloudSync';
import { useSwipeNavigation } from './hooks/useSwipeNavigation';
import { decodeCompactSyncCode } from './utils/mergeData';
import { playGentleChime } from './utils/audio';
import { Header, NAV_ITEMS } from './components/layout/Header';
import { MobileNav } from './components/layout/MobileNav';
import { GoalDashboard } from './components/layout/GoalDashboard';
import { DailyProgressOrb } from './components/layout/DailyProgressOrb';
import { MiniFocusTimerBar } from './components/layout/MiniFocusTimerBar';
import { ToastContainer } from './components/common/ToastContainer';
import { Modal } from './components/common/Modal';
import { PostStudyQuizModal } from './components/common/PostStudyQuizModal';
import { GeminiMnemonicModal } from './components/common/GeminiMnemonicModal';
import { TodayView } from './components/today/TodayView';
import { KanaChartPage } from './components/kana/KanaChartPage';
import { FlashcardsView } from './components/flashcards/FlashcardsView';
import { RoadmapView } from './components/roadmap/RoadmapView';
import { MistakesView } from './components/mistakes/MistakesView';
import { SyncReminderView } from './components/sync/SyncReminderView';
import { SyncImportModal } from './components/sync/SyncImportModal';
import { QrScannerModal } from './components/sync/QrScannerModal';

export default function App() {
  const store = useStudyStore();
  const srs = useSRS(
    store.state.flashcards,
    store.setFlashcards,
    store.addToast,
    store.state.settings,
    store.deleteFlashcard
  );
  const reminder = useReminder(store.state.reminderSettings, store.addToast);
  const cloudSync = useCloudSync({
    state: store.state,
    localMutationCount: store.localMutationCount,
    applyRemoteState: store.applyRemoteState,
    addToast: store.addToast,
  });

  const [activeTab, setActiveTab] = useState('today');
  const [activeSessionTaskId, setActiveSessionTaskId] = useState(null);
  const [kanaChartOpen, setKanaChartOpen] = useState(false);
  const [settingsSection, setSettingsSection] = useState(null);
  const [dayMode, setDayMode] = useState(() => (new Date().getDay() === 0 ? 'sunday' : 'weekday'));
  const [flashcardPreset, setFlashcardPreset] = useState({ lang: 'all', mode: 'due' });

  // Pending import modal state (shared by #sync URL, paste sync code, and JSON file)
  const [pendingImport, setPendingImport] = useState({
    open: false,
    payload: null,
    sourceLabel: '同步数据',
  });
  const [pendingGhConfig, setPendingGhConfig] = useState(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [quizContext, setQuizContext] = useState(null);
  const [mnemonicCard, setMnemonicCard] = useState(null);

  // On-demand compact focus timer (persists across tabs, only shown after user starts a slot)
  const [timerTask, setTimerTask] = useState(null);
  const [timerSecondsLeft, setTimerSecondsLeft] = useState(0);
  const [timerTotalSeconds, setTimerTotalSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const timerEndTimeRef = useRef(null);

  const settleActiveFocusTimer = useCallback(
    (task) => {
      if (!task) return;
      setTimerRunning(false);
      timerEndTimeRef.current = null;
      playGentleChime('complete');
      store.settleTimerTask(task);
      setTimerTask(null);
      setTimerSecondsLeft(0);
      setTimerTotalSeconds(0);
      setQuizContext({
        title: `${task.slot} · ${task.title}`,
        subtitle: '专注计时完成！要不要做 5 道课后巩固题强化记忆？',
        lang: task.lang,
        stageId: task.stageId || '',
        geminiPrompt: task.geminiPrompt,
      });
    },
    [store]
  );

  // Countdown tick loop using real wall-clock deadline so mobile backgrounding stays accurate
  useEffect(() => {
    if (!timerRunning || !timerTask) return;
    if (!timerEndTimeRef.current) {
      timerEndTimeRef.current = Date.now() + (timerTask.minutes || 25) * 60 * 1000;
    }

    const interval = setInterval(() => {
      if (!timerEndTimeRef.current) return;
      const remaining = Math.ceil((timerEndTimeRef.current - Date.now()) / 1000);
      if (remaining <= 0) {
        clearInterval(interval);
        settleActiveFocusTimer(timerTask);
      } else {
        setTimerSecondsLeft(remaining);
      }
    }, 500);

    return () => clearInterval(interval);
  }, [timerRunning, timerTask, settleActiveFocusTimer]);

  const handleStartFocusTimer = useCallback(
    (task) => {
      if (!task) return;
      if (timerTask?.id === task.id) {
        if (timerRunning) {
          timerEndTimeRef.current = null;
          setTimerRunning(false);
          store.addToast(`已暂停「${task.slot}」专注计时`, 'info', 1800);
        } else {
          const baseSec = timerSecondsLeft > 0 ? timerSecondsLeft : (task.minutes || 25) * 60;
          setTimerSecondsLeft(baseSec);
          timerEndTimeRef.current = Date.now() + baseSec * 1000;
          setTimerRunning(true);
        }
        return;
      }

      const dur = (task.minutes || 25) * 60;
      setTimerTask(task);
      setTimerTotalSeconds(dur);
      setTimerSecondsLeft(dur);
      timerEndTimeRef.current = Date.now() + dur * 1000;
      setTimerRunning(true);
      store.addToast(`已开启「${task.slot} · ${task.minutes}m」专注计时`, 'info', 2200);
    },
    [timerTask, timerRunning, timerSecondsLeft, store]
  );

  const handleToggleMiniTimer = useCallback(() => {
    if (!timerTask) return;
    if (timerRunning) {
      timerEndTimeRef.current = null;
      setTimerRunning(false);
    } else {
      const baseSec =
        timerSecondsLeft > 0 ? timerSecondsLeft : timerTotalSeconds || (timerTask.minutes || 25) * 60;
      setTimerSecondsLeft(baseSec);
      timerEndTimeRef.current = Date.now() + baseSec * 1000;
      setTimerRunning(true);
    }
  }, [timerTask, timerRunning, timerSecondsLeft, timerTotalSeconds]);

  const handleResetMiniTimer = useCallback(() => {
    if (!timerTask) return;
    const dur = (timerTask.minutes || 25) * 60;
    timerEndTimeRef.current = null;
    setTimerRunning(false);
    setTimerTotalSeconds(dur);
    setTimerSecondsLeft(dur);
  }, [timerTask]);

  const handleAddFiveMinutes = useCallback(() => {
    if (!timerTask) return;
    const extra = 5 * 60;
    setTimerSecondsLeft((prev) => prev + extra);
    setTimerTotalSeconds((prev) => prev + extra);
    if (timerRunning && timerEndTimeRef.current) {
      timerEndTimeRef.current += extra * 1000;
    }
    store.addToast('已为当前专注时段延长 5 分钟', 'info', 1800);
  }, [timerTask, timerRunning, store]);

  const handleCloseMiniTimer = useCallback(() => {
    timerEndTimeRef.current = null;
    setTimerRunning(false);
    setTimerTask(null);
    setTimerSecondsLeft(0);
    setTimerTotalSeconds(0);
  }, []);

  const openImportPreview = useCallback((payload, sourceLabel = '同步数据') => {
    setPendingImport({ open: true, payload, sourceLabel });
  }, []);

  const handleScannedQrText = useCallback(
    (rawText) => {
      const text = String(rawText || '').trim();
      if (!text) return;

      // 1. GitHub Cloud Sync Pairing URL (#ghcfg=...)
      const ghcfgIdx = text.indexOf('#ghcfg=');
      if (ghcfgIdx !== -1) {
        try {
          const decoded = LZString.decompressFromEncodedURIComponent(
            text.slice(ghcfgIdx + 7).trim()
          );
          const cfg = JSON.parse(decoded || '');
          if (cfg?.provider === 'github' && cfg.githubOwner && cfg.githubRepo && cfg.githubToken) {
            setPendingGhConfig(cfg);
            return;
          }
        } catch {
          store.addToast('配对二维码解析失败，请重新生成后扫描。', 'error');
          return;
        }
      }

      // 2. Quick Transfer Sync URL or raw code (#sync=...)
      const syncIdx = text.indexOf('#sync=');
      const candidateCode = syncIdx !== -1 ? text.slice(syncIdx + 6).trim() : text;
      try {
        const parsed = decodeCompactSyncCode(candidateCode);
        if (parsed) {
          openImportPreview(parsed, '扫码识别同步数据');
          return;
        }
      } catch {
        // continue checking other formats
      }

      // 3. Raw GitHub PAT token
      if (/^(github_pat_|ghp_)[A-Za-z0-9_]+$/.test(text)) {
        cloudSync.updateConfig({
          provider: 'github',
          githubToken: text,
          autoSync: true,
        });
        setSettingsSection('cloud');
        setActiveTab('sync');
        store.addToast('已识别 GitHub Token 并自动填入，正在连接同步…', 'success');
        return;
      }

      store.addToast('未识别为本应用的同步或配对二维码，请扫描电脑端「设置」内生成的二维码。', 'warning', 4500);
    },
    [cloudSync, openImportPreview, store]
  );

  // Detect #sync=<compressed> or #ghcfg=<compressed> in URL hash (e.g. from mobile QR scan)
  useEffect(() => {
    const inspectHash = () => {
      const hash = window.location.hash || '';
      if (hash.startsWith('#ghcfg=')) {
        const code = hash.slice(7).trim();
        try {
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
        } catch {
          // ignore
        }
        if (!code) return;
        try {
          const decoded = LZString.decompressFromEncodedURIComponent(code);
          const cfg = JSON.parse(decoded || '');
          if (cfg?.provider === 'github' && cfg.githubOwner && cfg.githubRepo && cfg.githubToken) {
            setPendingGhConfig(cfg);
          } else {
            throw new Error('Invalid pairing config');
          }
        } catch {
          store.addToast('手机配对链接解析失败，请重新生成配对二维码。', 'error');
        }
        return;
      }

      if (!hash.startsWith('#sync=')) return;
      const code = hash.slice(6).trim();
      // Clean URL hash so reload doesn't re-prompt
      try {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      } catch {
        // ignore
      }
      if (!code) return;
      try {
        const parsed = decodeCompactSyncCode(code);
        if (!parsed) throw new Error('Invalid payload');
        openImportPreview(parsed, '扫码直达同步数据');
      } catch {
        store.addToast('扫码同步链接解析失败，数据可能被截断，请重试或改用粘贴同步码。', 'error');
      }
    };

    inspectHash();
    window.addEventListener('hashchange', inspectHash);
    return () => window.removeEventListener('hashchange', inspectHash);
  }, [openImportPreview, store]);

  const handleNavigateInternal = useCallback((target) => {
    if (target === 'flashcards') {
      setFlashcardPreset({ lang: 'jp', mode: 'due' });
      setActiveTab('flashcards');
    } else if (target === 'flashcards-fr') {
      setFlashcardPreset({ lang: 'fr', mode: 'due' });
      setActiveTab('flashcards');
    } else if (target === 'flashcards-leech') {
      setFlashcardPreset({ lang: 'all', mode: 'leech' });
      setActiveTab('flashcards');
    } else if (target === 'kana' || target === 'kana-chart') {
      setKanaChartOpen(true);
    } else if (target === 'mistakes') {
      setActiveTab('mistakes');
    } else if (target === 'roadmap') {
      setActiveTab('roadmap');
    } else if (target === 'sync') {
      setActiveTab('sync');
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  const handleConfirmImport = (mode) => {
    if (pendingImport.payload) {
      store.applyRemoteState(pendingImport.payload, mode);
    }
    setPendingImport({ open: false, payload: null, sourceLabel: '同步数据' });
  };

  const pendingMistakesCount = store.state.mistakes.filter((m) => m.status === 'pending').length;

  const hasOpenModal =
    pendingImport.open ||
    Boolean(quizContext) ||
    Boolean(mnemonicCard) ||
    scannerOpen ||
    Boolean(pendingGhConfig);

  const mainRef = useRef(null);

  const { indicator, enterAnim } = useSwipeNavigation({
    containerRef: mainRef,
    tabs: NAV_ITEMS,
    activeTab,
    disabled: hasOpenModal,
    canSwipeBackSubpage:
      kanaChartOpen ||
      (activeTab === 'sync' && Boolean(settingsSection)) ||
      (activeTab === 'today' && Boolean(activeSessionTaskId)),
    onSwipeBackSubpage: () => {
      if (kanaChartOpen) {
        setKanaChartOpen(false);
      } else if (activeTab === 'today' && activeSessionTaskId) {
        setActiveSessionTaskId(null);
      } else {
        setSettingsSection(null);
      }
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    },
    onSelectTab: (nextTab) => {
      setKanaChartOpen(false);
      setActiveTab(nextTab);
      setSettingsSection(null);
      setActiveSessionTaskId(null);
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    },
  });

  const enterAnimClass =
    enterAnim.direction === 'from-right'
      ? 'animate-tab-from-right'
      : enterAnim.direction === 'from-left'
      ? 'animate-tab-from-left'
      : '';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col overflow-x-clip">
      <Header
        activeTab={activeTab}
        onTabChange={(tab) => {
          setKanaChartOpen(false);
          setActiveTab(tab);
          if (tab !== 'sync') setSettingsSection(null);
          if (tab !== 'today') setActiveSessionTaskId(null);
        }}
        onOpenCloudSync={() => {
          setSettingsSection('cloud');
          setActiveTab('sync');
        }}
        onOpenScanner={() => setScannerOpen(true)}
        theme={store.state.settings.theme}
        onToggleTheme={store.toggleTheme}
        cloudSync={cloudSync}
        dueCount={srs.stats.dueCount}
        pendingMistakesCount={pendingMistakesCount}
      />

      <main
        ref={mainRef}
        className={`flex-1 max-w-6xl w-full mx-auto px-3.5 sm:px-4 pt-[max(0.75rem,env(safe-area-inset-top))] md:pt-4 ${
          timerTask ? 'pb-36 md:pb-24' : 'pb-24 md:pb-10'
        }`}
      >
        <div key={enterAnim.seq} className={`space-y-5 ${enterAnimClass}`}>
          {/* Top Full-Width Check-in Calendar Strip (shown on Today Overview & Roadmap only) */}
          {!kanaChartOpen && (activeTab === 'roadmap' || (activeTab === 'today' && !activeSessionTaskId)) && (
            <GoalDashboard
              metrics={store.metrics}
              dailyLogs={store.state.dailyLogs}
              onUpdateDailyLog={store.updateDailyLog}
            />
          )}

          {/* Standalone Pure Gojuon Reference Chart Page (accessible anytime without taking a bottom tab) */}
          {kanaChartOpen ? (
            <KanaChartPage
              onBack={() => {
                setKanaChartOpen(false);
                window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
              }}
              addToast={store.addToast}
            />
          ) : (
            <>
              {/* Active Tab View */}
              {activeTab === 'today' && (
                <TodayView
                  dayMode={dayMode}
                  onDayModeChange={setDayMode}
                  state={store.state}
                  metrics={store.metrics}
                  activeSessionTaskId={activeSessionTaskId}
                  onEnterSession={(taskId) => {
                    setActiveSessionTaskId(taskId);
                    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
                  }}
                  onExitSession={() => {
                    setActiveSessionTaskId(null);
                    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
                  }}
                  onOpenKanaChart={() => {
                    setKanaChartOpen(true);
                    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
                  }}
                  onUpdateTaskProgress={store.updateDailyTaskProgress}
                  onAutoCompleteTask={store.completeTaskAutomatically}
                  onUpdateKanaProgress={store.updateKanaProgress}
                  onGraduateGojuonStage={() => {
                    store.toggleRoadmapItem('q1', 'q1-1');
                    setActiveSessionTaskId(null);
                    store.addToast('恭喜五十音毕业！每日任务已自动进阶至「三类动词变形」阶段！', 'success', 4500);
                  }}
                  activeTimerTaskId={timerTask?.id || null}
                  isTimerRunning={timerRunning}
                  onStartFocusTimer={handleStartFocusTimer}
                  onNavigateInternal={handleNavigateInternal}
                  srs={srs}
                  onAddMistake={store.addMistake}
                  onAddCard={srs.addCard}
                  addToast={store.addToast}
                />
              )}

          {activeTab === 'flashcards' && (
            <FlashcardsView
              flashcards={store.state.flashcards}
              srs={srs}
              initialLangFilter={flashcardPreset.lang}
              initialDeckMode={flashcardPreset.mode}
              onTriggerPostStudyQuiz={(ctx) => setQuizContext(ctx)}
              onOpenMnemonic={(card) => setMnemonicCard(card)}
              onOpenDeckSettings={() => {
                setSettingsSection('deck');
                setActiveTab('sync');
              }}
              addToast={store.addToast}
            />
          )}

          {activeTab === 'roadmap' && (
            <RoadmapView
              dailyLogs={store.state.dailyLogs}
              roadmap={store.state.roadmap}
              onToggleItem={store.toggleRoadmapItem}
              onAddItem={store.addRoadmapItem}
              onDeleteItem={store.deleteRoadmapItem}
            />
          )}

          {activeTab === 'mistakes' && (
            <MistakesView
              mistakes={store.state.mistakes}
              onAddMistake={store.addMistake}
              onUpdateMistake={store.updateMistake}
              onDeleteMistake={store.deleteMistake}
              onConvertToCard={store.convertMistakeToCard}
              onTriggerMistakeDrill={(ctx) => setQuizContext(ctx)}
              addToast={store.addToast}
            />
          )}

              {activeTab === 'sync' && (
                <SyncReminderView
                  state={store.state}
                  srs={srs}
                  reminder={reminder}
                  cloudSync={cloudSync}
                  theme={store.state.settings.theme}
                  onToggleTheme={store.toggleTheme}
                  initialSection={settingsSection}
                  onSectionChange={setSettingsSection}
                  onOpenScanner={() => setScannerOpen(true)}
                  onUpdateDifficultyLevels={store.updateDifficultyLevels}
                  onUpdateReminderItem={store.updateReminderItem}
                  onUpdateWebhookUrl={store.updateWebhookUrl}
                  onPreviewImport={openImportPreview}
                  addToast={store.addToast}
                />
              )}
            </>
          )}
        </div>
      </main>

      {/* Viewport-Fixed Mobile Swipe Edge Indicator Pill (outside transformed main) */}
      {indicator.label && (
        <div
          aria-hidden="true"
          className={`md:hidden fixed top-1/2 -translate-y-1/2 z-40 pointer-events-none px-3.5 py-1.5 rounded-full bg-slate-900/85 dark:bg-white/90 text-white dark:text-slate-900 text-xs font-semibold shadow-lg backdrop-blur-sm ${
            indicator.direction === 'prev' ? 'left-3' : 'right-3'
          }`}
        >
          {indicator.direction === 'prev' ? `← ${indicator.label}` : `${indicator.label} →`}
        </div>
      )}

      <MobileNav
        activeTab={activeTab}
        onTabChange={(tab) => {
          setKanaChartOpen(false);
          setActiveTab(tab);
          setSettingsSection(null);
          setActiveSessionTaskId(null);
          window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        }}
        dueCount={srs.stats.dueCount}
        pendingMistakesCount={pendingMistakesCount}
      />

      <DailyProgressOrb
        metrics={store.metrics}
        dayMode={dayMode}
        activeTab={activeTab}
        hasActiveTimer={Boolean(timerTask)}
        onJumpToday={() => {
          setActiveTab('today');
          window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        }}
      />

      <MiniFocusTimerBar
        task={timerTask}
        secondsLeft={timerSecondsLeft}
        totalSeconds={timerTotalSeconds}
        isRunning={timerRunning}
        onToggleRun={handleToggleMiniTimer}
        onReset={handleResetMiniTimer}
        onAddFiveMinutes={handleAddFiveMinutes}
        onSettleNow={() => settleActiveFocusTimer(timerTask)}
        onClose={handleCloseMiniTimer}
      />

      <ToastContainer toasts={store.toasts} onDismiss={store.dismissToast} />

      <SyncImportModal
        open={pendingImport.open}
        onClose={() => setPendingImport({ open: false, payload: null, sourceLabel: '同步数据' })}
        payload={pendingImport.payload}
        sourceLabel={pendingImport.sourceLabel}
        onConfirm={handleConfirmImport}
      />

      <PostStudyQuizModal
        open={Boolean(quizContext)}
        onClose={() => setQuizContext(null)}
        context={quizContext}
        flashcards={store.state.flashcards}
        onAddMistake={store.addMistake}
        onOpenGeminiSettings={() => {
          setSettingsSection('gemini');
          setActiveTab('sync');
        }}
        addToast={store.addToast}
      />

      <GeminiMnemonicModal
        open={Boolean(mnemonicCard)}
        onClose={() => setMnemonicCard(null)}
        card={mnemonicCard}
        onOpenGeminiSettings={() => {
          setSettingsSection('gemini');
          setActiveTab('sync');
        }}
        addToast={store.addToast}
      />

      <QrScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onScanSuccess={handleScannedQrText}
        addToast={store.addToast}
      />

      <Modal
        open={Boolean(pendingGhConfig)}
        onClose={() => setPendingGhConfig(null)}
        title="确认启用 GitHub 私有仓库自动同步"
        subtitle="将自动保存配对配置并立即从云端拉取最新学习进度"
        maxWidth="max-w-sm"
      >
        {pendingGhConfig && (
          <div className="space-y-4">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3 text-xs font-mono space-y-1">
              <div>
                仓库：{pendingGhConfig.githubOwner}/{pendingGhConfig.githubRepo}
              </div>
              <div>
                分支：{pendingGhConfig.githubBranch || 'sync-data'} /{' '}
                {pendingGhConfig.githubPath || 'study-sync.json'}
              </div>
              <div>自动云同步：已开启</div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingGhConfig(null)}
                className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-300"
              >
                取消
              </button>
              <button
                type="button"
                onClick={() => {
                  cloudSync.updateConfig({
                    provider: 'github',
                    githubOwner: pendingGhConfig.githubOwner,
                    githubRepo: pendingGhConfig.githubRepo,
                    githubBranch: pendingGhConfig.githubBranch || 'sync-data',
                    githubPath: pendingGhConfig.githubPath || 'study-sync.json',
                    githubToken: pendingGhConfig.githubToken,
                    autoSync: true,
                  });
                  setPendingGhConfig(null);
                  setSettingsSection('cloud');
                  setActiveTab('sync');
                  store.addToast('配对成功！正在自动从 GitHub 私有仓库拉取最新进度…', 'success');
                }}
                className="min-h-[44px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
              >
                确认配对并同步
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
