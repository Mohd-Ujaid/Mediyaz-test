"use client";

import type { Dispatch, FormEvent, SetStateAction } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export interface CompletedFilesVisibleColumns {
  donorProfile: boolean;
  hospital: boolean;
  hospitalDeal: boolean;
  donorDeal: boolean;
  docStatus: boolean;
  scheduleDates: boolean;
}

interface CompletedFilesFiltersBarProps {
  search: string;
  setSearch: (v: string) => void;
  selectedHospitalId: string;
  setSelectedHospitalId: (v: string) => void;
  hospitalPaymentFilter: string;
  setHospitalPaymentFilter: (v: string) => void;
  donorPaymentFilter: string;
  setDonorPaymentFilter: (v: string) => void;
  statusFilter: string;
  setStatusFilter: (v: string) => void;
  donorTypeFilter: string;
  hospitals: any[];
  setCurrentPage: (p: number) => void;
  onSearchSubmit: (e: FormEvent) => void;
  onResetFilters: () => void;
  registrationsCount: number;
  totalCount: number;
  tableDensity: "compact" | "comfortable";
  setTableDensity: (d: "compact" | "comfortable") => void;
  visibleColumns: CompletedFilesVisibleColumns;
  setVisibleColumns: Dispatch<SetStateAction<CompletedFilesVisibleColumns>>;
  resolvedDonorDealLabel: string;
}

export function CompletedFilesFiltersBar({
  search,
  setSearch,
  selectedHospitalId,
  setSelectedHospitalId,
  hospitalPaymentFilter,
  setHospitalPaymentFilter,
  donorPaymentFilter,
  setDonorPaymentFilter,
  statusFilter,
  setStatusFilter,
  donorTypeFilter,
  hospitals,
  setCurrentPage,
  onSearchSubmit,
  onResetFilters,
  registrationsCount,
  totalCount,
  tableDensity,
  setTableDensity,
  visibleColumns,
  setVisibleColumns,
  resolvedDonorDealLabel,
}: CompletedFilesFiltersBarProps) {
  return (
    <>
      <div className="bg-card rounded-2xl p-4 border shadow-sm space-y-3">
        <form onSubmit={onSearchSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Reg ID, Donor ID, Name, Clinic..."
              className="pl-9 h-10 rounded-xl text-xs"
            />
          </div>

          <div>
            <select
              value={selectedHospitalId}
              onChange={(e) => {
                setSelectedHospitalId(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full h-10 px-3 rounded-xl border bg-background text-xs font-medium focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="ALL">All ART Clinics</option>
              {hospitals.map((h) => (
                <option key={h._id} value={h._id}>
                  {h.name} {h.city ? `(${h.city})` : ""}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={hospitalPaymentFilter}
              onChange={(e) => {
                setHospitalPaymentFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full h-10 px-3 rounded-xl border bg-background text-xs font-medium focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="ALL">Hospital Payment: All</option>
              <option value="RECEIVED">Payment Received</option>
              <option value="PENDING">Payment Pending</option>
              <option value="PARTIALLY_RECEIVED">Partially Received</option>
            </select>
          </div>

          <div>
            <select
              value={donorPaymentFilter}
              onChange={(e) => {
                setDonorPaymentFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full h-10 px-3 rounded-xl border bg-background text-xs font-medium focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="ALL">Donor Payout: All</option>
              <option value="PAID">Donor Paid</option>
              <option value="PENDING">Donor Unpaid / Pending</option>
              <option value="PARTIALLY_PAID">Partially Paid</option>
            </select>
          </div>

          <div>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full h-10 px-3 rounded-xl border bg-background text-xs font-medium focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="all_completed">Completed Files Only</option>
              <option value="FILE_COMPLETED">Status: File Completed</option>
              <option value="COMPLETED">Status: Completed</option>
              <option value="ALL">Include Approved Files</option>
            </select>
          </div>
        </form>

        {(search ||
          selectedHospitalId !== "ALL" ||
          statusFilter !== "all_completed" ||
          donorPaymentFilter !== "ALL" ||
          hospitalPaymentFilter !== "ALL") && (
          <div className="flex items-center justify-between pt-2 border-t text-xs text-muted-foreground">
            <span className="text-xs text-muted-foreground">
              Filtering completed {donorTypeFilter === "sperm" ? "sperm" : "egg"} files
            </span>
            <button
              onClick={onResetFilters}
              className="text-xs text-teal-600 hover:text-teal-700 dark:text-teal-400 font-semibold underline flex items-center gap-1"
            >
              <X className="w-3 h-3" />
              Reset All Filters
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-1">
        <div className="text-xs text-muted-foreground">
          Showing <span className="font-bold text-foreground">{registrationsCount}</span> of{" "}
          <span className="font-bold text-foreground">{totalCount}</span> completed records
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-[#edf5f2] dark:bg-slate-800 rounded-lg p-0.5 border border-[#1d3840]/12 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setTableDensity("compact")}
              className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                tableDensity === "compact"
                  ? "bg-white dark:bg-slate-700 text-teal-700 dark:text-teal-300 shadow-2xs"
                  : "text-[#536c72] hover:text-[#162d34] dark:hover:text-slate-200"
              }`}
              title="Compact density"
            >
              Compact
            </button>
            <button
              type="button"
              onClick={() => setTableDensity("comfortable")}
              className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                tableDensity === "comfortable"
                  ? "bg-white dark:bg-slate-700 text-teal-700 dark:text-teal-300 shadow-2xs"
                  : "text-[#536c72] hover:text-[#162d34] dark:hover:text-slate-200"
              }`}
              title="Comfortable density"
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
                  className="h-8 px-2.5 rounded-lg border-[#1d3840]/12 dark:border-slate-700 text-xs font-semibold gap-1.5 cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#536c72]" />
                  Columns
                </Button>
              }
            />
            <DropdownMenuContent align="end" className="w-52 p-2 space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-2 py-1">
                Toggle Columns
              </div>
              <label className="flex items-center gap-2 px-2 py-1.5 rounded text-xs hover:bg-muted cursor-pointer font-medium">
                <input
                  type="checkbox"
                  checked={visibleColumns.donorProfile}
                  onChange={(e) => setVisibleColumns((prev) => ({ ...prev, donorProfile: e.target.checked }))}
                  className="rounded text-teal-600 focus:ring-teal-500 w-3.5 h-3.5 cursor-pointer"
                />
                Donor Profile
              </label>
              <label className="flex items-center gap-2 px-2 py-1.5 rounded text-xs hover:bg-muted cursor-pointer font-medium">
                <input
                  type="checkbox"
                  checked={visibleColumns.hospital}
                  onChange={(e) => setVisibleColumns((prev) => ({ ...prev, hospital: e.target.checked }))}
                  className="rounded text-teal-600 focus:ring-teal-500 w-3.5 h-3.5 cursor-pointer"
                />
                Assigned Hospital
              </label>
              <label className="flex items-center gap-2 px-2 py-1.5 rounded text-xs hover:bg-muted cursor-pointer font-medium">
                <input
                  type="checkbox"
                  checked={visibleColumns.hospitalDeal}
                  onChange={(e) => setVisibleColumns((prev) => ({ ...prev, hospitalDeal: e.target.checked }))}
                  className="rounded text-teal-600 focus:ring-teal-500 w-3.5 h-3.5 cursor-pointer"
                />
                Hospital Deal &amp; Payment
              </label>
              <label className="flex items-center gap-2 px-2 py-1.5 rounded text-xs hover:bg-muted cursor-pointer font-medium">
                <input
                  type="checkbox"
                  checked={visibleColumns.donorDeal}
                  onChange={(e) => setVisibleColumns((prev) => ({ ...prev, donorDeal: e.target.checked }))}
                  className="rounded text-teal-600 focus:ring-teal-500 w-3.5 h-3.5 cursor-pointer"
                />
                {resolvedDonorDealLabel}
              </label>
              <label className="flex items-center gap-2 px-2 py-1.5 rounded text-xs hover:bg-muted cursor-pointer font-medium">
                <input
                  type="checkbox"
                  checked={visibleColumns.docStatus}
                  onChange={(e) => setVisibleColumns((prev) => ({ ...prev, docStatus: e.target.checked }))}
                  className="rounded text-teal-600 focus:ring-teal-500 w-3.5 h-3.5 cursor-pointer"
                />
                Documents Status
              </label>
              <label className="flex items-center gap-2 px-2 py-1.5 rounded text-xs hover:bg-muted cursor-pointer font-medium">
                <input
                  type="checkbox"
                  checked={visibleColumns.scheduleDates}
                  onChange={(e) => setVisibleColumns((prev) => ({ ...prev, scheduleDates: e.target.checked }))}
                  className="rounded text-teal-600 focus:ring-teal-500 w-3.5 h-3.5 cursor-pointer"
                />
                Schedule Dates
              </label>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </>
  );
}
