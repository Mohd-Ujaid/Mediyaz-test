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
    {
      key: "",
      title: "Total Clinics",
      count: stats.total || fallbackTotal,
      textColor: "text-teal-600 dark:text-teal-400",
      borderHover: "hover:border-teal-300 dark:hover:border-teal-700",
      activeBorder:
        "border-teal-500 dark:border-teal-400 bg-teal-50/50 dark:bg-teal-950/30 ring-2 ring-teal-500/20",
      badgeBg: "bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300",
    },
    {
      key: "ACTIVE",
      title: "Active Centers",
      count: stats.active,
      textColor: "text-emerald-600 dark:text-emerald-400",
      borderHover: "hover:border-emerald-300 dark:hover:border-emerald-700",
      activeBorder:
        "border-emerald-500 dark:border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 ring-2 ring-emerald-500/20",
      badgeBg: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
    },
    {
      key: "INACTIVE",
      title: "Inactive Centers",
      count: stats.inactive,
      textColor: "text-amber-600 dark:text-amber-400",
      borderHover: "hover:border-amber-300 dark:hover:border-amber-700",
      activeBorder:
        "border-amber-500 dark:border-amber-400 bg-amber-50/50 dark:bg-amber-950/30 ring-2 ring-amber-500/20",
      badgeBg: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
    },
    {
      key: "ARCHIVED",
      title: "Archived Clinics",
      count: stats.archived,
      textColor: "text-rose-600 dark:text-rose-400",
      borderHover: "hover:border-rose-300 dark:hover:border-rose-700",
      activeBorder:
        "border-rose-500 dark:border-rose-400 bg-rose-50/50 dark:bg-rose-950/30 ring-2 ring-rose-500/20",
      badgeBg: "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300",
    },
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
            className={`p-4 rounded-2xl border transition-all cursor-pointer select-none text-left relative overflow-hidden group shadow-2xs ${
              isSelected
                ? item.activeBorder
                : `border-slate-200/80 dark:border-slate-800 bg-card ${item.borderHover} hover:shadow-sm`
            }`}
            title={`Click to filter by ${item.title}`}
          >
            <div className="flex items-center justify-between gap-1">
              <span className={`text-[11px] font-semibold uppercase tracking-wider truncate ${item.textColor}`}>
                {item.title}
              </span>
              {isSelected && (
                <span className="w-1.5 h-1.5 rounded-full bg-teal-600 dark:bg-teal-400 shrink-0 animate-pulse" />
              )}
            </div>
            <div className="flex items-baseline justify-between mt-2">
              <span className={`text-2xl sm:text-3xl font-bold tabular-nums tracking-tight ${item.textColor}`}>
                {item.count}
              </span>
              {isSelected && (
                <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${item.badgeBg}`}>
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
