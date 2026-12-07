"use client";

import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { Input } from "@/components/ui/input";

interface ClinicCashbookTabsProps {
  activeTab: "CLINIC" | "CASHBOOK";
  basis: "cash" | "accrual";
  clinicBreakdown: any[];
  filteredTransactions: any[];
  searchTerm: string;
  setSearchTerm: (v: string) => void;
}

export function ClinicCashbookTabs({
  activeTab,
  basis,
  clinicBreakdown,
  filteredTransactions,
  searchTerm,
  setSearchTerm,
}: ClinicCashbookTabsProps) {
  if (activeTab === "CLINIC") {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Clinic Recovery &amp; Settlement Matrix</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Tracks how much each clinic was billed, how much has been received, and remaining outstanding dues.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 font-bold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-3.5">#</th>
                <th className="p-3.5">ART Clinic Name</th>
                <th className="p-3.5">State</th>
                <th className="p-3.5 text-center">Cases</th>
                <th className="p-3.5 text-right">Total Deal Value</th>
                <th className="p-3.5 text-right font-black text-emerald-600">Cash Paid (IN)</th>
                <th className="p-3.5 text-right font-black text-rose-600">Remaining Pending</th>
                <th className="p-3.5 text-right font-black text-amber-600">Service Margin</th>
                <th className="p-3.5 text-right font-bold">Clearance %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {clinicBreakdown.map((c, idx) => (
                <tr key={c.hospitalId} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="p-3.5 text-slate-400">{idx + 1}</td>
                  <td className="p-3.5 font-bold text-slate-900 dark:text-slate-100">{c.hospitalName}</td>
                  <td className="p-3.5 text-slate-600">{c.state || "Delhi"}</td>
                  <td className="p-3.5 text-center font-semibold">{c.casesCount}</td>
                  <td className="p-3.5 text-right font-bold">₹{c.totalBilled.toLocaleString("en-IN")}</td>
                  <td className="p-3.5 text-right font-bold text-emerald-600">₹{c.cashReceived.toLocaleString("en-IN")}</td>
                  <td className="p-3.5 text-right font-bold text-rose-600">₹{c.pendingAmount.toLocaleString("en-IN")}</td>
                  <td className="p-3.5 text-right font-bold text-amber-600">₹{c.serviceMargin.toLocaleString("en-IN")}</td>
                  <td className="p-3.5 text-right font-bold text-slate-900">{c.recoveryRate}%</td>
                </tr>
              ))}
            </tbody>
            {clinicBreakdown.length > 0 && (
              <tfoot className="bg-slate-100 dark:bg-slate-800 font-bold border-t-2 border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100">
                <tr>
                  <td className="p-3.5 text-slate-400">Σ</td>
                  <td className="p-3.5 font-black">{clinicBreakdown.length} Partner Clinics</td>
                  <td className="p-3.5 text-slate-400">-</td>
                  <td className="p-3.5 text-center font-black">
                    {clinicBreakdown.reduce((a, c) => a + (c.casesCount || 0), 0)}
                  </td>
                  <td className="p-3.5 text-right font-black">
                    ₹{clinicBreakdown.reduce((a, c) => a + (c.totalBilled || 0), 0).toLocaleString("en-IN")}
                  </td>
                  <td className="p-3.5 text-right font-black text-emerald-600">
                    ₹{clinicBreakdown.reduce((a, c) => a + (c.cashReceived || 0), 0).toLocaleString("en-IN")}
                  </td>
                  <td className="p-3.5 text-right font-black text-rose-600">
                    ₹{clinicBreakdown.reduce((a, c) => a + (c.pendingAmount || 0), 0).toLocaleString("en-IN")}
                  </td>
                  <td className="p-3.5 text-right font-black text-amber-600">
                    ₹{clinicBreakdown.reduce((a, c) => a + (c.serviceMargin || 0), 0).toLocaleString("en-IN")}
                  </td>
                  <td className="p-3.5 text-right font-black text-slate-900 dark:text-slate-100">
                    {(() => {
                      const totalB = clinicBreakdown.reduce((a, c) => a + (c.totalBilled || 0), 0);
                      const totalR = clinicBreakdown.reduce((a, c) => a + (c.cashReceived || 0), 0);
                      return totalB > 0 ? ((totalR / totalB) * 100).toFixed(1) : "0.0";
                    })()}
                    %
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
      <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Cash Flow Log (Chronological Cash Book)
            </h2>
            {basis === "accrual" && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                Chronological Cash Journal
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Complete journal of all cash coming in from clinics (+) and disbursements going out to donors (-).
          </p>
        </div>
        <div className="w-full sm:w-64">
          <Input
            placeholder="Search party, UTR or reg ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-8.5 text-xs"
          />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 font-bold border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="p-3.5">#</th>
              <th className="p-3.5">Date</th>
              <th className="p-3.5">Direction</th>
              <th className="p-3.5">Party / Reference</th>
              <th className="p-3.5">Reg ID</th>
              <th className="p-3.5 text-right font-black">Amount (INR)</th>
              <th className="p-3.5 text-right font-black text-indigo-600">Running Balance</th>
              <th className="p-3.5">Method &amp; UTR</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredTransactions.map((tx) => (
              <tr key={tx.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                <td className="p-3.5 text-slate-400">{tx.sNo}</td>
                <td className="p-3.5 font-mono text-slate-600">{tx.dateStr}</td>
                <td className="p-3.5">
                  {tx.type === "IN" ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      <ArrowDownLeft className="h-3 w-3" />
                      INCOMING (CLINIC)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800">
                      <ArrowUpRight className="h-3 w-3" />
                      OUTGOING (DONOR)
                    </span>
                  )}
                </td>
                <td className="p-3.5 font-bold text-slate-900 dark:text-slate-100">{tx.entityName}</td>
                <td className="p-3.5 font-mono text-indigo-600 font-semibold">{tx.registrationId}</td>
                <td className={`p-3.5 text-right font-black ${tx.type === "IN" ? "text-emerald-600" : "text-rose-600"}`}>
                  {tx.type === "IN" ? "+" : "-"}₹{tx.amount.toLocaleString("en-IN")}
                </td>
                <td className="p-3.5 text-right font-black text-slate-900 dark:text-slate-100">
                  ₹{tx.runningBalance.toLocaleString("en-IN")}
                </td>
                <td className="p-3.5">
                  <div className="font-semibold text-slate-700 capitalize">{tx.method}</div>
                  <div className="text-[10px] text-slate-400 font-mono">{tx.reference}</div>
                </td>
              </tr>
            ))}
          </tbody>
          {filteredTransactions.length > 0 && (
            <tfoot className="bg-slate-100 dark:bg-slate-800 font-bold border-t-2 border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100">
              <tr>
                <td className="p-3.5 text-slate-400">Σ</td>
                <td className="p-3.5 font-black">{filteredTransactions.length} Transactions</td>
                <td className="p-3.5 text-slate-400">-</td>
                <td className="p-3.5 text-slate-400">-</td>
                <td className="p-3.5 text-slate-400">-</td>
                <td className="p-3.5 text-right font-black">
                  <div className="text-emerald-600 font-bold">
                    +₹{filteredTransactions.filter((t) => t.type === "IN").reduce((a, t) => a + (t.amount || 0), 0).toLocaleString("en-IN")}
                  </div>
                  <div className="text-rose-600 font-bold">
                    -₹{filteredTransactions.filter((t) => t.type === "OUT").reduce((a, t) => a + (t.amount || 0), 0).toLocaleString("en-IN")}
                  </div>
                </td>
                <td
                  className={`p-3.5 text-right font-black ${
                    filteredTransactions.filter((t) => t.type === "IN").reduce((a, t) => a + (t.amount || 0), 0) -
                      filteredTransactions.filter((t) => t.type === "OUT").reduce((a, t) => a + (t.amount || 0), 0) >=
                    0
                      ? "text-indigo-600 dark:text-indigo-400"
                      : "text-rose-600"
                  }`}
                >
                  ₹
                  {(
                    filteredTransactions.filter((t) => t.type === "IN").reduce((a, t) => a + (t.amount || 0), 0) -
                    filteredTransactions.filter((t) => t.type === "OUT").reduce((a, t) => a + (t.amount || 0), 0)
                  ).toLocaleString("en-IN")}
                </td>
                <td className="p-3.5 text-slate-400">-</td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}
