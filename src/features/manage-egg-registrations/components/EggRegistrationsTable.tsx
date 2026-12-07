"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { StatusBadge } from "@/components/ui/status-badge";
import { DataTableSkeleton } from "@/components/ui/data-table-skeleton";
import { CustomPagination } from "@/components/ui/custom-pagination";
import { confirmAction } from "@/components/ui/custom-confirm-modal";
import { computeEggDonorManagementStatus } from "@/features/donor-registration/utils/egg-donor-status";
import {
  AlertCircle,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Edit3,
  Eye,
  FileCheck,
  FileSpreadsheet,
  GitBranch,
  Lock,
  MoreHorizontal,
  Printer,
  SlidersHorizontal,
  Stethoscope,
  Upload,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import type { EggVisibleColumns } from "../constants";
import {
  checkCanUploadForm13,
  formatDisplayDate,
  getDonorDealInfo,
  getForm13Info,
  getForm14Info,
} from "../utils";

interface EggRegistrationsTableProps {
  paginatedRegs: any[];
  loading: boolean;
  actionLoading: boolean;
  selectedIds: string[];
  setSelectedIds: (ids: string[]) => void;
  tableDensity: "compact" | "comfortable";
  setTableDensity: (d: "compact" | "comfortable") => void;
  visibleColumns: EggVisibleColumns;
  setVisibleColumns: React.Dispatch<React.SetStateAction<EggVisibleColumns>>;
  currentPage: number;
  totalPages: number;
  totalCount: number;
  itemsPerPage: number;
  onPageChange: (p: number) => void;
  onPageSizeChange: (s: number) => void;
  onSelectAll: (checked: boolean) => void;
  onSelectRow: (checked: boolean, regId: string) => void;
  onOpenBulkAssign: () => void;
  onBulkPrint: () => void;
  onExportCsv: () => void;
  onBulkStatusChange: (status: string) => void;
  onOpenPaymentModal: (reg: any) => void;
  onOpenForm13Modal: (reg: any) => void;
  onOpenForm14Modal: (reg: any) => void;
  onOpenPickupModal: (reg: any) => void;
  onOpenHistory: (reg: any) => void;
  onOpenDetail: (reg: any) => void;
  onOpenEdit: (reg: any) => void;
  onOpenPrintModal: (reg: any) => void;
  onSingleStatusChange: (regId: string, status: string) => void;
  onViewDoc: (title: string, url: string | null, name?: string, reg?: any) => void;
}

export function EggRegistrationsTable({
  paginatedRegs,
  loading,
  actionLoading,
  selectedIds,
  setSelectedIds,
  tableDensity,
  setTableDensity,
  visibleColumns,
  setVisibleColumns,
  currentPage,
  totalPages,
  totalCount,
  itemsPerPage,
  onPageChange,
  onPageSizeChange,
  onSelectAll,
  onSelectRow,
  onOpenBulkAssign,
  onBulkPrint,
  onExportCsv,
  onBulkStatusChange,
  onOpenPaymentModal,
  onOpenForm13Modal,
  onOpenForm14Modal,
  onOpenPickupModal,
  onOpenHistory,
  onOpenDetail,
  onOpenEdit,
  onOpenPrintModal,
  onSingleStatusChange,
  onViewDoc,
}: EggRegistrationsTableProps) {
  return (
    <>
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-900 px-4 py-3 rounded-2xl animate-fade-in">
          <div className="font-semibold text-teal-800 dark:text-teal-400">
            Selected <span className="font-bold">{selectedIds.length}</span> registries
          </div>
          <div className="flex items-center gap-2">
            <Button
              onClick={onOpenBulkAssign}
              className="bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs gap-1 py-1 px-3 h-8 cursor-pointer"
            >
              <Building2 className="w-3.5 h-3.5" /> Assign Hospital
            </Button>
            <Button
              onClick={onBulkPrint}
              variant="outline"
              className="rounded-xl text-xs gap-1 py-1 px-3 h-8 border-teal-200 text-teal-700 hover:bg-teal-100"
            >
              <Printer className="w-3.5 h-3.5" /> Print PDFs
            </Button>
            <Button
              variant="outline"
              onClick={onExportCsv}
              className="border-teal-250 text-teal-800 dark:text-teal-300 rounded-xl text-xs gap-1 py-1 px-3 h-8"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" /> Export Selected
            </Button>
            <Button
              variant="outline"
              onClick={() => onBulkStatusChange("FILE_COMPLETED")}
              disabled={actionLoading}
              className="border-blue-200 text-blue-700 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 rounded-xl text-xs gap-1 py-1 px-3 h-8"
            >
              <FileCheck className="w-3.5 h-3.5" /> File Completed
            </Button>
            <Button
              variant="outline"
              onClick={() => onBulkStatusChange("COMPLETED")}
              disabled={actionLoading}
              className="border-purple-200 text-purple-700 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/50 rounded-xl text-xs gap-1 py-1 px-3 h-8"
            >
              <CheckCircle2 className="w-3.5 h-3.5" /> Completed
            </Button>
            <Button
              variant="outline"
              onClick={() => onBulkStatusChange("APPROVED")}
              disabled={actionLoading}
              className="border-emerald-200 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 rounded-xl text-xs gap-1 py-1 px-3 h-8"
            >
              <Check className="w-3.5 h-3.5" /> Approve
            </Button>
            <Button
              variant="outline"
              onClick={() => onBulkStatusChange("SUSPENDED")}
              disabled={actionLoading}
              className="border-amber-250 text-amber-800 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/50 rounded-xl text-xs gap-1 py-1 px-3 h-8"
            >
              <AlertCircle className="w-3.5 h-3.5" /> Suspend
            </Button>
            <Button
              variant="outline"
              onClick={() => onBulkStatusChange("CANCELLED")}
              disabled={actionLoading}
              className="border-rose-250 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-xl text-xs gap-1 py-1 px-3 h-8"
            >
              <XCircle className="w-3.5 h-3.5" /> Cancel
            </Button>
            <Button
              variant="ghost"
              onClick={() => setSelectedIds([])}
              className="text-slate-500 rounded-xl text-xs py-1 px-2 h-8 hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              Clear Selection
            </Button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
        <div className="text-slate-500 font-medium text-[11px] flex items-center gap-1.5">
          <span>
            Showing{" "}
            <strong className="text-slate-900 dark:text-slate-100">{paginatedRegs.length}</strong>{" "}
            donor registries
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setTableDensity("compact")}
              className={`px-2 py-1 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                tableDensity === "compact"
                  ? "bg-white dark:bg-slate-700 text-teal-700 dark:text-teal-300 shadow-2xs"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
              title="Compact view - fit more rows"
            >
              Compact
            </button>
            <button
              type="button"
              onClick={() => setTableDensity("comfortable")}
              className={`px-2 py-1 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                tableDensity === "comfortable"
                  ? "bg-white dark:bg-slate-700 text-teal-700 dark:text-teal-300 shadow-2xs"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
              title="Comfortable view - default spacing"
            >
              Comfortable
            </button>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 px-2.5 text-[11px] rounded-lg gap-1.5 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  <SlidersHorizontal className="w-3 h-3 text-slate-400" />
                  <span>Columns</span>
                </Button>
              }
            />
            <DropdownMenuContent align="end" className="w-48 p-2 rounded-xl text-xs space-y-1">
              <div className="font-bold text-[10px] text-slate-400 uppercase px-2 py-1">
                Visible Columns
              </div>
              {[
                { key: "hospital", label: "Assigned Hospital" },
                { key: "doctor", label: "Treating Doctor" },
                { key: "approvedBy", label: "Approved By" },
                { key: "deal", label: "Donor Deal" },
                { key: "payout", label: "Payout Status" },
                { key: "form13", label: "Form 13 & 14 Status" },
                { key: "pickup", label: "Pickup Date" },
                { key: "status", label: "File Status" },
              ].map((col) => (
                <label
                  key={col.key}
                  className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer select-none text-[11px] font-medium"
                >
                  <input
                    type="checkbox"
                    checked={(visibleColumns as any)[col.key]}
                    onChange={(e) =>
                      setVisibleColumns((prev) => ({ ...prev, [col.key]: e.target.checked }))
                    }
                    className="w-3.5 h-3.5 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                  />
                  <span>{col.label}</span>
                </label>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <Card className="rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 overflow-hidden shadow-sm">
        {loading ? (
          <DataTableSkeleton rows={8} density={tableDensity} />
        ) : paginatedRegs.length === 0 ? (
          <div className="text-center py-20 text-slate-400 text-xs">
            No approved donor records found.
          </div>
        ) : (
          <div className="overflow-x-auto w-full">
            <table className="w-full min-w-[1440px] text-left text-xs border-collapse">
              <thead className="sticky top-0 z-20 backdrop-blur-md bg-slate-50/95 dark:bg-slate-900/95 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800 shadow-2xs">
                <tr>
                  <th
                    className={`${
                      tableDensity === "compact" ? "py-2 px-2.5" : "p-3.5"
                    } w-10 whitespace-nowrap`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedIds.length === paginatedRegs.length}
                      onChange={(e) => onSelectAll(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300"
                    />
                  </th>
                  <th
                    className={`${
                      tableDensity === "compact" ? "py-2 px-2.5" : "p-3.5"
                    } whitespace-nowrap`}
                  >
                    Donor ID
                  </th>
                  <th
                    className={`${
                      tableDensity === "compact" ? "py-2 px-2.5" : "p-3.5"
                    } whitespace-nowrap`}
                  >
                    Donor Name
                  </th>
                  {visibleColumns.hospital && (
                    <th
                      className={`${
                        tableDensity === "compact" ? "py-2 px-2.5" : "p-3.5"
                      } whitespace-nowrap`}
                    >
                      Assigned Hospital
                    </th>
                  )}
                  {visibleColumns.doctor && (
                    <th
                      className={`${
                        tableDensity === "compact" ? "py-2 px-2.5" : "p-3.5"
                      } whitespace-nowrap`}
                    >
                      Treating Doctor
                    </th>
                  )}
                  {visibleColumns.approvedBy && (
                    <th
                      className={`${
                        tableDensity === "compact" ? "py-2 px-2.5" : "p-3.5"
                      } whitespace-nowrap`}
                    >
                      Approved By
                    </th>
                  )}
                  {visibleColumns.deal && (
                    <th
                      className={`${
                        tableDensity === "compact" ? "py-2 px-2.5" : "p-3.5"
                      } whitespace-nowrap`}
                    >
                      Donor Deal
                    </th>
                  )}
                  {visibleColumns.payout && (
                    <th
                      className={`${
                        tableDensity === "compact" ? "py-2 px-2.5" : "p-3.5"
                      } whitespace-nowrap`}
                    >
                      Payout Status
                    </th>
                  )}
                  {visibleColumns.form13 && (
                    <th
                      className={`${
                        tableDensity === "compact" ? "py-2 px-2.5" : "p-3.5"
                      } whitespace-nowrap`}
                    >
                      Form 13 &amp; 14 Status
                    </th>
                  )}
                  {visibleColumns.pickup && (
                    <th
                      className={`${
                        tableDensity === "compact" ? "py-2 px-2.5" : "p-3.5"
                      } whitespace-nowrap`}
                    >
                      Pickup Date
                    </th>
                  )}
                  {visibleColumns.status && (
                    <th
                      className={`${
                        tableDensity === "compact" ? "py-2 px-2.5" : "p-3.5"
                      } whitespace-nowrap`}
                    >
                      Status
                    </th>
                  )}
                  <th
                    className={`${
                      tableDensity === "compact" ? "py-2 px-2.5" : "p-3.5"
                    } text-right whitespace-nowrap sticky right-0 bg-slate-50/95 dark:bg-slate-900/95 z-20 shadow-[-4px_0_8px_-2px_rgba(0,0,0,0.06)]`}
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-900">
                {paginatedRegs.map((reg) => {
                  const dealInfo = getDonorDealInfo(reg);
                  const cellPad =
                    tableDensity === "compact" ? "py-2 px-2.5 text-[11px]" : "p-3.5 text-xs";
                  return (
                    <tr
                      key={reg._id}
                      className={`group/row hover:bg-slate-50/50 dark:hover:bg-slate-900/50 ${
                        selectedIds.includes(reg.registrationId) ? "bg-teal-50/20" : ""
                      }`}
                    >
                      <td className={`${cellPad} whitespace-nowrap`}>
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(reg.registrationId)}
                          onChange={(e) => onSelectRow(e.target.checked, reg.registrationId)}
                          className="w-4 h-4 rounded border-slate-300"
                        />
                      </td>
                      <td className={`${cellPad} whitespace-nowrap`}>
                        {reg.donorId ? (
                          <div className="inline-flex items-center gap-1.5 font-bold font-mono text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/40 px-2.5 py-1 rounded-md text-[11px] border border-teal-200 dark:border-teal-800 whitespace-nowrap">
                            <span>{reg.donorId}</span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigator.clipboard.writeText(reg.donorId);
                                toast.success(`Donor ID ${reg.donorId} copied to clipboard`);
                              }}
                              title="Copy Donor ID"
                              className="text-slate-400 hover:text-teal-600 transition-colors cursor-pointer p-0.5 rounded hover:bg-teal-100/50 dark:hover:bg-teal-900/50"
                            >
                              <Copy className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-slate-400 font-mono text-[11px]">—</span>
                        )}
                      </td>
                      <td className={`${cellPad} whitespace-nowrap`}>
                        <div className="font-semibold text-slate-800 dark:text-slate-200">
                          {reg.personalInfo?.fullName || "—"}
                        </div>
                        <div className="text-[11px] text-slate-500 whitespace-nowrap">
                          {reg.personalInfo?.age ? `${reg.personalInfo.age} Yrs` : ""}{" "}
                          {reg.personalInfo?.gender ? `• ${reg.personalInfo.gender}` : ""}{" "}
                          {reg.personalInfo?.bloodGroup ? `• ${reg.personalInfo.bloodGroup}` : ""}
                        </div>
                      </td>

                      {visibleColumns.hospital && (
                        <td className={`${cellPad} whitespace-nowrap`}>
                          {reg.assignedHospital ? (
                            <div className="space-y-1">
                              <div className="font-semibold text-teal-800 bg-teal-50 dark:bg-teal-950/40 dark:text-teal-300 px-2.5 py-1 rounded-lg text-[11px] inline-flex items-center gap-1.5 border border-teal-200 dark:border-teal-800 whitespace-nowrap">
                                <Building2 className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                                <span
                                  className="truncate max-w-[150px]"
                                  title={reg.assignedHospital.name}
                                >
                                  {reg.assignedHospital.name}
                                </span>
                              </div>

                              {reg.assignedBranch && (
                                <div className="flex items-center gap-1 text-[10px] font-semibold text-teal-700 dark:text-teal-400 pl-1">
                                  <GitBranch className="w-3 h-3 text-teal-600 shrink-0" />
                                  <span
                                    className="truncate max-w-[150px]"
                                    title={reg.assignedBranch}
                                  >
                                    {reg.assignedBranch}
                                  </span>
                                </div>
                              )}
                            </div>
                          ) : (
                            <span className="text-[11px] text-muted-foreground font-medium pl-1">
                              Unassigned
                            </span>
                          )}
                        </td>
                      )}

                      {visibleColumns.doctor && (
                        <td className={`${cellPad} whitespace-nowrap`}>
                          {reg.assignedDoctor ? (
                            <div
                              className="font-semibold text-purple-800 bg-purple-50 dark:bg-purple-950/40 dark:text-purple-300 px-2.5 py-1 rounded-lg text-[11px] inline-flex items-center gap-1.5 border border-purple-200 dark:border-purple-800 whitespace-nowrap select-none"
                              title={`Treating Doctor: Dr. ${reg.assignedDoctor.replace(
                                /^Dr\.?\s*/i,
                                ""
                              )}`}
                            >
                              <Stethoscope className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                              <span className="truncate max-w-[150px]">
                                Dr. {reg.assignedDoctor.replace(/^Dr\.?\s*/i, "")}
                              </span>
                            </div>
                          ) : (
                            <span className="text-slate-400 dark:text-slate-500 font-medium text-[11px] italic">
                              Unassigned
                            </span>
                          )}
                        </td>
                      )}

                      {visibleColumns.approvedBy && (
                        <td className={`${cellPad} whitespace-nowrap`}>
                          <div className="font-medium text-slate-800 dark:text-slate-200">
                            {reg.reviewedBy
                              ? reg.reviewedBy.split("@")[0]
                              : reg.status === "APPROVED"
                              ? "Admin"
                              : "—"}
                          </div>
                          <div className="text-[10px] text-slate-400 whitespace-nowrap">
                            {reg.reviewedAt
                              ? new Date(reg.reviewedAt).toLocaleDateString()
                              : reg.updatedAt
                              ? new Date(reg.updatedAt).toLocaleDateString()
                              : "—"}
                          </div>
                        </td>
                      )}

                      {visibleColumns.deal && (
                        <td className={`${cellPad} whitespace-nowrap`}>
                          <div className="space-y-0.5">
                            <span className="font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-0.5 rounded text-[11px] inline-block font-mono border border-emerald-200 dark:border-emerald-800">
                              ₹{dealInfo.amount.toLocaleString()}
                            </span>
                            <div className="text-[10px] text-slate-500 capitalize whitespace-nowrap">
                              {dealInfo.category} Deal • {dealInfo.terms}
                            </div>
                          </div>
                        </td>
                      )}

                      {visibleColumns.payout && (
                        <td className={`${cellPad} whitespace-nowrap`}>
                          <div className="space-y-1">
                            {dealInfo.isPaid ? (
                              <div>
                                <button
                                  type="button"
                                  onClick={() => onOpenPaymentModal(reg)}
                                  className="inline-flex items-center gap-1 font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/50 px-2.5 py-1 rounded-full text-[10px] border border-emerald-200 dark:border-emerald-800 cursor-pointer transition-colors shadow-xs whitespace-nowrap"
                                  title="Click to change payout status"
                                >
                                  <CheckCircle2 className="w-3 h-3 text-emerald-600" /> PAID
                                </button>
                                <div className="mt-1 space-y-0.5 text-[10px] whitespace-nowrap">
                                  <div className="text-slate-600 dark:text-slate-400">
                                    Paid:{" "}
                                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                                      {formatDisplayDate(dealInfo.paidAt) || "Recorded"}
                                    </span>
                                  </div>
                                  {dealInfo.paidBy && (
                                    <div
                                      className="text-slate-500 truncate max-w-[130px]"
                                      title={dealInfo.paidBy}
                                    >
                                      By:{" "}
                                      <span className="font-bold text-slate-700 dark:text-slate-300">
                                        {dealInfo.paidBy}
                                      </span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => onOpenPaymentModal(reg)}
                                className="inline-flex items-center gap-1 font-bold text-amber-800 dark:text-amber-300 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/50 dark:hover:bg-amber-900/50 px-2.5 py-1 rounded-full text-[10px] border border-amber-200 dark:border-amber-800 cursor-pointer transition-colors shadow-xs whitespace-nowrap"
                                title="Click to change payout status"
                              >
                                <Clock className="w-3 h-3 text-amber-600" /> NOT PAID
                              </button>
                            )}
                          </div>
                        </td>
                      )}

                      {visibleColumns.form13 && (
                        <td className={`${cellPad} whitespace-nowrap`}>
                          {(() => {
                            const form13 = getForm13Info(reg);
                            const form14 = getForm14Info(reg);
                            const { canUpload } = checkCanUploadForm13(reg);

                            return (
                              <div className="space-y-1.5">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-[10px] font-bold text-slate-500 w-13">
                                    Form 13:
                                  </span>
                                  {form13.isUploaded ? (
                                    <div className="flex items-center gap-1">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          onViewDoc(
                                            `Form 13 Statutory Consent PDF - ${
                                              reg.personalInfo?.fullName || reg.registrationId
                                            }`,
                                            form13.url,
                                            form13.name,
                                            reg
                                          )
                                        }
                                        className="inline-flex items-center gap-1 font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/50 px-2 py-0.5 rounded-full text-[10px] border border-emerald-200 dark:border-emerald-800 cursor-pointer shadow-2xs"
                                        title="Click to view Form 13 directly inside website"
                                      >
                                        <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />{" "}
                                        Uploaded
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => onOpenForm13Modal(reg)}
                                        className="text-[9px] text-teal-600 hover:text-teal-800 hover:underline cursor-pointer font-medium"
                                        title="Manage Form 13"
                                      >
                                        Manage
                                      </button>
                                    </div>
                                  ) : canUpload ? (
                                    <button
                                      type="button"
                                      onClick={() => onOpenForm13Modal(reg)}
                                      className="inline-flex items-center gap-1 font-bold text-rose-800 dark:text-rose-300 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/50 px-2 py-0.5 rounded-full text-[10px] border border-rose-200 dark:border-rose-800 cursor-pointer shadow-2xs"
                                      title="Click to upload Form 13 PDF"
                                    >
                                      <Upload className="w-2.5 h-2.5 text-rose-600" /> + Upload
                                    </button>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 font-bold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full text-[10px] border border-slate-200 dark:border-slate-700 select-none">
                                      <Lock className="w-2.5 h-2.5 text-amber-500" /> Locked
                                    </span>
                                  )}
                                </div>

                                <div className="flex items-center gap-1.5">
                                  <span className="text-[10px] font-bold text-slate-500 w-13">
                                    Form 14:
                                  </span>
                                  {form14.isUploaded ? (
                                    <div className="flex items-center gap-1">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          onViewDoc(
                                            `Form 14 Certificate & Screening PDF - ${
                                              reg.personalInfo?.fullName || reg.registrationId
                                            }`,
                                            form14.url,
                                            form14.name,
                                            reg
                                          )
                                        }
                                        className="inline-flex items-center gap-1 font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/50 px-2 py-0.5 rounded-full text-[10px] border border-emerald-200 dark:border-emerald-800 cursor-pointer shadow-2xs"
                                        title="Click to view Form 14 directly inside website"
                                      >
                                        <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />{" "}
                                        Uploaded
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => onOpenForm14Modal(reg)}
                                        className="text-[9px] text-teal-600 hover:text-teal-800 hover:underline cursor-pointer font-medium"
                                        title="Manage Form 14"
                                      >
                                        Manage
                                      </button>
                                    </div>
                                  ) : canUpload ? (
                                    <button
                                      type="button"
                                      onClick={() => onOpenForm14Modal(reg)}
                                      className="inline-flex items-center gap-1 font-bold text-rose-800 dark:text-rose-300 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/50 px-2 py-0.5 rounded-full text-[10px] border border-rose-200 dark:border-rose-800 cursor-pointer shadow-2xs"
                                      title="Click to upload Form 14 PDF"
                                    >
                                      <Upload className="w-2.5 h-2.5 text-rose-600" /> + Upload
                                    </button>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 font-bold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full text-[10px] border border-slate-200 dark:border-slate-700 select-none">
                                      <Lock className="w-2.5 h-2.5 text-amber-500" /> Locked
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })()}
                        </td>
                      )}

                      {visibleColumns.pickup && (
                        <td className={`${cellPad} whitespace-nowrap`}>
                          <div className="space-y-1.5 text-xs">
                            {formatDisplayDate(reg.pickupDate) ? (
                              <div className="space-y-1">
                                <span className="inline-flex items-center gap-1 font-bold font-mono text-[11px] text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 px-2.5 py-1 rounded-md border border-rose-200 dark:border-rose-800 whitespace-nowrap">
                                  <Calendar className="w-3 h-3 text-rose-600" />
                                  {formatDisplayDate(reg.pickupDate)}
                                </span>
                                <div>
                                  <button
                                    type="button"
                                    onClick={() => onOpenPickupModal(reg)}
                                    className="text-[10px] text-teal-600 hover:text-teal-800 hover:underline font-semibold cursor-pointer"
                                  >
                                    Change Date
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="space-y-1">
                                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-800 whitespace-nowrap">
                                  <Clock className="w-2.5 h-2.5 text-amber-500" /> Not Set
                                </span>
                                <div>
                                  <button
                                    type="button"
                                    onClick={() => onOpenPickupModal(reg)}
                                    className="text-[10px] text-rose-600 hover:text-rose-800 hover:underline font-bold cursor-pointer flex items-center gap-0.5"
                                  >
                                    + Set Pickup Date
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        </td>
                      )}

                      {visibleColumns.status && (
                        <td className={`${cellPad} whitespace-nowrap`}>
                          {(() => {
                            const auto = computeEggDonorManagementStatus(reg);
                            return (
                              <div className="flex flex-col gap-1">
                                <div className="inline-flex items-center gap-1.5 whitespace-nowrap">
                                  <StatusBadge
                                    status={auto.status || reg.status}
                                    label={auto.status === "APPROVED" ? "In Management" : undefined}
                                  />
                                </div>

                                <div className="text-[9px] text-muted-foreground font-medium flex items-center gap-1 whitespace-nowrap">
                                  {auto.status === "CANCELLED" || reg.status === "CANCELLED" ? (
                                    <span className="text-rose-600 dark:text-rose-400 font-semibold flex items-center gap-0.5">
                                      <XCircle className="w-2.5 h-2.5" /> Registration Cancelled
                                    </span>
                                  ) : auto.status === "FILE_COMPLETED" ? (
                                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-0.5">
                                      <Check className="w-2.5 h-2.5" /> File Completed
                                    </span>
                                  ) : auto.status === "WAITING_FORM13" ? (
                                    <span className="text-amber-600 dark:text-amber-400 font-semibold flex items-center gap-0.5">
                                      <Clock className="w-2.5 h-2.5" /> Awaiting Form 13 PDF
                                    </span>
                                  ) : (
                                    <span
                                      title={`Missing: ${auto.missingRequirements.join(", ")}`}
                                      className="truncate max-w-[150px]"
                                    >
                                      Docs: {auto.docsCount}/4 •{" "}
                                      {auto.isDealPaid ? "Paid" : "Unpaid"}
                                    </span>
                                  )}
                                </div>

                                {reg.updatedBy && (
                                  <button
                                    type="button"
                                    onClick={() => onOpenHistory(reg)}
                                    className="text-[9px] text-slate-500 hover:text-teal-600 block text-left font-semibold cursor-pointer mt-0.5 truncate max-w-[130px] whitespace-nowrap"
                                    title="Click to view history chain"
                                  >
                                    By: <span className="font-bold">{reg.updatedBy}</span>
                                  </button>
                                )}
                              </div>
                            );
                          })()}
                        </td>
                      )}

                      <td
                        className={`${cellPad} text-right whitespace-nowrap sticky right-0 z-10 shadow-[-4px_0_8px_-2px_rgba(0,0,0,0.06)] ${
                          selectedIds.includes(reg.registrationId)
                            ? "bg-[#f5fbfb] dark:bg-slate-900"
                            : "bg-white group-hover/row:bg-slate-50 dark:bg-slate-950 dark:group-hover/row:bg-slate-900"
                        }`}
                      >
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => onOpenDetail(reg)}
                            className="h-7 w-7 p-0 rounded-lg text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/50 cursor-pointer"
                            title="Quick View Details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              render={
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-7 w-7 p-0 rounded-lg text-slate-500 hover:text-foreground hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                  title="Actions"
                                >
                                  <MoreHorizontal className="w-4 h-4" />
                                </Button>
                              }
                            />
                            <DropdownMenuContent align="end" className="w-52 rounded-xl shadow-lg border">
                              <DropdownMenuItem
                                onClick={() => onOpenDetail(reg)}
                                className="text-xs font-medium cursor-pointer flex items-center gap-2 py-2"
                              >
                                <Eye className="w-4 h-4 text-blue-600" /> View Record Details
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => onOpenEdit(reg)}
                                className="text-xs font-medium cursor-pointer flex items-center gap-2 py-2"
                              >
                                <Edit3 className="w-4 h-4 text-emerald-600" /> Edit Details &amp; Docs
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => onOpenPrintModal(reg)}
                                className="text-xs font-medium cursor-pointer flex items-center gap-2 py-2"
                              >
                                <Printer className="w-4 h-4 text-teal-600" /> Print / PDF Docs
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              {reg.status !== "CANCELLED" ? (
                                <DropdownMenuItem
                                  onClick={async () => {
                                    const confirmed = await confirmAction({
                                      title: "Cancel Registration",
                                      message: `Are you sure you want to cancel the registration for ${
                                        reg.personalInfo?.fullName || reg.registrationId
                                      }?`,
                                      confirmText: "Yes, Cancel Registration",
                                      variant: "destructive",
                                    });
                                    if (confirmed) {
                                      onSingleStatusChange(reg.registrationId, "CANCELLED");
                                    }
                                  }}
                                  className="text-xs font-medium cursor-pointer flex items-center gap-2 py-2 text-rose-600 focus:text-rose-700 focus:bg-rose-50 dark:focus:bg-rose-950/40"
                                >
                                  <XCircle className="w-4 h-4 text-rose-600" /> Cancel Registration
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem
                                  onClick={async () => {
                                    const confirmed = await confirmAction({
                                      title: "Re-Approve Registration",
                                      message: `Re-activate / approve registration for ${
                                        reg.personalInfo?.fullName || reg.registrationId
                                      }?`,
                                      confirmText: "Yes, Re-Approve",
                                      variant: "default",
                                    });
                                    if (confirmed) {
                                      onSingleStatusChange(reg.registrationId, "APPROVED");
                                    }
                                  }}
                                  className="text-xs font-medium cursor-pointer flex items-center gap-2 py-2 text-emerald-600 focus:text-emerald-700 focus:bg-emerald-50 dark:focus:bg-emerald-950/40"
                                >
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Re-Approve Registration
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!loading && (registrationsCountFallback(paginatedRegs.length, totalCount) > 0) && (
          <CustomPagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalCount={totalCount}
            pageSize={itemsPerPage}
            onPageChange={onPageChange}
            onPageSizeChange={onPageSizeChange}
            itemName="registrations"
            loading={loading}
          />
        )}
      </Card>
    </>
  );
}

function registrationsCountFallback(len: number, total: number) {
  return Math.max(len, total);
}
