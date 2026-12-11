"use client";

import type { FormEvent } from "react";
import { CheckCircle2, Clock, Search, TrendingUp, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CustomPagination } from "@/components/ui/custom-pagination";
import { TableSkeletonRows } from "@/components/ui/data-table-skeleton";
import { MONTH_OPTIONS } from "../constants";
import { formatInr } from "../utils";

interface DonorLedgerViewProps {
  loading: boolean;
  donorTotals: any;
  donorEntries: any[];
  paginatedDonorEntries: any[];
  donorPage: number;
  setDonorPage: (p: number) => void;
  donorPageSize: number;
  setDonorPageSize: (size: number) => void;
  totalDonorPages: number;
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
  clinicAccounts: any[];
  startDate: string;
  setStartDate: (v: string) => void;
  endDate: string;
  setEndDate: (v: string) => void;
  statusFilter: string;
  setStatusFilter: (v: string) => void;
  donorTypeFilter: string;
  setDonorTypeFilter: (v: string) => void;
  hasActiveFilters: boolean;
  tableDensity: "compact" | "comfortable";
  setTableDensity: (d: "compact" | "comfortable") => void;
  onSearchSubmit: (e: FormEvent) => void;
  onResetFilters: () => void;
}

export function DonorLedgerView({
  loading,
  donorTotals,
  donorEntries,
  paginatedDonorEntries,
  donorPage,
  setDonorPage,
  donorPageSize,
  setDonorPageSize,
  totalDonorPages,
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
  clinicAccounts,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  statusFilter,
  setStatusFilter,
  donorTypeFilter,
  setDonorTypeFilter,
  hasActiveFilters,
  tableDensity,
  setTableDensity,
  onSearchSubmit,
  onResetFilters,
}: DonorLedgerViewProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => setStatusFilter("ALL")}
          className={`p-5 rounded-xl border text-left transition-all cursor-pointer ${
            statusFilter === "ALL"
              ? "border-slate-800 dark:border-[#1d3840]/12 bg-white dark:bg-slate-900 shadow-sm ring-2 ring-slate-400/20"
              : "border-[#1d3840]/12 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 hover:bg-white dark:hover:bg-slate-900"
          }`}
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#536c72]">
              Total Agreed Compensation
            </p>
            <Users className="w-4 h-4 text-[#536c72]" />
          </div>
          <div className="text-2xl font-bold text-[#162d34] dark:text-slate-100 mt-2">
            {formatInr(donorTotals.totalCompensation)}
          </div>
          <p className="text-xs text-[#536c72] mt-1">Across {donorTotals.totalDonors} Donors Handled</p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("PAID")}
          className={`p-5 rounded-xl border text-left transition-all cursor-pointer ${
            statusFilter === "PAID"
              ? "border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/30 shadow-sm ring-2 ring-emerald-500/20"
              : "border-[#1d3840]/12 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-300"
          }`}
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Total Disbursed to Donors
            </p>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-2">
            {formatInr(donorTotals.totalPaid)}
          </div>
          <p className="text-xs text-[#536c72] mt-1">Bank Payouts Settled</p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("PENDING")}
          className={`p-5 rounded-xl border text-left transition-all cursor-pointer ${
            statusFilter === "PENDING"
              ? "border-rose-600 bg-rose-50/50 dark:bg-rose-950/30 shadow-sm ring-2 ring-rose-500/20"
              : "border-[#1d3840]/12 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-rose-300"
          }`}
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
              Pending Donor Payouts
            </p>
            <Clock className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-2">
            {formatInr(donorTotals.totalPending)}
          </div>
          <p className="text-xs text-[#536c72] mt-1">Outstanding Reimbursements</p>
        </button>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-[#1d3840]/12 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-600 dark:text-teal-400">
              Disbursement Settlement
            </p>
            <TrendingUp className="w-4 h-4 text-teal-500" />
          </div>
          <div className="text-2xl font-bold text-teal-600 dark:text-teal-400 mt-2">
            {donorTotals.settlementRate}%
          </div>
          <div className="h-1.5 w-full bg-[#edf5f2] dark:bg-slate-800 mt-2 rounded-full overflow-hidden">
            <div
              className="h-full bg-teal-500 transition-all duration-500"
              style={{ width: `${donorTotals.settlementRate}%` }}
            />
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#1d3840]/12 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-[#1d3840]/12 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <form onSubmit={onSearchSubmit} className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#536c72]" />
            <Input
              type="text"
              placeholder="Search Donor Name, Reg ID, or Clinic..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9 text-xs rounded-xl"
            />
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedHospitalId}
              onChange={(e) => {
                setSelectedHospitalId(e.target.value);
                setSelectedBranch("ALL");
              }}
              className="h-9 px-3 rounded-xl border border-[#1d3840]/12 dark:border-slate-700 bg-[#faf7f0]/70 dark:bg-slate-800 text-xs font-medium"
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

            <select
              value={selectedBranch}
              onChange={(e) => {
                setSelectedBranch(e.target.value);
                setDonorPage(1);
              }}
              className="h-9 px-3 rounded-xl border border-[#1d3840]/12 dark:border-slate-700 bg-[#faf7f0]/70 dark:bg-slate-800 text-xs font-medium"
            >
              <option value="ALL">All Branches</option>
              {availableBranches.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>

            <select
              value={selectedYear}
              onChange={(e) => {
                setSelectedYear(e.target.value);
                setDonorPage(1);
              }}
              className="h-9 px-3 rounded-xl border border-[#1d3840]/12 dark:border-slate-700 bg-[#faf7f0]/70 dark:bg-slate-800 text-xs font-medium"
              title="Filter by Year"
            >
              <option value="ALL">All Years</option>
              {availableYears.map((yr) => (
                <option key={yr} value={yr.toString()}>
                  Year {yr}
                </option>
              ))}
            </select>

            <select
              value={selectedMonth}
              onChange={(e) => {
                setSelectedMonth(e.target.value);
                setDonorPage(1);
              }}
              className="h-9 px-3 rounded-xl border border-[#1d3840]/12 dark:border-slate-700 bg-[#faf7f0]/70 dark:bg-slate-800 text-xs font-medium"
              title="Filter by Month"
            >
              {MONTH_OPTIONS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1.5 bg-[#faf7f0]/70 dark:bg-slate-800 border border-[#1d3840]/12 dark:border-slate-700 rounded-xl px-2.5 h-9">
              <span className="text-[10px] uppercase font-bold text-[#536c72]">From</span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setDonorPage(1);
                }}
                className="bg-transparent text-xs text-[#1d3840] dark:text-slate-200 focus:outline-hidden"
              />
              <span className="text-[10px] uppercase font-bold text-[#536c72]">To</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setDonorPage(1);
                }}
                className="bg-transparent text-xs text-[#1d3840] dark:text-slate-200 focus:outline-hidden"
              />
              {(startDate || endDate) && (
                <button
                  type="button"
                  onClick={() => {
                    setStartDate("");
                    setEndDate("");
                    setDonorPage(1);
                  }}
                  className="text-[#536c72] hover:text-[#41595f] p-0.5 rounded-full cursor-pointer"
                  title="Clear Dates"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setDonorPage(1);
              }}
              className="h-9 px-3 rounded-xl border border-[#1d3840]/12 dark:border-slate-700 bg-[#faf7f0]/70 dark:bg-slate-800 text-xs font-medium"
            >
              <option value="ALL">All Payment Status</option>
              <option value="PAID">Paid in Full</option>
              <option value="PENDING">Pending Payout</option>
              <option value="PARTIAL">Partially Paid</option>
            </select>

            <select
              value={donorTypeFilter}
              onChange={(e) => {
                setDonorTypeFilter(e.target.value);
                setDonorPage(1);
              }}
              className="h-9 px-3 rounded-xl border border-[#1d3840]/12 dark:border-slate-700 bg-[#faf7f0]/70 dark:bg-slate-800 text-xs font-medium"
            >
              <option value="all">All Donor Types</option>
              <option value="egg">Egg Donors</option>
              <option value="sperm">Sperm Donors</option>
            </select>

            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onResetFilters}
                className="h-9 px-2.5 text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 gap-1 cursor-pointer"
                title="Reset filters"
              >
                <X className="h-3.5 w-3.5" />
                <span>Reset</span>
              </Button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#faf7f0]/70 dark:bg-slate-800/30 border-b border-[#1d3840]/12 dark:border-slate-800 text-xs">
          <div className="text-[#536c72] font-medium text-[11px] flex items-center gap-1.5">
            <span>
              Showing <strong className="text-[#162d34] dark:text-slate-100">{paginatedDonorEntries.length}</strong> of{" "}
              {donorEntries.length} donor disbursement records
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
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left border-collapse text-xs">
            <thead className="sticky top-0 z-20 backdrop-blur-md bg-[#edf5f2]/95 dark:bg-slate-800/95 shadow-2xs">
              <tr className="border-b border-[#1d3840]/12 dark:border-slate-800 text-[#41595f] dark:text-slate-300 uppercase font-bold text-[11px]">
                <th className={`${tableDensity === "compact" ? "py-2 px-2.5" : "py-3 px-3"} text-center w-12`}>#</th>
                <th className={tableDensity === "compact" ? "py-2 px-2.5" : "py-3 px-3"}>Registration No.</th>
                <th className={tableDensity === "compact" ? "py-2 px-2.5" : "py-3 px-3"}>Donor Name &amp; Details</th>
                <th className={tableDensity === "compact" ? "py-2 px-2.5" : "py-3 px-3"}>Assigned Clinic</th>
                <th className={`${tableDensity === "compact" ? "py-2 px-2.5" : "py-3 px-3"} text-right`}>Agreed Compensation</th>
                <th className={`${tableDensity === "compact" ? "py-2 px-2.5" : "py-3 px-3"} text-right`}>Paid to Donor</th>
                <th className={`${tableDensity === "compact" ? "py-2 px-2.5" : "py-3 px-3"} text-right`}>Balance Due</th>
                <th
                  className={`${
                    tableDensity === "compact" ? "py-2 px-2.5" : "py-3 px-3"
                  } text-center sticky right-0 bg-[#edf5f2]/95 dark:bg-slate-800/95 z-20 shadow-[-4px_0_8px_-2px_rgba(0,0,0,0.06)]`}
                >
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1d3840]/10 dark:divide-slate-800">
              {loading ? (
                <TableSkeletonRows columns={8} rows={6} density={tableDensity} />
              ) : donorEntries.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-[#536c72]">
                    No donor payment records found.
                  </td>
                </tr>
              ) : (
                paginatedDonorEntries.map((entry) => {
                  const isPaid = entry.paymentStatus === "PAID";
                  const isPartial = entry.paymentStatus === "PARTIALLY_PAID";
                  const cellPad = tableDensity === "compact" ? "py-2 px-2.5 text-[11px]" : "py-3 px-3 text-xs";

                  return (
                    <tr key={entry.registrationId} className="group/row hover:bg-[#faf7f0]/70 dark:hover:bg-slate-800/40 transition-colors">
                      <td className={`${cellPad} text-center text-[#536c72] font-mono`}>{entry.sNo}</td>
                      <td className={cellPad}>
                        <span className="font-bold text-[#162d34] dark:text-slate-100 font-mono">{entry.registrationId}</span>
                        {entry.date && <div className="text-[10px] text-[#536c72]">{entry.date}</div>}
                      </td>
                      <td className={cellPad}>
                        <div className="font-semibold text-[#162d34] dark:text-slate-100">{entry.donorName}</div>
                        <div className="text-[10px] text-[#536c72]">{entry.donorType.toUpperCase()}</div>
                      </td>
                      <td className={cellPad}>
                        <div className="font-semibold text-[#162d34] dark:text-slate-200">{entry.hospitalName}</div>
                        <div className="text-[10px] text-[#536c72]">
                          Method: {entry.paymentMethod.replace("_", " ").toUpperCase()}
                        </div>
                      </td>
                      <td className={`${cellPad} text-right font-bold text-[#162d34] dark:text-slate-100`}>
                        {formatInr(entry.compensationAmount)}
                      </td>
                      <td className={`${cellPad} text-right font-bold text-emerald-600`}>{formatInr(entry.paidAmount)}</td>
                      <td className={`${cellPad} text-right font-bold text-rose-600`}>{formatInr(entry.balancePending)}</td>
                      <td
                        className={`${cellPad} text-center sticky right-0 z-10 shadow-[-4px_0_8px_-2px_rgba(0,0,0,0.06)] bg-white group-hover/row:bg-[#faf7f0]/70 dark:bg-slate-900 dark:group-hover/row:bg-slate-800`}
                      >
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            isPaid
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300"
                              : isPartial
                              ? "bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300"
                              : "bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300"
                          }`}
                        >
                          {isPaid ? "PAID" : isPartial ? "PARTIAL" : "PENDING"}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>

            {donorEntries.length > 0 && (
              <tfoot>
                <tr className="bg-slate-200/90 dark:bg-slate-800 border-t-2 border-slate-900 dark:border-slate-700 font-bold text-[#162d34] dark:text-slate-100 text-xs">
                  <td colSpan={4} className="py-4 px-4 uppercase tracking-wider">
                    GRAND TOTAL ({donorTotals.totalDonors} DONORS)
                  </td>
                  <td className="py-4 px-3 text-right text-sm">{formatInr(donorTotals.totalCompensation)}</td>
                  <td className="py-4 px-3 text-right text-sm text-emerald-600 dark:text-emerald-400">
                    {formatInr(donorTotals.totalPaid)}
                  </td>
                  <td className="py-4 px-3 text-right text-sm text-rose-600 dark:text-rose-400">
                    {formatInr(donorTotals.totalPending)}
                  </td>
                  <td className="py-4 px-3 text-center text-xs text-teal-700 dark:text-teal-400 sticky right-0 z-10 shadow-[-4px_0_8px_-2px_rgba(0,0,0,0.06)] bg-slate-200/90 dark:bg-slate-800">
                    {donorTotals.settlementRate}% SETTLED
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>

        {donorEntries.length > 0 && (
          <CustomPagination
            currentPage={donorPage}
            totalPages={totalDonorPages}
            totalCount={donorEntries.length}
            pageSize={donorPageSize}
            onPageChange={setDonorPage}
            onPageSizeChange={(newSize) => {
              setDonorPageSize(newSize);
              setDonorPage(1);
            }}
            itemName="disbursements"
          />
        )}
      </div>
    </div>
  );
}
