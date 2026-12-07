"use client";

import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  FileCheck,
  FileText,
  FileWarning,
  MoreHorizontal,
  Printer,
  Receipt,
  Stethoscope,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { CustomPagination } from "@/components/ui/custom-pagination";
import { TableSkeletonRows } from "@/components/ui/data-table-skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { DocItem } from "../constants";
import { formatDisplayDate } from "../utils";
import type { CompletedFilesVisibleColumns } from "./CompletedFilesFiltersBar";

interface CompletedFilesTableProps {
  registrations: any[];
  loading: boolean;
  tableDensity: "compact" | "comfortable";
  visibleColumns: CompletedFilesVisibleColumns;
  resolvedDonorDealLabel: string;
  currentPage: number;
  totalPages: number;
  totalCount: number;
  itemsPerPage: number;
  setCurrentPage: (p: number) => void;
  setItemsPerPage: (size: number) => void;
  getRegistrationDocuments: (reg: any) => DocItem[];
  onCopyToClipboard: (text: string, label: string) => void;
  onResetFilters: () => void;
  onOpenInvoiceModal: (reg: any, readOnly?: boolean) => void;
  onOpenDocModal: (reg: any) => void;
  onOpenDetailModal: (reg: any) => void;
  onPrintRegistration: (reg: any) => void;
}

export function CompletedFilesTable({
  registrations,
  loading,
  tableDensity,
  visibleColumns,
  resolvedDonorDealLabel,
  currentPage,
  totalPages,
  totalCount,
  itemsPerPage,
  setCurrentPage,
  setItemsPerPage,
  getRegistrationDocuments,
  onCopyToClipboard,
  onResetFilters,
  onOpenInvoiceModal,
  onOpenDocModal,
  onOpenDetailModal,
  onPrintRegistration,
}: CompletedFilesTableProps) {
  return (
    <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="sticky top-0 z-20 backdrop-blur-md bg-muted/95 border-b text-muted-foreground font-bold uppercase tracking-wider text-[11px] shadow-2xs">
              <th className="p-4">Registration ID</th>
              <th className="p-4">Donor ID</th>
              {visibleColumns.donorProfile && <th className="p-4">Donor Profile</th>}
              {visibleColumns.hospital && <th className="p-4">Assigned Hospital</th>}
              {visibleColumns.hospitalDeal && <th className="p-4">Hospital Deal &amp; Payment</th>}
              {visibleColumns.donorDeal && <th className="p-4">{resolvedDonorDealLabel}</th>}
              {visibleColumns.docStatus && <th className="p-4">Documents Status</th>}
              {visibleColumns.scheduleDates && <th className="p-4">Schedule Dates</th>}
              <th className="p-4 text-right sticky right-0 z-30 bg-muted/95 shadow-[-4px_0_8px_-2px_rgba(0,0,0,0.06)]">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {(() => {
              const activeColSpan =
                2 +
                (visibleColumns.donorProfile ? 1 : 0) +
                (visibleColumns.hospital ? 1 : 0) +
                (visibleColumns.hospitalDeal ? 1 : 0) +
                (visibleColumns.donorDeal ? 1 : 0) +
                (visibleColumns.docStatus ? 1 : 0) +
                (visibleColumns.scheduleDates ? 1 : 0) +
                1;
              const cellPad = tableDensity === "compact" ? "py-2 px-3 text-[11px]" : "p-4 text-xs";

              if (loading) {
                return <TableSkeletonRows columns={activeColSpan} rows={6} density={tableDensity} />;
              }

              if (registrations.length === 0) {
                return (
                  <tr>
                    <td colSpan={activeColSpan} className="p-12 text-center text-muted-foreground">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <FileCheck className="w-12 h-12 text-muted-foreground/40" />
                        <span className="font-bold text-base text-foreground">No Completed Files Found</span>
                        <p className="text-xs max-w-sm">
                          No registrations currently match your filter criteria. Try adjusting your search query or status filter.
                        </p>
                        <Button variant="outline" onClick={onResetFilters} className="mt-2 text-xs rounded-xl h-8">
                          Clear Filters
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              }

              return registrations.map((reg) => {
                const hosp = typeof reg.assignedHospital === "object" ? reg.assignedHospital : null;
                const isHospPaid = reg.clinicDeal?.isPaymentReceived || reg.clinicDeal?.paymentStatus === "RECEIVED";
                const isDonorPaid = reg.isDonorPaid || reg.donorDeal?.paymentStatus === "PAID";
                const regDocs = getRegistrationDocuments(reg);
                const uploadedCount = regDocs.filter((d) => d.isUploaded).length;
                const totalDocsCount = regDocs.length;
                const allDocsUploaded = uploadedCount === totalDocsCount;

                return (
                  <tr key={reg._id || reg.registrationId} className="group/row hover:bg-muted/30 transition-colors">
                    <td className={`${cellPad} align-top`}>
                      <div className="flex items-center gap-1.5 font-bold text-foreground">
                        <span>{reg.registrationId}</span>
                        <button
                          onClick={() => onCopyToClipboard(reg.registrationId, "Registration ID")}
                          className="text-muted-foreground hover:text-teal-600 p-0.5 rounded transition-colors"
                          title="Copy Registration ID"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="mt-1">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            reg.status === "COMPLETED"
                              ? "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300"
                              : reg.status === "FILE_COMPLETED"
                              ? "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                              : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                          }`}
                        >
                          {reg.status}
                        </span>
                      </div>
                      <div className="text-[10px] text-muted-foreground mt-1">
                        {reg.createdAt ? new Date(reg.createdAt).toLocaleDateString("en-IN") : ""}
                      </div>
                    </td>

                    <td className={`${cellPad} align-top`}>
                      {reg.donorId ? (
                        <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-500/10 text-teal-700 dark:text-teal-300 border border-teal-500/20 font-mono font-bold text-xs">
                          {reg.donorId}
                        </div>
                      ) : (
                        <span className="text-muted-foreground italic text-[11px]">Unassigned</span>
                      )}
                    </td>

                    {visibleColumns.donorProfile && (
                      <td className={`${cellPad} align-top`}>
                        <div className="font-bold text-foreground text-sm flex items-center gap-1.5">
                          {reg.personalInfo?.fullName || "N/A"}
                          <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-muted text-muted-foreground">
                            {reg.personalInfo?.bloodGroup || "O+"}
                          </span>
                        </div>
                        {(reg.personalInfo?.husbandName || reg.personalInfo?.spouseName) && (
                          <div className="text-[11px] text-muted-foreground">
                            Spouse:{" "}
                            <span className="font-medium text-foreground">
                              {reg.personalInfo.husbandName || reg.personalInfo.spouseName}
                            </span>
                          </div>
                        )}
                        <div className="text-[11px] text-muted-foreground flex items-center gap-2 mt-0.5">
                          {reg.personalInfo?.age ? <span>{reg.personalInfo.age} yrs</span> : null}
                          {reg.contactInfo?.city ? <span>• {reg.contactInfo.city}</span> : null}
                          {reg.contactInfo?.mobileNumber ? <span>• {reg.contactInfo.mobileNumber}</span> : null}
                        </div>
                      </td>
                    )}

                    {visibleColumns.hospital && (
                      <td className={`${cellPad} align-top`}>
                        {hosp ? (
                          <div>
                            <div className="font-bold text-foreground flex items-center gap-1.5">
                              <Building2 className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                              <span className="truncate max-w-[180px]">{hosp.name}</span>
                            </div>
                            <div className="text-[11px] text-muted-foreground mt-0.5">
                              {hosp.city ? `${hosp.city}, ` : ""}
                              {hosp.state || "India"}
                            </div>
                            {reg.assignedDoctor ? (
                              <div className="mt-1 flex items-center gap-1 text-[10px] text-purple-700 dark:text-purple-300 font-semibold bg-purple-50 dark:bg-purple-950/60 px-1.5 py-0.5 rounded border border-purple-200/60 w-fit">
                                <Stethoscope className="w-3 h-3 text-purple-600 shrink-0" />
                                <span>
                                  {reg.assignedDoctor.startsWith("Dr.") ? reg.assignedDoctor : `Dr. ${reg.assignedDoctor}`}
                                </span>
                              </div>
                            ) : hosp.doctorName ? (
                              <div className="text-[10px] text-slate-500 mt-0.5">Dr: {hosp.doctorName}</div>
                            ) : null}
                            {hosp.contactPerson && !reg.assignedDoctor && (
                              <div className="text-[10px] text-muted-foreground">Contact: {hosp.contactPerson}</div>
                            )}
                          </div>
                        ) : (
                          <div className="text-amber-600 dark:text-amber-400 font-semibold flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5" />
                            <span>No Clinic Assigned</span>
                          </div>
                        )}
                      </td>
                    )}

                    {visibleColumns.hospitalDeal && (
                      <td className={`${cellPad} align-top`}>
                        <div className="font-black text-sm text-teal-700 dark:text-teal-300">
                          ₹{(reg.clinicDeal?.hospitalDealPrice || 0).toLocaleString("en-IN")}
                        </div>
                        <div className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
                          Tier: <span className="text-foreground">{reg.clinicDeal?.donorCategory || "Normal"} Donor</span>
                        </div>
                        <div className="mt-1.5">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              isHospPaid
                                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300"
                                : reg.clinicDeal?.paymentStatus === "PARTIALLY_RECEIVED"
                                ? "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border border-blue-300"
                                : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-300"
                            }`}
                          >
                            {isHospPaid ? <CheckCircle2 className="w-2.5 h-2.5" /> : <Clock className="w-2.5 h-2.5" />}
                            {isHospPaid
                              ? "Payment Received"
                              : reg.clinicDeal?.paymentStatus === "PARTIALLY_RECEIVED"
                              ? "Partially Rec'd"
                              : "Payment Pending"}
                          </span>
                        </div>

                        <div className="mt-1.5">
                          {reg.assignedHospital?.wantInvoice === false || reg.clinicDeal?.billingMode === "NO_INVOICE" ? (
                            <span
                              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-200"
                              title="Clinic configured without invoice. Direct billing applies."
                            >
                              <FileText className="w-2.5 h-2.5 text-purple-600" />
                              Without Invoice (Direct Bill)
                            </span>
                          ) : reg.clinicDeal?.invoiceNumber ||
                            reg.invoiceNumber ||
                            reg.clinicDeal?.isInvoiceGenerated ||
                            reg.isInvoiceGenerated ? (
                            <button
                              type="button"
                              onClick={() => onOpenInvoiceModal(reg, true)}
                              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border border-indigo-200 transition-colors cursor-pointer"
                              title="Invoice generated. Click to view PDF."
                            >
                              <Eye className="w-2.5 h-2.5 text-indigo-600" />
                              View PDF (Inv #{reg.clinicDeal?.invoiceNumber || reg.invoiceNumber})
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onOpenInvoiceModal(reg, false)}
                              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 hover:bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300 transition-colors cursor-pointer"
                              title="Invoice pending. Click to generate invoice."
                            >
                              <Receipt className="w-2.5 h-2.5" />
                              Generate Invoice
                            </button>
                          )}
                        </div>

                        {isHospPaid ? (
                          <div className="space-y-0.5 mt-0.5">
                            <div className="text-[10px] text-emerald-600 font-bold">
                              Collected: ₹
                              {(reg.clinicDeal?.receivedAmount || reg.clinicDeal?.hospitalDealPrice || 0).toLocaleString("en-IN")}
                            </div>
                            {reg.clinicDeal?.tdsPercentage !== undefined && Number(reg.clinicDeal.tdsPercentage) > 0 ? (
                              <div className="text-[9px] text-amber-600 dark:text-amber-400 font-medium">
                                TDS: ₹
                                {(
                                  reg.clinicDeal?.tdsAmount ||
                                  Math.round((reg.clinicDeal?.hospitalDealPrice || 0) * (reg.clinicDeal.tdsPercentage / 100))
                                ).toLocaleString("en-IN")}{" "}
                                ({reg.clinicDeal.tdsPercentage}%)
                              </div>
                            ) : null}
                          </div>
                        ) : null}
                      </td>
                    )}

                    {visibleColumns.donorDeal && (
                      <td className={`${cellPad} align-top`}>
                        <div className="font-black text-sm text-blue-700 dark:text-blue-300">
                          ₹{(reg.donorDeal?.compensationAmount || 0).toLocaleString("en-IN")}
                        </div>
                        <div className="text-[10px] text-muted-foreground">
                          {reg.donorDeal?.paymentTerms || "Full on Retrieval"}
                        </div>
                        <div className="mt-1.5">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              isDonorPaid
                                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300"
                                : reg.donorDeal?.paymentStatus === "PARTIALLY_PAID"
                                ? "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border border-blue-300"
                                : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-300"
                            }`}
                          >
                            {isDonorPaid ? <CheckCircle2 className="w-2.5 h-2.5" /> : <Clock className="w-2.5 h-2.5" />}
                            {isDonorPaid
                              ? "Donor Paid"
                              : reg.donorDeal?.paymentStatus === "PARTIALLY_PAID"
                              ? "Partially Paid"
                              : "Donor Unpaid"}
                          </span>
                        </div>
                        {(reg.donorDeal?.advanceAmount || 0) > 0 && !isDonorPaid ? (
                          <div className="text-[10px] text-muted-foreground mt-0.5">
                            Adv: ₹{reg.donorDeal.advanceAmount} | Bal: ₹{reg.donorDeal.balanceAmount || 0}
                          </div>
                        ) : null}
                      </td>
                    )}

                    {visibleColumns.docStatus && (
                      <td className={`${cellPad} align-top`}>
                        <button
                          type="button"
                          onClick={() => onOpenDocModal(reg)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                            allDocsUploaded
                              ? "bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300"
                              : uploadedCount >= 5
                              ? "bg-blue-50 text-blue-800 border-blue-300 hover:bg-blue-100 dark:bg-blue-950/40 dark:text-blue-300"
                              : "bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-300"
                          }`}
                          title="Click to inspect all document upload statuses"
                        >
                          {allDocsUploaded ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <FileWarning className="w-3.5 h-3.5 text-amber-600" />
                          )}
                          <span>
                            {uploadedCount}/{totalDocsCount} Uploaded
                          </span>
                        </button>

                        <div className="text-[10px] text-muted-foreground mt-1 space-y-0.5">
                          <div className="flex items-center gap-1">
                            <span
                              className={
                                regDocs.find((d) => d.name.includes("Form 13"))?.isUploaded
                                  ? "text-emerald-600 font-semibold"
                                  : "text-rose-600"
                              }
                            >
                              {regDocs.find((d) => d.name.includes("Form 13"))?.isUploaded ? "✓ Form 13" : "✗ Form 13"}
                            </span>
                            <span>•</span>
                            <span
                              className={
                                regDocs.find((d) => d.name.includes("Form 14"))?.isUploaded
                                  ? "text-emerald-600 font-semibold"
                                  : "text-rose-600"
                              }
                            >
                              {regDocs.find((d) => d.name.includes("Form 14"))?.isUploaded ? "✓ Form 14" : "✗ Form 14"}
                            </span>
                          </div>
                        </div>
                      </td>
                    )}

                    {visibleColumns.scheduleDates && (
                      <td className={`${cellPad} align-top`}>
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 text-[11px]">
                            <span className="font-semibold text-muted-foreground w-14">Pickup:</span>
                            <span className={`font-medium ${reg.pickupDate ? "text-foreground font-bold" : "text-muted-foreground italic"}`}>
                              {formatDisplayDate(reg.pickupDate)}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 text-[11px]">
                            <span className="font-semibold text-muted-foreground w-14">Recruit:</span>
                            <span
                              className={`font-medium ${reg.recruitmentDate ? "text-foreground font-bold" : "text-muted-foreground italic"}`}
                            >
                              {formatDisplayDate(reg.recruitmentDate)}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 text-[11px]">
                            <span className="font-semibold text-muted-foreground w-14">Supply:</span>
                            <span className={`font-medium ${reg.supplyDate ? "text-foreground font-bold" : "text-muted-foreground italic"}`}>
                              {formatDisplayDate(reg.supplyDate)}
                            </span>
                          </div>
                        </div>
                      </td>
                    )}

                    <td
                      className={`${cellPad} align-top text-right sticky right-0 z-10 shadow-[-4px_0_8px_-2px_rgba(0,0,0,0.06)] bg-card group-hover/row:bg-muted/40`}
                    >
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onOpenDetailModal(reg)}
                          className="h-8 w-8 p-0 rounded-lg text-teal-600 hover:text-teal-700 hover:bg-teal-50 dark:hover:bg-teal-950/50 cursor-pointer"
                          title="Quick View Complete File"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-8 w-8 p-0 rounded-lg text-slate-500 hover:text-foreground hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                title="More Actions"
                              >
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            }
                          />
                          <DropdownMenuContent align="end" className="w-56">
                            <DropdownMenuItem
                              onClick={() => onOpenDetailModal(reg)}
                              className="cursor-pointer gap-2 text-xs font-semibold py-2"
                            >
                              <Eye className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                              View Complete File
                            </DropdownMenuItem>
                            {reg.assignedHospital?.wantInvoice === false || reg.clinicDeal?.billingMode === "NO_INVOICE" ? null : reg.clinicDeal?.invoiceNumber ||
                              reg.invoiceNumber ||
                              reg.clinicDeal?.isInvoiceGenerated ||
                              reg.isInvoiceGenerated ? (
                              <DropdownMenuItem
                                onClick={() => onOpenInvoiceModal(reg, true)}
                                className="cursor-pointer gap-2 text-xs font-semibold py-2 text-indigo-600 focus:text-indigo-700"
                              >
                                <Eye className="w-4 h-4 text-indigo-600" />
                                View Invoice (PDF)
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem
                                onClick={() => onOpenInvoiceModal(reg, false)}
                                className="cursor-pointer gap-2 text-xs font-semibold py-2 text-emerald-600 focus:text-emerald-700"
                              >
                                <Receipt className="w-4 h-4 text-emerald-600" />
                                Generate Invoice
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem
                              onClick={() => onOpenDocModal(reg)}
                              className="cursor-pointer gap-2 text-xs font-semibold py-2"
                            >
                              <FileCheck className="w-4 h-4 text-blue-600" />
                              Documents Status
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => onPrintRegistration(reg)}
                              className="cursor-pointer gap-2 text-xs font-semibold py-2"
                            >
                              <Printer className="w-4 h-4 text-slate-500" />
                              Print Registration File
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </td>
                  </tr>
                );
              });
            })()}
          </tbody>
        </table>
      </div>

      {totalCount > 0 && (
        <CustomPagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalCount={totalCount}
          pageSize={itemsPerPage}
          onPageChange={setCurrentPage}
          onPageSizeChange={setItemsPerPage}
          itemName="completed records"
          loading={loading}
        />
      )}
    </div>
  );
}
