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
    { tab: "all" as const, title: "Total Records", count: statusCounts.all || 0 },
    { tab: "APPROVED" as const, title: "Approved Donors", count: statusCounts.approved || 0 },
    { tab: "WAITING_FORM13" as const, title: "Waiting Form 13", count: statusCounts.waitingForm13 || 0 },
    { tab: "FILE_COMPLETED" as const, title: "File Completed", count: statusCounts.fileCompleted || 0 },
    { tab: "COMPLETED" as const, title: "Cycle Completed", count: statusCounts.completed || 0 },
    { tab: "CANCELLED" as const, title: "Cancelled", count: statusCounts.cancelled || 0, isDanger: true },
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
            className={`focus-ring p-4 rounded-2xl border transition-all duration-150 cursor-pointer select-none text-left relative overflow-hidden ${
              isSelected
                ? "border-[#285b63] bg-[#edf5f2] ring-2 ring-[#285b63]/15"
                : "border-[#1d3840]/12 bg-white hover:border-[#285b63]/35 hover:bg-[#faf7f0]/60"
            }`}
            title={`Filter by ${card.title}`}
          >
            <div className="flex items-center justify-between gap-1">
              <span
                className={`text-xs font-semibold truncate ${
                  isSelected
                    ? "text-[#1d3840]"
                    : card.isDanger
                    ? "text-[#c53b2c]"
                    : "text-[#536c72]"
                }`}
              >
                {card.title}
              </span>
              {isSelected && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#285b63] shrink-0" aria-hidden="true" />
              )}
            </div>
            <div className="flex items-baseline justify-between mt-2.5">
              <span
                className={`font-editorial text-2xl font-semibold tabular-nums tracking-tight ${
                  card.isDanger ? "text-[#c53b2c]" : "text-[#162d34]"
                }`}
              >
                {card.count}
              </span>
              {isSelected && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#1d3840] text-white">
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
