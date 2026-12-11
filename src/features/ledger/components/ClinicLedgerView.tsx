"use client";

import type { Dispatch, FormEvent, SetStateAction } from "react";
import {
  BadgeCheck,
  Building2,
  Calendar,
  CalendarRange,
  CheckCircle2,
  Clock,
  Dna,
  FileArchive,
  GitBranch,
  Heart,
  Receipt,
  RefreshCw,
  Search,
  SlidersHorizontal,
  TrendingUp,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CustomPagination } from "@/components/ui/custom-pagination";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TableSkeletonRows } from "@/components/ui/data-table-skeleton";
import { MONTH_OPTIONS } from "../constants";
import { formatInr } from "../utils";

export interface VisibleClinicColumns {
  clinicName: boolean;
  location: boolean;
  opuLocation: boolean;
  opuDate: boolean;
  invoiceDate: boolean;
  invoiceNo: boolean;
  tdsGst: boolean;
  creditDate: boolean;
}

interface ClinicLedgerViewProps {
  loading: boolean;
  clinicTotals: any;
  donorTotals: any;
  clinicAccounts: any[];
  clinicEntries: any[];
  paginatedClinicEntries: any[];
  clinicPage: number;
  setClinicPage: (p: number) => void;
  clinicPageSize: number;
  setClinicPageSize: (size: number) => void;
  totalClinicPages: number;
  search: string;
  setSearch: (v: string) => void;
  selectedHospitalId: string;
  setSelectedHospitalId: (v: string) => void;
  selectedBranch: string;
  setSelectedBranch: (v: string) => void;
  selectedYear: string;
  setSelectedYear: (v: string) => void;
  selectedMonth: string;
  setSelectedMonth: (v: string) => void;
  availableYears: number[];
  availableBranches: string[];
  hospitalsList: any[];
  startDate: string;
  setStartDate: (v: string) => void;
  endDate: string;
  setEndDate: (v: string) => void;
  statusFilter: string;
  setStatusFilter: (v: string) => void;
  donorTypeFilter: string;
  setDonorTypeFilter: (v: string) => void;
  hasActiveFilters: boolean;
  selectedIds: string[];
  setSelectedIds: (ids: string[]) => void;
  isDownloadingZip: boolean;
  downloadProgress: { current: number; total: number } | null;
  tableDensity: "compact" | "comfortable";
  setTableDensity: (d: "compact" | "comfortable") => void;
  visibleClinicCols: VisibleClinicColumns;
  setVisibleClinicCols: Dispatch<SetStateAction<VisibleClinicColumns>>;
  onSearchSubmit: (e: FormEvent) => void;
  onResetFilters: () => void;
  onSelectAll: (checked: boolean) => void;
  onToggleRow: (id: string) => void;
  onDownloadAllPdfs: () => void;
}

export function ClinicLedgerView({
  loading,
  clinicTotals,
  donorTotals,
  clinicAccounts,
  clinicEntries,
  paginatedClinicEntries,
  clinicPage,
  setClinicPage,
  clinicPageSize,
  setClinicPageSize,
  totalClinicPages,
  search,
  setSearch,
  selectedHospitalId,
  setSelectedHospitalId,
  selectedBranch,
  setSelectedBranch,
  selectedYear,
  setSelectedYear,
  selectedMonth,
  setSelectedMonth,
  availableYears,
  availableBranches,
  hospitalsList,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  statusFilter,
  setStatusFilter,
  donorTypeFilter,
  setDonorTypeFilter,
  hasActiveFilters,
  selectedIds,
  setSelectedIds,
  isDownloadingZip,
  downloadProgress,
  tableDensity,
  setTableDensity,
  visibleClinicCols,
  setVisibleClinicCols,
  onSearchSubmit,
  onResetFilters,
  onSelectAll,
  onToggleRow,
  onDownloadAllPdfs,
}: ClinicLedgerViewProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <button
          type="button"
          onClick={() => setStatusFilter("ALL")}
          className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
            statusFilter === "ALL"
              ? "border-slate-800 dark:border-[#1d3840]/12 bg-white dark:bg-slate-900 shadow-sm ring-2 ring-slate-400/20"
              : "border-[#1d3840]/12 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 hover:bg-white dark:hover:bg-slate-900"
          }`}
        >
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#536c72]">Total Deal Billed</p>
            <Receipt className="w-3.5 h-3.5 text-[#536c72]" />
          </div>
          <div className="text-xl font-bold text-[#162d34] dark:text-slate-100 mt-2">
            {formatInr(clinicTotals.totalDealPrice)}
          </div>
          <p className="text-[11px] text-[#536c72] mt-1">{clinicTotals.totalRecords} Completed Deals</p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("RECEIVED")}
          className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
            statusFilter === "RECEIVED"
              ? "border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/30 shadow-sm ring-2 ring-emerald-500/20"
              : "border-[#1d3840]/12 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-300"
          }`}
        >
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Realized Inflow
            </p>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
          </div>
          <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-2">
            {formatInr(clinicTotals.totalReceived)}
          </div>
          <p className="text-[11px] text-[#536c72] mt-1">Received Bank Inflow</p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("PENDING")}
          className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
            statusFilter === "PENDING"
              ? "border-rose-600 bg-rose-50/50 dark:bg-rose-950/30 shadow-sm ring-2 ring-rose-500/20"
              : "border-[#1d3840]/12 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-rose-300"
          }`}
        >
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
              Outstanding Due
            </p>
            <Clock className="w-3.5 h-3.5 text-rose-500" />
          </div>
          <div className="text-xl font-bold text-rose-600 dark:text-rose-400 mt-2">
            {formatInr(clinicTotals.totalPending)}
          </div>
          <p className="text-[11px] text-[#536c72] mt-1">Pending Clinic Balance</p>
        </button>

        <div className="p-4 rounded-xl border border-[#1d3840]/12 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
              Collection Rate
            </p>
            <TrendingUp className="w-3.5 h-3.5 text-teal-500" />
          </div>
          <div className="text-xl font-bold text-teal-600 dark:text-teal-400 mt-2">
            {clinicTotals.collectionRate}%
          </div>
          <div className="h-1.5 w-full bg-[#edf5f2] dark:bg-slate-800 mt-2.5 rounded-full overflow-hidden">
            <div
              className="h-full bg-teal-500 transition-all duration-500 rounded-full"
              style={{ width: `${clinicTotals.collectionRate}%` }}
            />
          </div>
        </div>

        <div className="p-4 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/40 dark:bg-blue-950/30">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
              Net Realized Margin
            </p>
            <BadgeCheck className="w-3.5 h-3.5 text-blue-600" />
          </div>
          <div className="text-xl font-bold text-blue-700 dark:text-blue-300 mt-2">
            {formatInr(Math.max(0, clinicTotals.totalReceived - donorTotals.totalPaid))}
          </div>
          <p className="text-[11px] text-blue-600/80 dark:text-blue-400 mt-1">Inflow minus Donor Outflow</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-[#1d3840]/12 dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#162d34] dark:text-slate-100 flex items-center gap-2">
            <Building2 className="h-4 w-4 text-emerald-600" />
            Clinic Account Ledgers ({clinicAccounts.length} Clinics)
          </h3>
          {selectedHospitalId !== "ALL" && (
            <button onClick={() => setSelectedHospitalId("ALL")} className="text-xs font-medium text-emerald-600 hover:underline">
              Show All Clinics
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
          {clinicAccounts.map((account) => {
            const isSelected = selectedHospitalId === account.hospitalId;
            return (
              <button
                key={account.hospitalId}
                onClick={() => setSelectedHospitalId(isSelected ? "ALL" : account.hospitalId)}
                className={`text-left p-3.5 rounded-xl border transition-all ${
                  isSelected
                    ? "border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/40 ring-2 ring-emerald-500/20"
                    : "border-[#1d3840]/12 dark:border-slate-800 bg-[#faf7f0]/70 dark:bg-slate-800/40 hover:bg-[#edf5f2]/70"
                }`}
              >
                <div className="font-bold text-xs text-[#162d34] dark:text-slate-100 line-clamp-1">
                  {account.hospitalName}
                </div>
                <div className="mt-2 space-y-1 text-xs">
                  <div className="flex justify-between text-[#41595f] dark:text-[#536c72]">
                    <span>Total Deals:</span>
                    <span className="font-semibold">{account.totalCases}</span>
                  </div>
                  <div className="flex justify-between text-emerald-600">
                    <span>Received:</span>
                    <span className="font-bold">{formatInr(account.totalReceived)}</span>
                  </div>
                  <div className="flex justify-between text-rose-600">
                    <span>Pending:</span>
                    <span className="font-bold">{formatInr(account.totalPending)}</span>
                  </div>
                </div>
                <div className="mt-2 pt-2 border-t border-[#1d3840]/12 dark:border-slate-700 flex justify-between text-[11px] font-medium text-[#536c72]">
                  <span>Cleared: {account.collectionRate}%</span>
                  <span className="text-emerald-600 font-semibold">{isSelected ? "Filtered ✓" : "Filter →"}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#1d3840]/12 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-[#1d3840]/12 dark:border-slate-800 space-y-3.5 bg-[#edf5f2] dark:bg-slate-900/40">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <form onSubmit={onSearchSubmit} className="flex-1 max-w-md relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#536c72]" />
              <Input
                type="text"
                placeholder="Search Reg No, Clinic, or Donor..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 h-9 rounded-xl bg-white dark:bg-slate-800 border-[#1d3840]/12 dark:border-slate-700 text-xs"
              />
            </form>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex bg-[#edf5f2] dark:bg-slate-800 p-0.5 rounded-lg border border-[#1d3840]/12 dark:border-slate-700/60">
                <button
                  type="button"
                  onClick={() => {
                    setDonorTypeFilter("all");
                    setClinicPage(1);
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
                    donorTypeFilter === "all"
                      ? "bg-white dark:bg-slate-700 text-[#162d34] dark:text-slate-100 shadow-xs"
                      : "text-[#536c72] hover:text-[#162d34] dark:hover:text-slate-100"
                  }`}
                >
                  All Types
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDonorTypeFilter("egg");
                    setClinicPage(1);
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all flex items-center gap-1 ${
                    donorTypeFilter === "egg"
                      ? "bg-white dark:bg-slate-700 text-pink-600 dark:text-pink-400 shadow-xs"
                      : "text-[#536c72] hover:text-[#162d34] dark:hover:text-slate-100"
                  }`}
                >
                  <Heart className="h-3 w-3" />
                  Egg
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDonorTypeFilter("sperm");
                    setClinicPage(1);
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all flex items-center gap-1 ${
                    donorTypeFilter === "sperm"
                      ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs"
                      : "text-[#536c72] hover:text-[#162d34] dark:hover:text-slate-100"
                  }`}
                >
                  <Dna className="h-3 w-3" />
                  Sperm
                </button>
              </div>

              <div className="flex bg-[#edf5f2] dark:bg-slate-800 p-0.5 rounded-lg border border-[#1d3840]/12 dark:border-slate-700/60">
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter("ALL");
                    setClinicPage(1);
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
                    statusFilter === "ALL"
                      ? "bg-white dark:bg-slate-700 text-[#162d34] dark:text-slate-100 shadow-xs"
                      : "text-[#536c72] hover:text-[#162d34] dark:hover:text-slate-100"
                  }`}
                >
                  All Status
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter("RECEIVED");
                    setClinicPage(1);
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
                    statusFilter === "RECEIVED"
                      ? "bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-xs"
                      : "text-[#536c72] hover:text-[#162d34] dark:hover:text-slate-100"
                  }`}
                >
                  Received (Paid)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter("PENDING");
                    setClinicPage(1);
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
                    statusFilter === "PENDING"
                      ? "bg-white dark:bg-slate-700 text-rose-600 dark:text-rose-400 shadow-xs"
                      : "text-[#536c72] hover:text-[#162d34] dark:hover:text-slate-100"
                  }`}
                >
                  Pending
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter("PARTIAL");
                    setClinicPage(1);
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
                    statusFilter === "PARTIAL"
                      ? "bg-white dark:bg-slate-700 text-amber-600 dark:text-amber-400 shadow-xs"
                      : "text-[#536c72] hover:text-[#162d34] dark:hover:text-slate-100"
                  }`}
                >
                  Partial
                </button>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-[#1d3840]/12 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[300px]">
              <div className="flex items-center gap-1.5 min-w-[190px] flex-1">
                <div className="h-8 w-8 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                  <Building2 className="h-4 w-4" />
                </div>
                <select
                  value={selectedHospitalId}
                  onChange={(e) => {
                    setSelectedHospitalId(e.target.value);
                    setSelectedBranch("ALL");
                    setClinicPage(1);
                  }}
                  className="w-full h-8.5 px-2.5 rounded-lg border border-[#1d3840]/12 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-[#162d34] dark:text-slate-200 focus:outline-hidden focus:ring-1 focus:ring-teal-500"
                  title="Filter by ART Clinic"
                >
                  <option value="ALL">All ART Clinics</option>
                  {hospitalsList.length > 0
                    ? hospitalsList.map((h: any) => (
                        <option key={h._id} value={h._id}>
                          {h.name}
                        </option>
                      ))
                    : clinicAccounts.map((a) => (
                        <option key={a.hospitalId} value={a.hospitalId}>
                          {a.hospitalName} ({a.totalCases})
                        </option>
                      ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5 min-w-[170px] flex-1">
                <div className="h-8 w-8 rounded-lg bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                  <GitBranch className="h-4 w-4" />
                </div>
                <select
                  value={selectedBranch}
                  onChange={(e) => {
                    setSelectedBranch(e.target.value);
                    setClinicPage(1);
                  }}
                  disabled={availableBranches.length === 0}
                  className="w-full h-8.5 px-2.5 rounded-lg border border-[#1d3840]/12 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-[#162d34] dark:text-slate-200 disabled:opacity-50 focus:outline-hidden focus:ring-1 focus:ring-teal-500"
                  title="Filter by Clinic Branch"
                >
                  <option value="ALL">
                    {availableBranches.length === 0 ? "All Branches (None)" : `All Branches (${availableBranches.length})`}
                  </option>
                  {availableBranches.map((b) => (
                    <option key={b} value={b}>
                      Branch: {b}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5 min-w-[130px]">
                <div className="h-8 w-8 rounded-lg bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                  <CalendarRange className="h-4 w-4" />
                </div>
                <select
                  value={selectedYear}
                  onChange={(e) => {
                    setSelectedYear(e.target.value);
                    setClinicPage(1);
                  }}
                  className="w-full h-8.5 px-2.5 rounded-lg border border-[#1d3840]/12 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-[#162d34] dark:text-slate-200 focus:outline-hidden focus:ring-1 focus:ring-teal-500"
                  title="Filter by Year"
                >
                  <option value="ALL">All Years</option>
                  {availableYears.map((yr) => (
                    <option key={yr} value={yr.toString()}>
                      Year {yr}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5 min-w-[155px]">
                <div className="h-8 w-8 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <Calendar className="h-4 w-4" />
                </div>
                <select
                  value={selectedMonth}
                  onChange={(e) => {
                    setSelectedMonth(e.target.value);
                    setClinicPage(1);
                  }}
                  className="w-full h-8.5 px-2.5 rounded-lg border border-[#1d3840]/12 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-[#162d34] dark:text-slate-200 focus:outline-hidden focus:ring-1 focus:ring-teal-500"
                  title="Filter by Month"
                >
                  {MONTH_OPTIONS.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5 bg-white dark:bg-slate-800 border border-[#1d3840]/12 dark:border-slate-700 rounded-lg px-2.5 h-8.5">
                <span className="text-[10px] uppercase font-bold text-[#536c72]">From</span>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    setClinicPage(1);
                  }}
                  className="bg-transparent text-xs text-[#1d3840] dark:text-slate-200 focus:outline-hidden"
                />
                <span className="text-[10px] uppercase font-bold text-[#536c72]">To</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    setClinicPage(1);
                  }}
                  className="bg-transparent text-xs text-[#1d3840] dark:text-slate-200 focus:outline-hidden"
                />
                {(startDate || endDate) && (
                  <button
                    type="button"
                    onClick={() => {
                      setStartDate("");
                      setEndDate("");
                      setClinicPage(1);
                    }}
                    className="text-[#536c72] hover:text-[#41595f] p-0.5 rounded-full cursor-pointer"
                    title="Clear Dates"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                size="sm"
                onClick={onDownloadAllPdfs}
                disabled={isDownloadingZip || loading || clinicEntries.length === 0}
                className="h-8.5 px-3 bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs shadow-xs gap-1.5 cursor-pointer whitespace-nowrap"
                title="Download all matching invoice PDFs in a single click"
              >
                {isDownloadingZip ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                    <span>
                      {downloadProgress ? `${downloadProgress.current}/${downloadProgress.total}` : "Zipping..."}
                    </span>
                  </>
                ) : (
                  <>
                    <FileArchive className="h-3.5 w-3.5" />
                    <span>Download Invoices ({clinicEntries.length})</span>
                  </>
                )}
              </Button>

              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onResetFilters}
                  className="h-8.5 px-2.5 text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 gap-1 cursor-pointer shrink-0"
                  title="Reset all active filters"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </Button>
              )}
            </div>
          </div>

          {hasActiveFilters && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-teal-50/70 dark:bg-teal-950/30 border border-teal-100 dark:border-teal-900/50 rounded-xl text-xs">
              <div className="flex flex-wrap items-center gap-1.5 text-[#1d3840] dark:text-slate-300">
                <span className="font-semibold text-teal-700 dark:text-teal-400">Active Filters:</span>
                {selectedHospitalId !== "ALL" && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 border border-[#1d3840]/12 dark:border-slate-700 text-[11px] font-medium text-[#162d34] dark:text-slate-200 shadow-2xs">
                    Clinic:{" "}
                    {clinicAccounts.find((c) => c.hospitalId === selectedHospitalId)?.hospitalName ||
                      hospitalsList.find((h: any) => h._id === selectedHospitalId)?.name ||
                      selectedHospitalId}
                  </span>
                )}
                {selectedBranch !== "ALL" && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 border border-[#1d3840]/12 dark:border-slate-700 text-[11px] font-medium text-[#162d34] dark:text-slate-200 shadow-2xs">
                    Branch: {selectedBranch}
                  </span>
                )}
                {selectedYear !== "ALL" && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 border border-[#1d3840]/12 dark:border-slate-700 text-[11px] font-medium text-[#162d34] dark:text-slate-200 shadow-2xs">
                    Year: {selectedYear}
                  </span>
                )}
                {selectedMonth !== "ALL" && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 border border-[#1d3840]/12 dark:border-slate-700 text-[11px] font-medium text-[#162d34] dark:text-slate-200 shadow-2xs">
                    Month: {MONTH_OPTIONS.find((m) => m.value === selectedMonth)?.label}
                  </span>
                )}
                {statusFilter !== "ALL" && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 border border-[#1d3840]/12 dark:border-slate-700 text-[11px] font-medium text-[#162d34] dark:text-slate-200 shadow-2xs">
                    Status: {statusFilter}
                  </span>
                )}
                {donorTypeFilter !== "all" && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 border border-[#1d3840]/12 dark:border-slate-700 text-[11px] font-medium capitalize text-[#162d34] dark:text-slate-200 shadow-2xs">
                    Type: {donorTypeFilter}
                  </span>
                )}
                {search && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 border border-[#1d3840]/12 dark:border-slate-700 text-[11px] font-medium text-[#162d34] dark:text-slate-200 shadow-2xs">
                    Search: &quot;{search}&quot;
                  </span>
                )}
                {(startDate || endDate) && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 border border-[#1d3840]/12 dark:border-slate-700 text-[11px] font-medium text-[#162d34] dark:text-slate-200 shadow-2xs">
                    Dates: {startDate || "Start"} to {endDate || "End"}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={onResetFilters}
                className="text-[11px] font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#faf7f0]/70 dark:bg-slate-800/30 border-b border-[#1d3840]/12 dark:border-slate-800 text-xs">
          <div className="text-[#536c72] font-medium text-[11px] flex items-center gap-1.5">
            <span>
              Showing <strong className="text-[#162d34] dark:text-slate-100">{paginatedClinicEntries.length}</strong> of{" "}
              {clinicEntries.length} ledger transactions
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center bg-[#edf5f2] dark:bg-slate-800 p-0.5 rounded-lg border border-[#1d3840]/12 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setTableDensity("compact")}
                className={`px-2 py-1 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                  tableDensity === "compact"
                    ? "bg-white dark:bg-slate-700 text-teal-700 dark:text-teal-300 shadow-2xs"
                    : "text-[#536c72] hover:text-[#162d34] dark:hover:text-slate-200"
                }`}
                title="Compact view - fit more rows"
              >
                Compact
              </button>
              <button
                type="button"
                onClick={() => setTableDensity("comfortable")}
                className={`px-2 py-1 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                  tableDensity === "comfortable"
                    ? "bg-white dark:bg-slate-700 text-teal-700 dark:text-teal-300 shadow-2xs"
                    : "text-[#536c72] hover:text-[#162d34] dark:hover:text-slate-200"
                }`}
                title="Comfortable view - default spacing"
              >
                Comfortable
              </button>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 px-2.5 text-[11px] rounded-lg gap-1.5 border-[#1d3840]/12 dark:border-slate-700 text-[#41595f] dark:text-slate-300 cursor-pointer"
                  >
                    <SlidersHorizontal className="w-3 h-3 text-[#536c72]" />
                    <span>Columns</span>
                  </Button>
                }
              />
              <DropdownMenuContent align="end" className="w-48 p-2 rounded-xl text-xs space-y-1">
                <div className="font-bold text-[10px] text-[#536c72] uppercase px-2 py-1">Visible Columns</div>
                {[
                  { key: "clinicName", label: "Clinic Name" },
                  { key: "location", label: "Clinic Location" },
                  { key: "opuLocation", label: "Donor OPU Location" },
                  { key: "opuDate", label: "Donor OPU Date" },
                  { key: "invoiceDate", label: "Invoice Date" },
                  { key: "invoiceNo", label: "Invoice Number" },
                  { key: "tdsGst", label: "TDS / GST Details" },
                  { key: "creditDate", label: "Credit Date" },
                ].map((col) => (
                  <label
                    key={col.key}
                    className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-[#edf5f2] dark:hover:bg-slate-800 cursor-pointer select-none text-[11px] font-medium"
                  >
                    <input
                      type="checkbox"
                      checked={(visibleClinicCols as any)[col.key]}
                      onChange={(e) =>
                        setVisibleClinicCols((prev) => ({ ...prev, [col.key]: e.target.checked }))
                      }
                      className="w-3.5 h-3.5 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                    />
                    <span>{col.label}</span>
                  </label>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1360px] text-left border-collapse text-xs">
            <thead className="sticky top-0 z-20 backdrop-blur-md bg-[#edf5f2]/95 dark:bg-slate-800/95 shadow-2xs">
              <tr className="border-b border-[#1d3840]/12 dark:border-slate-800 text-[#41595f] dark:text-slate-300 uppercase font-bold text-[10px] whitespace-nowrap">
                <th className={tableDensity === "compact" ? "py-2 px-2 text-center w-8" : "py-3 px-2.5 text-center w-8"}>
                  <input
                    type="checkbox"
                    checked={clinicEntries.length > 0 && selectedIds.length === clinicEntries.length}
                    onChange={(e) => onSelectAll(e.target.checked)}
                    className="w-3.5 h-3.5 rounded border-slate-300 text-teal-600 focus:ring-teal-500 cursor-pointer"
                    title="Select All Invoices"
                  />
                </th>
                <th className={tableDensity === "compact" ? "py-2 px-2 text-center w-8" : "py-3 px-2.5 text-center w-8"}>
                  #
                </th>
                <th className={tableDensity === "compact" ? "py-2 px-2" : "py-3 px-2.5"}>Donor Name</th>
                <th className={tableDensity === "compact" ? "py-2 px-2" : "py-3 px-2.5"}>Registration No.</th>
                {visibleClinicCols.clinicName && (
                  <th className={tableDensity === "compact" ? "py-2 px-2" : "py-3 px-2.5"}>Clinic Name</th>
                )}
                {visibleClinicCols.location && (
                  <th className={tableDensity === "compact" ? "py-2 px-2" : "py-3 px-2.5"}>Location</th>
                )}
                {visibleClinicCols.opuLocation && (
                  <th className={tableDensity === "compact" ? "py-2 px-2" : "py-3 px-2.5"}>Donor OPU Location</th>
                )}
                {visibleClinicCols.opuDate && (
                  <th className={tableDensity === "compact" ? "py-2 px-2" : "py-3 px-2.5"}>Donor OPU Date</th>
                )}
                {visibleClinicCols.invoiceDate && (
                  <th className={tableDensity === "compact" ? "py-2 px-2" : "py-3 px-2.5"}>Invoice Date</th>
                )}
                {visibleClinicCols.invoiceNo && (
                  <th className={tableDensity === "compact" ? "py-2 px-2" : "py-3 px-2.5"}>Invoice No.</th>
                )}
                <th className={`${tableDensity === "compact" ? "py-2 px-2.5" : "py-3 px-3"} text-right min-w-[110px]`}>
                  Amount
                </th>
                {visibleClinicCols.tdsGst && (
                  <>
                    <th className={`${tableDensity === "compact" ? "py-2 px-2" : "py-3 px-2.5"} text-right min-w-[90px]`}>
                      TDS -
                    </th>
                    <th className={`${tableDensity === "compact" ? "py-2 px-2" : "py-3 px-2.5"} text-right min-w-[90px]`}>
                      GST +
                    </th>
                  </>
                )}
                <th className={`${tableDensity === "compact" ? "py-2 px-2.5" : "py-3 px-3"} text-right min-w-[115px]`}>
                  Net Amount
                </th>
                {visibleClinicCols.creditDate && (
                  <th className={tableDensity === "compact" ? "py-2 px-2" : "py-3 px-2.5"}>Credit Date</th>
                )}
                <th
                  className={`${
                    tableDensity === "compact" ? "py-2 px-3" : "py-3 px-4"
                  } text-right sticky right-0 bg-[#edf5f2]/95 dark:bg-slate-800/95 z-20 shadow-[-4px_0_8px_-2px_rgba(0,0,0,0.06)] min-w-[130px]`}
                >
                  Credit Amount
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1d3840]/10 dark:divide-slate-800">
              {loading ? (
                <TableSkeletonRows columns={16} rows={6} density={tableDensity} />
              ) : clinicEntries.length === 0 ? (
                <tr>
                  <td colSpan={16} className="py-12 text-center text-[#536c72]">
                    <Receipt className="w-8 h-8 mx-auto text-slate-300 dark:text-[#41595f] mb-2" />
                    <div className="font-semibold text-[#1d3840] dark:text-slate-300">No invoiced records found</div>
                    <div className="text-xs text-[#536c72] mt-1">
                      Donors will appear in the Clinic Ledger once their Tax Invoice is generated in Completed Files.
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedClinicEntries.map((entry) => {
                  const isReceived = entry.paymentStatus === "RECEIVED";
                  const isPartial = entry.paymentStatus === "PARTIALLY_RECEIVED";
                  const grossAmt = entry.amount || entry.dealPrice || 0;
                  const tdsAmt = entry.tdsAmount || 0;
                  const gstAmt = entry.gstAmount || 0;
                  const netAmt = entry.netAmount || Math.max(0, grossAmt - tdsAmt + gstAmt);
                  const credAmt = entry.creditAmount !== undefined ? entry.creditAmount : entry.receivedAmount || 0;
                  const credDate =
                    entry.creditDate && entry.creditDate !== "-"
                      ? entry.creditDate
                      : entry.receivedDate || (isReceived ? "Cleared" : "Pending");
                  const cellPad = tableDensity === "compact" ? "py-1.5 px-2 text-[11px]" : "py-2.5 px-2.5 text-xs";
                  const rowId = entry._id || entry.registrationId;
                  const isRowSelected = selectedIds.includes(rowId);

                  return (
                    <tr
                      key={entry.registrationId}
                      className={`group/row transition-colors whitespace-nowrap ${
                        isRowSelected
                          ? "bg-teal-50/60 dark:bg-teal-950/30"
                          : "hover:bg-[#faf7f0]/70 dark:hover:bg-slate-800/40"
                      }`}
                    >
                      <td className={`${cellPad} text-center`}>
                        <input
                          type="checkbox"
                          checked={isRowSelected}
                          onChange={() => onToggleRow(rowId)}
                          className="w-3.5 h-3.5 rounded border-slate-300 text-teal-600 focus:ring-teal-500 cursor-pointer"
                        />
                      </td>
                      <td className={`${cellPad} text-center text-[#536c72] font-mono`}>{entry.sNo}</td>
                      <td className={`${cellPad} font-bold text-[#162d34] dark:text-slate-100`}>
                        <div>{entry.donorName}</div>
                      </td>
                      <td className={cellPad}>
                        <span className="font-bold text-[#162d34] dark:text-slate-100 font-mono">
                          {entry.registrationId}
                        </span>
                        <div className="text-[10px] text-[#536c72]">
                          {entry.donorType ? entry.donorType.toUpperCase() : "DONOR"}
                        </div>
                      </td>
                      {visibleClinicCols.clinicName && (
                        <td className={`${cellPad} font-semibold text-[#162d34] dark:text-slate-200`}>
                          {entry.clinicName || entry.hospitalName || "N/A"}
                        </td>
                      )}
                      {visibleClinicCols.location && (
                        <td className={`${cellPad} text-[#41595f] dark:text-[#536c72]`}>
                          {entry.location || entry.hospitalLocation || entry.hospitalCity || "-"}
                        </td>
                      )}
                      {visibleClinicCols.opuLocation && (
                        <td className={`${cellPad} font-medium text-[#1d3840] dark:text-slate-300`}>
                          {entry.donorOpuLocation || entry.opuLocation || "-"}
                        </td>
                      )}
                      {visibleClinicCols.opuDate && (
                        <td className={`${cellPad} font-mono text-[#1d3840] dark:text-slate-300`}>
                          {entry.donorOpuDate || entry.opuDate || entry.pickupDate || "-"}
                        </td>
                      )}
                      {visibleClinicCols.invoiceDate && (
                        <td className={`${cellPad} font-mono text-[#41595f] dark:text-[#536c72]`}>
                          {entry.invoiceDate || "-"}
                        </td>
                      )}
                      {visibleClinicCols.invoiceNo && (
                        <td className={`${cellPad} font-mono font-bold text-[#162d34] dark:text-slate-100`}>
                          {entry.invoiceNumber
                            ? entry.invoiceNumber.startsWith("#")
                              ? entry.invoiceNumber
                              : `#${entry.invoiceNumber}`
                            : "N/A"}
                        </td>
                      )}
                      <td className={`${cellPad} text-right font-bold text-[#162d34] dark:text-slate-100 min-w-[110px]`}>
                        {formatInr(grossAmt)}
                      </td>
                      {visibleClinicCols.tdsGst && (
                        <>
                          <td className={`${cellPad} text-right font-semibold text-orange-600 dark:text-orange-400 min-w-[90px]`}>
                            <div>{tdsAmt > 0 ? `-${formatInr(tdsAmt)}` : "₹0"}</div>
                            <div className="text-[10px] text-[#536c72] font-normal">
                              {entry.tdsPercentage ? `(${entry.tdsPercentage}%)` : "0%"}
                            </div>
                          </td>
                          <td className={`${cellPad} text-right font-semibold text-emerald-600 dark:text-emerald-400 min-w-[90px]`}>
                            <div>{gstAmt > 0 ? `+${formatInr(gstAmt)}` : "₹0"}</div>
                            <div className="text-[10px] text-[#536c72] font-normal">
                              {gstAmt > 0 ? "18% on SC" : "Exempt"}
                            </div>
                          </td>
                        </>
                      )}
                      <td className={`${cellPad} text-right font-bold text-teal-700 dark:text-teal-300 min-w-[115px]`}>
                        {formatInr(netAmt)}
                      </td>
                      {visibleClinicCols.creditDate && (
                        <td className={`${cellPad} text-[#41595f] dark:text-[#536c72] font-mono text-[11px]`}>{credDate}</td>
                      )}
                      <td
                        className={`${cellPad} text-right font-bold text-emerald-600 dark:text-emerald-400 sticky right-0 z-10 shadow-[-4px_0_8px_-2px_rgba(0,0,0,0.06)] bg-white group-hover/row:bg-[#faf7f0]/70 dark:bg-slate-900 dark:group-hover/row:bg-slate-800 min-w-[130px]`}
                      >
                        <div>{formatInr(credAmt)}</div>
                        <span
                          className={`inline-flex items-center px-1.5 py-0.2 rounded text-[9px] font-bold ${
                            isReceived
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300"
                              : isPartial
                              ? "bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300"
                              : "bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300"
                          }`}
                        >
                          {isReceived ? "PAID" : isPartial ? "PARTIAL" : "PENDING"}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>

            {clinicEntries.length > 0 && (
              <tfoot>
                <tr className="bg-slate-200/90 dark:bg-slate-800 border-t-2 border-slate-900 dark:border-slate-700 font-bold text-[#162d34] dark:text-slate-100 text-xs whitespace-nowrap">
                  <td
                    colSpan={
                      4 +
                      (visibleClinicCols.clinicName ? 1 : 0) +
                      (visibleClinicCols.location ? 1 : 0) +
                      (visibleClinicCols.opuLocation ? 1 : 0) +
                      (visibleClinicCols.opuDate ? 1 : 0) +
                      (visibleClinicCols.invoiceDate ? 1 : 0) +
                      (visibleClinicCols.invoiceNo ? 1 : 0)
                    }
                    className="py-3 px-3 uppercase tracking-wider"
                  >
                    GRAND TOTAL ({clinicTotals.totalRecords} TRANSACTIONS)
                  </td>
                  <td className="py-3 px-2.5 text-right font-bold min-w-[110px]">
                    {formatInr(clinicTotals.totalDealPrice)}
                  </td>
                  {visibleClinicCols.tdsGst && (
                    <>
                      <td className="py-3 px-2.5 text-right font-semibold text-orange-600 min-w-[90px]">
                        -{formatInr((clinicTotals as any).totalTdsAmount || 0)}
                      </td>
                      <td className="py-3 px-2.5 text-right font-semibold text-emerald-600 min-w-[90px]">
                        +{formatInr((clinicTotals as any).totalGstAmount || 0)}
                      </td>
                    </>
                  )}
                  <td className="py-3 px-2.5 text-right font-bold text-teal-700 dark:text-teal-300 min-w-[115px]">
                    {formatInr(
                      (clinicTotals as any).totalNetAmount ||
                        clinicTotals.totalDealPrice -
                          ((clinicTotals as any).totalTdsAmount || 0) +
                          ((clinicTotals as any).totalGstAmount || 0)
                    )}
                  </td>
                  {visibleClinicCols.creditDate && (
                    <td className="py-3 px-2.5 text-center text-[10px] text-muted-foreground font-mono">
                      {clinicTotals.collectionRate}% CLEARED
                    </td>
                  )}
                  <td className="py-3 px-3 text-right text-emerald-600 dark:text-emerald-400 font-bold sticky right-0 z-10 shadow-[-4px_0_8px_-2px_rgba(0,0,0,0.06)] bg-slate-200/90 dark:bg-slate-800 min-w-[130px]">
                    {formatInr(clinicTotals.totalReceived)}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>

        {clinicEntries.length > 0 && (
          <CustomPagination
            currentPage={clinicPage}
            totalPages={totalClinicPages}
            totalCount={clinicEntries.length}
            pageSize={clinicPageSize}
            onPageChange={setClinicPage}
            onPageSizeChange={(newSize) => {
              setClinicPageSize(newSize);
              setClinicPage(1);
            }}
            itemName="transactions"
          />
        )}
      </div>

      {selectedIds.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-slate-900/95 text-white backdrop-blur-md px-5 py-3 rounded-2xl shadow-2xl border border-slate-700/80 flex items-center gap-4 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <div className="flex items-center gap-2 text-xs font-medium">
            <div className="h-6 w-6 rounded-full bg-teal-500/20 text-teal-400 flex items-center justify-center font-bold text-[11px]">
              {selectedIds.length}
            </div>
            <span>Selected Invoices</span>
          </div>

          <div className="h-4 w-px bg-slate-700" />

          <Button
            size="sm"
            onClick={onDownloadAllPdfs}
            disabled={isDownloadingZip}
            className="h-8 px-3.5 bg-teal-600 hover:bg-teal-500 text-white font-semibold text-xs rounded-xl shadow-sm gap-1.5 cursor-pointer"
          >
            {isDownloadingZip ? (
              <>
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                <span>{downloadProgress ? `${downloadProgress.current}/${downloadProgress.total}` : "Zipping..."}</span>
              </>
            ) : (
              <>
                <FileArchive className="h-3.5 w-3.5" />
                <span>Download {selectedIds.length} Invoice PDFs (.ZIP)</span>
              </>
            )}
          </Button>

          <button
            type="button"
            onClick={() => setSelectedIds([])}
            className="text-xs text-[#536c72] hover:text-white transition-colors cursor-pointer px-1.5 py-1"
          >
            Deselect All
          </button>
        </div>
      )}
    </div>
  );
}
