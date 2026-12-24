import React from 'react';
import { StatsSection } from './StatsSection';
import { QuarterCard } from './QuarterCard';

export function RoadmapView({
  dailyLogs,
  roadmap,
  onToggleItem,
  onAddItem,
  onDeleteItem,
}) {
  return (
    <div className="space-y-5">
      {/* Module 6: Heatmap & 7-day 7:3 Investment Monitor */}
      <StatsSection dailyLogs={dailyLogs} />

      {/* Module 4: 2027 4-Stage Roadmap */}
      <section className="space-y-3" aria-label="2027 全年四阶段路线图">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              2027 全年四阶段双语备考路线图
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              点击任意季度展开或折叠任务清单，勾选后实时计算阶段完成率
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {roadmap.map((quarter) => (
            <QuarterCard
              key={quarter.id}
              quarter={quarter}
              onToggleItem={onToggleItem}
              onAddItem={onAddItem}
              onDeleteItem={onDeleteItem}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
