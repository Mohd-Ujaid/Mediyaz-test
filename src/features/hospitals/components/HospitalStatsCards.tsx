"use client";

interface HospitalStats {
  total: number;
  active: number;
  inactive: number;
  archived: number;
}

interface HospitalStatsCardsProps {
  stats: HospitalStats;
  fallbackTotal: number;
  statusFilter: string;
  onSelectStatus: (status: string) => void;
}

export function HospitalStatsCards({
  stats,
  fallbackTotal,
  statusFilter,
  onSelectStatus,
}: HospitalStatsCardsProps) {
  const cards = [
    { key: "", title: "Total Clinics", count: stats.total || fallbackTotal },
    { key: "ACTIVE", title: "Active Centers", count: stats.active },
    { key: "INACTIVE", title: "Inactive Centers", count: stats.inactive },
    { key: "ARCHIVED", title: "Archived Clinics", count: stats.archived, isDanger: true },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {cards.map((item) => {
        const isSelected = statusFilter === item.key;
        return (
          <button
            key={item.key || "all"}
            type="button"
            onClick={() => onSelectStatus(item.key)}
            className={`focus-ring p-4 rounded-2xl border transition-all duration-150 cursor-pointer select-none text-left ${
              isSelected
                ? "border-[#285b63] bg-[#edf5f2] ring-2 ring-[#285b63]/15"
                : "border-[#1d3840]/12 bg-white hover:border-[#285b63]/35 hover:bg-[#faf7f0]/60"
            }`}
            title={`Filter by ${item.title}`}
          >
            <div className="flex items-center justify-between gap-1">
              <span
                className={`text-xs font-semibold truncate ${
                  isSelected
                    ? "text-[#1d3840]"
                    : item.isDanger
                    ? "text-[#c53b2c]"
                    : "text-[#536c72]"
                }`}
              >
                {item.title}
              </span>
              {isSelected && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#285b63] shrink-0" aria-hidden="true" />
              )}
            </div>
            <div className="flex items-baseline justify-between mt-2.5">
              <span
                className={`font-editorial text-2xl sm:text-3xl font-semibold tabular-nums tracking-tight ${
                  item.isDanger ? "text-[#c53b2c]" : "text-[#162d34]"
                }`}
              >
                {item.count}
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
