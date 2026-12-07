"use client";

import { Building2, Download, FileCheck, RefreshCw } from "lucide-react";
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
  resolvedBadgeLabel,
  resolvedPageTitle,
  totalCount,
  description,
  loading,
  onRefresh,
  onExportExcel,
}: CompletedFilesHeaderProps) {
  return (
    <div className="bg-gradient-to-r from-teal-900 via-teal-800 to-slate-900 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
      <div className="absolute right-0 top-0 bottom-0 opacity-10 pointer-events-none flex items-center pr-12">
        <FileCheck className="w-64 h-64 text-white" />
      </div>
      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-teal-300 text-xs font-bold uppercase tracking-wider mb-1">
            <Building2 className="w-4 h-4" />
            <span>{resolvedBadgeLabel}</span>
            <span>•</span>
            <span className="bg-teal-500/30 px-2 py-0.5 rounded-full text-white">Files Completed Section</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-black tracking-tight text-white flex items-center gap-3">
            {resolvedPageTitle}
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              {totalCount} Total
            </span>
          </h1>
          <p className="text-teal-100/80 text-sm mt-1 max-w-2xl">
            {description ||
              "Financial and compliance status for completed donor files: update hospital payment collections, verify uploaded documents, and review agreed deals."}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            onClick={onRefresh}
            disabled={loading}
            className="bg-white/10 hover:bg-white/20 text-white border-white/20 text-xs font-semibold rounded-xl gap-1.5 h-10"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button
            onClick={onExportExcel}
            className="bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-xl text-xs gap-1.5 h-10 shadow-lg shadow-emerald-950/30"
          >
            <Download className="w-3.5 h-3.5" />
            Export Excel
          </Button>
        </div>
      </div>
    </div>
  );
}
