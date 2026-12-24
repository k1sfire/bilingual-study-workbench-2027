import React from 'react';
import {
  CalendarCheck,
  Layers,
  Map as MapIcon,
  BookMarked,
  Settings,
  Sun,
  Moon,
  ScanLine,
} from 'lucide-react';
import { SyncStatusBadge } from '../common/SyncStatusBadge';

export const NAV_ITEMS = [
  { id: 'today', label: '今日', fullLabel: '今日 105m', icon: CalendarCheck },
  { id: 'flashcards', label: '词卡', fullLabel: '双语 SRS 词卡', icon: Layers },
  { id: 'roadmap', label: '路线', fullLabel: '2027 路线与统计', icon: MapIcon },
  { id: 'mistakes', label: '错题', fullLabel: '双语错题本', icon: BookMarked },
  { id: 'sync', label: '设置', fullLabel: '设置', icon: Settings },
];

export function Header({
  activeTab,
  onTabChange,
  onOpenCloudSync,
  onOpenScanner,
  theme,
  onToggleTheme,
  cloudSync,
  dueCount,
  pendingMistakesCount,
}) {
  return (
    <header
      className={`${
        activeTab === 'sync' ? 'block' : 'hidden md:block'
      } sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800`}
    >
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onTabChange('today')}
          className="flex items-center gap-2.5 text-left min-h-[44px]"
        >
          <img
            src="./icons/icon.svg"
            alt="Abandon"
            className="w-9 h-9 rounded-xl shadow-sm shrink-0 ring-1 ring-slate-200/80 dark:ring-slate-700/80"
          />
          <div className="leading-tight">
            <div className="font-bold text-sm sm:text-base text-slate-900 dark:text-slate-100 tracking-tight">
              Abandon
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block">
              <span className="text-jp font-semibold">日语 N2 主攻</span>
              <span className="mx-1.5">·</span>
              <span className="text-fr font-semibold">法语 B1 保底</span>
            </div>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1" aria-label="主导航">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const badge =
              item.id === 'flashcards' && dueCount > 0
                ? dueCount
                : item.id === 'mistakes' && pendingMistakesCount > 0
                ? pendingMistakesCount
                : null;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`min-h-[40px] px-3.5 py-2 rounded-xl text-sm font-medium inline-flex items-center gap-1.5 transition-all ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
                {badge !== null && (
                  <span
                    className={`ml-0.5 px-1.5 py-0.5 text-[10px] font-bold rounded-full leading-none ${
                      active
                        ? 'bg-jp text-white'
                        : 'bg-rose-100 dark:bg-rose-950 text-jp dark:text-rose-300'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right utilities */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {onOpenScanner && (
            <button
              type="button"
              onClick={onOpenScanner}
              aria-label="扫一扫同步配对"
              title="扫一扫电脑端配对或同步二维码"
              className="md:hidden min-h-[36px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-medium hover:opacity-90 transition-colors"
            >
              <ScanLine className="w-3.5 h-3.5" />
              <span>扫码</span>
            </button>
          )}
          <SyncStatusBadge
            cloudSync={cloudSync}
            onClick={() => (onOpenCloudSync ? onOpenCloudSync() : onTabChange('sync'))}
          />
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? '切换浅色模式' : '切换深色模式'}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </header>
  );
}
