"use client";

import { HelpCircle, Info, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BasisGuideModalProps {
  basis: "cash" | "accrual";
  setBasis: (b: "cash" | "accrual") => void;
  onClose: () => void;
}

export function BasisGuideModal({ basis, setBasis, onClose }: BasisGuideModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-xl w-full border border-[#1d3840]/12 dark:border-slate-800 shadow-2xl overflow-hidden">
        <div className="p-5 border-b border-[#1d3840]/12 dark:border-slate-800 flex items-center justify-between bg-[#faf7f0]/70 dark:bg-slate-800/50">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <HelpCircle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#162d34] dark:text-slate-100">Understanding Accounting Methods</h3>
              <p className="text-xs text-[#536c72]">How Cash Basis vs Accrual Basis calculates your revenue &amp; profits</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-lg flex items-center justify-center text-[#536c72] hover:text-[#41595f] hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-all"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/50 dark:bg-emerald-950/20 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="font-bold text-emerald-900 dark:text-emerald-200 text-sm">
                  Cash Basis (Real Cash In/Out)
                </span>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300">
                Bank Clearance
              </span>
            </div>
            <p className="text-[#41595f] dark:text-slate-300 leading-relaxed">
              Calculates strictly based on <strong>physical bank credits and debits</strong>. Money is recognized only when a clinic pays into your account or when donor compensation is actually disbursed.
            </p>
            <div className="text-[11px] text-emerald-800 dark:text-emerald-300 font-medium">
              ✓ Best for: Daily bank balance reconciliation, cash flow liquidity, and seeing actual cash in hand.
            </div>
          </div>

          <div className="p-4 rounded-xl border border-indigo-200 dark:border-indigo-800/60 bg-indigo-50/50 dark:bg-indigo-950/20 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-indigo-500" />
                <span className="font-bold text-indigo-900 dark:text-indigo-200 text-sm">
                  Accrual Basis (Contracted Deals &amp; P&amp;L)
                </span>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-indigo-800 dark:text-indigo-300">
                Contract Date
              </span>
            </div>
            <p className="text-[#41595f] dark:text-slate-300 leading-relaxed">
              Calculates based on <strong>deal booking and invoice dates</strong>. Total revenue is recognized the day a case is agreed upon, and donor obligations are recorded immediately as payable liabilities.
            </p>
            <div className="text-[11px] text-indigo-800 dark:text-indigo-300 font-medium">
              ✓ Best for: Business profitability (P&amp;L), true operational spread margin, and tracking unpaid clinic dues.
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#faf7f0]/70 dark:bg-slate-800/60 border border-[#1d3840]/12 dark:border-slate-700 space-y-1.5">
            <span className="font-bold text-[#162d34] dark:text-slate-200 text-[11px] flex items-center gap-1.5">
              <Info className="h-3.5 w-3.5 text-amber-500" />
              Quick Example:
            </span>
            <p className="text-[#41595f] dark:text-[#536c72] text-[11px] leading-relaxed">
              If an Egg Donor case for ₹70,000 is completed on Oct 10th with a donor payout of ₹45,000, but the clinic pays on Nov 5th:
              <br />
              • <strong>Accrual Basis</strong> records ₹70,000 billed and ₹25,000 margin in October.
              <br />• <strong>Cash Basis</strong> records ₹0 in October, and ₹70,000 inflow in November when the bank deposit clears.
            </p>
          </div>
        </div>

        <div className="p-4 border-t border-[#1d3840]/12 dark:border-slate-800 flex items-center justify-between bg-[#faf7f0]/70 dark:bg-slate-800/30">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setBasis("cash");
                onClose();
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                basis === "cash"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "bg-white dark:bg-slate-800 text-[#1d3840] dark:text-slate-300 border border-[#1d3840]/12 dark:border-slate-700 hover:bg-[#edf5f2]"
              }`}
            >
              Use Cash Basis
            </button>
            <button
              type="button"
              onClick={() => {
                setBasis("accrual");
                onClose();
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                basis === "accrual"
                  ? "bg-[#1d3840] text-white shadow-sm"
                  : "bg-white dark:bg-slate-800 text-[#1d3840] dark:text-slate-300 border border-[#1d3840]/12 dark:border-slate-700 hover:bg-[#edf5f2]"
              }`}
            >
              Use Accrual Basis
            </button>
          </div>

          <Button variant="outline" size="sm" onClick={onClose} className="text-xs h-8">
            Got it, Close
          </Button>
        </div>
      </div>
    </div>
  );
}
