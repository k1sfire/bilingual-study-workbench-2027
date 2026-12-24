import React, { useState } from 'react';
import { BellRing, CalendarPlus, Send, Bell, CheckCircle2, Smartphone } from 'lucide-react';
import { downloadStudyIcs } from '../../utils/icsGenerator';

export function ReminderPanel({
  reminderSettings,
  reminder,
  onUpdateReminderItem,
  onUpdateWebhookUrl,
  addToast,
}) {
  const [webhookDraft, setWebhookDraft] = useState(reminderSettings.webhookUrl || '');

  const handleExportIcs = () => {
    const count = downloadStudyIcs(reminderSettings.items || []);
    addToast(`已生成并下载 ${count} 个每日重复学习提醒（.ics 手机日历文件）！`, 'success', 4500);
  };

  const handleSaveAndTestWebhook = async () => {
    onUpdateWebhookUrl(webhookDraft);
    await reminder.sendWebhookPush(
      webhookDraft,
      '📚 Abandon 推送测试',
      'Webhook 推送配置成功！到点将自动推送日语 N2 / 法语 B1 学习提醒。'
    );
  };

  return (
    <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-5">
      <div>
        <h3 className="text-base font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
          <BellRing className="w-5 h-5 text-jp" />
          <span>手机弹窗提醒（三重保障）</span>
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          自定义每日 3 段学习时间，结合系统日历 .ics + PWA 通知 + Bark/ntfy 推送，确保锁屏也能准点响铃。
        </p>
      </div>

      {/* 1. Custom 3 Daily Reminder Times */}
      <div className="space-y-2.5">
        <div className="text-xs font-bold text-slate-600 dark:text-slate-300">
          ① 自定义每日 3 段提醒时间
        </div>
        {(reminderSettings.items || []).map((item) => (
          <div
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50"
          >
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                {item.label}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {item.tip}
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <input
                type="time"
                value={item.time}
                onChange={(e) => onUpdateReminderItem(item.id, { time: e.target.value })}
                aria-label={`${item.label} 提醒时间`}
                className="min-h-[42px] px-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono font-semibold text-slate-900 dark:text-white"
              />
              <button
                type="button"
                role="switch"
                aria-checked={item.enabled}
                onClick={() => onUpdateReminderItem(item.id, { enabled: !item.enabled })}
                className={`min-h-[42px] px-3 rounded-xl text-xs font-bold border transition-colors ${
                  item.enabled
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-500 border-slate-300 dark:border-slate-700'
                }`}
              >
                {item.enabled ? '已开启' : '已关闭'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* 2. Core Must-Have: Export RFC 5545 .ics */}
      <div className="rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-900/60 p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="text-xs font-bold text-jp dark:text-rose-300 inline-flex items-center gap-1.5">
            <Smartphone className="w-4 h-4" />
            <span>② 核心必做：手机系统日历 .ics 重复闹钟（锁屏必弹）</span>
          </div>
        </div>
        <button
          type="button"
          onClick={handleExportIcs}
          className="w-full min-h-[46px] px-4 rounded-xl bg-jp hover:bg-jp-dark text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
        >
          <CalendarPlus className="w-4 h-4" />
          <span>导出日历提醒（iOS/安卓锁屏必弹 .ics）</span>
        </button>
        <div className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed space-y-0.5">
          <p>• iOS：Safari 下载后点击文件 → 右上角「全部添加」即可写入系统日历（含提前 5 分钟 + 准点双响铃）。</p>
          <p>• 安卓：点击下载的 `.ics` 文件，选择「系统日历」或「Google 日历」一键导入每日循环日程。</p>
        </div>
      </div>

      {/* 3. Browser / PWA Notifications */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5">
            <Bell className="w-4 h-4 text-fr" />
            <span>③ 浏览器 / PWA 系统通知 + 30 秒定时检查</span>
          </div>
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
              reminder.permission === 'granted'
                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
            }`}
          >
            {reminder.permission === 'granted'
              ? '权限已授予'
              : reminder.permission === 'denied'
              ? '权限已禁用'
              : reminder.permission === 'unsupported'
              ? '浏览器不支持'
              : '未授权'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            onClick={reminder.requestPermission}
            className="min-h-[44px] px-4 rounded-xl bg-fr hover:bg-fr-dark text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>开启通知权限</span>
          </button>
          <button
            type="button"
            onClick={reminder.sendTestNotification}
            className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center justify-center gap-1.5"
          >
            <BellRing className="w-4 h-4 text-jp" />
            <span>发送测试弹窗</span>
          </button>
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          应用打开期间每 30 秒自动检查提醒时间，到点优先通过 Service Worker 弹窗并播放柔和 Web Audio 提示音。
        </p>
      </div>

      {/* 4. Optional Webhook Push (Bark / ntfy.sh) */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-2.5">
        <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
          ④ 进阶可选：手机 Webhook 推送接口（iOS Bark / ntfy.sh）
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="url"
            value={webhookDraft}
            onChange={(e) => setWebhookDraft(e.target.value)}
            onBlur={() => onUpdateWebhookUrl(webhookDraft)}
            placeholder="自定义推送 URL（如 https://api.day.app/你的Key 或 https://ntfy.sh/主题，留空不启用）"
            className="flex-1 min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-fr"
          />
          <button
            type="button"
            onClick={handleSaveAndTestWebhook}
            className="min-h-[44px] px-4 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 shrink-0"
          >
            <Send className="w-4 h-4" />
            <span>测试推送</span>
          </button>
        </div>
      </div>
    </section>
  );
}
