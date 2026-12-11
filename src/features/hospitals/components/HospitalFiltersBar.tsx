"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import { INDIAN_STATES, STATE_CITIES } from "../constants";

interface HospitalFiltersBarProps {
  search: string;
  onSearchChange: (val: string) => void;
  statusFilter: string;
  onStatusFilterChange: (val: string) => void;
  stateFilter: string;
  onStateFilterChange: (val: string) => void;
  cityFilter: string;
  onCityFilterChange: (val: string) => void;
  fromDateFilter: string;
  onFromDateFilterChange: (val: string) => void;
  toDateFilter: string;
  onToDateFilterChange: (val: string) => void;
  onResetAll: () => void;
}

export function HospitalFiltersBar({
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  stateFilter,
  onStateFilterChange,
  cityFilter,
  onCityFilterChange,
  fromDateFilter,
  onFromDateFilterChange,
  toDateFilter,
  onToDateFilterChange,
  onResetAll,
}: HospitalFiltersBarProps) {
  const hasFilters = Boolean(
    search || statusFilter || stateFilter || cityFilter || fromDateFilter || toDateFilter
  );

  return (
    <Card className="rounded-2xl border-[#1d3840]/12 dark:border-slate-800 bg-white dark:bg-slate-950 p-5 shadow-sm space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-[#536c72] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by clinic name, code, contact..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#faf7f0]/70 dark:bg-slate-900 border border-[#1d3840]/12 dark:border-slate-800 text-xs focus:outline-none focus:border-teal-500"
          />
        </div>

        <div>
          <select
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
            className="w-full h-9 rounded-xl border border-[#1d3840]/12 dark:border-slate-800 bg-[#faf7f0]/70 dark:bg-slate-900 px-3 text-xs focus:outline-none focus:border-teal-500"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active Partner</option>
            <option value="INACTIVE">Inactive</option>
            <option value="ARCHIVED">Archived (Soft deleted)</option>
          </select>
        </div>

        <div>
          <select
            value={stateFilter}
            onChange={(e) => {
              onStateFilterChange(e.target.value);
              onCityFilterChange("");
            }}
            className="w-full h-9 rounded-xl border border-[#1d3840]/12 dark:border-slate-800 bg-[#faf7f0]/70 dark:bg-slate-900 px-3 text-xs focus:outline-none focus:border-teal-500"
          >
            <option value="">Select State (All)</option>
            {INDIAN_STATES.filter((s) => s !== "Other").map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
            <option value="Other">Other</option>
          </select>
        </div>

        <div>
          <select
            value={cityFilter}
            onChange={(e) => onCityFilterChange(e.target.value)}
            className="w-full h-9 rounded-xl border border-[#1d3840]/12 dark:border-slate-800 bg-[#faf7f0]/70 dark:bg-slate-900 px-3 text-xs focus:outline-none focus:border-teal-500"
          >
            <option value="">Select City (All)</option>
            {(STATE_CITIES[stateFilter] || [])
              .filter((c) => c !== "Other")
              .map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            {(STATE_CITIES[stateFilter] || []).includes("Other") && (
              <option value="Other">Other</option>
            )}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#1d3840]/10 dark:border-slate-900 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-semibold text-[#536c72] flex items-center gap-1.5">
            Registration Date Range:
          </span>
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

        {hasFilters && (
          <Button
            variant="outline"
            size="sm"
            onClick={onResetAll}
            className="h-8 text-xs text-[#41595f] hover:text-[#162d34] border-[#1d3840]/12 dark:border-slate-800 rounded-xl"
          >
            Reset All Filters
          </Button>
        )}
      </div>
    </Card>
  );
}
