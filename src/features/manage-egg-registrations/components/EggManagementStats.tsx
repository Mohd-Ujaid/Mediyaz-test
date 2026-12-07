"use client";

import type { EggManagementTab, EggStatusCounts } from "../constants";

interface EggManagementStatsProps {
  activeTab: EggManagementTab;
  statusCounts: EggStatusCounts;
  onTabChange: (tab: EggManagementTab) => void;
}

export function EggManagementStats({
  activeTab,
  statusCounts,
  onTabChange,
}: EggManagementStatsProps) {
  const cards = [
    {
      tab: "all" as const,
      title: "Total Records",
      count: statusCounts.all || 0,
      textColor: "text-teal-600 dark:text-teal-400",
      borderHover: "hover:border-teal-300 dark:hover:border-teal-700",
      activeBorder:
        "border-teal-500 dark:border-teal-400 bg-teal-50/50 dark:bg-teal-950/30 ring-2 ring-teal-500/20",
      badgeBg: "bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300",
    },
    {
      tab: "APPROVED" as const,
      title: "Approved Donors",
      count: statusCounts.approved || 0,
      textColor: "text-emerald-600 dark:text-emerald-400",
      borderHover: "hover:border-emerald-300 dark:hover:border-emerald-700",
      activeBorder:
        "border-emerald-500 dark:border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 ring-2 ring-emerald-500/20",
      badgeBg: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
    },
    {
      tab: "WAITING_FORM13" as const,
      title: "Waiting Form 13",
      count: statusCounts.waitingForm13 || 0,
      textColor: "text-amber-600 dark:text-amber-400",
      borderHover: "hover:border-amber-300 dark:hover:border-amber-700",
      activeBorder:
        "border-amber-500 dark:border-amber-400 bg-amber-50/50 dark:bg-amber-950/30 ring-2 ring-amber-500/20",
      badgeBg: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
    },
    {
      tab: "FILE_COMPLETED" as const,
      title: "File Completed",
      count: statusCounts.fileCompleted || 0,
      textColor: "text-blue-600 dark:text-blue-400",
      borderHover: "hover:border-blue-300 dark:hover:border-blue-700",
      activeBorder:
        "border-blue-500 dark:border-blue-400 bg-blue-50/50 dark:bg-blue-950/30 ring-2 ring-blue-500/20",
      badgeBg: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
    },
    {
      tab: "COMPLETED" as const,
      title: "Cycle Completed",
      count: statusCounts.completed || 0,
      textColor: "text-purple-600 dark:text-purple-400",
      borderHover: "hover:border-purple-300 dark:hover:border-purple-700",
      activeBorder:
        "border-purple-500 dark:border-purple-400 bg-purple-50/50 dark:bg-purple-950/30 ring-2 ring-purple-500/20",
      badgeBg: "bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300",
    },
    {
      tab: "CANCELLED" as const,
      title: "Cancelled",
      count: statusCounts.cancelled || 0,
      textColor: "text-rose-600 dark:text-rose-400",
      borderHover: "hover:border-rose-300 dark:hover:border-rose-700",
      activeBorder:
        "border-rose-500 dark:border-rose-400 bg-rose-50/50 dark:bg-rose-950/30 ring-2 ring-rose-500/20",
      badgeBg: "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300",
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      {cards.map((card) => {
        const isSelected = activeTab === card.tab;
        return (
          <button
            key={card.tab}
            type="button"
            onClick={() => onTabChange(card.tab)}
            className={`p-3.5 rounded-2xl border transition-all cursor-pointer select-none text-left relative overflow-hidden group shadow-2xs ${
              isSelected
                ? card.activeBorder
                : `border-slate-200/80 dark:border-slate-800 bg-card ${card.borderHover} hover:shadow-sm`
            }`}
            title={`Click to filter by ${card.title}`}
          >
            <div className="flex items-center justify-between gap-1">
              <span
                className={`text-[10px] sm:text-[11px] font-bold uppercase tracking-wider truncate ${card.textColor}`}
              >
                {card.title}
              </span>
              {isSelected && (
                <span className="w-1.5 h-1.5 rounded-full bg-teal-600 dark:bg-teal-400 shrink-0 animate-pulse" />
              )}
            </div>
            <div className="flex items-baseline justify-between mt-2">
              <span
                className={`text-xl sm:text-2xl font-bold tabular-nums tracking-tight ${card.textColor}`}
              >
                {card.count}
              </span>
              {isSelected && (
                <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-md ${card.badgeBg}`}>
                  Active
                </span>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}
