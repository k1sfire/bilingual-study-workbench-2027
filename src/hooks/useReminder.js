import { useState, useEffect, useCallback, useRef } from 'react';
import { playGentleChime } from '../utils/audio';
import { getTodayKey } from '../utils/storage';

export function useReminder(reminderSettings, addToast) {
  const [permission, setPermission] = useState(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'unsupported';
  });

  const triggeredMapRef = useRef({});

  const requestPermission = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      addToast('当前浏览器不支持系统通知，建议导出 .ics 手机日历提醒！', 'warning');
      return 'unsupported';
    }
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result === 'granted') {
        addToast('已开启浏览器/PWA 通知权限！', 'success');
      } else if (result === 'denied') {
        addToast('通知权限被拒绝，请在浏览器站点设置中手动允许，或使用 .ics 日历提醒。', 'warning');
      }
      return result;
    } catch {
      addToast('请求通知权限失败，请检查浏览器设置。', 'warning');
      return permission;
    }
  }, [addToast, permission]);

  const sendSystemNotification = useCallback(
    async (title, body) => {
      playGentleChime('reminder');
      addToast(`${title}：${body}`, 'info', 5500);

      if (typeof window === 'undefined' || !('Notification' in window)) return false;
      if (Notification.permission !== 'granted') return false;

      try {
        if ('serviceWorker' in navigator) {
          const reg = await navigator.serviceWorker.getRegistration();
          if (reg && typeof reg.showNotification === 'function') {
            await reg.showNotification(title, {
              body,
              icon: './icons/icon-192.png',
              badge: './icons/icon-192.png',
              tag: 'bilingual-study-reminder',
              renotify: true,
            });
            return true;
          }
        }
        new Notification(title, {
          body,
          icon: './icons/icon-192.png',
        });
        return true;
      } catch (err) {
        console.warn('[reminder] System notification fallback failed:', err);
        return false;
      }
    },
    [addToast]
  );

  const sendWebhookPush = useCallback(
    async (url, title, body) => {
      const target = String(url || '').trim();
      if (!target) {
        addToast('请先填写有效的 Webhook 推送 URL（Bark 或 ntfy.sh）', 'warning');
        return false;
      }

      try {
        // Detect Bark style vs ntfy.sh style
        const isNtfy = /ntfy\.sh/i.test(target);
        if (isNtfy) {
          const res = await fetch(target, {
            method: 'POST',
            headers: {
              Title: title,
              Priority: 'default',
            },
            body,
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
        } else {
          // Bark / generic webhook: try POST JSON first, fallback to URL path
          const cleanBase = target.replace(/\/+$/, '');
          const barkUrl = `${cleanBase}/${encodeURIComponent(title)}/${encodeURIComponent(body)}`;
          await fetch(barkUrl, { method: 'GET', mode: 'no-cors' });
        }
        addToast('Webhook 推送请求已发出，请检查手机通知栏！', 'success');
        return true;
      } catch (err) {
        console.warn('[webhook] Push failed:', err);
        addToast(`推送失败：${err.message || '请检查推送地址与网络连通性'}`, 'error');
        return false;
      }
    },
    [addToast]
  );

  // 30-second polling checker while app is open
  useEffect(() => {
    const checkReminders = () => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const currentHHMM = `${hh}:${mm}`;
      const today = getTodayKey();

      (reminderSettings?.items || []).forEach((item) => {
        if (!item.enabled) return;
        if (item.time !== currentHHMM) return;

        const key = `${today}_${item.id}_${currentHHMM}`;
        if (triggeredMapRef.current[key]) return;
        triggeredMapRef.current[key] = true;

        const title = `⏰ 学习提醒 · ${item.label}`;
        const body = item.tip || '到点了，打开 Abandon 开始打卡吧！';
        sendSystemNotification(title, body);

        if (reminderSettings?.webhookUrl) {
          sendWebhookPush(reminderSettings.webhookUrl, title, body);
        }
      });
    };

    checkReminders();
    const timer = setInterval(checkReminders, 30000);
    return () => clearInterval(timer);
  }, [reminderSettings, sendSystemNotification, sendWebhookPush]);

  const sendTestNotification = useCallback(async () => {
    if (permission === 'default') {
      const granted = await requestPermission();
      if (granted !== 'granted') return;
    }
    await sendSystemNotification(
      '📚 Abandon 测试提醒',
      '通知通道工作正常！晚间日语主攻 60m + 法语保底 20m，稳步拿下 N2 & B1！'
    );
  }, [permission, requestPermission, sendSystemNotification]);

  return {
    permission,
    requestPermission,
    sendTestNotification,
    sendWebhookPush,
  };
}
