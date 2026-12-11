"use client";

import { Building2, Calendar, CalendarDays, Receipt, RefreshCw, TrendingUp, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { CashFlowTab, PaymentStatusFilter } from "../hooks/useCashFlowReport";

interface CashFlowFiltersBarProps {
  activeTab: CashFlowTab;
  setActiveTab: (t: CashFlowTab) => void;
  selectedYear: string;
  setSelectedYear: (v: string) => void;
  selectedFy: string;
  setSelectedFy: (v: string) => void;
  selectedMonth: string;
  setSelectedMonth: (v: string) => void;
  selectedHospitalId: string;
  setSelectedHospitalId: (v: string) => void;
  selectedDonorType: string;
  setSelectedDonorType: (v: string) => void;
  selectedPaymentStatus: PaymentStatusFilter;
  setSelectedPaymentStatus: (v: PaymentStatusFilter) => void;
  startDate: string;
  setStartDate: (v: string) => void;
  endDate: string;
  setEndDate: (v: string) => void;
  availableYears: number[];
  availableFys: string[];
  hospitals: any[];
  setQuickPreset: (preset: "ALL" | "THIS_MONTH" | "LAST_MONTH" | "CURRENT_FY") => void;
  isPresetActive: (preset: "ALL" | "THIS_MONTH" | "LAST_MONTH" | "CURRENT_FY") => boolean;
  onResetAllFilters: () => void;
}

export function CashFlowFiltersBar({
  activeTab,
  setActiveTab,
  selectedYear,
  setSelectedYear,
  selectedFy,
  setSelectedFy,
  selectedMonth,
  setSelectedMonth,
  selectedHospitalId,
  setSelectedHospitalId,
  selectedDonorType,
  setSelectedDonorType,
  selectedPaymentStatus,
  setSelectedPaymentStatus,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  availableYears,
  availableFys,
  hospitals,
  setQuickPreset,
  isPresetActive,
  onResetAllFilters,
}: CashFlowFiltersBarProps) {
  return (
    <>
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-[#1d3840]/12 dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1d3840]/10 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#536c72]">
            <CalendarDays className="h-3.5 w-3.5 text-[#536c72]" />
            <span>Quick Timeframe:</span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setQuickPreset("THIS_MONTH")}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  isPresetActive("THIS_MONTH")
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "bg-[#edf5f2] dark:bg-slate-800 text-[#41595f] dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                This Month
              </button>
              <button
                type="button"
                onClick={() => setQuickPreset("LAST_MONTH")}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  isPresetActive("LAST_MONTH")
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "bg-[#edf5f2] dark:bg-slate-800 text-[#41595f] dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                Last Month
              </button>
              <button
                type="button"
                onClick={() => setQuickPreset("CURRENT_FY")}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  isPresetActive("CURRENT_FY")
                    ? "bg-[#1d3840] text-white shadow-sm"
                    : "bg-[#edf5f2] dark:bg-slate-800 text-[#41595f] dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                Current FY (2026-27)
              </button>
              <button
                type="button"
                onClick={() => setQuickPreset("ALL")}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  isPresetActive("ALL")
                    ? "bg-slate-900 text-white dark:bg-[#edf5f2] dark:text-[#162d34] shadow-sm"
                    : "bg-[#edf5f2] dark:bg-slate-800 text-[#41595f] dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                All Time
              </button>
            </div>
          </div>

          {(startDate ||
            endDate ||
            selectedYear !== "ALL" ||
            selectedFy !== "ALL" ||
            selectedMonth !== "ALL" ||
            selectedHospitalId !== "ALL" ||
            selectedDonorType !== "all" ||
            selectedPaymentStatus !== "ALL") && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onResetAllFilters}
              className="h-7 px-2.5 text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-semibold gap-1"
            >
              <RefreshCw className="h-3 w-3" />
              Reset Filters
            </Button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="h-9 px-3 rounded-xl border border-[#1d3840]/12 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#162d34] dark:text-slate-200"
          >
            <option value="ALL">All Calendar Years</option>
            {availableYears.map((y) => (
              <option key={y} value={String(y)}>
                Year {y}
              </option>
            ))}
          </select>

          <select
            value={selectedFy}
            onChange={(e) => setSelectedFy(e.target.value)}
            className="h-9 px-3 rounded-xl border border-[#1d3840]/12 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#162d34] dark:text-slate-200"
          >
            <option value="ALL">All Financial Years</option>
            {availableFys.map((fy) => (
              <option key={fy} value={fy}>
                FY {fy}
              </option>
            ))}
          </select>

          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="h-9 px-3 rounded-xl border border-[#1d3840]/12 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#162d34] dark:text-slate-200"
          >
            <option value="ALL">All Months</option>
            <option value="1">January (01)</option>
            <option value="2">February (02)</option>
            <option value="3">March (03)</option>
            <option value="4">April (04)</option>
            <option value="5">May (05)</option>
            <option value="6">June (06)</option>
            <option value="7">July (07)</option>
            <option value="8">August (08)</option>
            <option value="9">September (09)</option>
            <option value="10">October (10)</option>
            <option value="11">November (11)</option>
            <option value="12">December (12)</option>
          </select>

          <select
            value={selectedHospitalId}
            onChange={(e) => setSelectedHospitalId(e.target.value)}
            className="h-9 px-3 rounded-xl border border-[#1d3840]/12 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#162d34] dark:text-slate-200 max-w-[200px] truncate"
          >
            <option value="ALL">All Partner Clinics</option>
            {hospitals.map((h: any) => (
              <option key={h._id} value={h._id}>
                {h.name}
              </option>
            ))}
          </select>

          <select
            value={selectedDonorType}
            onChange={(e) => setSelectedDonorType(e.target.value)}
            className="h-9 px-3 rounded-xl border border-[#1d3840]/12 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#162d34] dark:text-slate-200"
          >
            <option value="all">Egg &amp; Sperm Donors</option>
            <option value="egg">Egg Donors Only</option>
            <option value="sperm">Sperm Donors Only</option>
          </select>

          <select
            aria-label="Filter by settlement status"
            value={selectedPaymentStatus}
            onChange={(e) => setSelectedPaymentStatus(e.target.value as PaymentStatusFilter)}
            className="h-9 px-3 rounded-xl border border-[#1d3840]/12 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#162d34] dark:text-slate-200"
          >
            <option value="ALL">All Settlement Statuses</option>
            <option value="PAID_ONLY">Paid Only (Exclude Unpaid)</option>
            <option value="UNPAID_ONLY">Unpaid Deals Only (Zero Cash)</option>
            <option value="CLINIC_PENDING">Clinic Payment Due</option>
            <option value="DONOR_PENDING">Donor Payout Due</option>
            <option value="SETTLED">Fully Settled (Both Cleared)</option>
          </select>

          <div className="flex items-center gap-1.5 text-xs text-[#536c72]">
            <span>From:</span>
            <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="h-9 text-xs w-36" />
            <span>To:</span>
            <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="h-9 text-xs w-36" />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 bg-[#edf5f2] dark:bg-slate-800/80 p-1.5 rounded-2xl w-fit">
        <button
          type="button"
          onClick={() => setActiveTab("DONOR")}
          className={`px-4 py-2 rounded-xl font-bold text-xs transition-all flex items-center gap-2 ${
            activeTab === "DONOR"
              ? "bg-white dark:bg-slate-700 text-[#162d34] dark:text-slate-100 shadow-sm"
              : "text-[#41595f] dark:text-[#536c72] hover:text-[#162d34]"
          }`}
        >
          <Users className="h-3.5 w-3.5 text-rose-600" />
          Donor &amp; Clinic Deal Ledger
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("MONTHLY")}
          className={`px-4 py-2 rounded-xl font-bold text-xs transition-all flex items-center gap-2 ${
            activeTab === "MONTHLY"
              ? "bg-white dark:bg-slate-700 text-[#162d34] dark:text-slate-100 shadow-sm"
              : "text-[#41595f] dark:text-[#536c72] hover:text-[#162d34]"
          }`}
        >
          <Calendar className="h-3.5 w-3.5 text-emerald-600" />
          Monthly Ledger
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("YEARLY")}
          className={`px-4 py-2 rounded-xl font-bold text-xs transition-all flex items-center gap-2 ${
            activeTab === "YEARLY"
              ? "bg-white dark:bg-slate-700 text-[#162d34] dark:text-slate-100 shadow-sm"
              : "text-[#41595f] dark:text-[#536c72] hover:text-[#162d34]"
          }`}
        >
          <TrendingUp className="h-3.5 w-3.5 text-indigo-600" />
          Fiscal &amp; Annual Summary
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("CLINIC")}
          className={`px-4 py-2 rounded-xl font-bold text-xs transition-all flex items-center gap-2 ${
            activeTab === "CLINIC"
              ? "bg-white dark:bg-slate-700 text-[#162d34] dark:text-slate-100 shadow-sm"
              : "text-[#41595f] dark:text-[#536c72] hover:text-[#162d34]"
          }`}
        >
          <Building2 className="h-3.5 w-3.5 text-teal-600" />
          Clinic Collections
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("CASHBOOK")}
          className={`px-4 py-2 rounded-xl font-bold text-xs transition-all flex items-center gap-2 ${
            activeTab === "CASHBOOK"
              ? "bg-white dark:bg-slate-700 text-[#162d34] dark:text-slate-100 shadow-sm"
              : "text-[#41595f] dark:text-[#536c72] hover:text-[#162d34]"
          }`}
        >
          <Receipt className="h-3.5 w-3.5 text-purple-600" />
          Cash Flow Journal
        </button>
      </div>
    </>
  );
}
