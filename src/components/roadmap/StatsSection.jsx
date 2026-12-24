import React, { useMemo, useState } from 'react';
import { BarChart3, CalendarDays, Scale } from 'lucide-react';
import { formatDateKey } from '../../utils/storage';

function getHeatLevel(totalMins) {
  if (!totalMins || totalMins <= 0) return 0;
  if (totalMins < 30) return 1;
  if (totalMins < 60) return 2;
  if (totalMins < 105) return 3;
  return 4;
}

const HEAT_COLORS = [
  'bg-slate-100 dark:bg-slate-800/80',
  'bg-rose-200 dark:bg-rose-950',
  'bg-rose-300 dark:bg-rose-800',
  'bg-rose-500 dark:bg-rose-600',
  'bg-jp dark:bg-rose-500',
];

export function StatsSection({ dailyLogs }) {
  const [selectedDay, setSelectedDay] = useState(null);

  // Build 364-day (52 weeks) heatmap ending today
  const heatmapWeeks = useMemo(() => {
    const today = new Date();
    const end = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    // Align start to Sunday 51 weeks ago
    const start = new Date(end);
    start.setDate(end.getDate() - (51 * 7 + end.getDay()));

    const weeks = [];
    const cursor = new Date(start);
    let activeDaysCount = 0;

    while (cursor <= end) {
      const week = [];
      for (let d = 0; d < 7; d += 1) {
        if (cursor <= end) {
          const key = formatDateKey(cursor);
          const log = dailyLogs?.[key];
          const jp = Number(log?.jpMinutes) || 0;
          const fr = Number(log?.frMinutes) || 0;
          const total = jp + fr;
          if (total > 0) activeDaysCount += 1;
          week.push({
            key,
            jp,
            fr,
            total,
            level: getHeatLevel(total),
          });
        } else {
          week.push(null);
        }
        cursor.setDate(cursor.getDate() + 1);
      }
      weeks.push(week);
    }
    return { weeks, activeDaysCount };
  }, [dailyLogs]);

  // Build last 7 days JP vs FR comparison
  const last7Days = useMemo(() => {
    const today = new Date();
    const days = [];
    let sumJp = 0;
    let sumFr = 0;
    let maxMins = 60;

    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
      const key = formatDateKey(d);
      const log = dailyLogs?.[key];
      const jp = Number(log?.jpMinutes) || 0;
      const fr = Number(log?.frMinutes) || 0;
      sumJp += jp;
      sumFr += fr;
      maxMins = Math.max(maxMins, jp, fr, 60);
      const weekdayLabel = ['日', '一', '二', '三', '四', '五', '六'][d.getDay()];
      days.push({
        key,
        label: i === 0 ? '今日' : `周${weekdayLabel}`,
        shortDate: `${d.getMonth() + 1}/${d.getDate()}`,
        jp,
        fr,
      });
    }

    const total7 = sumJp + sumFr;
    const jpRatio = total7 > 0 ? Math.round((sumJp / total7) * 100) : 0;
    const frRatio = total7 > 0 ? 100 - jpRatio : 0;

    let balanceTip = '近 7 天暂无学习记录，完成今日首项任务即可开启双语 7:3 监控！';
    let balanceTone = 'slate';
    if (total7 > 0) {
      if (jpRatio > 78) {
        balanceTip = `近 7 天日语占比偏高（${jpRatio}:${frRatio}），别忘了每天 20 分钟法语 RFI / 渐进语法保底！`;
        balanceTone = 'fr';
      } else if (jpRatio < 62) {
        balanceTip = `近 7 天日语主攻占比偏低（${jpRatio}:${frRatio}），建议优先确保晚间 60 分钟日语主攻不缩水！`;
        balanceTone = 'jp';
      } else {
        balanceTip = `节奏非常稳健！近 7 天双语投入占比 ${jpRatio}:${frRatio}，紧贴 7:3 黄金分配目标。`;
        balanceTone = 'emerald';
      }
    }

    return { days, sumJp, sumFr, total7, jpRatio, frRatio, maxMins, balanceTip, balanceTone };
  }, [dailyLogs]);

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-4" aria-label="数据统计与7:3监控">
      {/* Annual Check-in Heatmap */}
      <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-sm flex flex-col justify-between gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
              <CalendarDays className="w-4 h-4 text-jp" />
              <span>年度打卡热力图</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              近一年累计打卡 <strong className="text-slate-900 dark:text-white">{heatmapWeeks.activeDaysCount}</strong> 天 · 点击或悬停方块查看单日详情
            </p>
          </div>
          <div className="flex items-center gap-1 text-[10px] text-slate-400">
            <span>少</span>
            {HEAT_COLORS.map((cls, i) => (
              <span key={i} className={`w-3 h-3 rounded-[3px] ${cls}`} />
            ))}
            <span>满额(105m+)</span>
          </div>
        </div>

        <div className="overflow-x-auto pb-1">
          <div className="inline-flex gap-[3px] min-w-max">
            {heatmapWeeks.weeks.map((week, wIdx) => (
              <div key={wIdx} className="flex flex-col gap-[3px]">
                {week.map((day, dIdx) =>
                  day ? (
                    <button
                      key={day.key}
                      type="button"
                      onClick={() => setSelectedDay(day)}
                      onMouseEnter={() => setSelectedDay(day)}
                      title={`${day.key}：共 ${day.total} 分钟（日语 ${day.jp}m / 法语 ${day.fr}m）`}
                      className={`w-3 h-3 rounded-[3px] transition-transform hover:scale-125 ${
                        HEAT_COLORS[day.level]
                      } ${
                        selectedDay?.key === day.key
                          ? 'ring-2 ring-slate-900 dark:ring-white'
                          : ''
                      }`}
                    />
                  ) : (
                    <span key={dIdx} className="w-3 h-3" />
                  )
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800 px-3.5 py-2 text-xs text-slate-600 dark:text-slate-300 flex flex-wrap items-center justify-between gap-2">
          {selectedDay ? (
            <>
              <span className="font-mono font-semibold text-slate-900 dark:text-white">
                {selectedDay.key}
              </span>
              <span>
                总计 <strong>{selectedDay.total}</strong> 分钟（
                <span className="text-jp font-semibold">日语 {selectedDay.jp}m</span> ·{' '}
                <span className="text-fr font-semibold">法语 {selectedDay.fr}m</span>）
              </span>
            </>
          ) : (
            <span>将鼠标悬停或点击任意热力格子，即可查看该日双语学习明细。</span>
          )}
        </div>
      </div>

      {/* Last 7 Days JP vs FR Comparison + 7:3 Monitor */}
      <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-sm flex flex-col justify-between gap-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-fr" />
              <span>近 7 天双语时长与 7:3 监控</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              近 7 天累计：
              <span className="text-jp font-semibold ml-1">日语 {last7Days.sumJp}m</span>
              <span className="mx-1">/</span>
              <span className="text-fr font-semibold">法语 {last7Days.sumFr}m</span>
            </p>
          </div>
          {last7Days.total7 > 0 && (
            <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-mono font-bold text-slate-700 dark:text-slate-200">
              {last7Days.jpRatio}:{last7Days.frRatio}
            </span>
          )}
        </div>

        {/* Bar Chart */}
        <div className="grid grid-cols-7 gap-2 items-end h-32 pt-4">
          {last7Days.days.map((d) => {
            const jpH = Math.round((d.jp / last7Days.maxMins) * 100);
            const frH = Math.round((d.fr / last7Days.maxMins) * 100);
            return (
              <div key={d.key} className="flex flex-col items-center gap-1.5 h-full justify-end">
                <div className="w-full flex items-end justify-center gap-1 flex-1">
                  <div
                    className="w-3 sm:w-3.5 rounded-t-md bg-jp transition-all duration-300"
                    style={{ height: `${Math.max(jpH, d.jp > 0 ? 8 : 3)}%`, opacity: d.jp > 0 ? 1 : 0.2 }}
                    title={`${d.key} 日语 ${d.jp} 分钟`}
                  />
                  <div
                    className="w-3 sm:w-3.5 rounded-t-md bg-fr transition-all duration-300"
                    style={{ height: `${Math.max(frH, d.fr > 0 ? 8 : 3)}%`, opacity: d.fr > 0 ? 1 : 0.2 }}
                    title={`${d.key} 法语 ${d.fr} 分钟`}
                  />
                </div>
                <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400 leading-none">
                  {d.label}
                </div>
              </div>
            );
          })}
        </div>

        {/* 7:3 Corrective Tip */}
        <div
          className={`rounded-xl px-3.5 py-2.5 text-xs leading-relaxed flex items-start gap-2 border ${
            last7Days.balanceTone === 'emerald'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
              : last7Days.balanceTone === 'jp'
              ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
              : last7Days.balanceTone === 'fr'
              ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200'
              : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
          }`}
        >
          <Scale className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{last7Days.balanceTip}</span>
        </div>
      </div>
    </section>
  );
}
