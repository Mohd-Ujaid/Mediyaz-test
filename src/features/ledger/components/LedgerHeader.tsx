"use client";

import Link from "next/link";
import {
  BookOpen,
  Building2,
  Download,
  Eye,
  FileArchive,
  FileSpreadsheet,
  RefreshCw,
  TrendingUp,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface LedgerHeaderProps {
  activeTab: "clinic" | "donor";
  setActiveTab: (tab: "clinic" | "donor") => void;
  loading: boolean;
  pdfGenerating: boolean;
  isDownloadingZip: boolean;
  downloadProgress: { current: number; total: number } | null;
  clinicCount: number;
  donorCount: number;
  onViewPdf: (tab: "clinic" | "donor") => void;
  onDownloadAllPdfs: () => void;
  onDownloadPdf: (tab: "clinic" | "donor") => void;
  onRefresh: () => void;
  onExportExcel: () => void;
}

export function LedgerHeader({
  activeTab,
  setActiveTab,
  loading,
  pdfGenerating,
  isDownloadingZip,
  downloadProgress,
  clinicCount,
  donorCount,
  onViewPdf,
  onDownloadAllPdfs,
  onDownloadPdf,
  onRefresh,
  onExportExcel,
}: LedgerHeaderProps) {
  return (
    <>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-[#1d3840]/12 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="h-12 w-12 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-600 flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
            <BookOpen className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-[#162d34] dark:text-slate-100">
                Clinic &amp; Donor Accounts Ledger
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                General Ledger
              </span>
            </div>
            <p className="text-sm text-[#536c72] dark:text-[#536c72] mt-0.5">
              Comprehensive ledger tracking: received vs pending payments per clinic, and individual donor compensation.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            onClick={() => onViewPdf(activeTab)}
            disabled={loading}
            className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-md shadow-emerald-600/20 gap-2 font-semibold h-10 px-4"
          >
            <Eye className="h-4 w-4" />
            {activeTab === "clinic" ? "View Clinic PDF Statement" : "View Donor PDF Statement"}
          </Button>

          {activeTab === "clinic" && (
            <Button
              onClick={onDownloadAllPdfs}
              disabled={isDownloadingZip || loading || clinicCount === 0}
              className="bg-[#1d3840] hover:bg-[#162d34] text-white shadow-md shadow-indigo-600/20 gap-2 font-semibold h-10 px-4 cursor-pointer"
              title="Download all matching invoice PDFs in a single click"
            >
              {isDownloadingZip ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  <span>
                    {downloadProgress
                      ? `Generating (${downloadProgress.current}/${downloadProgress.total})...`
                      : "Packaging ZIP..."}
                  </span>
                </>
              ) : (
                <>
                  <FileArchive className="h-4 w-4" />
                  <span>Download All Invoices (.ZIP)</span>
                </>
              )}
            </Button>
          )}

          <Link
            href="/reports/cashflow"
            title="View full month-wise & year-wise cash in/out and revenue profit"
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold gap-1.5 min-h-[44px] sm:min-h-[40px] px-3.5 rounded-lg inline-flex items-center text-xs shadow-sm transition-colors"
          >
            <TrendingUp className="h-4 w-4" />
            Full Revenue &amp; Cash Flow
          </Link>

          <Button
            variant="outline"
            size="sm"
            onClick={() => onDownloadPdf(activeTab)}
            disabled={pdfGenerating || loading}
            className="border-[#1d3840]/12 dark:border-slate-700 text-[#1d3840] dark:text-slate-300 gap-1.5 h-10"
            title="Download PDF statement file directly"
          >
            <Download className={`h-4 w-4 text-emerald-600 ${pdfGenerating ? "animate-bounce" : ""}`} />
            Download Statement
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={loading}
            className="border-[#1d3840]/12 dark:border-slate-700 gap-1.5 h-10"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={onExportExcel}
            className="border-[#1d3840]/12 dark:border-slate-700 text-[#1d3840] dark:text-slate-300 gap-1.5 h-10"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Export Excel
          </Button>
        </div>
      </div>

      <div className="flex border-b border-[#1d3840]/12 dark:border-slate-800">
        <button
          onClick={() => setActiveTab("clinic")}
          className={`flex items-center gap-2.5 px-6 py-3.5 font-bold text-sm border-b-2 transition-all ${
            activeTab === "clinic"
              ? "border-emerald-600 text-emerald-600 dark:text-emerald-400"
              : "border-transparent text-[#536c72] hover:text-[#162d34] dark:hover:text-slate-200"
          }`}
        >
          <Building2 className="h-4 w-4" />
          Clinic Ledger (According to Clinic)
          <span className="ml-1.5 px-2 py-0.5 rounded-full text-xs font-semibold bg-[#edf5f2] dark:bg-slate-800 text-[#1d3840] dark:text-slate-300">
            {clinicCount}
          </span>
        </button>

        <button
          onClick={() => setActiveTab("donor")}
          className={`flex items-center gap-2.5 px-6 py-3.5 font-bold text-sm border-b-2 transition-all ${
            activeTab === "donor"
              ? "border-emerald-600 text-emerald-600 dark:text-emerald-400"
              : "border-transparent text-[#536c72] hover:text-[#162d34] dark:hover:text-slate-200"
          }`}
        >
          <Users className="h-4 w-4" />
          Donor Ledger (According to Donor)
          <span className="ml-1.5 px-2 py-0.5 rounded-full text-xs font-semibold bg-[#edf5f2] dark:bg-slate-800 text-[#1d3840] dark:text-slate-300">
            {donorCount}
          </span>
        </button>
      </div>
    </>
  );
}
