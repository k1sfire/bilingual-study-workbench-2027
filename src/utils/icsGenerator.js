/**
 * RFC 5545 compliant .ics generator for daily recurring mobile calendar reminders.
 */

function pad2(n) {
  return String(n).padStart(2, '0');
}

function escapeIcsText(str = '') {
  return String(str)
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function formatUtcStamp(date = new Date()) {
  return (
    date.getUTCFullYear() +
    pad2(date.getUTCMonth() + 1) +
    pad2(date.getUTCDate()) +
    'T' +
    pad2(date.getUTCHours()) +
    pad2(date.getUTCMinutes()) +
    pad2(date.getUTCSeconds()) +
    'Z'
  );
}

function formatLocalDateTime(date, hh, mm) {
  return (
    date.getFullYear() +
    pad2(date.getMonth() + 1) +
    pad2(date.getDate()) +
    'T' +
    pad2(hh) +
    pad2(mm) +
    '00'
  );
}

export function generateStudyIcs(reminders = []) {
  const now = new Date();
  const dtStamp = formatUtcStamp(now);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//2027 Bilingual Study Workbench//JP N2 + FR B1//CN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Abandon 每日提醒',
  ];

  reminders.forEach((item) => {
    const [hhRaw, mmRaw] = String(item.time || '08:00').split(':');
    const hh = Math.min(23, Math.max(0, Number(hhRaw) || 0));
    const mm = Math.min(59, Math.max(0, Number(mmRaw) || 0));
    const durationMin = item.duration || 25;

    const startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm, 0);
    const endDate = new Date(startDate.getTime() + durationMin * 60000);

    const dtStart = formatLocalDateTime(startDate, startDate.getHours(), startDate.getMinutes());
    const dtEnd = formatLocalDateTime(endDate, endDate.getHours(), endDate.getMinutes());

    lines.push('BEGIN:VEVENT');
    lines.push(`UID:bilingual-2027-${item.id}@study-workbench.local`);
    lines.push(`DTSTAMP:${dtStamp}`);
    lines.push(`DTSTART:${dtStart}`);
    lines.push(`DTEND:${dtEnd}`);
    lines.push('RRULE:FREQ=DAILY');
    lines.push(`SUMMARY:${escapeIcsText(`📚 ${item.label}`)}`);
    lines.push(`DESCRIPTION:${escapeIcsText(item.tip || '打开 Abandon 开始今日打卡！')}`);
    // 5 minutes before alarm
    lines.push('BEGIN:VALARM');
    lines.push('ACTION:DISPLAY');
    lines.push('TRIGGER:-PT5M');
    lines.push(`DESCRIPTION:${escapeIcsText(`5分钟后开始：${item.label}`)}`);
    lines.push('END:VALARM');
    // On-time alarm
    lines.push('BEGIN:VALARM');
    lines.push('ACTION:DISPLAY');
    lines.push('TRIGGER:PT0M');
    lines.push(`DESCRIPTION:${escapeIcsText(`到点了！立即开启：${item.label}`)}`);
    lines.push('END:VALARM');
    lines.push('END:VEVENT');
  });

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function downloadStudyIcs(reminders) {
  const active = reminders.filter((r) => r.enabled);
  const targetList = active.length > 0 ? active : reminders;
  const content = generateStudyIcs(targetList);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = '2027-bilingual-study-reminders.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return targetList.length;
}
