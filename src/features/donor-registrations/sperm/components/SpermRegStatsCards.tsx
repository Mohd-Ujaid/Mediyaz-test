"use client";

import { SpermRegStats, SpermRegTab } from "../constants";

interface SpermRegStatsCardsProps {
  stats: SpermRegStats;
  totalCount: number;
  activeTab: SpermRegTab;
  onTabChange: (tab: SpermRegTab) => void;
}

export function SpermRegStatsCards({
  stats,
  totalCount,
  activeTab,
  onTabChange,
}: SpermRegStatsCardsProps) {
  const cards = [
    { tab: "all" as const, title: "Total Registration", count: stats.total || totalCount },
    { tab: "new" as const, title: "New Registration", count: stats.new ?? stats.submitted ?? 0 },
    {
      tab: "in_process" as const,
      title: "In Process",
      count:
        stats.inProcess ??
        (stats.underReview || 0) +
          (stats.documentsVerified || 0) +
          (stats.affidavitUploaded || 0),
    },
    { tab: "approved" as const, title: "Approved", count: stats.approved ?? 0 },
    { tab: "draft" as const, title: "Draft", count: stats.draft ?? 0 },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
      {cards.map((card) => {
        const isSelected = activeTab === card.tab;
        return (
          <button
            key={card.tab}
            type="button"
            onClick={() => onTabChange(card.tab)}
            className={`focus-ring p-4 rounded-2xl border transition-all duration-150 cursor-pointer select-none text-left ${
              isSelected
                ? "border-[#285b63] bg-[#edf5f2] ring-2 ring-[#285b63]/15"
                : "border-[#1d3840]/12 bg-white hover:border-[#285b63]/35 hover:bg-[#faf7f0]/60"
            }`}
            title={`Filter by ${card.title}`}
          >
            <div className="flex items-center justify-between gap-1">
              <span
                className={`text-xs font-semibold truncate ${
                  isSelected ? "text-[#1d3840]" : "text-[#536c72]"
                }`}
              >
                {card.title}
              </span>
              {isSelected && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#285b63] shrink-0" aria-hidden="true" />
              )}
            </div>
            <div className="flex items-baseline justify-between mt-2.5">
              <span className="font-editorial text-2xl sm:text-3xl font-semibold tabular-nums tracking-tight text-[#162d34]">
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
