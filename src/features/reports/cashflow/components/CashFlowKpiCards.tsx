"use client";

import { ArrowDownLeft, ArrowUpRight, PiggyBank, Wallet } from "lucide-react";

interface CashFlowKpiCardsProps {
  basis: "cash" | "accrual";
  summary: any;
}

export function CashFlowKpiCards({ basis, summary }: CashFlowKpiCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-[#1d3840]/12 dark:border-slate-800 shadow-sm relative overflow-hidden">
        <div className="flex items-center justify-between">
          <span className="text-xs text-[#536c72] font-bold uppercase tracking-wider">
            {basis === "cash" ? "Total Real Cash Inflow" : "Total Accrued Revenue"}
          </span>
          <div
            className={`h-8 w-8 rounded-lg flex items-center justify-center ${
              basis === "cash"
                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                : "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-400"
            }`}
          >
            <ArrowDownLeft className="h-5 w-5" />
          </div>
        </div>
        <div className={`text-2xl font-bold mt-2 ${basis === "cash" ? "text-emerald-600" : "text-indigo-600"}`}>
          ₹{(basis === "cash" ? summary.cashIn || 0 : summary.totalBilled || 0).toLocaleString("en-IN")}
        </div>
        <div className="flex items-center justify-between text-xs text-[#536c72] mt-2 pt-2 border-t border-[#1d3840]/10 dark:border-slate-800">
          {basis === "cash" ? (
            <>
              <span>Total Invoiced: ₹{(summary.totalBilled || 0).toLocaleString("en-IN")}</span>
              <span className="font-semibold text-emerald-600">{summary.collectionRate || 0}% Cleared</span>
            </>
          ) : (
            <>
              <span>Collected: ₹{(summary.cashIn || 0).toLocaleString("en-IN")}</span>
              <span className="font-semibold text-indigo-600">
                Pending: ₹{(summary.clinicReceivable || 0).toLocaleString("en-IN")}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-[#1d3840]/12 dark:border-slate-800 shadow-sm relative overflow-hidden">
        <div className="flex items-center justify-between">
          <span className="text-xs text-[#536c72] font-bold uppercase tracking-wider">
            {basis === "cash" ? "Donor Payouts Disbursed" : "Accrued Donor Obligations"}
          </span>
          <div className="h-8 w-8 rounded-lg bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-400 flex items-center justify-center">
            <ArrowUpRight className="h-5 w-5" />
          </div>
        </div>
        <div className="text-2xl font-bold text-rose-600 mt-2">
          ₹{(basis === "cash" ? summary.cashOut || 0 : summary.totalDonorCompensation || 0).toLocaleString("en-IN")}
        </div>
        <div className="flex items-center justify-between text-xs text-[#536c72] mt-2 pt-2 border-t border-[#1d3840]/10 dark:border-slate-800">
          {basis === "cash" ? (
            <>
              <span>Pending Payout:</span>
              <span className="font-semibold text-rose-600">
                ₹{(summary.donorPayable || 0).toLocaleString("en-IN")}
              </span>
            </>
          ) : (
            <>
              <span>Disbursed: ₹{(summary.cashOut || 0).toLocaleString("en-IN")}</span>
              <span className="font-semibold text-rose-600">
                Unpaid: ₹{(summary.donorPayable || 0).toLocaleString("en-IN")}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-[#1d3840]/12 dark:border-slate-800 shadow-sm relative overflow-hidden">
        <div className="flex items-center justify-between">
          <span className="text-xs text-[#536c72] font-bold uppercase tracking-wider">
            {basis === "cash" ? "Net Operating Cash Balance" : "Net Recognized Spread"}
          </span>
          <div className="h-8 w-8 rounded-lg bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-400 flex items-center justify-center">
            <Wallet className="h-5 w-5" />
          </div>
        </div>
        <div
          className={`text-2xl font-bold mt-2 ${
            (basis === "cash" ? summary.netCashFlow || 0 : summary.serviceMargin || 0) >= 0
              ? "text-indigo-600"
              : "text-rose-600"
          }`}
        >
          ₹{(basis === "cash" ? summary.netCashFlow || 0 : summary.serviceMargin || 0).toLocaleString("en-IN")}
        </div>
        <div className="flex items-center justify-between text-xs text-[#536c72] mt-2 pt-2 border-t border-[#1d3840]/10 dark:border-slate-800">
          {basis === "cash" ? (
            <>
              <span>Liquid Cash Movement:</span>
              <span className="font-semibold text-indigo-600">{summary.totalTransactions || 0} Transactions</span>
            </>
          ) : (
            <>
              <span>Company Margin:</span>
              <span className="font-semibold text-indigo-600">{summary.totalCases || 0} Closed Cases</span>
            </>
          )}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-[#1d3840]/12 dark:border-slate-800 shadow-sm relative overflow-hidden bg-gradient-to-br from-white to-amber-50/40 dark:from-slate-900 dark:to-slate-800">
        <div className="flex items-center justify-between">
          <span className="text-xs text-[#536c72] font-bold uppercase tracking-wider">
            {basis === "cash" ? "Operating Margin (Spread)" : "Pending Clinic Receivables"}
          </span>
          <div className="h-8 w-8 rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400 flex items-center justify-center">
            <PiggyBank className="h-5 w-5" />
          </div>
        </div>
        <div className="text-2xl font-bold text-amber-600 mt-2">
          ₹{(basis === "cash" ? summary.serviceMargin || 0 : summary.clinicReceivable || 0).toLocaleString("en-IN")}
        </div>
        <div className="flex items-center justify-between text-xs text-[#536c72] mt-2 pt-2 border-t border-[#1d3840]/10 dark:border-slate-800">
          {basis === "cash" ? (
            <>
              <span>Receivable from Clinics:</span>
              <span className="font-semibold text-rose-600">
                ₹{(summary.clinicReceivable || 0).toLocaleString("en-IN")}
              </span>
            </>
          ) : (
            <>
              <span>GST: ₹{(summary.gstPayable || 0).toLocaleString("en-IN")}</span>
              <span className="font-semibold text-[#41595f] dark:text-slate-300">
                TDS: ₹{(summary.tdsCredit || 0).toLocaleString("en-IN")}
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
