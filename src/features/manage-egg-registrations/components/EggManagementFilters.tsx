"use client";

import { Card } from "@/components/ui/card";
import { Search, X } from "lucide-react";
import type { EggManagementTab } from "../constants";

interface EggManagementFiltersProps {
  search: string;
  onSearchChange: (val: string) => void;
  hospitalFilter: string;
  onHospitalFilterChange: (val: string) => void;
  branchFilter: string;
  onBranchFilterChange: (val: string) => void;
  statusFilter: string;
  onStatusFilterChange: (val: string) => void;
  activeTab: EggManagementTab;
  onSetActiveTab: (tab: EggManagementTab) => void;
  fromDateFilter: string;
  onFromDateFilterChange: (val: string) => void;
  toDateFilter: string;
  onToDateFilterChange: (val: string) => void;
  sortField: string;
  onSortFieldChange: (val: string) => void;
  sortOrder: "asc" | "desc";
  onSortOrderChange: (order: "asc" | "desc") => void;
  hospitals: any[];
  availableBranches: any[];
  selectedHospitalObj: any;
  onResetAll: () => void;
}

export function EggManagementFilters({
  search,
  onSearchChange,
  hospitalFilter,
  onHospitalFilterChange,
  branchFilter,
  onBranchFilterChange,
  statusFilter,
  onStatusFilterChange,
  activeTab,
  onSetActiveTab,
  fromDateFilter,
  onFromDateFilterChange,
  toDateFilter,
  onToDateFilterChange,
  sortField,
  onSortFieldChange,
  sortOrder,
  onSortOrderChange,
  hospitals,
  availableBranches,
  selectedHospitalObj,
  onResetAll,
}: EggManagementFiltersProps) {
  const handleStatusSelect = (val: string) => {
    onStatusFilterChange(val);
    if (!val) {
      onSetActiveTab("all");
    } else if (
      val === "APPROVED" ||
      val === "WAITING_FORM13" ||
      val === "FILE_COMPLETED" ||
      val === "COMPLETED" ||
      val === "CANCELLED" ||
      val === "UNDER_REVIEW" ||
      val === "SUSPENDED" ||
      val === "REJECTED"
    ) {
      onSetActiveTab(val);
    } else {
      onSetActiveTab("other");
    }
  };

  const hasFilters = Boolean(
    search ||
      hospitalFilter ||
      branchFilter ||
      statusFilter ||
      fromDateFilter ||
      toDateFilter ||
      activeTab !== "all"
  );

  return (
    <Card className="rounded-2xl border-[#1d3840]/12 dark:border-slate-800 bg-white dark:bg-slate-950 p-5 shadow-sm space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-[#536c72] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search Name, Donor ID, Registration ID, phone..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#faf7f0]/70 dark:bg-slate-900 border border-[#1d3840]/12 dark:border-slate-800 text-xs focus:outline-none focus:border-teal-500"
          />
        </div>

        <div>
          <select
            value={hospitalFilter}
            onChange={(e) => {
              onHospitalFilterChange(e.target.value);
              onBranchFilterChange("");
            }}
            className="w-full h-9 rounded-xl border border-[#1d3840]/12 dark:border-slate-800 bg-[#faf7f0]/70 dark:bg-slate-900 px-3 text-xs focus:outline-none focus:border-teal-500 font-medium"
          >
            <option value="">All Hospitals</option>
            {hospitals.map((h) => (
              <option key={h._id} value={h._id}>
                {h.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <select
            value={branchFilter}
            onChange={(e) => onBranchFilterChange(e.target.value)}
            className="w-full h-9 rounded-xl border border-[#1d3840]/12 dark:border-slate-800 bg-[#faf7f0]/70 dark:bg-slate-900 px-3 text-xs focus:outline-none focus:border-teal-500 font-medium"
          >
            <option value="">All Branches</option>
            {availableBranches.map((b: any, bIdx: number) => (
              <option key={b._id || `${b.branchName}-${bIdx}`} value={b.branchName}>
                {b.branchName} {b.city ? `(${b.city})` : ""}{" "}
                {!selectedHospitalObj && b.hospitalName ? `• ${b.hospitalName}` : ""}
              </option>
            ))}
          </select>
        </div>

        <div>
          <select
            value={statusFilter}
            onChange={(e) => handleStatusSelect(e.target.value)}
            className="w-full h-9 rounded-xl border border-[#1d3840]/12 dark:border-slate-800 bg-[#faf7f0]/70 dark:bg-slate-900 px-3 text-xs focus:outline-none focus:border-teal-500 font-medium"
          >
            <option value="">All Pipeline Statuses</option>
            <option value="APPROVED">Status: Approved</option>
            <option value="WAITING_FORM13">Status: Waiting Form 13</option>
            <option value="FILE_COMPLETED">Status: File Completed</option>
            <option value="COMPLETED">Status: Completed</option>
            <option value="CANCELLED">Status: Cancelled</option>
            <option value="UNDER_REVIEW">Status: Under Review</option>
            <option value="SUSPENDED">Status: Suspended</option>
            <option value="REJECTED">Status: Rejected</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 text-xs pt-3 border-t border-[#1d3840]/10 dark:border-slate-900">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-semibold text-[#536c72]">Date Range:</span>
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-[#536c72] font-medium">From:</span>
            <input
              type="date"
              value={fromDateFilter}
              onChange={(e) => onFromDateFilterChange(e.target.value)}
              className="h-8 rounded-lg border border-[#1d3840]/12 dark:border-slate-800 bg-[#faf7f0]/70 dark:bg-slate-900 px-2.5 text-xs focus:outline-none focus:border-teal-500"
            />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-[#536c72] font-medium">To:</span>
            <input
              type="date"
              value={toDateFilter}
              onChange={(e) => onToDateFilterChange(e.target.value)}
              className="h-8 rounded-lg border border-[#1d3840]/12 dark:border-slate-800 bg-[#faf7f0]/70 dark:bg-slate-900 px-2.5 text-xs focus:outline-none focus:border-teal-500"
            />
          </div>
          {(fromDateFilter || toDateFilter) && (
            <button
              type="button"
              onClick={() => {
                onFromDateFilterChange("");
                onToDateFilterChange("");
              }}
              className="text-[11px] text-rose-500 hover:text-rose-600 underline font-medium"
            >
              Clear Dates
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-[#536c72]">Sort by:</span>
            <button
              onClick={() => {
                onSortFieldChange("createdAt");
                onSortOrderChange(sortOrder === "desc" ? "asc" : "desc");
              }}
              className={`px-3 py-1 rounded-lg ${
                sortField === "createdAt"
                  ? "bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-400 font-bold"
                  : "text-[#41595f]"
              }`}
            >
              Approved Date {sortField === "createdAt" && (sortOrder === "desc" ? "↓" : "↑")}
            </button>
            <button
              onClick={() => {
                onSortFieldChange("fullName");
                onSortOrderChange(sortOrder === "desc" ? "asc" : "desc");
              }}
              className={`px-3 py-1 rounded-lg ${
                sortField === "fullName"
                  ? "bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-400 font-bold"
                  : "text-[#41595f]"
              }`}
            >
              Patient Name {sortField === "fullName" && (sortOrder === "desc" ? "↓" : "↑")}
            </button>
          </div>

          {hasFilters && (
            <button
              onClick={onResetAll}
              className="text-xs text-teal-600 hover:text-teal-700 dark:text-teal-400 font-semibold underline flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3 h-3" />
              Reset All Filters
            </button>
          )}
        </div>
      </div>
    </Card>
  );
}
