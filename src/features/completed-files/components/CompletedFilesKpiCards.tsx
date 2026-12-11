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
      <div className="bg-white rounded-2xl p-5 border border-[#1d3840]/12 hover:border-[#285b63]/35 transition-colors flex items-center justify-between gap-4">
        <div className="min-w-0">
          <span className="text-xs font-semibold text-[#536c72]">Completed Files</span>
          <div className="font-editorial text-2xl sm:text-3xl font-semibold mt-1 text-[#162d34] tabular-nums">
            {stats.totalCompletedFiles || totalCount}
          </div>
          <div className="text-xs text-[#536c72] mt-1">All clinical files completed</div>
        </div>
        <div className="w-11 h-11 rounded-xl bg-[#edf5f2] text-[#285b63] flex items-center justify-center shrink-0">
          <FileCheck className="w-5 h-5" aria-hidden="true" />
        </div>
      </div>

      <div className="bg-white rounded-2xl p-5 border border-[#1d3840]/12 hover:border-[#285b63]/35 transition-colors flex items-center justify-between gap-4">
        <div className="min-w-0">
          <span className="text-xs font-semibold text-[#536c72]">Hospital Deals Value</span>
          <div className="font-editorial text-2xl sm:text-3xl font-semibold mt-1 text-[#162d34] tabular-nums truncate">
            ₹{(stats.totalHospitalDeals || 0).toLocaleString("en-IN")}
          </div>
          <div className="text-xs text-[#536c72] mt-1 flex items-center gap-1.5 tabular-nums">
            <span className="text-[#285b63] font-semibold">
              ₹{(stats.totalHospitalReceived || 0).toLocaleString("en-IN")} rec&apos;d
            </span>
            <span>&middot;</span>
            <span className="text-[#c53b2c] font-semibold">
              ₹{(stats.totalHospitalPending || 0).toLocaleString("en-IN")} due
            </span>
          </div>
        </div>
        <div className="w-11 h-11 rounded-xl bg-[#edf5f2] text-[#285b63] flex items-center justify-center shrink-0">
          <Building2 className="w-5 h-5" aria-hidden="true" />
        </div>
      </div>

      <div className="bg-white rounded-2xl p-5 border border-[#1d3840]/12 hover:border-[#285b63]/35 transition-colors flex items-center justify-between gap-4">
        <div className="min-w-0">
          <span className="text-xs font-semibold text-[#536c72] truncate block">
            {resolvedDonorDealLabel}
          </span>
          <div className="font-editorial text-2xl sm:text-3xl font-semibold mt-1 text-[#162d34] tabular-nums truncate">
            ₹{(stats.totalDonorDeals || 0).toLocaleString("en-IN")}
          </div>
          <div className="text-xs text-[#536c72] mt-1 flex items-center gap-1.5 tabular-nums">
            <span className="text-[#285b63] font-semibold">
              ₹{(stats.totalDonorPaid || 0).toLocaleString("en-IN")} paid
            </span>
            <span>&middot;</span>
            <span className="text-[#c53b2c] font-semibold">
              ₹{(stats.totalDonorPending || 0).toLocaleString("en-IN")} pending
            </span>
          </div>
        </div>
        <div className="w-11 h-11 rounded-xl bg-[#edf5f2] text-[#1d3840] flex items-center justify-center shrink-0">
          <CreditCard className="w-5 h-5" aria-hidden="true" />
        </div>
      </div>

      <div className="bg-white rounded-2xl p-5 border border-[#1d3840]/12 hover:border-[#285b63]/35 transition-colors flex items-center justify-between gap-4">
        <div className="min-w-0">
          <span className="text-xs font-semibold text-[#536c72]">Scheduled Files</span>
          <div className="font-editorial text-2xl sm:text-3xl font-semibold mt-1 text-[#162d34] tabular-nums">
            {stats.scheduledPickupsCount || 0}
          </div>
          <div className="text-xs text-[#536c72] mt-1">Pickups, Recruitment &amp; Supplies</div>
        </div>
        <div className="w-11 h-11 rounded-xl bg-[#edf5f2] text-[#285b63] flex items-center justify-center shrink-0">
          <Calendar className="w-5 h-5" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
