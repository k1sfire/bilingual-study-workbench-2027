import React, { useState, useMemo } from 'react';
import {
  Flame,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  Sparkles,
  Check,
  Expand,
} from 'lucide-react';
import { formatDateKey, getTodayKey } from '../../utils/storage';
import { Modal } from '../common/Modal';

const WEEKDAY_LABELS = ['一', '二', '三', '四', '五', '六', '日'];

function getMondayBasedDay(date) {
  return (date.getDay() + 6) % 7; // Mon=0 ... Sun=6
}

export function GoalDashboard({ settings, metrics, dailyLogs = {}, onUpdateDailyLog, dayMode }) {
  const todayKey = getTodayKey();
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);
  const [editJp, setEditJp] = useState('75');
  const [editFr, setEditFr] = useState('30');

  const jpPct = Math.min(100, Math.round((metrics.totalJpHours / settings.jpGoalHours) * 100));
  const frPct = Math.min(100, Math.round((metrics.totalFrHours / settings.frGoalHours) * 100));

  const todayTarget = dayMode === 'sunday' ? 90 : 105;
  const todayPct = Math.min(100, Math.round((metrics.todayTotalMinutes / todayTarget) * 100));
  const isOverwork = metrics.todayTotalMinutes > 120;

  // Build current week (Mon - Sun) for the compact inline check-in calendar strip
  const currentWeekDays = useMemo(() => {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const offsetFromMon = getMondayBasedDay(todayStart);
    const monday = new Date(todayStart);
    monday.setDate(todayStart.getDate() - offsetFromMon);

    return Array.from({ length: 7 }, (_, idx) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + idx);
      const key = formatDateKey(d);
      const log = dailyLogs?.[key];
      const jp = Number(log?.jpMinutes) || 0;
      const fr = Number(log?.frMinutes) || 0;
      return {
        key,
        dayNum: d.getDate(),
        weekday: WEEKDAY_LABELS[idx],
        isToday: key === todayKey,
        jp,
        fr,
        total: jp + fr,
      };
    });
  }, [dailyLogs, todayKey]);

  // Monthly checked-in count for current viewMonth
  const monthStats = useMemo(() => {
    const { year, month } = viewMonth;
    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const leadingBlanks = getMondayBasedDay(firstDay);

    const cells = [];
    for (let i = 0; i < leadingBlanks; i += 1) {
      cells.push(null);
    }

    let checkedDays = 0;
    let monthJpMins = 0;
    let monthFrMins = 0;

    for (let day = 1; day <= daysInMonth; day += 1) {
      const d = new Date(year, month, day);
      const key = formatDateKey(d);
      const log = dailyLogs?.[key];
      const jp = Number(log?.jpMinutes) || 0;
      const fr = Number(log?.frMinutes) || 0;
      const total = jp + fr;
      if (total > 0) checkedDays += 1;
      monthJpMins += jp;
      monthFrMins += fr;
      cells.push({
        key,
        dayNum: day,
        isToday: key === todayKey,
        jp,
        fr,
        total,
      });
    }

    return {
      cells,
      checkedDays,
      daysInMonth,
      monthJpHours: Number((monthJpMins / 60).toFixed(1)),
      monthFrHours: Number((monthFrMins / 60).toFixed(1)),
    };
  }, [viewMonth, dailyLogs, todayKey]);

  // Count checked days in real current month for compact header subtitle
  const currentMonthCheckedCount = useMemo(() => {
    const now = new Date();
    const prefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-`;
    return Object.entries(dailyLogs || {}).filter(([k, v]) => {
      if (!k.startsWith(prefix) || !v) return false;
      return (Number(v.jpMinutes) || 0) + (Number(v.frMinutes) || 0) > 0;
    }).length;
  }, [dailyLogs]);

  const openCalendarForDate = (dateKey) => {
    const parts = String(dateKey || todayKey).split('-').map(Number);
    if (parts.length === 3 && !parts.some(Number.isNaN)) {
      setViewMonth({ year: parts[0], month: parts[1] - 1 });
    }
    selectDayInModal(dateKey || todayKey);
    setCalendarOpen(true);
  };

  const selectDayInModal = (dateKey) => {
    setSelectedDateKey(dateKey);
    const log = dailyLogs?.[dateKey];
    const jp = Number(log?.jpMinutes) || 0;
    const fr = Number(log?.frMinutes) || 0;
    setEditJp(String(jp));
    setEditFr(String(fr));
  };

  const shiftMonth = (delta) => {
    setViewMonth((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  const handleSaveSelectedDay = (e) => {
    e.preventDefault();
    onUpdateDailyLog?.(selectedDateKey, editJp, editFr);
  };

  const handleQuickFullCheckIn = () => {
    setEditJp('75');
    setEditFr('30');
    onUpdateDailyLog?.(selectedDateKey, 75, 30);
  };

  const selectedLog = dailyLogs?.[selectedDateKey] || { jpMinutes: 0, frMinutes: 0 };
  const selectedTotal = (Number(selectedLog.jpMinutes) || 0) + (Number(selectedLog.frMinutes) || 0);

  return (
    <section className="space-y-3" aria-label="打卡日历与目标仪表盘">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        {/* Check-in Calendar Card (replaces Countdown) */}
        <div className="md:col-span-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => openCalendarForDate(todayKey)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-100 hover:text-jp transition-colors"
              title="点击展开整月打卡日历与补卡"
            >
              <CalendarDays className="w-4 h-4 text-jp" />
              <span>打卡日历</span>
              <span className="text-[11px] font-normal text-slate-400">
                本月 {currentMonthCheckedCount} 天
              </span>
              <Expand className="w-3 h-3 text-slate-400" />
            </button>

            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-800 text-[11px] font-bold text-amber-700 dark:text-amber-300">
              <Flame className="w-3 h-3 text-amber-500" />
              <span>连续 {metrics.streak} 天</span>
            </span>
          </div>

          {/* Mon-Sun Weekly Check-in Calendar Strip */}
          <div className="grid grid-cols-7 gap-1">
            {currentWeekDays.map((d) => {
              const checked = d.total > 0;
              const full = d.total >= 90;
              return (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => openCalendarForDate(d.key)}
                  title={`${d.key}：共 ${d.total} 分钟（日语 ${d.jp}m / 法语 ${d.fr}m）`}
                  className={`min-h-[54px] rounded-xl flex flex-col items-center justify-center gap-0.5 transition-all border ${
                    d.isToday
                      ? checked
                        ? 'bg-jp text-white border-jp shadow-xs'
                        : 'bg-rose-50/70 dark:bg-rose-950/40 text-jp border-jp/60 ring-1 ring-jp/30'
                      : full
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                      : checked
                      ? 'bg-rose-50/80 dark:bg-rose-950/40 text-jp dark:text-rose-300 border-rose-200 dark:border-rose-900'
                      : 'bg-slate-50/80 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border-transparent hover:border-slate-200 dark:hover:border-slate-700'
                  }`}
                >
                  <span
                    className={`text-[10px] leading-none ${
                      d.isToday && checked ? 'text-rose-100' : 'opacity-75'
                    }`}
                  >
                    {d.weekday}
                  </span>
                  <span className="text-xs font-bold font-mono leading-tight">{d.dayNum}</span>
                  <div className="h-2 flex items-center justify-center gap-0.5">
                    {checked ? (
                      <>
                        {d.jp > 0 && (
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              d.isToday ? 'bg-white' : 'bg-jp'
                            }`}
                          />
                        )}
                        {d.fr > 0 && (
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              d.isToday ? 'bg-blue-200' : 'bg-fr'
                            }`}
                          />
                        )}
                      </>
                    ) : (
                      <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600 opacity-50" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Annual Hours Progress (JP 500h + FR 180h) */}
        <div className="md:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm flex flex-col justify-center gap-3">
          {/* JP 500h */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-jp inline-block" />
                日语 N2 主攻（70%）
              </span>
              <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                <span className="text-jp">{metrics.totalJpHours}</span> / {settings.jpGoalHours} 小时
                <span className="text-slate-400 font-normal ml-1">({jpPct}%)</span>
              </span>
            </div>
            <div className="h-2.5 bg-rose-100/80 dark:bg-rose-950/60 rounded-full overflow-hidden">
              <div
                className="h-full bg-jp rounded-full transition-all duration-500"
                style={{ width: `${Math.max(jpPct, metrics.totalJpHours > 0 ? 2 : 0)}%` }}
              />
            </div>
          </div>

          {/* FR 180h */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-fr inline-block" />
                法语 B1 保底（30%）
              </span>
              <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                <span className="text-fr">{metrics.totalFrHours}</span> / {settings.frGoalHours} 小时
                <span className="text-slate-400 font-normal ml-1">({frPct}%)</span>
              </span>
            </div>
            <div className="h-2.5 bg-blue-100/80 dark:bg-blue-950/60 rounded-full overflow-hidden">
              <div
                className="h-full bg-fr rounded-full transition-all duration-500"
                style={{ width: `${Math.max(frPct, metrics.totalFrHours > 0 ? 2 : 0)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Today Anti-burnout Progress */}
        <div
          className={`md:col-span-3 rounded-2xl border p-4 shadow-sm flex flex-col justify-center ${
            isOverwork
              ? 'bg-amber-50/90 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800'
              : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800'
          }`}
        >
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1">
              {isOverwork ? (
                <ShieldAlert className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
              )}
              今日防透支进度
            </span>
            <span className="text-[11px] text-slate-400">
              {dayMode === 'sunday' ? '周日复盘' : '工作日'}
            </span>
          </div>
          <div className="flex items-baseline justify-between mt-0.5 mb-2">
            <div className="font-mono text-base sm:text-lg font-black text-slate-900 dark:text-white">
              今日已学{' '}
              <span
                className={
                  isOverwork
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-emerald-600 dark:text-emerald-400'
                }
              >
                {metrics.todayTotalMinutes}
              </span>{' '}
              <span className="text-xs font-semibold text-slate-400">/ {todayTarget} 分钟</span>
            </div>
          </div>
          <div className="h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isOverwork
                  ? 'bg-amber-500'
                  : todayPct >= 100
                  ? 'bg-emerald-500'
                  : 'bg-gradient-to-r from-jp to-fr'
              }`}
              style={{ width: `${todayPct}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
            <span>日语 {metrics.todayJpMinutes}m</span>
            <span>法语 {metrics.todayFrMinutes}m</span>
          </div>
        </div>
      </div>

      {/* Gentle Anti-Burnout Banner when > 120 minutes */}
      {isOverwork && (
        <div className="rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
          <div>
            <span className="font-semibold">防倦怠温和提示：</span>
            你今天已经专注学习了 <strong>{metrics.todayTotalMinutes} 分钟</strong>（超过 120
            分钟健康上限）。备考是全年马拉松而非百米冲刺，大脑需要睡眠巩固记忆，建议今天到此为止、明天继续保持节奏！
          </div>
        </div>
      )}

      {/* Full Monthly Check-in Calendar Modal */}
      <Modal
        open={calendarOpen}
        onClose={() => setCalendarOpen(false)}
        title="双语学习打卡日历"
        subtitle="点击任意日期查看明细，或手动补卡/微调当日日语与法语时长"
        maxWidth="max-w-lg"
      >
        <div className="space-y-4">
          {/* Month Navigation + Summary */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                aria-label="上个月"
                className="min-h-[40px] min-w-[40px] rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-white px-2">
                {viewMonth.year} 年 {viewMonth.month + 1} 月
              </div>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                aria-label="下个月"
                className="min-h-[40px] min-w-[40px] rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                const now = new Date();
                setViewMonth({ year: now.getFullYear(), month: now.getMonth() });
                selectDayInModal(todayKey);
              }}
              className="min-h-[38px] px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
            >
              回到今天
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-slate-50 dark:bg-slate-800/60 rounded-xl px-3.5 py-2.5">
            <span>
              本月已打卡 <strong className="text-slate-900 dark:text-white">{monthStats.checkedDays}</strong> /{' '}
              {monthStats.daysInMonth} 天
            </span>
            <span className="font-mono">
              <span className="text-jp font-semibold">日语 {monthStats.monthJpHours}h</span>
              <span className="mx-1.5 text-slate-400">·</span>
              <span className="text-fr font-semibold">法语 {monthStats.monthFrHours}h</span>
            </span>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-slate-400">
            {WEEKDAY_LABELS.map((w) => (
              <div key={w}>周{w}</div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1.5">
            {monthStats.cells.map((cell, idx) => {
              if (!cell) return <div key={`blank-${idx}`} className="h-12" />;
              const isSelected = cell.key === selectedDateKey;
              const checked = cell.total > 0;
              const full = cell.total >= 90;

              return (
                <button
                  key={cell.key}
                  type="button"
                  onClick={() => selectDayInModal(cell.key)}
                  className={`h-12 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-all border ${
                    isSelected
                      ? 'ring-2 ring-slate-900 dark:ring-white border-slate-900 dark:border-white'
                      : 'border-transparent'
                  } ${
                    full
                      ? 'bg-emerald-500 text-white font-bold'
                      : checked
                      ? 'bg-rose-100 dark:bg-rose-950/70 text-jp dark:text-rose-200 font-bold'
                      : cell.isToday
                      ? 'bg-slate-100 dark:bg-slate-800 text-jp font-bold'
                      : 'bg-slate-50 dark:bg-slate-950/60 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="text-xs font-mono leading-none">{cell.dayNum}</span>
                  <div className="flex items-center gap-0.5 h-2">
                    {checked ? (
                      <>
                        {cell.jp > 0 && (
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${full ? 'bg-white' : 'bg-jp'}`}
                          />
                        )}
                        {cell.fr > 0 && (
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${full ? 'bg-blue-100' : 'bg-fr'}`}
                          />
                        )}
                      </>
                    ) : cell.isToday ? (
                      <span className="text-[9px] leading-none">今</span>
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Day Detail & Quick Check-in / Edit */}
          <form
            onSubmit={handleSaveSelectedDay}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                {selectedDateKey}
                <span className="ml-2 font-normal text-slate-500 dark:text-slate-400">
                  {selectedTotal > 0 ? `已打卡 · 共 ${selectedTotal} 分钟` : '暂未打卡'}
                </span>
              </div>
              <button
                type="button"
                onClick={handleQuickFullCheckIn}
                className="min-h-[36px] px-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-semibold inline-flex items-center gap-1 hover:bg-emerald-100"
              >
                <Check className="w-3.5 h-3.5" />
                <span>一键满额补卡 (75m+30m)</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-jp mb-1">
                  日语时长（分钟）
                </label>
                <input
                  type="number"
                  min="0"
                  max="600"
                  value={editJp}
                  onChange={(e) => setEditJp(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-fr mb-1">
                  法语时长（分钟）
                </label>
                <input
                  type="number"
                  min="0"
                  max="600"
                  value={editFr}
                  onChange={(e) => setEditFr(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="min-h-[42px] px-5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs sm:text-sm font-semibold hover:opacity-90"
              >
                保存当日打卡记录
              </button>
            </div>
          </form>
        </div>
      </Modal>
    </section>
  );
}
