"use client";

import Link from "next/link";
import { ArrowLeft, FileSpreadsheet, HelpCircle, Receipt, RefreshCw, TrendingUp, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CashFlowHeaderProps {
  basis: "cash" | "accrual";
  setBasis: (b: "cash" | "accrual") => void;
  loading: boolean;
  onOpenBasisGuide: () => void;
  onExportExcel: () => void;
  onRefresh: () => void;
}

export function CashFlowHeader({
  basis,
  setBasis,
  loading,
  onOpenBasisGuide,
  onExportExcel,
  onRefresh,
}: CashFlowHeaderProps) {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-[#1d3840]/12 dark:border-slate-800 shadow-sm">
      <div className="flex items-center gap-3.5">
        <Link
          href="/ledger"
          aria-label="Back to Ledger"
          className="min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] inline-flex items-center justify-center rounded-xl text-[#41595f] hover:text-[#162d34] hover:bg-[#edf5f2] dark:hover:bg-slate-800 shrink-0 transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="h-12 w-12 shrink-0 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-600 flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
          <TrendingUp className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#162d34] dark:text-slate-100">
            Full Revenue &amp; Cash Flow Calculation
          </h1>
          <p className="text-sm text-[#536c72] dark:text-[#536c72] mt-0.5">
            Comprehensive audit of clinic inflows, donor compensation payouts, net operating margins, and liquidity balances across monthly and fiscal periods.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        <div className="flex items-center bg-[#edf5f2] dark:bg-slate-800/90 p-1 rounded-xl border border-[#1d3840]/12 dark:border-slate-700 text-xs font-semibold shadow-inner">
          <button
            type="button"
            onClick={() => setBasis("cash")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              basis === "cash"
                ? "bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-sm font-bold"
                : "text-[#536c72] hover:text-[#162d34] dark:hover:text-slate-200"
            }`}
            title="Cash Basis: Calculates strictly from physical money deposited into or paid from your bank account"
          >
            <Wallet className="h-3.5 w-3.5 text-emerald-600" />
            <span>Cash Basis</span>
            <span
              className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${
                basis === "cash"
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                  : "bg-slate-200/60 dark:bg-slate-700 text-[#536c72]"
              }`}
            >
              Real Cash
            </span>
          </button>
          <button
            type="button"
            onClick={() => setBasis("accrual")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              basis === "accrual"
                ? "bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-400 shadow-sm font-bold"
                : "text-[#536c72] hover:text-[#162d34] dark:hover:text-slate-200"
            }`}
            title="Accrual Basis: Calculates from all booked deals, contracts, and revenue regardless of collection date"
          >
            <Receipt className="h-3.5 w-3.5 text-indigo-600" />
            <span>Accrual Basis</span>
            <span
              className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${
                basis === "accrual"
                  ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
                  : "bg-slate-200/60 dark:bg-slate-700 text-[#536c72]"
              }`}
            >
              Deals &amp; P&amp;L
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenBasisGuide}
          className="min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-center rounded-xl border border-[#1d3840]/12 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#536c72] hover:text-indigo-600 hover:border-indigo-300 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/40 transition-all text-xs font-bold shadow-sm"
          title="Understanding Cash Basis vs Accrual Basis"
        >
          <HelpCircle className="h-4 w-4 text-indigo-500" />
        </button>

        <Button
          variant="outline"
          size="sm"
          onClick={onExportExcel}
          className="text-xs min-h-[44px] sm:min-h-[36px] gap-1.5 text-emerald-700 border-emerald-200 hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-400"
        >
          <FileSpreadsheet className="h-4 w-4" />
          Export Excel
        </Button>

        <Button variant="outline" size="sm" onClick={onRefresh} disabled={loading} className="text-xs min-h-[44px] sm:min-h-[36px] gap-1.5">
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>
    </div>
  );
}
