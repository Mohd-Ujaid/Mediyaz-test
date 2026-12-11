"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, ChevronRight, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

interface DonorDealsAuditTabProps {
  basis: "cash" | "accrual";
  donorSearchTerm: string;
  setDonorSearchTerm: (v: string) => void;
  expandedRowId: string | null;
  setExpandedRowId: (id: string | null) => void;
  filteredDonorBreakdown: any[];
}

export function DonorDealsAuditTab({
  basis,
  donorSearchTerm,
  setDonorSearchTerm,
  expandedRowId,
  setExpandedRowId,
  filteredDonorBreakdown,
}: DonorDealsAuditTabProps) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#1d3840]/12 dark:border-slate-800 shadow-sm overflow-hidden">
      <div className="p-5 border-b border-[#1d3840]/12 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-[#162d34] dark:text-slate-100">
            {basis === "cash"
              ? "Case-by-Case Real Cash Movement & Liquid Profit Audit"
              : "Case-by-Case Contracted Deal & Accrued P&L Audit"}
          </h2>
          <p className="text-xs text-[#536c72] mt-0.5">
            {basis === "cash"
              ? "Audit of physical bank receipts collected from clinics vs actual donor compensation disbursed vs liquid in-hand profit."
              : "Audit of contracted deal agreements, total gross revenue billed, donor obligations, and recognized service spread margin."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#536c72]" />
            <Input
              placeholder="Search donor, reg ID or clinic..."
              value={donorSearchTerm}
              onChange={(e) => setDonorSearchTerm(e.target.value)}
              className="h-8.5 pl-8 text-xs bg-[#faf7f0]/70 dark:bg-slate-800/60 border-[#1d3840]/12 dark:border-slate-700"
            />
          </div>
        </div>
      </div>

      <div className="px-5 py-3 bg-[#faf7f0]/70 dark:bg-slate-800/40 border-b border-[#1d3840]/12 dark:border-slate-800 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
        {basis === "cash" ? (
          <>
            <div className="flex items-center gap-1.5">
              <span className="text-[#536c72] font-medium">Real Cash Inflow (Clinic Paid):</span>
              <span className="font-bold text-emerald-600 text-sm">
                ₹{filteredDonorBreakdown.reduce((acc, d) => acc + (d.clinicReceivedAmount || 0), 0).toLocaleString("en-IN")}
              </span>
            </div>
            <span className="text-slate-300 dark:text-[#1d3840] hidden sm:inline">•</span>
            <div className="flex items-center gap-1.5">
              <span className="text-[#536c72] font-medium">Real Cash Outflow (Donor Disbursed):</span>
              <span className="font-bold text-rose-600 text-sm">
                ₹{filteredDonorBreakdown.reduce((acc, d) => acc + (d.paidAmount || 0), 0).toLocaleString("en-IN")}
              </span>
            </div>
            <span className="text-slate-300 dark:text-[#1d3840] hidden sm:inline">•</span>
            <div className="flex items-center gap-1.5">
              <span className="text-[#536c72] font-medium">Realized In-Hand Cash Profit:</span>
              <span
                className={`font-bold text-sm px-2 py-0.5 rounded-lg ${
                  filteredDonorBreakdown.reduce((acc, d) => acc + (d.netRealizedMargin || 0), 0) >= 0
                    ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
                    : "bg-rose-100 text-rose-700"
                }`}
              >
                ₹{filteredDonorBreakdown.reduce((acc, d) => acc + (d.netRealizedMargin || 0), 0).toLocaleString("en-IN")}
              </span>
            </div>
            <span className="text-slate-300 dark:text-[#1d3840] hidden sm:inline">•</span>
            <div className="flex items-center gap-1.5">
              <span className="text-[#536c72] font-medium">Total Billed Pipeline:</span>
              <span className="font-semibold text-[#1d3840] dark:text-slate-300">
                ₹{filteredDonorBreakdown.reduce((acc, d) => acc + (d.dealPrice || 0), 0).toLocaleString("en-IN")}
              </span>
              <span className="text-[11px] text-rose-600 font-semibold">
                (₹{filteredDonorBreakdown.reduce((acc, d) => acc + (d.clinicPendingAmount || 0), 0).toLocaleString("en-IN")}{" "}
                Uncollected)
              </span>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center gap-1.5">
              <span className="text-[#536c72] font-medium">Total Invoiced Deal Revenue:</span>
              <span className="font-bold text-indigo-600 text-sm">
                ₹{filteredDonorBreakdown.reduce((acc, d) => acc + (d.dealPrice || 0), 0).toLocaleString("en-IN")}
              </span>
            </div>
            <span className="text-slate-300 dark:text-[#1d3840] hidden sm:inline">•</span>
            <div className="flex items-center gap-1.5">
              <span className="text-[#536c72] font-medium">Accrued Donor Obligations:</span>
              <span className="font-bold text-rose-600 text-sm">
                ₹{filteredDonorBreakdown.reduce((acc, d) => acc + (d.agreedCompensation || 0), 0).toLocaleString("en-IN")}
              </span>
            </div>
            <span className="text-slate-300 dark:text-[#1d3840] hidden sm:inline">•</span>
            <div className="flex items-center gap-1.5">
              <span className="text-[#536c72] font-medium">Recognized Operating Margin:</span>
              <span className="font-bold text-amber-600 text-sm px-2 py-0.5 rounded-lg bg-amber-100 dark:bg-amber-950 dark:text-amber-300">
                ₹{filteredDonorBreakdown.reduce((acc, d) => acc + (d.serviceCharge || 0), 0).toLocaleString("en-IN")}
              </span>
            </div>
            <span className="text-slate-300 dark:text-[#1d3840] hidden sm:inline">•</span>
            <div className="flex items-center gap-1.5">
              <span className="text-[#536c72] font-medium">Pending Clinic Dues:</span>
              <span className="font-semibold text-rose-600">
                ₹{filteredDonorBreakdown.reduce((acc, d) => acc + (d.clinicPendingAmount || 0), 0).toLocaleString("en-IN")}
              </span>
            </div>
            <span className="text-slate-300 dark:text-[#1d3840] hidden sm:inline">•</span>
            <div className="flex items-center gap-1.5">
              <span className="text-[#536c72] font-medium">Collected In-Hand:</span>
              <span className="font-semibold text-emerald-600">
                ₹{filteredDonorBreakdown.reduce((acc, d) => acc + (d.clinicReceivedAmount || 0), 0).toLocaleString("en-IN")}
              </span>
            </div>
          </>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead>
            <tr className="border-b border-[#1d3840]/12 dark:border-slate-800 text-[10px] font-bold uppercase tracking-wider">
              <th colSpan={3} className="p-2 text-[#536c72] bg-[#edf5f2]/50 dark:bg-slate-800/40">
                Case &amp; Clinic Identity
              </th>
              <th
                colSpan={4}
                className={`p-2 text-center border-l ${
                  basis === "cash"
                    ? "text-emerald-800 dark:text-emerald-300 bg-emerald-100/70 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800"
                    : "text-indigo-800 dark:text-indigo-300 bg-indigo-100/70 dark:bg-indigo-950/40 border-indigo-300 dark:border-indigo-800"
                }`}
              >
                {basis === "cash" ? "Clinic Inflow (Real Cash Received)" : "Clinic Inflow (Contracted Billed)"}
              </th>
              <th
                colSpan={4}
                className={`p-2 text-center border-l ${
                  basis === "cash"
                    ? "text-rose-800 dark:text-rose-300 bg-rose-100/70 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800"
                    : "text-rose-800 dark:text-rose-300 bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800"
                }`}
              >
                {basis === "cash" ? "Donor Outflow (Real Payouts Sent)" : "Donor Outflow (Agreed Liability)"}
              </th>
              <th
                colSpan={2}
                className={`p-2 text-center border-l ${
                  basis === "cash"
                    ? "text-indigo-800 dark:text-indigo-300 bg-indigo-100/70 dark:bg-indigo-950/40 border-indigo-300 dark:border-indigo-800"
                    : "text-amber-800 dark:text-amber-300 bg-amber-100/70 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800"
                }`}
              >
                {basis === "cash" ? "Realized Cash Profit" : "Recognized Deal Margin"}
              </th>
            </tr>

            <tr className="bg-[#faf7f0]/70 dark:bg-slate-800/80 text-[#41595f] dark:text-slate-300 font-bold border-b border-[#1d3840]/12 dark:border-slate-800 text-xs">
              <th className="p-3 w-10 text-center">#</th>
              <th className="p-3">Donor &amp; Reg ID</th>
              <th className="p-3">Assigned ART Clinic</th>

              <th
                className={`p-3 text-right font-bold border-l border-[#1d3840]/12 dark:border-slate-800 ${
                  basis === "accrual"
                    ? "text-indigo-700 dark:text-indigo-300 bg-indigo-50/50 dark:bg-indigo-950/30 font-bold"
                    : "text-[#536c72] font-medium"
                }`}
              >
                {basis === "accrual" ? "★ Billed Deal" : "Deal Price"}
              </th>
              <th
                className={`p-3 text-right font-bold ${
                  basis === "cash"
                    ? "text-emerald-700 dark:text-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/40 font-bold"
                    : "text-[#1d3840] dark:text-slate-300"
                }`}
              >
                {basis === "cash" ? "★ Paid (IN)" : "Collected"}
              </th>
              <th className="p-3 text-right font-bold text-rose-600">Pending Due</th>
              <th className="p-3 text-center">Status</th>

              <th
                className={`p-3 text-right font-bold border-l border-[#1d3840]/12 dark:border-slate-800 ${
                  basis === "accrual"
                    ? "text-rose-700 dark:text-rose-300 bg-rose-50/50 dark:bg-rose-950/30 font-bold"
                    : "text-[#536c72] font-medium"
                }`}
              >
                Agreed Pay
              </th>
              <th
                className={`p-3 text-right font-bold ${
                  basis === "cash"
                    ? "text-rose-700 dark:text-rose-300 bg-rose-50/70 dark:bg-rose-950/40 font-bold"
                    : "text-[#1d3840] dark:text-slate-300"
                }`}
              >
                {basis === "cash" ? "★ Paid (OUT)" : "Paid"}
              </th>
              <th className="p-3 text-right font-bold text-amber-600">Pending Due</th>
              <th className="p-3 text-center">Status</th>

              <th
                className={`p-3 text-right border-l border-[#1d3840]/12 dark:border-slate-800 ${
                  basis === "accrual"
                    ? "font-bold text-amber-700 dark:text-amber-300 bg-amber-100/60 dark:bg-amber-950/40"
                    : "text-[#536c72] font-medium"
                }`}
              >
                {basis === "accrual" ? "★ Operating Spread" : "Contract Spread"}
              </th>
              <th
                className={`p-3 text-right ${
                  basis === "cash"
                    ? "font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-100/60 dark:bg-indigo-950/40 text-sm"
                    : "text-[#536c72] font-medium"
                }`}
              >
                {basis === "cash" ? "★ Realized In-Hand" : "In-Hand Cash"}
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#1d3840]/10 dark:divide-slate-800">
            {filteredDonorBreakdown.length === 0 ? (
              <tr>
                <td colSpan={13} className="text-center py-12 text-[#536c72]">
                  No donor deal records match your search criteria.
                </td>
              </tr>
            ) : (
              filteredDonorBreakdown.map((d) => {
                const isExpanded = expandedRowId === d.registrationId;
                const hasZeroCash = (d.clinicReceivedAmount || 0) === 0 && (d.paidAmount || 0) === 0;

                return (
                  <React.Fragment key={d.registrationId}>
                    <tr
                      onClick={() => setExpandedRowId(isExpanded ? null : d.registrationId)}
                      className={`hover:bg-[#faf7f0]/70 dark:hover:bg-slate-800/40 transition-colors cursor-pointer ${
                        isExpanded ? "bg-[#faf7f0]/70 dark:bg-slate-800/60" : ""
                      } ${basis === "cash" && hasZeroCash ? "opacity-60 bg-[#edf5f2]" : ""}`}
                    >
                      <td className="p-3 text-center text-[#536c72]">
                        <div className="flex items-center justify-center gap-1">
                          {isExpanded ? (
                            <ChevronDown className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
                          ) : (
                            <ChevronRight className="h-3.5 w-3.5 text-[#536c72] shrink-0" />
                          )}
                          <span>{d.sNo}</span>
                        </div>
                      </td>

                      <td className="p-3">
                        <Link
                          href={
                            d.donorType === "egg"
                              ? `/manage-registrations?registrationId=${encodeURIComponent(d.registrationId)}`
                              : `/manage-sperm-registrations?registrationId=${encodeURIComponent(d.registrationId)}`
                          }
                          onClick={(e) => e.stopPropagation()}
                          className="font-mono font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 hover:underline inline-flex items-center gap-1 group/link"
                          title="Click to open donor profile"
                        >
                          <span>{d.registrationId}</span>
                          <ArrowUpRight className="h-3 w-3 opacity-60 group-hover/link:opacity-100 transition-opacity" />
                        </Link>
                        <div className="font-semibold text-[#162d34] dark:text-slate-100 mt-0.5">{d.donorName}</div>
                        <div className="flex items-center gap-1.5 mt-1 text-[10px] text-[#536c72]">
                          <span
                            className={`px-1.5 py-0.2 rounded font-bold uppercase ${
                              d.donorType === "egg"
                                ? "bg-pink-100 text-pink-700 dark:bg-pink-950 dark:text-pink-300"
                                : "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                            }`}
                          >
                            {d.donorType}
                          </span>
                          <span>{d.caseDate}</span>
                          {basis === "cash" && hasZeroCash && (
                            <span className="px-1.5 py-0.2 rounded bg-amber-50 text-amber-700 border border-amber-200 text-[9px] font-semibold">
                              No Cash Movement
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="p-3">
                        <div className="font-medium text-[#162d34] dark:text-slate-200 max-w-[170px] truncate" title={d.hospitalName}>
                          {d.hospitalName}
                        </div>
                      </td>

                      <td
                        className={`p-3 text-right border-l border-[#1d3840]/10 dark:border-slate-800 ${
                          basis === "accrual"
                            ? "font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50/30 dark:bg-indigo-950/20"
                            : "text-[#536c72] font-medium"
                        }`}
                      >
                        ₹{(d.dealPrice || 0).toLocaleString("en-IN")}
                      </td>
                      <td
                        className={`p-3 text-right ${
                          basis === "cash"
                            ? "font-bold text-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/30 text-sm"
                            : "font-bold text-[#162d34] dark:text-slate-200"
                        }`}
                      >
                        ₹{(d.clinicReceivedAmount || 0).toLocaleString("en-IN")}
                      </td>
                      <td className="p-3 text-right font-bold text-rose-600">
                        ₹{(d.clinicPendingAmount || 0).toLocaleString("en-IN")}
                      </td>
                      <td className="p-3 text-center">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            d.clinicPaymentStatus === "RECEIVED"
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                              : d.clinicPaymentStatus === "PARTIALLY_RECEIVED"
                              ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                              : "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                          }`}
                        >
                          {d.clinicPaymentStatus === "RECEIVED"
                            ? "Cleared"
                            : d.clinicPaymentStatus === "PARTIALLY_RECEIVED"
                            ? "Partial"
                            : "Unpaid"}
                        </span>
                      </td>

                      <td
                        className={`p-3 text-right border-l border-[#1d3840]/10 dark:border-slate-800 ${
                          basis === "accrual"
                            ? "font-bold text-rose-700 dark:text-rose-300 bg-rose-50/30 dark:bg-rose-950/20"
                            : "text-[#536c72] font-medium"
                        }`}
                      >
                        ₹{(d.agreedCompensation || 0).toLocaleString("en-IN")}
                      </td>
                      <td
                        className={`p-3 text-right ${
                          basis === "cash"
                            ? "font-bold text-rose-600 bg-rose-50/50 dark:bg-rose-950/30 text-sm"
                            : "font-bold text-[#162d34] dark:text-slate-200"
                        }`}
                      >
                        ₹{(d.paidAmount || 0).toLocaleString("en-IN")}
                      </td>
                      <td className="p-3 text-right font-bold text-amber-600">
                        ₹{(d.balancePending || 0).toLocaleString("en-IN")}
                      </td>
                      <td className="p-3 text-center">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            d.paymentStatus === "PAID"
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                              : d.paymentStatus === "PARTIALLY_PAID"
                              ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                              : "bg-[#edf5f2] text-[#1d3840] dark:bg-slate-800 dark:text-slate-300"
                          }`}
                        >
                          {d.paymentStatus === "PAID"
                            ? "Paid"
                            : d.paymentStatus === "PARTIALLY_PAID"
                            ? "Partial"
                            : "Due"}
                        </span>
                      </td>

                      <td
                        className={`p-3 text-right border-l border-[#1d3840]/10 dark:border-slate-800 ${
                          basis === "accrual"
                            ? "font-bold text-amber-600 bg-amber-100/40 dark:bg-amber-950/30"
                            : "text-[#536c72] font-medium"
                        }`}
                      >
                        {basis === "cash" && hasZeroCash ? (
                          <div>
                            <span className="text-[#536c72] italic">₹0</span>
                            <div className="text-[9px] text-[#536c72]">
                              Deal: ₹{(d.serviceCharge || 0).toLocaleString("en-IN")}
                            </div>
                          </div>
                        ) : (
                          <div>
                            <div className="font-bold">₹{(d.serviceCharge || 0).toLocaleString("en-IN")}</div>
                            <div className="text-[10px] text-[#536c72] font-normal">{d.marginRate || 0}%</div>
                          </div>
                        )}
                      </td>
                      <td
                        className={`p-3 text-right ${
                          basis === "cash"
                            ? "font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-100/40 dark:bg-indigo-950/30"
                            : "font-semibold text-[#1d3840] dark:text-slate-300"
                        }`}
                      >
                        {basis === "cash" && hasZeroCash ? (
                          <span className="text-[#536c72] font-normal text-[11px] italic">₹0 (Pending)</span>
                        ) : (
                          <span
                            className={`font-bold ${
                              (d.netRealizedMargin || 0) >= 0 ? "text-indigo-600 dark:text-indigo-400" : "text-rose-600"
                            }`}
                          >
                            ₹{(d.netRealizedMargin || 0).toLocaleString("en-IN")}
                          </span>
                        )}
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr className="bg-[#faf7f0]/70 dark:bg-slate-800/60 border-y border-indigo-100 dark:border-indigo-950">
                        <td colSpan={13} className="p-4 pl-12">
                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                            <div>
                              <span className="text-[10px] uppercase font-bold text-[#536c72]">Payment Reference / UTR</span>
                              <div className="font-mono font-bold text-[#162d34] dark:text-slate-200 mt-0.5">
                                {d.reference && d.reference !== "-" ? d.reference : "Direct Bank Settlement"}
                              </div>
                              <div className="text-[11px] text-[#536c72] mt-0.5">Paid Timestamp: {d.paidAt || "Pending"}</div>
                            </div>

                            <div>
                              <span className="text-[10px] uppercase font-bold text-[#536c72]">Invoice &amp; Tax Audit</span>
                              <div className="text-[#162d34] dark:text-slate-200 font-semibold mt-0.5">
                                GST (18%): ₹{(d.gstAmount || 0).toLocaleString("en-IN")}
                              </div>
                              <div className="text-[11px] text-[#536c72] mt-0.5">
                                TDS Credit: ₹{(d.tdsAmount || 0).toLocaleString("en-IN")}
                              </div>
                            </div>

                            <div>
                              <span className="text-[10px] uppercase font-bold text-[#536c72]">Deal Economics</span>
                              <div className="text-[#162d34] dark:text-slate-200 font-semibold mt-0.5">
                                Gross Margin: ₹{(d.serviceCharge || 0).toLocaleString("en-IN")} ({d.marginRate}%)
                              </div>
                              <div className="text-[11px] text-[#536c72] mt-0.5">
                                Net Liquid Margin: ₹{(d.netRealizedMargin || 0).toLocaleString("en-IN")}
                              </div>
                            </div>

                            <div className="flex items-center justify-end">
                              <Link
                                href={
                                  d.donorType === "egg"
                                    ? `/manage-registrations?registrationId=${encodeURIComponent(d.registrationId)}`
                                    : `/manage-sperm-registrations?registrationId=${encodeURIComponent(d.registrationId)}`
                                }
                                onClick={(e) => e.stopPropagation()}
                                className="px-3.5 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 font-bold hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-xs shadow-sm transition-all inline-flex items-center gap-1.5"
                              >
                                <span>View Full Donor Profile</span>
                                <ArrowUpRight className="h-3.5 w-3.5" />
                              </Link>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>

          {filteredDonorBreakdown.length > 0 && (
            <tfoot className="bg-[#edf5f2] dark:bg-slate-800 font-bold border-t-2 border-slate-300 dark:border-slate-700 text-xs text-[#162d34] dark:text-slate-100">
              <tr>
                <td className="p-3 text-center text-[#536c72]">Σ</td>
                <td className="p-3 font-bold">
                  {filteredDonorBreakdown.length} Cases
                  {basis === "cash" && (
                    <div className="text-[10px] text-emerald-600 font-normal">
                      {filteredDonorBreakdown.filter((d) => (d.clinicReceivedAmount || 0) > 0 || (d.paidAmount || 0) > 0).length}{" "}
                      with cashflow
                    </div>
                  )}
                </td>
                <td className="p-3 text-[#536c72]">-</td>

                <td
                  className={`p-3 text-right border-l border-[#1d3840]/12 dark:border-slate-700 ${
                    basis === "accrual"
                      ? "font-bold text-indigo-700 dark:text-indigo-300 text-sm bg-indigo-100/40"
                      : "font-medium text-[#536c72]"
                  }`}
                >
                  ₹{filteredDonorBreakdown.reduce((a, d) => a + (d.dealPrice || 0), 0).toLocaleString("en-IN")}
                </td>
                <td
                  className={`p-3 text-right ${
                    basis === "cash"
                      ? "font-bold text-emerald-600 text-sm bg-emerald-100/60 dark:bg-emerald-950/40"
                      : "font-bold text-emerald-600"
                  }`}
                >
                  ₹{filteredDonorBreakdown.reduce((a, d) => a + (d.clinicReceivedAmount || 0), 0).toLocaleString("en-IN")}
                </td>
                <td className="p-3 text-right font-bold text-rose-600">
                  ₹{filteredDonorBreakdown.reduce((a, d) => a + (d.clinicPendingAmount || 0), 0).toLocaleString("en-IN")}
                </td>
                <td className="p-3 text-center text-[#536c72]">-</td>

                <td
                  className={`p-3 text-right border-l border-[#1d3840]/12 dark:border-slate-700 ${
                    basis === "accrual"
                      ? "font-bold text-rose-700 dark:text-rose-300 text-sm bg-rose-100/40"
                      : "font-medium text-[#536c72]"
                  }`}
                >
                  ₹{filteredDonorBreakdown.reduce((a, d) => a + (d.agreedCompensation || 0), 0).toLocaleString("en-IN")}
                </td>
                <td
                  className={`p-3 text-right ${
                    basis === "cash"
                      ? "font-bold text-rose-600 text-sm bg-rose-100/60 dark:bg-rose-950/40"
                      : "font-bold text-rose-600"
                  }`}
                >
                  ₹{filteredDonorBreakdown.reduce((a, d) => a + (d.paidAmount || 0), 0).toLocaleString("en-IN")}
                </td>
                <td className="p-3 text-right font-bold text-amber-600">
                  ₹{filteredDonorBreakdown.reduce((a, d) => a + (d.balancePending || 0), 0).toLocaleString("en-IN")}
                </td>
                <td className="p-3 text-center text-[#536c72]">-</td>

                <td
                  className={`p-3 text-right border-l border-[#1d3840]/12 dark:border-slate-700 ${
                    basis === "accrual"
                      ? "font-bold text-amber-700 dark:text-amber-300 text-sm bg-amber-100/70 dark:bg-amber-950/50"
                      : "font-normal text-[#536c72]"
                  }`}
                >
                  ₹{filteredDonorBreakdown.reduce((a, d) => a + (d.serviceCharge || 0), 0).toLocaleString("en-IN")}
                </td>
                <td
                  className={`p-3 text-right ${
                    basis === "cash"
                      ? "font-bold text-indigo-700 dark:text-indigo-300 text-sm bg-indigo-100/70 dark:bg-indigo-950/50"
                      : "font-semibold text-[#41595f]"
                  }`}
                >
                  ₹{filteredDonorBreakdown.reduce((a, d) => a + (d.netRealizedMargin || 0), 0).toLocaleString("en-IN")}
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}
