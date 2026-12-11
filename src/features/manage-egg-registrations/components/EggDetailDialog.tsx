"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  Activity,
  AlertCircle,
  BookmarkCheck,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Edit3,
  Eye,
  FileCheck2,
  GitBranch,
  Heart,
  History,
  Lock,
  MapPin,
  Phone,
  Printer,
  ShieldCheck,
  Upload,
  User,
  XCircle,
} from "lucide-react";
import { FileUploadField } from "@/features/file-upload/components/FileUploadField";
import { confirmAction } from "@/components/ui/custom-confirm-modal";
import { patchAdminRegistrationFieldsAction } from "@/features/donor-registration/actions/donor-registration.actions";
import {
  checkViralMarkersEntered,
  computeEggDonorManagementStatus,
} from "@/features/donor-registration/utils/egg-donor-status";
import {
  formatDisplayDate,
  getDonorDealInfo,
  getForm13Info,
  getForm14Info,
} from "../utils";

interface EggDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedReg: any | null;
  setSelectedReg: React.Dispatch<React.SetStateAction<any | null>>;
  setRegistrations: React.Dispatch<React.SetStateAction<any[]>>;
  detailTab: "management" | "info" | "medical" | "history" | "audits";
  setDetailTab: (tab: "management" | "info" | "medical" | "history" | "audits") => void;
  hospitals: any[];
  auditsLoading: boolean;
  auditLogs: any[];
  onOpenPrintModal: () => void;
  onOpenEdit: (reg: any) => void;
  onOpenEditLabReports: (reg: any) => void;
  onSingleStatusChange: (regId: string, status: string) => Promise<void>;
  onManagementDocUpload: (
    docKey: "viralMarkersReport" | "bloodReport" | "insurance" | "healthInsurance",
    fileRef: any
  ) => void;
  onOpenPaymentModal: (reg: any) => void;
  onOpenPickupModal: (reg: any) => void;
  onOpenForm13Modal: (reg: any) => void;
  onPrintForm13: (reg: any) => void;
  onOpenForm14Modal: (reg: any) => void;
  onPrintForm14: (reg: any) => void;
  onViewDoc: (title: string, url: string | null, name?: string, reg?: any) => void;
}

export default function EggDetailDialog({
  open,
  onOpenChange,
  selectedReg,
  setSelectedReg,
  setRegistrations,
  detailTab,
  setDetailTab,
  hospitals,
  auditsLoading,
  auditLogs,
  onOpenPrintModal,
  onOpenEdit,
  onOpenEditLabReports,
  onSingleStatusChange,
  onManagementDocUpload,
  onOpenPaymentModal,
  onOpenPickupModal,
  onOpenForm13Modal,
  onPrintForm13,
  onOpenForm14Modal,
  onPrintForm14,
  onViewDoc,
}: EggDetailDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl rounded-3xl overflow-y-auto max-h-[88vh] border shadow-2xl p-6 sm:p-8">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-2xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 border border-rose-100">
              <BookmarkCheck className="w-5 h-5 text-rose-600" />
            </div>
            <div>
              <DialogTitle className="text-lg font-bold text-foreground">
                Egg Donor Management File
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                Manage clinical viral markers &amp; blood tests, Rule 13 insurance, donor compensation payouts, and statutory Form 13 clearance.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {selectedReg &&
          (() => {
            const autoInfo = computeEggDonorManagementStatus(selectedReg);
            const form13Info = getForm13Info(selectedReg);
            const form14Info = getForm14Info(selectedReg);
            const dealInfo = getDonorDealInfo(selectedReg);
            const isRegistry =
              selectedReg.hospitalDealType === "registry" ||
              selectedReg.clinicDeal?.donorCategory === "registry" ||
              dealInfo.category === "registry";

            const managementDocs = [
              {
                key: "viralMarkersReport" as const,
                label: "Viral Markers Report (HIV, HBsAg, HCV, VDRL)",
                doc:
                  selectedReg.labReports?.viralMarkersReport ||
                  (Array.isArray(selectedReg.labReports?.viralMarkers)
                    ? selectedReg.labReports?.viralMarkers[0]
                    : selectedReg.labReports?.viralMarkers),
                icon: Activity,
                color: "text-indigo-600",
              },
              {
                key: "bloodReport" as const,
                label: "Blood Test Report (CBC & Grouping)",
                doc: selectedReg.labReports?.bloodReport,
                icon: Heart,
                color: "text-rose-600",
              },
              {
                key: "insurance" as const,
                label: "Life / Medical Insurance Policy (Rule 13)",
                doc: selectedReg.labReports?.insurance || selectedReg.documents?.insurance,
                icon: ShieldCheck,
                color: "text-emerald-600",
              },
              {
                key: "healthInsurance" as const,
                label: "Health Insurance Policy",
                doc: selectedReg.labReports?.healthInsurance,
                icon: ShieldCheck,
                color: "text-teal-600",
              },
            ];

            return (
              <div className="space-y-5 py-2">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-muted/30 p-4 rounded-2xl border justify-between">
                  <div className="flex items-center gap-3.5">
                    {selectedReg.documents?.passportPhoto?.url ? (
                      <img
                        alt="Donor Photo"
                        src={selectedReg.documents.passportPhoto.url}
                        className="w-14 h-14 rounded-2xl object-cover border-2 border-rose-500 shadow-sm"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground border">
                        No Photo
                      </div>
                    )}
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-base font-bold text-foreground">
                          {selectedReg.personalInfo?.fullName}
                        </h3>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-bold border border-rose-200">
                          {selectedReg.personalInfo?.bloodGroup || "Blood Group —"}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase border flex items-center gap-1.5 ${
                            autoInfo.status === "FILE_COMPLETED" || autoInfo.status === "COMPLETED"
                              ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                              : autoInfo.status === "WAITING_FORM13"
                              ? "bg-amber-100 text-amber-800 border-amber-200"
                              : autoInfo.status === "CANCELLED" ||
                                selectedReg.status === "CANCELLED"
                              ? "bg-rose-100 text-rose-800 border-rose-200"
                              : "bg-blue-100 text-blue-800 border-blue-200"
                          }`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          Status: {(autoInfo.status || selectedReg.status || "").replace(/_/g, " ")}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5 flex items-center flex-wrap gap-1.5">
                        <span>
                          ID:{" "}
                          <strong className="font-mono text-foreground">
                            {selectedReg.registrationId}
                          </strong>
                        </span>
                        {selectedReg.donorId && (
                          <span>
                            • Donor ID:{" "}
                            <strong className="font-mono text-rose-600">
                              {selectedReg.donorId}
                            </strong>
                          </span>
                        )}
                        <span>
                          • Hospital:{" "}
                          <strong className="text-foreground">
                            {selectedReg.assignedHospital?.name || "Unassigned"}
                          </strong>
                        </span>
                        {selectedReg.assignedHospital && selectedReg.assignedBranch && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300 border border-teal-200/60">
                            <GitBranch className="w-3 h-3 text-teal-600" />
                            {selectedReg.assignedBranch}
                            {selectedReg.assignedDoctor && (
                              <span className="text-[#536c72] font-normal">
                                • Dr. {selectedReg.assignedDoctor.replace(/^Dr\.?\s*/i, "")}
                              </span>
                            )}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end flex-wrap">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={onOpenPrintModal}
                      className="h-8 rounded-xl text-xs gap-1.5 shadow-xs border-teal-300 dark:border-teal-800 text-teal-700 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950"
                    >
                      <Printer className="w-3.5 h-3.5 text-teal-600" /> Print Documents &amp; Forms
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        onOpenEdit(selectedReg);
                        onOpenChange(false);
                      }}
                      className="h-8 text-xs text-emerald-600 border-emerald-300 hover:bg-emerald-50 rounded-xl gap-1 shadow-xs"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit Record
                    </Button>
                    {selectedReg.status !== "CANCELLED" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={async () => {
                          const confirmed = await confirmAction({
                            title: "Cancel Registration",
                            message: `Are you sure you want to cancel the registration for ${
                              selectedReg.personalInfo?.fullName || selectedReg.registrationId
                            }?`,
                            confirmText: "Yes, Cancel Registration",
                            variant: "destructive",
                          });
                          if (confirmed) {
                            await onSingleStatusChange(selectedReg.registrationId, "CANCELLED");
                            setSelectedReg((prev: any) =>
                              prev ? { ...prev, status: "CANCELLED" } : null
                            );
                          }
                        }}
                        className="h-8 text-xs text-rose-600 border-[#c53b2c]/30 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl gap-1 shadow-xs"
                        title="Cancel registration"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Cancel File
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={async () => {
                          const confirmed = await confirmAction({
                            title: "Re-Approve Registration",
                            message: `Re-activate / approve registration for ${
                              selectedReg.personalInfo?.fullName || selectedReg.registrationId
                            }?`,
                            confirmText: "Yes, Re-Approve",
                            variant: "default",
                          });
                          if (confirmed) {
                            await onSingleStatusChange(selectedReg.registrationId, "APPROVED");
                            setSelectedReg((prev: any) =>
                              prev ? { ...prev, status: "APPROVED" } : null
                            );
                          }
                        }}
                        className="h-8 text-xs text-emerald-600 border-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-xl gap-1 shadow-xs"
                        title="Re-approve registration"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Re-Approve File
                      </Button>
                    )}
                  </div>
                </div>

                <div className="flex border-b border-border text-xs font-semibold overflow-x-auto gap-1">
                  {[
                    { id: "management" as const, label: "Egg Donor Management Hub", icon: null },
                    { id: "info" as const, label: "Applicant & Husband Details", icon: User },
                    { id: "medical" as const, label: "Medical History", icon: Activity },
                    { id: "history" as const, label: "Hospital History", icon: Building2 },
                    { id: "audits" as const, label: "Audit Logs", icon: History },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setDetailTab(tab.id)}
                        className={`pb-2.5 px-3.5 border-b-2 transition-all flex items-center gap-1.5 shrink-0 ${
                          detailTab === tab.id
                            ? "border-rose-600 text-rose-600 font-bold"
                            : "border-transparent text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {Icon && <Icon className="w-3.5 h-3.5" />}
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {detailTab === "management" && (
                  <div className="space-y-5">
                    <div className="p-4 rounded-2xl border bg-gradient-to-br from-slate-50 to-white dark:from-slate-900/60 dark:to-slate-900/30 space-y-2.5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <div>
                          <span className="font-bold text-foreground flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            Management Stage Progression (Automated)
                          </span>
                          <p className="text-[10px] text-muted-foreground mt-0.5">
                            Status automatically transitions based on clinical tests, compensation payout, pickup date, and Form 13.
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-muted-foreground font-semibold">
                            Automatic Status:
                          </span>
                          <span
                            className={`font-bold text-[11px] px-3 py-1 rounded-full border uppercase inline-flex items-center gap-1.5 shadow-xs ${
                              autoInfo.status === "FILE_COMPLETED" || autoInfo.status === "COMPLETED"
                                ? "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-200"
                                : autoInfo.status === "WAITING_FORM13"
                                ? "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950 dark:text-amber-200"
                                : "bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-950 dark:text-blue-200"
                            }`}
                          >
                            <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
                            {autoInfo.status.replace(/_/g, " ")}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs pt-1">
                        <div className="p-2.5 rounded-xl border bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200">
                          <div className="flex items-center gap-1.5 font-bold text-emerald-800 dark:text-emerald-300 text-[11px]">
                            <Check className="w-3.5 h-3.5 text-emerald-600" /> 1. Registration &amp; Affidavit
                          </div>
                          <p className="text-[10px] text-muted-foreground pl-5 mt-0.5">
                            Application verified &amp; approved
                          </p>
                        </div>

                        <div
                          className={`p-2.5 rounded-xl border transition-all ${
                            autoInfo.isEligibleForWaitingForm13
                              ? "bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200"
                              : "bg-amber-50/70 dark:bg-amber-950/20 border-amber-200 ring-1 ring-amber-300"
                          }`}
                        >
                          <div className="flex items-center gap-1.5 font-bold text-[11px]">
                            {autoInfo.isEligibleForWaitingForm13 ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Clock className="w-3.5 h-3.5 text-amber-600" />
                            )}
                            <span
                              className={
                                autoInfo.isEligibleForWaitingForm13
                                  ? "text-emerald-800 dark:text-emerald-300"
                                  : "text-amber-800 dark:text-amber-300"
                              }
                            >
                              2. Tests, Insurance &amp; Payout
                            </span>
                          </div>
                          <p className="text-[10px] text-muted-foreground pl-5 mt-0.5">
                            {autoInfo.isEligibleForWaitingForm13
                              ? "All 4 tests, insurance & payout complete"
                              : `Docs: ${autoInfo.docsCount}/4 • ${
                                  autoInfo.isDealPaid ? "Payout Settled" : "Payout Pending"
                                } • ${autoInfo.hasPickupDate ? "Pickup Set" : "Pickup Unset"}`}
                          </p>
                        </div>

                        <div
                          className={`p-2.5 rounded-xl border transition-all ${
                            autoInfo.status === "FILE_COMPLETED"
                              ? "bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200"
                              : autoInfo.isEligibleForWaitingForm13
                              ? "bg-amber-50/70 dark:bg-amber-950/20 border-amber-200 ring-1 ring-amber-300"
                              : "bg-[#faf7f0]/70 dark:bg-slate-900 border-[#1d3840]/12"
                          }`}
                        >
                          <div className="flex items-center gap-1.5 font-bold text-[11px]">
                            {autoInfo.status === "FILE_COMPLETED" ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : autoInfo.isEligibleForWaitingForm13 ? (
                              <Clock className="w-3.5 h-3.5 text-amber-600" />
                            ) : (
                              <AlertCircle className="w-3.5 h-3.5 text-muted-foreground" />
                            )}
                            <span
                              className={
                                autoInfo.status === "FILE_COMPLETED"
                                  ? "text-emerald-800 dark:text-emerald-300"
                                  : autoInfo.isEligibleForWaitingForm13
                                  ? "text-amber-800 dark:text-amber-300"
                                  : "text-muted-foreground"
                              }
                            >
                              3. Statutory Form 13 PDF
                            </span>
                          </div>
                          <p className="text-[10px] text-muted-foreground pl-5 mt-0.5">
                            {autoInfo.status === "FILE_COMPLETED"
                              ? "Form 13 uploaded • File Completed"
                              : autoInfo.isEligibleForWaitingForm13
                              ? "Prerequisites met • Waiting Form 13"
                              : "Pending prerequisites completion"}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl border bg-card space-y-3 shadow-xs">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-2.5">
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center gap-1.5">
                            <Activity className="w-4 h-4 text-rose-600" />
                            Required Clinical Tests &amp; Insurance Policies (4 Key Documents)
                          </h4>
                          <p className="text-[11px] text-muted-foreground mt-0.5">
                            Upload Viral Markers, Blood Test Report, Life Insurance Policy (ART Rule 13), and Health Insurance Policy.
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            onOpenEditLabReports(selectedReg);
                            onOpenChange(false);
                          }}
                          className="h-7 text-xs text-rose-600 border-rose-200 hover:bg-rose-50 rounded-lg gap-1"
                        >
                          <Upload className="w-3 h-3" /> Bulk Document Manager
                        </Button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {managementDocs.map((item, idx) => {
                          const hasDoc = !!item.doc?.url;
                          const Icon = item.icon;
                          return (
                            <div
                              key={idx}
                              className={`p-3 rounded-xl border flex flex-col justify-between transition-all ${
                                hasDoc
                                  ? "bg-emerald-50/40 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-800"
                                  : "bg-amber-50/40 border-amber-200 dark:bg-amber-950/20 dark:border-amber-800 border-dashed"
                              }`}
                            >
                              <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-bold text-foreground flex items-center gap-1.5 truncate">
                                    <Icon className={`w-3.5 h-3.5 ${item.color} shrink-0`} />
                                    <span className="truncate">{item.label}</span>
                                  </span>
                                  <span
                                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase ${
                                      hasDoc
                                        ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                                        : "bg-amber-100 text-amber-800 border border-amber-200"
                                    }`}
                                  >
                                    {hasDoc ? "Uploaded ✓" : "Missing ✗"}
                                  </span>
                                </div>

                                {hasDoc ? (
                                  <div className="flex items-center justify-between pt-1">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onViewDoc(
                                          item.label,
                                          item.doc.url,
                                          item.doc.fileName || `${item.key}.pdf`,
                                          selectedReg
                                        )
                                      }
                                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 hover:underline cursor-pointer"
                                    >
                                      <Eye className="w-3 h-3" /> View Uploaded Report
                                    </button>
                                    {item.doc.fileName && (
                                      <span className="text-[10px] text-muted-foreground font-mono truncate max-w-[120px]">
                                        {item.doc.fileName}
                                      </span>
                                    )}
                                  </div>
                                ) : (
                                  <p className="text-[11px] text-muted-foreground italic">
                                    Document has not been uploaded yet.
                                  </p>
                                )}
                              </div>

                              <div className="pt-2 mt-2 border-t border-border/50">
                                <FileUploadField
                                  label={hasDoc ? "Replace Document" : "Upload Document"}
                                  value={(item.doc as any) || undefined}
                                  folder="labReports"
                                  accept=".pdf,.png,.jpg,.jpeg,.webp"
                                  onChange={(fileRef: any) => onManagementDocUpload(item.key, fileRef)}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {(() => {
                      const viralCheck = checkViralMarkersEntered(selectedReg);
                      if (viralCheck.certificateIssued) {
                        return (
                          <div className="p-3 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                              <div>
                                <span className="font-bold text-xs text-emerald-900 dark:text-emerald-200">
                                  Certificate (Rule 10) Officially Issued
                                </span>
                                <p className="text-[10px] text-emerald-700 dark:text-emerald-300">
                                  Verified screening negative for HIV, HBV, HCV, and VDRL (Syphilis) under ART Rules, 2022.
                                </p>
                              </div>
                            </div>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={onOpenPrintModal}
                              className="h-7 text-xs border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 rounded-lg gap-1 font-semibold shrink-0"
                            >
                              <Printer className="w-3.5 h-3.5" /> Print Certificate
                            </Button>
                          </div>
                        );
                      }

                      return (
                        <div className="p-3 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/40 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                            <div>
                              <span className="font-bold text-xs text-amber-900 dark:text-amber-200">
                                Certificate (Rule 10) Ready to Issue
                              </span>
                              <p className="text-[10px] text-amber-800 dark:text-amber-300">
                                Click Issue Certificate to enable Rule 10 certification for printing.
                              </p>
                            </div>
                          </div>
                          <Button
                            size="sm"
                            onClick={async () => {
                              try {
                                const regId = selectedReg.registrationId || selectedReg._id;
                                await patchAdminRegistrationFieldsAction(regId, {
                                  certificateIssued: true,
                                  certificateIssuedAt: new Date(),
                                  certificateIssuedBy: "Admin",
                                });
                                const updated = {
                                  ...selectedReg,
                                  certificateIssued: true,
                                  certificateIssuedAt: new Date(),
                                };
                                setSelectedReg(updated);
                                setRegistrations((prev: any[]) =>
                                  prev.map((r) =>
                                    r.registrationId === regId ? { ...r, certificateIssued: true } : r
                                  )
                                );
                                toast.success("Certificate in term of Rule 10 issued successfully!");
                              } catch (e: any) {
                                toast.error("Failed to issue certificate: " + (e as any)?.message);
                              }
                            }}
                            className="h-7 text-xs bg-amber-600 hover:bg-amber-700 text-white rounded-lg gap-1 font-bold shadow-xs shrink-0"
                          >
                            <Check className="w-3.5 h-3.5" /> Issue Certificate (Rule 10)
                          </Button>
                        </div>
                      );
                    })()}

                    <div className="p-4 rounded-2xl border bg-card space-y-3 shadow-xs">
                      <div className="flex items-center justify-between border-b pb-2">
                        <div className="flex items-center gap-2">
                          <CreditCard className="w-4 h-4 text-emerald-600" />
                          <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
                            Donor Compensation &amp; Payout Tracking
                          </h4>
                        </div>

                        <div className="flex items-center gap-2">
                          {isRegistry ? (
                            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-800 border border-teal-200">
                              🏛️ Registry (No Payout)
                            </span>
                          ) : dealInfo.isPaid ? (
                            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" /> PAID IN FULL
                            </span>
                          ) : (
                            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200 flex items-center gap-1">
                              <Clock className="w-3 h-3 text-amber-600" /> PENDING PAYOUT
                            </span>
                          )}

                          {!isRegistry && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onOpenPaymentModal(selectedReg)}
                              className="h-7 text-xs text-emerald-700 border-emerald-200 hover:bg-emerald-50 rounded-lg gap-1"
                            >
                              <CreditCard className="w-3 h-3" />{" "}
                              {dealInfo.isPaid ? "Edit Payout" : "Record Payment"}
                            </Button>
                          )}
                        </div>
                      </div>

                      {isRegistry ? (
                        <div className="p-3 bg-teal-50/60 dark:bg-teal-950/20 rounded-xl border border-teal-200 text-xs text-teal-800 dark:text-teal-300">
                          This donor is assigned under the <strong>Registry Tier</strong> (Direct ART Bank Registry Allocation). No donor deal or compensation payout applies.
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                          <div className="p-3 rounded-xl bg-background border space-y-1">
                            <span className="text-[10px] text-muted-foreground uppercase font-semibold">
                              Compensation Deal
                            </span>
                            <div className="font-bold text-emerald-600 font-mono text-base">
                              ₹{dealInfo.amount.toLocaleString()}
                            </div>
                            <div className="text-[10px] text-muted-foreground capitalize">
                              {dealInfo.category} Tier • {dealInfo.terms || "Full on retrieval"}
                            </div>
                          </div>

                          <div className="p-3 rounded-xl bg-background border space-y-1">
                            <span className="text-[10px] text-muted-foreground uppercase font-semibold">
                              Payment Status
                            </span>
                            <div className="font-bold text-foreground text-sm">
                              {dealInfo.isPaid ? "Payment Completed" : "Payment Pending"}
                            </div>
                            {dealInfo.isPaid && (
                              <div className="text-[10px] text-muted-foreground space-y-0.5 pt-0.5">
                                <div>
                                  Ref:{" "}
                                  <span className="font-mono text-foreground font-semibold">
                                    {dealInfo.paymentReference || "—"}
                                  </span>
                                </div>
                                <div>
                                  Date:{" "}
                                  <span className="font-semibold text-foreground">
                                    {formatDisplayDate(dealInfo.paidAt) || "Recorded"}
                                  </span>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="p-4 rounded-2xl border bg-card space-y-3 shadow-xs">
                      <div className="flex items-center justify-between border-b pb-2">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-teal-600" />
                          <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
                            Oocyte Retrieval &amp; Pickup Date
                          </h4>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onOpenPickupModal(selectedReg)}
                          className="h-7 text-xs text-teal-700 border-teal-200 hover:bg-teal-50 rounded-lg gap-1"
                        >
                          <Calendar className="w-3 h-3" />{" "}
                          {selectedReg.pickupDate ? "Change Pickup Date" : "Set Pickup Date"}
                        </Button>
                      </div>

                      <div
                        className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
                          selectedReg.pickupDate
                            ? "bg-rose-50/60 dark:bg-rose-950/20 border-rose-200"
                            : "bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 border-dashed"
                        }`}
                      >
                        <div className="space-y-1">
                          <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">
                            Scheduled Oocyte Pickup Date
                          </span>
                          <div
                            className={`text-base font-bold font-mono ${
                              selectedReg.pickupDate
                                ? "text-rose-600 dark:text-rose-400"
                                : "text-amber-700 dark:text-amber-400"
                            }`}
                          >
                            {formatDisplayDate(selectedReg.pickupDate) ||
                              "Date Not Set — Click button to schedule"}
                          </div>
                          <p className="text-[11px] text-muted-foreground">
                            {selectedReg.pickupDate
                              ? "Oocyte pickup date is confirmed and recorded for clinical retrieval."
                              : "Mandatory step: Oocyte pickup date must be entered before the statutory Form 13 PDF can be uploaded."}
                          </p>
                        </div>

                        <Button
                          size="sm"
                          onClick={() => onOpenPickupModal(selectedReg)}
                          className={`rounded-xl text-xs font-semibold h-8 gap-1.5 shrink-0 ${
                            selectedReg.pickupDate
                              ? "bg-rose-600 hover:bg-rose-700 text-white"
                              : "bg-teal-600 hover:bg-teal-700 text-white"
                          }`}
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          {selectedReg.pickupDate ? "Modify Date" : "Enter Pickup Date"}
                        </Button>
                      </div>
                    </div>

                    <div
                      className={`p-4 rounded-2xl border space-y-3 shadow-xs ${
                        form13Info.isUploaded
                          ? "bg-emerald-50/50 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-800"
                          : "bg-rose-50/50 border-rose-200 dark:bg-rose-950/20 dark:border-rose-800"
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-2">
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center gap-1.5">
                            <FileCheck2 className="w-4 h-4 text-teal-600" />
                            Statutory Form 13 Clearance (Indian ART Act Compliance)
                          </h4>
                          <p className="text-[11px] text-muted-foreground mt-0.5">
                            Form 13 is the mandatory Consent &amp; Fitness Certificate issued by the registered ART Clinic.
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          {form13Info.isUploaded ? (
                            <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Form 13 Uploaded ✓
                            </span>
                          ) : (
                            <span className="text-xs font-bold px-3 py-1 rounded-full bg-rose-100 text-rose-800 border border-rose-200 flex items-center gap-1">
                              <AlertCircle className="w-3.5 h-3.5 text-rose-600" /> Form 13 Required
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs pt-1">
                        <div>
                          {form13Info.isUploaded ? (
                            <div className="text-emerald-800 dark:text-emerald-300 font-semibold flex items-center gap-2">
                              <span>
                                File Name: <strong>{form13Info.name}</strong>
                              </span>
                              {form13Info.uploadedAt && (
                                <span className="text-[10px] text-muted-foreground">
                                  ({new Date(form13Info.uploadedAt).toLocaleDateString()})
                                </span>
                              )}
                            </div>
                          ) : (
                            <div className="text-[#41595f] dark:text-[#536c72]">
                              Upload the signed Form 13 PDF from the clinic to complete this file and move to Completed Files.
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {form13Info.isUploaded ? (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  onViewDoc(
                                    "Form 13 Statutory PDF",
                                    form13Info.url!,
                                    form13Info.name,
                                    selectedReg
                                  )
                                }
                                className="h-8 rounded-xl text-xs font-semibold text-teal-800 hover:bg-teal-50 border-teal-200 gap-1.5 shadow-xs"
                              >
                                <Eye className="w-3.5 h-3.5" /> View Form 13
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => onPrintForm13(selectedReg)}
                                className="h-8 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white gap-1.5 shadow-xs"
                              >
                                <Printer className="w-3.5 h-3.5" /> Print Form 13 PDF
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => onOpenForm13Modal(selectedReg)}
                                className="h-8 rounded-xl text-xs text-[#1d3840] hover:bg-[#faf7f0]/70"
                              >
                                Replace PDF
                              </Button>
                            </>
                          ) : (
                            (() => {
                              const hasViralMarker = !!(
                                selectedReg.labReports?.viralMarkersReport?.url ||
                                (Array.isArray(selectedReg.labReports?.viralMarkers)
                                  ? selectedReg.labReports?.viralMarkers[0]?.url
                                  : selectedReg.labReports?.viralMarkers?.url)
                              );
                              const hasBloodReport = !!selectedReg.labReports?.bloodReport?.url;
                              const hasInsurance = !!(
                                selectedReg.labReports?.insurance?.url ||
                                selectedReg.documents?.insurance?.url ||
                                selectedReg.labReports?.lifeInsurance?.url
                              );
                              const hasHealthInsurance =
                                !!selectedReg.labReports?.healthInsurance?.url;
                              const hasPickup = !!selectedReg.pickupDate;
                              const canUploadForm13 =
                                hasViralMarker &&
                                hasBloodReport &&
                                hasInsurance &&
                                hasHealthInsurance &&
                                hasPickup;

                              if (!canUploadForm13) {
                                return (
                                  <div className="space-y-3 w-full">
                                    <div className="p-3 rounded-xl border-2 border-dashed border-amber-300 dark:border-amber-700 bg-amber-50/50 dark:bg-amber-950/20 space-y-2">
                                      <div className="flex items-center gap-2">
                                        <Lock className="w-4 h-4 text-amber-600 shrink-0" />
                                        <p className="text-xs font-bold text-amber-900 dark:text-amber-200">
                                          Form 13 Upload Locked
                                        </p>
                                      </div>
                                      <p className="text-[11px] text-amber-700 dark:text-amber-400">
                                        Complete all 4 required files &amp; pickup date before uploading Form 13:
                                      </p>
                                      <div className="space-y-1">
                                        {[
                                          { ok: hasViralMarker, text: "Step 1 — Viral Markers Report (HIV, HBsAg, HCV, VDRL)" },
                                          { ok: hasBloodReport, text: "Step 2 — Blood Test Report" },
                                          { ok: hasInsurance, text: "Step 3 — Life / Medical Insurance Policy (Rule 13)" },
                                          { ok: hasHealthInsurance, text: "Step 4 — Health Insurance Policy (Mandatory)" },
                                          { ok: hasPickup, text: "Step 5 — Pickup Date (via Schedule dates)" },
                                        ].map((st, idx) => (
                                          <div
                                            key={idx}
                                            className={`flex items-center gap-2 text-[11px] font-semibold ${
                                              st.ok
                                                ? "text-emerald-700 dark:text-emerald-400"
                                                : "text-amber-800 dark:text-amber-300"
                                            }`}
                                          >
                                            {st.ok ? (
                                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                            ) : (
                                              <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                                            )}
                                            {st.text}
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  </div>
                                );
                              }

                              return (
                                <Button
                                  size="sm"
                                  onClick={() => onOpenForm13Modal(selectedReg)}
                                  className="h-8 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white gap-1.5 shadow-xs"
                                >
                                  <Upload className="w-3.5 h-3.5" /> Upload Form 13 PDF
                                </Button>
                              );
                            })()
                          )}
                        </div>
                      </div>
                    </div>

                    <div
                      className={`p-4 rounded-2xl border space-y-3 shadow-xs ${
                        form14Info.isUploaded
                          ? "bg-emerald-50/50 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-800"
                          : "bg-amber-50/50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-800"
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-2">
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center gap-1.5">
                            <FileCheck2 className="w-4 h-4 text-indigo-600" />
                            Statutory Form 14 Certificate (Screening &amp; Clearance)
                          </h4>
                          <p className="text-[11px] text-muted-foreground mt-0.5">
                            Form 14 is the statutory Certificate &amp; Screening document under the ART Regulations.
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          {form14Info.isUploaded ? (
                            <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Form 14 Uploaded ✓
                            </span>
                          ) : (
                            <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-200 flex items-center gap-1">
                              <AlertCircle className="w-3.5 h-3.5 text-amber-600" /> Form 14 Pending
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs pt-1">
                        <div>
                          {form14Info.isUploaded ? (
                            <div className="text-emerald-800 dark:text-emerald-300 font-semibold flex items-center gap-2">
                              <span>
                                File Name: <strong>{form14Info.name}</strong>
                              </span>
                              {form14Info.uploadedAt && (
                                <span className="text-[10px] text-muted-foreground">
                                  ({new Date(form14Info.uploadedAt).toLocaleDateString()})
                                </span>
                              )}
                            </div>
                          ) : (
                            <div className="text-[#41595f] dark:text-[#536c72]">
                              Upload the signed Form 14 screening certificate from the clinic.
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {form14Info.isUploaded ? (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  onViewDoc(
                                    "Form 14 Statutory PDF",
                                    form14Info.url!,
                                    form14Info.name,
                                    selectedReg
                                  )
                                }
                                className="h-8 rounded-xl text-xs font-semibold text-indigo-800 hover:bg-indigo-50 border-indigo-200 gap-1.5 shadow-xs"
                              >
                                <Eye className="w-3.5 h-3.5" /> View Form 14
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => onPrintForm14(selectedReg)}
                                className="h-8 rounded-xl text-xs font-bold bg-[#1d3840] hover:bg-[#162d34] text-white gap-1.5 shadow-xs"
                              >
                                <Printer className="w-3.5 h-3.5" /> Print Form 14 PDF
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => onOpenForm14Modal(selectedReg)}
                                className="h-8 rounded-xl text-xs text-[#1d3840] hover:bg-[#faf7f0]/70"
                              >
                                Replace PDF
                              </Button>
                            </>
                          ) : (
                            (() => {
                              const hasViralMarker = !!(
                                selectedReg.labReports?.viralMarkersReport?.url ||
                                (Array.isArray(selectedReg.labReports?.viralMarkers)
                                  ? selectedReg.labReports?.viralMarkers[0]?.url
                                  : selectedReg.labReports?.viralMarkers?.url)
                              );
                              const hasBloodReport = !!selectedReg.labReports?.bloodReport?.url;
                              const hasInsurance = !!(
                                selectedReg.labReports?.insurance?.url ||
                                selectedReg.documents?.insurance?.url ||
                                selectedReg.labReports?.lifeInsurance?.url
                              );
                              const hasHealthInsurance =
                                !!selectedReg.labReports?.healthInsurance?.url;
                              const hasPickup = !!selectedReg.pickupDate;
                              const canUploadForm14 =
                                hasViralMarker &&
                                hasBloodReport &&
                                hasInsurance &&
                                hasHealthInsurance &&
                                hasPickup;

                              if (!canUploadForm14) {
                                return (
                                  <div className="space-y-3 w-full">
                                    <div className="p-3 rounded-xl border-2 border-dashed border-amber-300 dark:border-amber-700 bg-amber-50/50 dark:bg-amber-950/20 space-y-2">
                                      <div className="flex items-center gap-2">
                                        <Lock className="w-4 h-4 text-amber-600 shrink-0" />
                                        <p className="text-xs font-bold text-amber-900 dark:text-amber-200">
                                          Form 14 Upload Locked
                                        </p>
                                      </div>
                                      <p className="text-[11px] text-amber-700 dark:text-amber-400">
                                        Complete all 4 required files &amp; pickup date before uploading Form 14:
                                      </p>
                                    </div>
                                  </div>
                                );
                              }

                              return (
                                <Button
                                  size="sm"
                                  onClick={() => onOpenForm14Modal(selectedReg)}
                                  className="h-8 rounded-xl text-xs font-bold bg-[#1d3840] hover:bg-[#162d34] text-white gap-1.5 shadow-xs"
                                >
                                  <Upload className="w-3.5 h-3.5" /> Upload Form 14 PDF
                                </Button>
                              );
                            })()
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {detailTab === "info" && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-muted/40 p-4 rounded-2xl border text-xs">
                      <div>
                        <span className="text-muted-foreground block text-[10px]">Full Name:</span>{" "}
                        <span className="font-bold text-foreground text-sm">
                          {selectedReg.personalInfo?.fullName}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-[10px]">Husband Name:</span>
                        <span className="font-bold text-foreground">
                          {selectedReg.personalInfo?.husbandName ||
                            selectedReg.personalInfo?.spouseName ||
                            "—"}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-[10px]">Blood Group:</span>{" "}
                        <span className="font-bold text-rose-600">
                          {selectedReg.personalInfo?.bloodGroup || "—"}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-[10px]">Age / Gender:</span>{" "}
                        <span className="font-semibold">
                          {selectedReg.personalInfo?.age} Yrs / Female
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-[10px]">Aadhaar:</span>{" "}
                        <span className="font-mono">
                          {selectedReg.personalInfo?.aadhaarNumber || "—"}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-[10px]">PAN:</span>{" "}
                        <span className="font-mono">
                          {selectedReg.personalInfo?.panNumber || "—"}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-[10px]">Education:</span>{" "}
                        <span>{selectedReg.personalInfo?.education || "—"}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-[10px]">Occupation:</span>{" "}
                        <span>{selectedReg.personalInfo?.occupation || "—"}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div className="p-3.5 rounded-xl border bg-background space-y-1.5">
                        <div className="font-bold text-foreground uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-blue-600" /> Contact Details
                        </div>
                        <div>
                          <span className="text-muted-foreground">Mobile:</span>{" "}
                          <span className="font-mono font-semibold">
                            {selectedReg.contactInfo?.mobileNumber || "—"}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Email:</span>{" "}
                          <span>{selectedReg.contactInfo?.emailAddress || "—"}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Emergency Contact:</span>{" "}
                          {selectedReg.emergencyContact?.contactPersonName} (
                          {selectedReg.emergencyContact?.relationship || "Husband"})
                        </div>
                      </div>

                      <div className="p-3.5 rounded-xl border bg-background space-y-1.5">
                        <div className="font-bold text-foreground uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-teal-600" /> Residential Address
                        </div>
                        <div>{selectedReg.contactInfo?.currentAddress || "—"}</div>
                        <div className="text-muted-foreground">
                          {selectedReg.contactInfo?.city}, {selectedReg.contactInfo?.state} -{" "}
                          {selectedReg.contactInfo?.pincode}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {detailTab === "medical" && (
                  <div className="space-y-4">
                    <div className="bg-muted/40 p-4 rounded-2xl border grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div className="space-y-1">
                        <div className="font-bold text-muted-foreground">Allergies:</div>
                        <div className="font-semibold text-foreground">
                          {selectedReg.medicalInfo?.allergies || "None declared"}
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="font-bold text-muted-foreground">Current Medications:</div>
                        <div className="font-semibold text-foreground">
                          {selectedReg.medicalInfo?.currentMedications || "None declared"}
                        </div>
                      </div>
                      <div className="space-y-1 sm:col-span-2 border-t pt-2">
                        <div className="font-bold text-muted-foreground">
                          Clinical History &amp; Notes:
                        </div>
                        <div className="italic text-foreground">
                          {selectedReg.medicalInfo?.medicalHistory ||
                            "No additional medical history notes."}
                        </div>
                      </div>
                      <div className="space-y-1 sm:col-span-2 border-t pt-2 grid grid-cols-2 gap-2">
                        <div>
                          <span className="font-bold text-muted-foreground">Diabetes:</span>{" "}
                          {selectedReg.medicalInfo?.diabetes || "No"}
                        </div>
                        <div>
                          <span className="font-bold text-muted-foreground">Hypertension:</span>{" "}
                          {selectedReg.medicalInfo?.hypertension || "No"}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {detailTab === "history" && (
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {!selectedReg.assignmentHistory ||
                    selectedReg.assignmentHistory.length === 0 ? (
                      <div className="text-center py-6 text-muted-foreground text-xs">
                        No hospital reassignment logs registered for this donor.
                      </div>
                    ) : (
                      <div className="divide-y border rounded-xl">
                        {selectedReg.assignmentHistory.map((item: any, idx: number) => {
                          const oldH =
                            hospitals.find((h) => h._id === item.oldHospital)?.name || "Unassigned";
                          const newH =
                            hospitals.find((h) => h._id === item.newHospital)?.name || "Unassigned";
                          return (
                            <div key={idx} className="p-3 space-y-1 text-xs">
                              <div className="flex justify-between items-center">
                                <div className="font-semibold text-foreground">
                                  Moved from <span className="font-bold">{oldH}</span> →{" "}
                                  <span className="font-bold text-teal-600">{newH}</span>
                                </div>
                                <div className="text-muted-foreground text-[10px] font-mono">
                                  {new Date(item.assignedAt).toLocaleString()}
                                </div>
                              </div>
                              <div className="text-[10px] text-muted-foreground">
                                Assigned by: <span className="font-semibold">{item.assignedBy}</span>{" "}
                                | Reason:{" "}
                                <span className="italic">&quot;{item.reason || "—"}&quot;</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {detailTab === "audits" && (
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {auditsLoading ? (
                      <div className="text-center py-6 text-muted-foreground text-xs">
                        Loading audit trail...
                      </div>
                    ) : auditLogs.length === 0 ? (
                      <div className="text-center py-6 text-muted-foreground text-xs">
                        No audit records registered for this record.
                      </div>
                    ) : (
                      <div className="divide-y border rounded-xl">
                        {auditLogs.map((log: any) => (
                          <div key={log._id} className="p-3 flex justify-between items-center text-[10px]">
                            <div className="space-y-1">
                              <div className="font-semibold text-foreground">
                                {log.action}{" "}
                                <span className="text-[9px] text-muted-foreground font-normal">
                                  (IP: {log.ipAddress})
                                </span>
                              </div>
                              {log.details && (
                                <div className="text-muted-foreground text-[9px]">
                                  Details: {log.details}
                                </div>
                              )}
                              <div className="text-muted-foreground text-[9px]">
                                Performed by: {log.performedBy}
                              </div>
                            </div>
                            <div className="text-muted-foreground font-mono text-right shrink-0 ml-3">
                              {new Date(log.createdAt).toLocaleString()}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })()}
      </DialogContent>
    </Dialog>
  );
}
