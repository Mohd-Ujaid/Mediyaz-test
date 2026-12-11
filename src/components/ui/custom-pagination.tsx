"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./button";

export interface CustomPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalCount?: number;
  totalItems?: number;
  pageSize?: number;
  itemsPerPage?: number;
  onPageSizeChange?: (pageSize: number) => void;
  pageSizeOptions?: number[];
  itemName?: string;
  loading?: boolean;
  className?: string;
}

export function CustomPagination({
  currentPage,
  totalPages,
  onPageChange,
  totalCount: totalCountProp,
  totalItems,
  pageSize: pageSizeProp,
  itemsPerPage,
  onPageSizeChange,
  pageSizeOptions = [10, 25, 50, 100],
  itemName = "records",
  loading = false,
  className = "",
}: CustomPaginationProps) {
  const totalCount = totalCountProp ?? totalItems;
  const pageSize = pageSizeProp ?? itemsPerPage ?? 25;

  if (totalPages <= 0 && (!totalCount || totalCount === 0)) {
    return null;
  }

  const effectivePageSize = pageSize || 25;
  const startCount =
    totalCount !== undefined
      ? totalCount === 0
        ? 0
        : (currentPage - 1) * effectivePageSize + 1
      : (currentPage - 1) * effectivePageSize + 1;

  const endCount =
    totalCount !== undefined
      ? Math.min(currentPage * effectivePageSize, totalCount)
      : currentPage * effectivePageSize;

  const pageNumbers = Array.from({ length: Math.max(1, totalPages) }, (_, i) => i + 1)
    .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
    .reduce<(number | string)[]>((acc, p, idx, arr) => {
      if (idx > 0 && p - (arr[idx - 1] as number) > 1) {
        acc.push("...");
      }
      acc.push(p);
      return acc;
    }, []);

  return (
    <div
      className={`px-4 py-3.5 border-t border-[#1d3840]/10 bg-[#faf7f0]/50 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#536c72] select-none print:hidden ${className}`}
    >
      <div className="flex flex-wrap items-center gap-3 shrink-0 tabular-nums">
        <div>
          {totalCount !== undefined ? (
            <>
              Showing <span className="font-semibold text-[#162d34]">{startCount}</span> to{" "}
              <span className="font-semibold text-[#162d34]">{endCount}</span> of{" "}
              <span className="font-semibold text-[#162d34]">{totalCount}</span> {itemName}
            </>
          ) : (
            <>
              Page <span className="font-semibold text-[#162d34]">{currentPage}</span> of{" "}
              <span className="font-semibold text-[#162d34]">{totalPages}</span>
            </>
          )}
        </div>

        {onPageSizeChange && (
          <div className="flex items-center gap-2 ml-1 border-l border-[#1d3840]/15 pl-3">
            <label htmlFor="admin-rows-per-page" className="text-[#536c72]">
              Rows:
            </label>
            <select
              id="admin-rows-per-page"
              value={effectivePageSize}
              onChange={(e) => {
                onPageSizeChange(Number(e.target.value));
                onPageChange(1);
              }}
              disabled={loading}
              className="min-h-[34px] px-2.5 rounded-lg border border-[#1d3840]/18 bg-white text-xs font-semibold text-[#162d34] focus:outline-none focus:border-[#285b63] focus:ring-2 focus:ring-[#285b63]/20 cursor-pointer disabled:opacity-50"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage <= 1 || loading}
          className="min-h-[36px] px-3 text-xs gap-1"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Previous</span>
        </Button>

        <div className="flex items-center gap-1">
          {pageNumbers.map((p, idx) =>
            typeof p === "string" ? (
              <span key={`ellipsis-${idx}`} className="px-1.5 text-[#536c72]">
                …
              </span>
            ) : (
              <Button
                key={p}
                variant={currentPage === p ? "default" : "outline"}
                size="sm"
                onClick={() => onPageChange(p)}
                disabled={loading}
                className={`min-h-[36px] min-w-[36px] p-0 text-xs tabular-nums ${
                  currentPage === p
                    ? "bg-[#1d3840] hover:bg-[#162d34] text-white border-transparent"
                    : ""
                }`}
              >
                {p}
              </Button>
            )
          )}
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage >= totalPages || loading}
          className="min-h-[36px] px-3 text-xs gap-1"
        >
          <span>Next</span>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
