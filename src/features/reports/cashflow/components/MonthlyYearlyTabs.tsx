"use client";

interface MonthlyYearlyTabsProps {
  activeTab: "MONTHLY" | "YEARLY";
  basis: "cash" | "accrual";
  monthlyBreakdown: any[];
  fyBreakdown: any[];
  yearlyBreakdown: any[];
}

export function MonthlyYearlyTabs({
  activeTab,
  basis,
  monthlyBreakdown,
  fyBreakdown,
  yearlyBreakdown,
}: MonthlyYearlyTabsProps) {
  if (activeTab === "MONTHLY") {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#1d3840]/12 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-[#1d3840]/12 dark:border-slate-800 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-[#162d34] dark:text-slate-100">
                Month-by-Month Full Revenue &amp; Cash Ledger
              </h2>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  basis === "cash"
                    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                    : "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300"
                }`}
              >
                {basis === "cash" ? "Cash Mode" : "Accrual Mode"}
              </span>
            </div>
            <p className="text-xs text-[#536c72] mt-0.5">
              {basis === "cash"
                ? "Real cash in vs donor payouts out based on transaction clearance dates."
                : "Revenue recognized and donor costs incurred based on official case & deal dates."}
            </p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#edf5f2] dark:bg-slate-800 text-[#1d3840] dark:text-slate-300">
            {monthlyBreakdown.length} Active Periods
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#faf7f0]/70 dark:bg-slate-800/60 text-[#41595f] font-bold border-b border-[#1d3840]/12 dark:border-slate-800">
              <tr>
                <th className="p-3.5">Month / Period</th>
                <th className="p-3.5">FY</th>
                <th className="p-3.5 text-center">Cases</th>
                <th className="p-3.5 text-right">Total Billed</th>
                <th className="p-3.5 text-right font-bold text-emerald-600">
                  {basis === "cash" ? "Clinic Paid (Real In)" : "Collected (Deal Date)"}
                </th>
                <th className="p-3.5 text-right font-bold text-rose-600">
                  {basis === "cash" ? "Donor Paid (Real Out)" : "Donor Paid (Deal Date)"}
                </th>
                <th className="p-3.5 text-right font-bold text-indigo-600">
                  {basis === "cash" ? "Net Cash Flow" : "Net Margin (Spread)"}
                </th>
                <th className="p-3.5 text-right">Operating Margin (Spread)</th>
                <th className="p-3.5 text-right">Margin %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1d3840]/10 dark:divide-slate-800">
              {monthlyBreakdown.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-10 text-[#536c72]">
                    No records found for the selected period
                  </td>
                </tr>
              ) : (
                monthlyBreakdown.map((m) => (
                  <tr key={m.periodKey} className="hover:bg-[#faf7f0]/70 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="p-3.5 font-bold text-[#162d34] dark:text-slate-100">{m.periodKey}</td>
                    <td className="p-3.5 text-[#536c72] font-mono text-[11px]">{m.financialYear}</td>
                    <td className="p-3.5 text-center font-semibold">{m.caseCount}</td>
                    <td className="p-3.5 text-right font-bold text-[#162d34] dark:text-slate-100">
                      ₹{m.billed.toLocaleString("en-IN")}
                    </td>
                    <td className="p-3.5 text-right font-bold text-emerald-600 bg-emerald-50/40 dark:bg-emerald-950/20">
                      +₹{m.cashIn.toLocaleString("en-IN")}
                    </td>
                    <td className="p-3.5 text-right font-bold text-rose-600 bg-rose-50/40 dark:bg-rose-950/20">
                      -₹{m.cashOut.toLocaleString("en-IN")}
                    </td>
                    <td className={`p-3.5 text-right font-bold ${m.netCash >= 0 ? "text-indigo-600" : "text-rose-600"}`}>
                      ₹{m.netCash.toLocaleString("en-IN")}
                    </td>
                    <td className="p-3.5 text-right font-bold text-amber-600 bg-amber-50/40 dark:bg-amber-950/20">
                      ₹{m.serviceMargin.toLocaleString("en-IN")}
                    </td>
                    <td className="p-3.5 text-right font-bold text-[#1d3840] dark:text-slate-300">{m.marginRate}%</td>
                  </tr>
                ))
              )}
            </tbody>
            {monthlyBreakdown.length > 0 && (
              <tfoot className="bg-[#edf5f2] dark:bg-slate-800 font-bold border-t-2 border-slate-300 dark:border-slate-700 text-xs text-[#162d34] dark:text-slate-100">
                <tr>
                  <td className="p-3.5 font-bold">Total ({monthlyBreakdown.length} Periods)</td>
                  <td className="p-3.5 text-[#536c72]">-</td>
                  <td className="p-3.5 text-center font-bold">
                    {monthlyBreakdown.reduce((a, m) => a + (m.caseCount || 0), 0)}
                  </td>
                  <td className="p-3.5 text-right font-bold">
                    ₹{monthlyBreakdown.reduce((a, m) => a + (m.billed || 0), 0).toLocaleString("en-IN")}
                  </td>
                  <td className="p-3.5 text-right font-bold text-emerald-600 bg-emerald-100/50 dark:bg-emerald-950/40">
                    +₹{monthlyBreakdown.reduce((a, m) => a + (m.cashIn || 0), 0).toLocaleString("en-IN")}
                  </td>
                  <td className="p-3.5 text-right font-bold text-rose-600 bg-rose-100/50 dark:bg-rose-950/40">
                    -₹{monthlyBreakdown.reduce((a, m) => a + (m.cashOut || 0), 0).toLocaleString("en-IN")}
                  </td>
                  <td
                    className={`p-3.5 text-right font-bold ${
                      monthlyBreakdown.reduce((a, m) => a + (m.netCash || 0), 0) >= 0
                        ? "text-indigo-600 dark:text-indigo-400"
                        : "text-rose-600"
                    }`}
                  >
                    ₹{monthlyBreakdown.reduce((a, m) => a + (m.netCash || 0), 0).toLocaleString("en-IN")}
                  </td>
                  <td className="p-3.5 text-right font-bold text-amber-600 bg-amber-100/50 dark:bg-amber-950/40">
                    ₹{monthlyBreakdown.reduce((a, m) => a + (m.serviceMargin || 0), 0).toLocaleString("en-IN")}
                  </td>
                  <td className="p-3.5 text-right font-bold text-[#1d3840] dark:text-slate-300">
                    {(() => {
                      const totalBilled = monthlyBreakdown.reduce((a, m) => a + (m.billed || 0), 0);
                      const totalMargin = monthlyBreakdown.reduce((a, m) => a + (m.serviceMargin || 0), 0);
                      return totalBilled > 0 ? ((totalMargin / totalBilled) * 100).toFixed(1) : "0.0";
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
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#1d3840]/12 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-[#1d3840]/12 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-[#162d34] dark:text-slate-100">
              Indian Financial Year (Apr - Mar) Full Overview
            </h2>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                basis === "cash"
                  ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                  : "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300"
              }`}
            >
              {basis === "cash" ? "Cash Mode" : "Accrual Mode"}
            </span>
          </div>
          <p className="text-xs text-[#536c72] mt-0.5">
            {basis === "cash"
              ? "Official fiscal performance based on actual bank deposits received and donor payouts sent."
              : "Fiscal performance aggregated strictly by case execution dates and contract commitments."}
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#faf7f0]/70 dark:bg-slate-800/60 text-[#41595f] font-bold border-b border-[#1d3840]/12 dark:border-slate-800">
              <tr>
                <th className="p-3.5">Financial Year</th>
                <th className="p-3.5 text-center">Cases</th>
                <th className="p-3.5 text-right">Total Billed</th>
                <th className="p-3.5 text-right font-bold text-emerald-600">
                  {basis === "cash" ? "Total Clinic Paid (IN)" : "Case Collections (IN)"}
                </th>
                <th className="p-3.5 text-right font-bold text-rose-600">
                  {basis === "cash" ? "Total Paid to Donor (OUT)" : "Donor Disbursed (OUT)"}
                </th>
                <th className="p-3.5 text-right font-bold text-indigo-600">
                  {basis === "cash" ? "Net Fiscal Cash Flow" : "Net Deal Spread"}
                </th>
                <th className="p-3.5 text-right font-bold text-amber-600">Operating Margin (Spread)</th>
                <th className="p-3.5 text-right">Avg Margin %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1d3840]/10 dark:divide-slate-800">
              {fyBreakdown.map((f) => (
                <tr key={f.fy} className="hover:bg-[#faf7f0]/70 dark:hover:bg-slate-800/40">
                  <td className="p-3.5 font-bold font-mono text-[#162d34] dark:text-slate-100">FY {f.fy}</td>
                  <td className="p-3.5 text-center font-semibold">{f.caseCount}</td>
                  <td className="p-3.5 text-right font-bold text-[#162d34] dark:text-slate-100">
                    ₹{f.billed.toLocaleString("en-IN")}
                  </td>
                  <td className="p-3.5 text-right font-bold text-emerald-600">₹{f.cashIn.toLocaleString("en-IN")}</td>
                  <td className="p-3.5 text-right font-bold text-rose-600">₹{f.cashOut.toLocaleString("en-IN")}</td>
                  <td className={`p-3.5 text-right font-bold ${f.netCash >= 0 ? "text-indigo-600" : "text-rose-600"}`}>
                    ₹{f.netCash.toLocaleString("en-IN")}
                  </td>
                  <td className="p-3.5 text-right font-bold text-amber-600 bg-amber-50/30">
                    ₹{f.serviceMargin.toLocaleString("en-IN")}
                  </td>
                  <td className="p-3.5 text-right font-bold text-[#1d3840] dark:text-slate-300">{f.marginRate}%</td>
                </tr>
              ))}
            </tbody>
            {fyBreakdown.length > 0 && (
              <tfoot className="bg-[#edf5f2] dark:bg-slate-800 font-bold border-t-2 border-slate-300 dark:border-slate-700 text-xs text-[#162d34] dark:text-slate-100">
                <tr>
                  <td className="p-3.5 font-bold">All Fiscal Years ({fyBreakdown.length})</td>
                  <td className="p-3.5 text-center font-bold">{fyBreakdown.reduce((a, f) => a + (f.caseCount || 0), 0)}</td>
                  <td className="p-3.5 text-right font-bold">
                    ₹{fyBreakdown.reduce((a, f) => a + (f.billed || 0), 0).toLocaleString("en-IN")}
                  </td>
                  <td className="p-3.5 text-right font-bold text-emerald-600">
                    ₹{fyBreakdown.reduce((a, f) => a + (f.cashIn || 0), 0).toLocaleString("en-IN")}
                  </td>
                  <td className="p-3.5 text-right font-bold text-rose-600">
                    ₹{fyBreakdown.reduce((a, f) => a + (f.cashOut || 0), 0).toLocaleString("en-IN")}
                  </td>
                  <td
                    className={`p-3.5 text-right font-bold ${
                      fyBreakdown.reduce((a, f) => a + (f.netCash || 0), 0) >= 0
                        ? "text-indigo-600 dark:text-indigo-400"
                        : "text-rose-600"
                    }`}
                  >
                    ₹{fyBreakdown.reduce((a, f) => a + (f.netCash || 0), 0).toLocaleString("en-IN")}
                  </td>
                  <td className="p-3.5 text-right font-bold text-amber-600 bg-amber-100/50 dark:bg-amber-950/40">
                    ₹{fyBreakdown.reduce((a, f) => a + (f.serviceMargin || 0), 0).toLocaleString("en-IN")}
                  </td>
                  <td className="p-3.5 text-right font-bold text-[#1d3840] dark:text-slate-300">
                    {(() => {
                      const totalBilled = fyBreakdown.reduce((a, f) => a + (f.billed || 0), 0);
                      const totalMargin = fyBreakdown.reduce((a, f) => a + (f.serviceMargin || 0), 0);
                      return totalBilled > 0 ? ((totalMargin / totalBilled) * 100).toFixed(1) : "0.0";
                    })()}
                    %
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#1d3840]/12 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-[#1d3840]/12 dark:border-slate-800">
          <h2 className="text-base font-bold text-[#162d34] dark:text-slate-100">Calendar Year Breakdown (Jan - Dec)</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#faf7f0]/70 dark:bg-slate-800/60 text-[#41595f] font-bold border-b border-[#1d3840]/12 dark:border-slate-800">
              <tr>
                <th className="p-3.5">Calendar Year</th>
                <th className="p-3.5 text-center">Cases</th>
                <th className="p-3.5 text-right">Total Billed</th>
                <th className="p-3.5 text-right font-bold text-emerald-600">Clinic Paid (IN)</th>
                <th className="p-3.5 text-right font-bold text-rose-600">Paid to Donor (OUT)</th>
                <th className="p-3.5 text-right font-bold text-indigo-600">Net Balance</th>
                <th className="p-3.5 text-right font-bold text-amber-600">Operating Margin (Spread)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1d3840]/10 dark:divide-slate-800">
              {yearlyBreakdown.map((y) => (
                <tr key={y.year} className="hover:bg-[#faf7f0]/70 dark:hover:bg-slate-800/40">
                  <td className="p-3.5 font-bold text-[#162d34] dark:text-slate-100">{y.year}</td>
                  <td className="p-3.5 text-center font-semibold">{y.caseCount}</td>
                  <td className="p-3.5 text-right font-bold">₹{y.billed.toLocaleString("en-IN")}</td>
                  <td className="p-3.5 text-right font-bold text-emerald-600">₹{y.cashIn.toLocaleString("en-IN")}</td>
                  <td className="p-3.5 text-right font-bold text-rose-600">₹{y.cashOut.toLocaleString("en-IN")}</td>
                  <td className="p-3.5 text-right font-bold text-indigo-600">₹{y.netCash.toLocaleString("en-IN")}</td>
                  <td className="p-3.5 text-right font-bold text-amber-600">₹{y.serviceMargin.toLocaleString("en-IN")}</td>
                </tr>
              ))}
            </tbody>
            {yearlyBreakdown.length > 0 && (
              <tfoot className="bg-[#edf5f2] dark:bg-slate-800 font-bold border-t-2 border-slate-300 dark:border-slate-700 text-xs text-[#162d34] dark:text-slate-100">
                <tr>
                  <td className="p-3.5 font-bold">Total ({yearlyBreakdown.length} Years)</td>
                  <td className="p-3.5 text-center font-bold">{yearlyBreakdown.reduce((a, y) => a + (y.caseCount || 0), 0)}</td>
                  <td className="p-3.5 text-right font-bold">
                    ₹{yearlyBreakdown.reduce((a, y) => a + (y.billed || 0), 0).toLocaleString("en-IN")}
                  </td>
                  <td className="p-3.5 text-right font-bold text-emerald-600">
                    ₹{yearlyBreakdown.reduce((a, y) => a + (y.cashIn || 0), 0).toLocaleString("en-IN")}
                  </td>
                  <td className="p-3.5 text-right font-bold text-rose-600">
                    ₹{yearlyBreakdown.reduce((a, y) => a + (y.cashOut || 0), 0).toLocaleString("en-IN")}
                  </td>
                  <td
                    className={`p-3.5 text-right font-bold ${
                      yearlyBreakdown.reduce((a, y) => a + (y.netCash || 0), 0) >= 0
                        ? "text-indigo-600 dark:text-indigo-400"
                        : "text-rose-600"
                    }`}
                  >
                    ₹{yearlyBreakdown.reduce((a, y) => a + (y.netCash || 0), 0).toLocaleString("en-IN")}
                  </td>
                  <td className="p-3.5 text-right font-bold text-amber-600">
                    ₹{yearlyBreakdown.reduce((a, y) => a + (y.serviceMargin || 0), 0).toLocaleString("en-IN")}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
}
