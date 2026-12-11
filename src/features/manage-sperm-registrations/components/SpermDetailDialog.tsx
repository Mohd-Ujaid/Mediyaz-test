"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Activity,
  AlertCircle,
  Award,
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
  FileText,
  FlaskConical,
  GitBranch,
  History,
  MapPin,
  Phone,
  Printer,
  Stethoscope,
  Upload,
} from "lucide-react";
import { computeSpermDonorManagementStatus } from "@/features/donor-registration/utils/sperm-donor-status";
import {
  formatDisplayDate,
  getForm13Info,
  getForm14Info,
  getSpermDonorDealInfo,
} from "../utils";

interface SpermDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedReg: any | null;
  detailTab: "management" | "info" | "medical" | "history" | "audits";
  setDetailTab: (tab: "management" | "info" | "medical" | "history" | "audits") => void;
  hospitals: any[];
  auditsLoading: boolean;
  auditLogs: any[];
  onOpenPrintModal: () => void;
  onOpenEdit: (reg: any) => void;
  onOpenPaymentModal: (reg: any) => void;
  onOpenPickupModal: (reg: any) => void;
  onOpenForm13Modal: (reg: any) => void;
  onPrintForm13: (reg: any) => void;
  onOpenForm14Modal: (reg: any) => void;
  onPrintForm14: (reg: any) => void;
  onViewDoc: (title: string, url: string | null, name?: string, reg?: any) => void;
}

export default function SpermDetailDialog({
  open,
  onOpenChange,
  selectedReg,
  detailTab,
  setDetailTab,
  hospitals,
  auditsLoading,
  auditLogs,
  onOpenPrintModal,
  onOpenEdit,
  onOpenPaymentModal,
  onOpenPickupModal,
  onOpenForm13Modal,
  onPrintForm13,
  onOpenForm14Modal,
  onPrintForm14,
  onViewDoc,
}: SpermDetailDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl rounded-3xl overflow-y-auto max-h-[88vh] border shadow-2xl p-6 sm:p-8">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-2xl bg-teal-50 dark:bg-teal-950/50 text-teal-600 border border-teal-100">
              <BookmarkCheck className="w-5 h-5 text-teal-600" />
            </div>
            <div>
              <DialogTitle className="text-lg font-bold text-foreground">
                Sperm Donor Clinical Management File
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                Manage semen analysis report, viral screening tests, Rule 13 insurance, donor compensation payouts, and statutory Form 13 clearance.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {selectedReg &&
          (() => {
            const autoInfo = computeSpermDonorManagementStatus(selectedReg);
            const form13Info = getForm13Info(selectedReg);
            const form14Info = getForm14Info(selectedReg);
            const dealInfo = getSpermDonorDealInfo(selectedReg);
            const isRegistry =
              selectedReg.hospitalDealType === "registry" ||
              selectedReg.clinicDeal?.donorCategory === "registry" ||
              dealInfo.category === "registry";

            return (
              <div className="space-y-5 py-2">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-muted/30 p-4 rounded-2xl border justify-between">
                  <div className="flex items-center gap-3.5">
                    {selectedReg.documents?.passportPhoto?.url ? (
                      <img
                        alt="Donor Photo"
                        src={selectedReg.documents.passportPhoto.url}
                        className="w-14 h-14 rounded-2xl object-cover border-2 border-teal-500 shadow-sm"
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
                        <span className="text-xs px-2 py-0.5 rounded-full bg-teal-100 text-teal-700 font-bold border border-teal-200">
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
                      <p className="text-xs text-muted-foreground mt-0.5">
                        ID:{" "}
                        <span className="font-mono font-bold text-foreground">
                          {selectedReg.registrationId}
                        </span>
                        {selectedReg.donorId && (
                          <>
                            {" "}
                            • Donor ID:{" "}
                            <span className="font-mono font-bold text-teal-600">
                              {selectedReg.donorId}
                            </span>
                          </>
                        )}{" "}
                        • Hospital:{" "}
                        <span className="font-semibold text-foreground">
                          {selectedReg.assignedHospital?.name || "Unassigned"}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end flex-wrap">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={onOpenPrintModal}
                      className="rounded-xl text-xs gap-1.5 h-8 border-teal-200 text-teal-700 hover:bg-teal-50"
                    >
                      <Printer className="w-3.5 h-3.5" /> Print Dossier
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => {
                        onOpenChange(false);
                        onOpenEdit(selectedReg);
                      }}
                      className="rounded-xl text-xs gap-1.5 h-8 bg-teal-600 hover:bg-teal-700 text-white"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit Profile
                    </Button>
                  </div>
                </div>

                <div className="flex border-b text-xs font-semibold overflow-x-auto gap-1">
                  {[
                    { id: "management" as const, label: "Clinical Management Hub", icon: BookmarkCheck },
                    { id: "info" as const, label: "Donor Profile", icon: FileText },
                    { id: "medical" as const, label: "Medical Details", icon: Activity },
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
                            ? "border-teal-600 text-teal-600 font-bold"
                            : "border-transparent text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" /> {tab.label}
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
                            Status automatically transitions based on semen report, viral tests, compensation payout, sample collection date, and Form 13.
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
                            <Check className="w-3.5 h-3.5 text-emerald-600" /> 1. Registration &amp; KYC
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
                              2. Hospital &amp; Schedule Dates
                            </span>
                          </div>
                          <p className="text-[10px] text-muted-foreground pl-5 mt-0.5">
                            {autoInfo.isEligibleForWaitingForm13
                              ? "Hospital assigned & collection date set ✓"
                              : "Assign hospital, supply & sample pickup date"}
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
                            {autoInfo.hasForm13
                              ? "Form 13 uploaded & file completed ✓"
                              : "Form 13 statutory PDF required to finalize"}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl border bg-card space-y-3 shadow-xs">
                      <div className="flex items-center justify-between border-b pb-2">
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center gap-1.5">
                            <FlaskConical className="w-4 h-4 text-teal-600" />
                            Verified Sperm Profile Analytics &amp; Cryo Storage Coordinates
                          </h4>
                          <p className="text-[11px] text-muted-foreground mt-0.5">
                            Laboratory semen parameters and cryo coordinates recorded and verified during donor registration.
                          </p>
                        </div>

                        {selectedReg.certificateIssued && (
                          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-200 flex items-center gap-1">
                            <Award className="w-3 h-3 text-purple-600" /> Rule 10 Issued
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
                        <div className="p-3 bg-muted/30 rounded-xl border space-y-1">
                          <span className="text-[10px] text-muted-foreground uppercase font-semibold">
                            Motility Range
                          </span>
                          <div className="font-bold text-foreground text-sm">
                            {selectedReg.semenAnalysisDetails?.motility ||
                              selectedReg.donorInfo?.semenAnalysis ||
                              "—"}
                          </div>
                        </div>

                        <div className="p-3 bg-muted/30 rounded-xl border space-y-1">
                          <span className="text-[10px] text-muted-foreground uppercase font-semibold">
                            Each Vial Contains
                          </span>
                          <div className="font-bold text-teal-700 dark:text-teal-400 text-sm">
                            {selectedReg.semenAnalysisDetails?.eachVialContains || "—"}
                          </div>
                        </div>

                        <div className="p-3 bg-muted/30 rounded-xl border space-y-1">
                          <span className="text-[10px] text-muted-foreground uppercase font-semibold">
                            Total Vials Cryopreserved
                          </span>
                          <div className="font-bold text-foreground text-sm">
                            {selectedReg.semenAnalysisDetails?.totalVials
                              ? `${selectedReg.semenAnalysisDetails.totalVials} Vials`
                              : "—"}
                          </div>
                        </div>

                        <div className="p-3 bg-muted/30 rounded-xl border space-y-1">
                          <span className="text-[10px] text-muted-foreground uppercase font-semibold">
                            Sample Volume
                          </span>
                          <div className="font-bold text-foreground text-sm">
                            {selectedReg.semenAnalysisDetails?.volume || "—"}
                          </div>
                        </div>

                        <div className="p-3 bg-muted/30 rounded-xl border space-y-1">
                          <span className="text-[10px] text-muted-foreground uppercase font-semibold">
                            Container / Tank No.
                          </span>
                          <div className="font-mono font-bold text-foreground text-sm">
                            {selectedReg.storageDetails?.containerNo || "—"}
                          </div>
                        </div>

                        <div className="p-3 bg-muted/30 rounded-xl border space-y-1">
                          <span className="text-[10px] text-muted-foreground uppercase font-semibold">
                            Canister &amp; Goblet
                          </span>
                          <div className="font-mono font-bold text-foreground text-sm">
                            {selectedReg.storageDetails?.canisterNo || "—"}{" "}
                            {selectedReg.storageDetails?.gobletNo &&
                              `• ${selectedReg.storageDetails.gobletNo}`}
                          </div>
                        </div>

                        <div className="p-3 bg-muted/30 rounded-xl border space-y-1 sm:col-span-2">
                          <span className="text-[10px] text-muted-foreground uppercase font-semibold">
                            Storage Facility Location
                          </span>
                          <div className="font-medium text-foreground text-xs truncate">
                            {selectedReg.storageDetails?.storageLocation || "ART Lab Cryo Bank"}
                          </div>
                        </div>
                      </div>

                      {(selectedReg.labReports?.viralMarkersReport?.url ||
                        selectedReg.labReports?.bloodReport?.url) && (
                        <div className="pt-2 border-t flex items-center gap-3 text-xs">
                          <span className="text-[10px] text-muted-foreground font-semibold">
                            Registration Reports:
                          </span>
                          {selectedReg.labReports?.viralMarkersReport?.url && (
                            <button
                              type="button"
                              onClick={() =>
                                onViewDoc(
                                  "Viral Markers Screening",
                                  selectedReg.labReports.viralMarkersReport.url,
                                  "viral-markers.pdf",
                                  selectedReg
                                )
                              }
                              className="text-teal-600 hover:underline flex items-center gap-1 font-semibold"
                            >
                              <Eye className="w-3 h-3" /> Viral Markers PDF
                            </button>
                          )}
                          {selectedReg.labReports?.bloodReport?.url && (
                            <button
                              type="button"
                              onClick={() =>
                                onViewDoc(
                                  "Blood Profile & CBC",
                                  selectedReg.labReports.bloodReport.url,
                                  "blood-report.pdf",
                                  selectedReg
                                )
                              }
                              className="text-rose-600 hover:underline flex items-center gap-1 font-semibold"
                            >
                              <Eye className="w-3 h-3" /> Blood Test PDF
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="p-4 rounded-2xl border bg-card space-y-3 shadow-xs">
                      <div className="flex items-center justify-between border-b pb-2">
                        <div className="flex items-center gap-2">
                          <Building2 className="w-4 h-4 text-teal-600" />
                          <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
                            Affiliate Partner Clinic / Hospital Assignment
                          </h4>
                        </div>
                      </div>

                      {selectedReg.assignedHospital ? (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                          <div className="p-3 rounded-xl bg-background border space-y-1">
                            <span className="text-[10px] text-muted-foreground uppercase font-semibold">
                              Assigned Hospital
                            </span>
                            <div className="font-bold text-foreground text-sm">
                              {selectedReg.assignedHospital.name}
                            </div>
                            {selectedReg.assignedBranch && (
                              <div className="text-[11px] font-semibold text-teal-700 dark:text-teal-300 flex items-center gap-1">
                                <GitBranch className="w-3 h-3 text-teal-600" />
                                <span>{selectedReg.assignedBranch}</span>
                              </div>
                            )}
                            {selectedReg.assignedDoctor && (
                              <div className="text-[11px] font-medium text-purple-700 dark:text-purple-300 flex items-center gap-1">
                                <Stethoscope className="w-3 h-3 text-purple-600" />
                                <span>
                                  Dr. {selectedReg.assignedDoctor.replace(/^Dr\.?\s*/i, "")}
                                </span>
                              </div>
                            )}
                            <div className="text-[10px] text-muted-foreground">
                              {selectedReg.assignedHospital.city},{" "}
                              {selectedReg.assignedHospital.state}
                            </div>
                          </div>

                          <div className="p-3 rounded-xl bg-background border space-y-1">
                            <span className="text-[10px] text-muted-foreground uppercase font-semibold">
                              Contact &amp; Code
                            </span>
                            <div className="font-mono font-semibold text-foreground text-xs">
                              {selectedReg.assignedHospital.hospitalCode ||
                                selectedReg.assignedHospital.phone ||
                                "—"}
                            </div>
                            <div className="text-[10px] text-muted-foreground truncate">
                              {selectedReg.assignedHospital.email ||
                                selectedReg.assignedHospital.address ||
                                "Accredited Partner"}
                            </div>
                          </div>

                          <div className="p-3 rounded-xl bg-teal-50/50 dark:bg-teal-950/20 border border-teal-200 text-teal-800 dark:text-teal-300 space-y-1">
                            <span className="text-[10px] uppercase font-semibold text-teal-700 dark:text-teal-400">
                              Mapping Status
                            </span>
                            <div className="font-bold flex items-center gap-1.5 text-xs">
                              <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" /> Active Clinic Assignment
                            </div>
                            {selectedReg.assignedAt && (
                              <div className="text-[10px] text-muted-foreground">
                                Assigned: {new Date(selectedReg.assignedAt).toLocaleDateString()}
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="p-4 rounded-xl border border-dashed bg-muted/30 border-[#1d3840]/12 dark:border-slate-800 flex items-center gap-2 text-xs">
                          <AlertCircle className="w-4 h-4 text-[#536c72] shrink-0" />
                          <span className="text-muted-foreground font-medium">
                            No Partner Clinic assigned to this donor (hospital is assigned during registration).
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-4 rounded-2xl border bg-card space-y-3 shadow-xs">
                      <div className="flex items-center justify-between border-b pb-2">
                        <div className="flex items-center gap-2">
                          <CreditCard className="w-4 h-4 text-emerald-600" />
                          <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
                            Donor Compensation Deal &amp; Payout
                          </h4>
                        </div>
                        <div className="flex items-center gap-2">
                          {isRegistry ? (
                            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-800 border border-teal-200">
                              Registry Allocation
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

                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onOpenPaymentModal(selectedReg)}
                            className="h-7 text-xs text-emerald-700 border-emerald-200 hover:bg-emerald-50 rounded-lg gap-1 cursor-pointer"
                          >
                            <CreditCard className="w-3 h-3" />{" "}
                            {dealInfo.isPaid ? "Edit Payment & Deal" : "Assign / Record Payment"}
                          </Button>
                        </div>
                      </div>

                      {isRegistry ? (
                        <div className="p-3 bg-teal-50/60 dark:bg-teal-950/20 rounded-xl border border-teal-200 text-xs text-teal-800 dark:text-teal-300 flex items-center justify-between gap-3">
                          <div>
                            This donor is currently marked under <strong>Registry Allocation</strong> (₹0 compensation).
                          </div>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onOpenPaymentModal(selectedReg)}
                            className="h-7 text-xs text-teal-700 border-teal-300 hover:bg-teal-100 rounded-lg shrink-0 cursor-pointer"
                          >
                            Configure Deal
                          </Button>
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
                              {dealInfo.category} Tier • {dealInfo.terms || "On Sample Collection"}
                            </div>
                            {selectedReg.donorDeal?.paymentMethod && (
                              <div className="text-[10px] text-muted-foreground">
                                Method:{" "}
                                <span className="font-semibold text-foreground uppercase">
                                  {selectedReg.donorDeal.paymentMethod.replace(/_/g, " ")}
                                </span>
                              </div>
                            )}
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
                                {dealInfo.paidBy && (
                                  <div>
                                    By:{" "}
                                    <span className="font-semibold text-foreground">
                                      {dealInfo.paidBy}
                                    </span>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {selectedReg.bankDetails && (
                        <div className="p-2.5 bg-muted/30 rounded-xl border text-[11px] grid grid-cols-2 sm:grid-cols-4 gap-2">
                          <div>
                            <span className="text-[9px] text-muted-foreground block">
                              A/C Holder:
                            </span>{" "}
                            <span className="font-semibold text-foreground truncate block">
                              {selectedReg.bankDetails.accountHolderName ||
                                selectedReg.personalInfo?.fullName ||
                                "—"}
                            </span>
                          </div>
                          <div>
                            <span className="text-[9px] text-muted-foreground block">Bank:</span>{" "}
                            <span className="font-semibold text-foreground truncate block">
                              {selectedReg.bankDetails.bankName || "—"}
                            </span>
                          </div>
                          <div>
                            <span className="text-[9px] text-muted-foreground block">
                              Account No:
                            </span>{" "}
                            <span className="font-mono font-bold text-foreground truncate block">
                              {selectedReg.bankDetails.accountNumber || "—"}
                            </span>
                          </div>
                          <div>
                            <span className="text-[9px] text-muted-foreground block">
                              IFSC / UPI:
                            </span>{" "}
                            <span className="font-mono font-semibold text-foreground truncate block">
                              {selectedReg.bankDetails.ifscCode ||
                                selectedReg.bankDetails.upiId ||
                                "—"}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="p-4 rounded-2xl border bg-card space-y-3 shadow-xs">
                      <div className="flex items-center justify-between border-b pb-2">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-teal-600" />
                          <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
                            Clinical Schedule &amp; Sample Collection Date
                          </h4>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onOpenPickupModal(selectedReg)}
                          className="h-7 text-xs text-teal-700 border-teal-200 hover:bg-teal-50 rounded-lg gap-1"
                        >
                          <Calendar className="w-3 h-3" />{" "}
                          {selectedReg.pickupDate ? "Change Collection Date" : "Set Collection Date"}
                        </Button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                        <div className="p-3 rounded-xl bg-background border space-y-1">
                          <span className="text-[10px] text-muted-foreground uppercase font-semibold">
                            Recruitment Date
                          </span>
                          <div className="font-bold text-foreground">
                            {formatDisplayDate(selectedReg.recruitmentDate) || "—"}
                          </div>
                        </div>

                        <div className="p-3 rounded-xl bg-background border space-y-1">
                          <span className="text-[10px] text-muted-foreground uppercase font-semibold">
                            Supply Date
                          </span>
                          <div className="font-bold text-foreground">
                            {formatDisplayDate(selectedReg.supplyDate) || "—"}
                          </div>
                        </div>

                        <div
                          className={`p-3 rounded-xl border space-y-1 ${
                            selectedReg.pickupDate
                              ? "bg-teal-50/60 dark:bg-teal-950/20 border-teal-200"
                              : "bg-background border-dashed"
                          }`}
                        >
                          <span className="text-[10px] text-teal-700 dark:text-teal-400 font-bold uppercase">
                            Sample Collection Date
                          </span>
                          <div className="font-bold text-teal-700 dark:text-teal-400 text-sm">
                            {formatDisplayDate(selectedReg.pickupDate) || "Not scheduled yet"}
                          </div>
                        </div>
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
                            Form 13 is the mandatory Consent &amp; Fitness Certificate issued by the registered ART Bank.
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
                              Upload the signed Form 13 PDF to complete this sperm donor clinical file and move to Completed Files.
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
                            <Button
                              size="sm"
                              onClick={() => onOpenForm13Modal(selectedReg)}
                              className="h-8 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white gap-1.5 shadow-xs"
                            >
                              <Upload className="w-3.5 h-3.5" /> Upload Form 13 PDF
                            </Button>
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
                              Upload the signed Form 14 screening certificate to accompany this donor file.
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
                            <Button
                              size="sm"
                              onClick={() => onOpenForm14Modal(selectedReg)}
                              className="h-8 rounded-xl text-xs font-bold bg-[#1d3840] hover:bg-[#162d34] text-white gap-1.5 shadow-xs"
                            >
                              <Upload className="w-3.5 h-3.5" /> Upload Form 14 PDF
                            </Button>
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
                        <span className="text-muted-foreground block text-[10px]">
                          Father / Spouse Name:
                        </span>{" "}
                        <span className="font-bold text-foreground">
                          {selectedReg.personalInfo?.fatherName ||
                            selectedReg.personalInfo?.spouseName ||
                            "—"}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-[10px]">Blood Group:</span>{" "}
                        <span className="font-bold text-teal-600">
                          {selectedReg.personalInfo?.bloodGroup || "—"}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-[10px]">Age / Gender:</span>{" "}
                        <span className="font-semibold">
                          {selectedReg.personalInfo?.age} Yrs / Male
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
                          {selectedReg.emergencyContact?.relationship || "Relative"})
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
                        <div className="font-bold text-muted-foreground">Semen Parameters:</div>
                        <div className="font-semibold text-foreground">
                          {selectedReg.labReports?.semenAnalysisReport?.parameters
                            ? JSON.stringify(selectedReg.labReports.semenAnalysisReport.parameters)
                            : "Standard parameters attached in report PDF"}
                        </div>
                      </div>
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
