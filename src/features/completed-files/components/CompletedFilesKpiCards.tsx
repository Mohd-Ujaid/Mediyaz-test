"use client";

import { Building2, Calendar, CreditCard, FileCheck } from "lucide-react";

interface CompletedFilesKpiCardsProps {
  stats: any;
  totalCount: number;
  resolvedDonorDealLabel: string;
}

export function CompletedFilesKpiCards({
  stats,
  totalCount,
  resolvedDonorDealLabel,
}: CompletedFilesKpiCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bg-card rounded-xl p-4 border shadow-sm flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Completed Files</span>
          <div className="text-2xl font-black mt-1 text-foreground">
            {stats.totalCompletedFiles || totalCount}
          </div>
          <div className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1.5">
            <span className="inline-block w-2 h-2 rounded-full bg-purple-500"></span>
            All clinical files completed
          </div>
        </div>
        <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center shrink-0">
          <FileCheck className="w-6 h-6" />
        </div>
      </div>

      <div className="bg-card rounded-xl p-4 border shadow-sm flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Hospital Deals Value</span>
          <div className="text-2xl font-black mt-1 text-teal-600 dark:text-teal-400">
            ₹{(stats.totalHospitalDeals || 0).toLocaleString("en-IN")}
          </div>
          <div className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
            <span className="text-emerald-600 dark:text-emerald-400 font-bold">
              ₹{(stats.totalHospitalReceived || 0).toLocaleString("en-IN")}
            </span>
            <span>rec&apos;d</span>
            <span>•</span>
            <span className="text-amber-600 dark:text-amber-400 font-bold">
              ₹{(stats.totalHospitalPending || 0).toLocaleString("en-IN")}
            </span>
            <span>due</span>
          </div>
        </div>
        <div className="w-12 h-12 rounded-xl bg-teal-500/10 text-teal-600 flex items-center justify-center shrink-0">
          <Building2 className="w-6 h-6" />
        </div>
      </div>

      <div className="bg-card rounded-xl p-4 border shadow-sm flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            {resolvedDonorDealLabel}
          </span>
          <div className="text-2xl font-black mt-1 text-blue-600 dark:text-blue-400">
            ₹{(stats.totalDonorDeals || 0).toLocaleString("en-IN")}
          </div>
          <div className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
            <span className="text-emerald-600 dark:text-emerald-400 font-bold">
              ₹{(stats.totalDonorPaid || 0).toLocaleString("en-IN")}
            </span>
            <span>paid</span>
            <span>•</span>
            <span className="text-amber-600 dark:text-amber-400 font-bold">
              ₹{(stats.totalDonorPending || 0).toLocaleString("en-IN")}
            </span>
            <span>pending</span>
          </div>
        </div>
        <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center shrink-0">
          <CreditCard className="w-6 h-6" />
        </div>
      </div>

      <div className="bg-card rounded-xl p-4 border shadow-sm flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Scheduled Files</span>
          <div className="text-2xl font-black mt-1 text-emerald-600 dark:text-emerald-400">
            {stats.scheduledPickupsCount || 0}
          </div>
          <div className="text-xs text-muted-foreground mt-0.5">
            Pickups, Recruitment &amp; Supplies
          </div>
        </div>
        <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
          <Calendar className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
}
