"use client";

import { Download, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CompletedFilesHeaderProps {
  resolvedBadgeLabel: string;
  resolvedPageTitle: string;
  totalCount: number;
  description?: string;
  loading: boolean;
  onRefresh: () => void;
  onExportExcel: () => void;
}

export function CompletedFilesHeader({
  resolvedPageTitle,
  totalCount,
  description,
  loading,
  onRefresh,
  onExportExcel,
}: CompletedFilesHeaderProps) {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#1d3840]/12 pb-5">
      <div>
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#162d34]">
            {resolvedPageTitle}
          </h1>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#edf5f2] text-[#285b63] border border-[#285b63]/20 tabular-nums">
            {totalCount} Total
          </span>
        </div>
        <p className="text-xs sm:text-sm text-[#536c72] mt-1 max-w-2xl">
          {description ||
            "Financial and compliance status for completed donor files: update hospital payment collections, verify uploaded documents, and review agreed deals."}
        </p>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <Button variant="outline" onClick={onRefresh} disabled={loading}>
          <RefreshCw
            className={`w-4 h-4 ${loading ? "animate-spin text-[#285b63]" : "text-[#536c72]"}`}
            aria-hidden="true"
          />
          <span>Refresh</span>
        </Button>
        <Button onClick={onExportExcel}>
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>Export Excel</span>
        </Button>
      </div>
    </div>
  );
}
