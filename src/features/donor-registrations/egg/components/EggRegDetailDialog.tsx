"use client";

import React from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FileUploadField } from "@/features/file-upload/components/FileUploadField";
import {
  AlertCircle,
  Award,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  CreditCard,
  Download,
  Edit3,
  Eye,
  FileBadge2,
  FileText,
  Loader2,
  Lock,
  Printer,
  RotateCcw,
  ShieldCheck,
  Upload,
  User,
  X,
} from "lucide-react";
import {
  downloadEggAffidavitTemplate,
  formatDisplayDate,
  getEggWorkflowStatus,
} from "../utils";

interface EggRegDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedReg: any | null;
  adminNotes: string;
  setAdminNotes: (notes: string) => void;
  actionLoading: boolean;
  onOpenPrint: (reg: any) => void;
  onOpenEdit: (reg: any) => void;
  onVerifyDocuments: (verify: boolean) => void;
  onAffidavitUpload: (fileRef: any) => void;
  onOpenDealModal: (reg: any) => void;
  onUpdateStatus: (regId: string, newStatus: string) => void;
  onPreviewMedia: (media: { url: string; title: string }) => void;
}

export function EggRegDetailDialog({
  open,
  onOpenChange,
  selectedReg,
  adminNotes,
  setAdminNotes,
  actionLoading,
  onOpenPrint,
  onOpenEdit,
  onVerifyDocuments,
  onAffidavitUpload,
  onOpenDealModal,
  onUpdateStatus,
  onPreviewMedia,
}: EggRegDetailDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl w-[98vw] sm:w-[96vw] lg:w-[95vw] xl:w-[94vw] 2xl:w-[92vw] max-w-[1600px] 2xl:max-w-[1720px] bg-background border shadow-2xl p-0 max-h-[94vh] flex flex-col overflow-hidden">
        {selectedReg &&
          (() => {
            const wf = getEggWorkflowStatus(selectedReg);
            const isDocVerified = wf.step2Complete;
            const hasAffidavit = wf.details.hasAffidavit;
            const isRegistry = wf.details.isRegistry;

            return (
              <div className="flex flex-col flex-1 overflow-hidden min-h-0">
                {/* Profile Header */}
                <div className="bg-background border-b px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4.5 flex flex-col md:flex-row items-start md:items-center gap-3 sm:gap-4 justify-between shrink-0 z-20 pr-12 sm:pr-16 select-none">
                  <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                    {selectedReg.documents?.passportPhoto?.url ? (
                      <img
                        alt="Passport Photo"
                        src={selectedReg.documents.passportPhoto.url}
                        className="w-13 h-13 sm:w-16 sm:h-16 rounded-2xl object-cover border-2 border-rose-500 shadow-md shrink-0 cursor-pointer hover:opacity-90 transition"
                        onClick={() =>
                          onPreviewMedia({
                            url: selectedReg.documents.passportPhoto.url,
                            title: "Passport Photo",
                          })
                        }
                      />
                    ) : (
                      <div className="w-13 h-13 sm:w-16 sm:h-16 rounded-2xl bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground border shrink-0">
                        No Photo
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="text-base sm:text-lg md:text-xl font-bold text-foreground truncate">
                          {selectedReg.personalInfo?.fullName}
                        </h2>
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 font-bold border border-rose-200">
                          {selectedReg.personalInfo?.bloodGroup ||
                            "Blood Group —"}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase border ${
                            selectedReg.status === "APPROVED" ||
                            selectedReg.status === "FILE_COMPLETED"
                              ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                              : selectedReg.status === "AFFIDAVIT_UPLOADED"
                                ? "bg-indigo-100 text-indigo-800 border-indigo-200"
                                : selectedReg.status === "DOCUMENTS_VERIFIED"
                                  ? "bg-sky-100 text-sky-800 border-sky-200"
                                  : "bg-teal-100 text-teal-800 border-teal-200"
                          }`}
                        >
                          Status:{" "}
                          {selectedReg.status === "SUBMITTED"
                            ? "NEW"
                            : (selectedReg.status || "NEW").replace(/_/g, " ")}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5 truncate">
                        Reg ID:{" "}
                        <span className="font-mono font-bold text-foreground">
                          {selectedReg.registrationId}
                        </span>
                        {selectedReg.donorId && (
                          <>
                            {" "}
                            • Donor ID:{" "}
                            <span className="font-mono font-bold text-rose-600">
                              {selectedReg.donorId}
                            </span>
                          </>
                        )}{" "}
                        • Gender: Female (Egg Donor) • Age:{" "}
                        {selectedReg.personalInfo?.age || "—"} Yrs
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0 w-full md:w-auto justify-start md:justify-end">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onOpenPrint(selectedReg)}
                      className="h-8 rounded-xl text-xs gap-1.5 shadow-xs border-teal-300 dark:border-teal-800 text-teal-700 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5 text-teal-600" /> Print
                      Registration &amp; Forms
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        onOpenEdit(selectedReg);
                        onOpenChange(false);
                      }}
                      className="h-8 rounded-xl text-xs gap-1.5 text-emerald-600 border-emerald-250 hover:bg-emerald-50 shadow-xs cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit Registration
                    </Button>
                  </div>
                </div>

                {/* Scrollable Body */}
                <div className="overflow-y-auto flex-1 p-4 sm:p-6 lg:p-8 space-y-5 sm:space-y-6">
                  {/* 4-Step Pipeline Workflow Stepper */}
                  <div className="p-4 rounded-2xl border bg-gradient-to-br from-slate-50 to-white dark:from-slate-900/60 dark:to-slate-900/30 space-y-3 shadow-xs">
                    <div className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-rose-600" />
                      <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
                        Egg Donor Approval Pipeline
                      </h3>
                      {wf.allComplete ? (
                        <span className="ml-auto text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Ready for
                          Management
                        </span>
                      ) : (
                        <span className="ml-auto text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-700 border border-amber-200 flex items-center gap-1">
                          <Clock className="w-3 h-3" /> Step-Gated Flow Active
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                      {[
                        {
                          num: 1,
                          label: "Registration Info",
                          sublabel: "Personal, husband & contact details",
                          done: wf.step1Complete,
                          locked: false,
                          icon: ClipboardList,
                        },
                        {
                          num: 2,
                          label: "Document Verification",
                          sublabel: wf.step2Complete
                            ? "Identity docs matched with form"
                            : "Review uploaded docs vs form",
                          done: wf.step2Complete,
                          locked: false,
                          icon: ShieldCheck,
                        },
                        {
                          num: 3,
                          label: "Affidavit Upload",
                          sublabel: wf.step3Complete
                            ? "Notarized affidavit on file"
                            : wf.step2Complete
                              ? "Download, notarize & upload"
                              : "Verify docs in Step 2 first",
                          done: wf.step3Complete,
                          locked: !wf.step2Complete,
                          icon: FileBadge2,
                        },
                        {
                          num: 4,
                          label: "Hospital & Deal",
                          sublabel: wf.step4Complete
                            ? "Hospital & deals configured"
                            : wf.step3Complete
                              ? "Registry / Normal / Profile deal"
                              : "Upload affidavit in Step 3 first",
                          done: wf.step4Complete,
                          locked: !wf.step3Complete,
                          icon: Building2,
                        },
                      ].map((step, idx) => (
                        <div
                          key={idx}
                          className={`relative p-3 rounded-xl border text-xs transition-all ${
                            step.done
                              ? "bg-emerald-50/80 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-800"
                              : step.locked
                                ? "bg-muted/30 border-dashed border-border opacity-60"
                                : "bg-amber-50/70 border-amber-200 dark:bg-amber-950/20 dark:border-amber-800 ring-1 ring-amber-300"
                          }`}
                        >
                          {step.locked && (
                            <Lock className="w-3 h-3 absolute top-2.5 right-2.5 text-muted-foreground" />
                          )}
                          <div className="flex items-center gap-1.5 mb-1">
                            <div
                              className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                                step.done
                                  ? "bg-emerald-500 text-white"
                                  : step.locked
                                    ? "bg-muted text-muted-foreground"
                                    : "bg-amber-500 text-white"
                              }`}
                            >
                              {step.done ? (
                                <Check className="w-3 h-3" />
                              ) : (
                                step.num
                              )}
                            </div>
                            <span
                              className={`font-bold text-[11px] truncate ${
                                step.done
                                  ? "text-emerald-700 dark:text-emerald-400"
                                  : step.locked
                                    ? "text-muted-foreground"
                                    : "text-amber-700 dark:text-amber-400"
                              }`}
                            >
                              {step.label}
                            </span>
                          </div>
                          <p className="text-[10px] text-muted-foreground leading-relaxed pl-6">
                            {step.sublabel}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Step 1 & 2: Side-by-Side Form vs Document Comparison */}
                  <div className="rounded-2xl border bg-card p-5 space-y-4 shadow-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-3">
                      <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                          <ShieldCheck className="w-4.5 h-4.5 text-rose-600" />
                          Step 1 &amp; 2: Review Registration Form vs Uploaded
                          Identity Documents
                        </h3>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Compare applicant and husband identity details
                          side-by-side with uploaded Aadhaar, photograph, and
                          signature.
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {isDocVerified ? (
                          <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />{" "}
                            Documents Verified ✓
                          </span>
                        ) : (
                          <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-200 flex items-center gap-1.5">
                            <AlertCircle className="w-3.5 h-3.5 text-amber-600" />{" "}
                            Verification Pending
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                      {/* Left Column: Form Details */}
                      <div className="p-4 rounded-xl bg-slate-50/80 dark:bg-slate-900/40 border space-y-3">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-rose-600 flex items-center gap-1.5">
                            <FileText className="w-3.5 h-3.5" />
                            Registration Form Data (Submitted)
                          </h4>
                          <span className="text-[10px] text-muted-foreground font-semibold">
                            Female Egg Donor
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                          <div className="p-2.5 bg-background rounded-lg border">
                            <span className="text-[10px] text-muted-foreground block font-semibold">
                              Donor Full Name:
                            </span>
                            <span className="font-bold text-foreground text-sm">
                              {selectedReg.personalInfo?.fullName || "—"}
                            </span>
                          </div>
                          <div className="p-2.5 bg-background rounded-lg border">
                            <span className="text-[10px] text-muted-foreground block font-semibold">
                              Husband Name:
                            </span>
                            <span className="font-bold text-foreground text-sm">
                              {selectedReg.personalInfo?.husbandName ||
                                selectedReg.personalInfo?.spouseName ||
                                "—"}
                            </span>
                          </div>
                          <div className="p-2.5 bg-background rounded-lg border">
                            <span className="text-[10px] text-muted-foreground block font-semibold">
                              Date of Birth &amp; Age:
                            </span>
                            <span className="font-semibold text-foreground">
                              {selectedReg.personalInfo?.dateOfBirth || "—"} (
                              {selectedReg.personalInfo?.age || "—"} Years)
                            </span>
                          </div>
                          <div className="p-2.5 bg-background rounded-lg border">
                            <span className="text-[10px] text-muted-foreground block font-semibold">
                              Aadhaar Number:
                            </span>
                            <span className="font-mono font-bold text-foreground">
                              {selectedReg.personalInfo?.aadhaarNumber || "—"}
                            </span>
                          </div>
                          <div className="p-2.5 bg-background rounded-lg border sm:col-span-2">
                            <span className="text-[10px] text-muted-foreground block font-semibold">
                              Residential Address:
                            </span>
                            <span className="text-foreground">
                              {selectedReg.contactInfo?.currentAddress || "—"}
                              {selectedReg.contactInfo?.city &&
                                `, ${selectedReg.contactInfo.city}`}
                              {selectedReg.contactInfo?.state &&
                                `, ${selectedReg.contactInfo.state}`}
                              {selectedReg.contactInfo?.pincode &&
                                ` - ${selectedReg.contactInfo.pincode}`}
                            </span>
                          </div>
                          <div className="p-2.5 bg-background rounded-lg border">
                            <span className="text-[10px] text-muted-foreground block font-semibold">
                              Mobile &amp; Email:
                            </span>
                            <span className="text-foreground font-mono">
                              {selectedReg.contactInfo?.mobileNumber || "—"}
                              {selectedReg.contactInfo?.emailAddress &&
                                ` • ${selectedReg.contactInfo.emailAddress}`}
                            </span>
                          </div>
                          <div className="p-2.5 bg-background rounded-lg border">
                            <span className="text-[10px] text-muted-foreground block font-semibold">
                              Education &amp; Occupation:
                            </span>
                            <span className="text-foreground">
                              {selectedReg.personalInfo?.education || "—"} |{" "}
                              {selectedReg.personalInfo?.occupation || "—"}
                            </span>
                          </div>
                          <div className="p-2.5 bg-background rounded-lg border sm:col-span-2">
                            <span className="text-[10px] text-muted-foreground block font-semibold">
                              Referral / Sourcing:
                            </span>
                            <span className="text-teal-700 dark:text-teal-300 font-semibold">
                              Source:{" "}
                              {selectedReg.referral?.sourceReferralType ||
                                "Online"}
                              {selectedReg.referral?.sourceReferralType ===
                                "Our Staff" &&
                                (selectedReg.referral?.referrerName ||
                                  selectedReg.referral?.patientOrDonorId) &&
                                ` • Staff: ${selectedReg.referral?.referrerName || selectedReg.referral?.patientOrDonorId}`}
                              {selectedReg.referral?.sourceReferralType ===
                                "Refer" && (
                                <>
                                  {(selectedReg.referral?.referrerName ||
                                    selectedReg.referral?.patientOrDonorId ||
                                    selectedReg.agentCode) &&
                                    ` • Refer: ${selectedReg.referral?.referrerName || selectedReg.referral?.patientOrDonorId || selectedReg.agentCode}`}
                                  {selectedReg.referral?.mobileNumber &&
                                    ` • Phone: ${selectedReg.referral?.mobileNumber}`}
                                </>
                              )}
                              {selectedReg.referral?.sourceReferralType !==
                                "Our Staff" &&
                                selectedReg.referral?.sourceReferralType !==
                                  "Refer" &&
                                selectedReg.agentCode &&
                                ` (Agent / Refer ID: ${selectedReg.agentCode})`}
                              {selectedReg.referredBy &&
                                ` (Referred by: ${selectedReg.referredBy})`}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Right Column: Uploaded Identity Documents */}
                      <div className="p-4 rounded-xl bg-slate-50/80 dark:bg-slate-900/40 border space-y-3">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-blue-600 flex items-center gap-1.5">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            Uploaded Identity Documents
                          </h4>
                          <span className="text-[10px] text-muted-foreground font-semibold">
                            Aadhaar, Photo &amp; Sign
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                          {[
                            {
                              key: "aadhaarFront",
                              label: "Aadhaar Front",
                              doc: selectedReg.documents?.aadhaarFront,
                              icon: ShieldCheck,
                              color: "text-blue-600",
                            },
                            {
                              key: "aadhaarBack",
                              label: "Aadhaar Back",
                              doc: selectedReg.documents?.aadhaarBack,
                              icon: ShieldCheck,
                              color: "text-blue-600",
                            },
                            {
                              key: "passportPhoto",
                              label: "Passport Photo",
                              doc: selectedReg.documents?.passportPhoto,
                              icon: User,
                              color: "text-emerald-600",
                            },
                            {
                              key: "signature",
                              label: "Donor Signature",
                              doc: selectedReg.documents?.signature,
                              icon: Edit3,
                              color: "text-purple-600",
                            },
                            {
                              key: "husbandAadhaar",
                              label: "Husband's Aadhaar Card",
                              doc: selectedReg.documents?.husbandAadhaar,
                              icon: ShieldCheck,
                              color: "text-blue-600",
                            },
                            {
                              key: "husbandPan",
                              label: "Husband's PAN Card",
                              doc: selectedReg.documents?.husbandPan,
                              icon: FileText,
                              color: "text-amber-600",
                            },
                          ].map((item, idx) => {
                            const hasDoc = !!item.doc?.url;
                            const isImg =
                              hasDoc &&
                              !item.doc.url.toLowerCase().endsWith(".pdf");

                            return (
                              <div
                                key={idx}
                                className={`p-3 rounded-xl border flex flex-col justify-between transition-all ${
                                  hasDoc
                                    ? "bg-background border-border shadow-2xs hover:border-slate-300 dark:hover:border-slate-700"
                                    : "bg-muted/40 border-dashed"
                                }`}
                              >
                                <div className="space-y-2">
                                  <div className="flex items-center justify-between text-[11px]">
                                    <span className="font-bold flex items-center gap-1.5 truncate">
                                      <item.icon
                                        className={`w-3.5 h-3.5 ${item.color} shrink-0`}
                                      />
                                      <span className="truncate">
                                        {item.label}
                                      </span>
                                    </span>
                                    <span
                                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase ${
                                        hasDoc
                                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                                          : "bg-rose-100 text-rose-600"
                                      }`}
                                    >
                                      {hasDoc ? "Uploaded" : "Missing"}
                                    </span>
                                  </div>

                                  {hasDoc && isImg && (
                                    <div
                                      onClick={() =>
                                        onPreviewMedia({
                                          url: item.doc.url,
                                          title: item.label,
                                        })
                                      }
                                      className="w-full h-36 sm:h-40 md:h-44 xl:h-48 rounded-lg overflow-hidden border bg-muted/40 cursor-pointer relative group flex items-center justify-center"
                                    >
                                      <img
                                        src={item.doc.url}
                                        alt={item.label}
                                        className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                                      />
                                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-[11px] font-bold gap-1.5">
                                        <Eye className="w-3.5 h-3.5" /> Enlarge
                                      </div>
                                    </div>
                                  )}

                                  {hasDoc && !isImg && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onPreviewMedia({
                                          url: item.doc.url,
                                          title: item.label,
                                        })
                                      }
                                      className="w-full h-36 sm:h-40 md:h-44 xl:h-48 rounded-lg border bg-muted/40 flex flex-col items-center justify-center text-muted-foreground hover:text-foreground text-xs gap-1.5 cursor-pointer transition-colors"
                                    >
                                      <FileText className="w-8 h-8 text-rose-500" />
                                      <span className="text-[11px] font-mono truncate max-w-[90%]">
                                        View PDF
                                      </span>
                                    </button>
                                  )}

                                  {!hasDoc && (
                                    <div className="w-full h-36 sm:h-40 md:h-44 xl:h-48 rounded-lg border border-dashed flex items-center justify-center text-muted-foreground text-[11px] italic">
                                      Not uploaded
                                    </div>
                                  )}
                                </div>

                                {hasDoc && (
                                  <div className="pt-2.5 mt-2 border-t flex items-center justify-between">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onPreviewMedia({
                                          url: item.doc.url,
                                          title: item.label,
                                        })
                                      }
                                      className="text-[11px] text-rose-600 dark:text-rose-400 hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                                    >
                                      <Eye className="w-3 h-3" /> Preview
                                      Document
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Document Verification Action Footer */}
                    <div className="p-3.5 rounded-xl border bg-muted/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="text-xs">
                        {isDocVerified ? (
                          <div className="text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4" />
                            Identity verified against registration data. Step 2
                            Complete!
                          </div>
                        ) : (
                          <div className="text-slate-700 dark:text-slate-300">
                            Confirm that the name, husband name, age, and
                            Aadhaar on the uploaded cards match the form above.
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {isDocVerified ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => onVerifyDocuments(false)}
                            disabled={actionLoading}
                            className="h-8 text-xs text-rose-600 border-rose-200 hover:bg-rose-50 rounded-xl cursor-pointer"
                          >
                            {actionLoading ? (
                              <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                            ) : (
                              <RotateCcw className="w-3 h-3 mr-1" />
                            )}
                            Re-check / Reset Verification
                          </Button>
                        ) : (
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => onVerifyDocuments(true)}
                            disabled={actionLoading}
                            className="h-9 text-xs font-bold px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-xs gap-1.5 cursor-pointer disabled:opacity-50"
                          >
                            {actionLoading ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <CheckCircle2 className="w-4 h-4" />
                            )}
                            Confirm &amp; Mark Documents Verified (Proceed to
                            Step 3)
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Step 3: Statutory Affidavit (Rule 14) */}
                  <div
                    className={`p-5 rounded-2xl border transition-all shadow-xs ${
                      !isDocVerified
                        ? "bg-muted/20 border-dashed opacity-60"
                        : hasAffidavit
                          ? "bg-emerald-50/50 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-800"
                          : "bg-amber-50/50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-800 ring-1 ring-amber-300"
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-3 mb-3">
                      <div className="flex items-center gap-2">
                        {!isDocVerified ? (
                          <Lock className="w-4 h-4 text-muted-foreground" />
                        ) : (
                          <FileBadge2
                            className={`w-4.5 h-4.5 ${hasAffidavit ? "text-emerald-600" : "text-amber-600"}`}
                          />
                        )}
                        <div>
                          <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
                            Step 3: Statutory Affidavit (ART Act 2021 — Rule 14)
                          </h3>
                          <p className="text-xs text-muted-foreground">
                            Download pre-filled template, execute on
                            non-judicial stamp paper with notary seal, and
                            upload.
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {hasAffidavit ? (
                          <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />{" "}
                            Affidavit Uploaded ✓
                          </span>
                        ) : isDocVerified ? (
                          <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-200 flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-amber-600" />{" "}
                            Upload Required
                          </span>
                        ) : (
                          <span className="text-xs font-bold px-3 py-1 rounded-full bg-muted text-muted-foreground border flex items-center gap-1.5">
                            <Lock className="w-3.5 h-3.5" /> Locked (Complete
                            Step 2 First)
                          </span>
                        )}
                      </div>
                    </div>

                    {!isDocVerified ? (
                      <div className="p-4 text-center text-xs text-muted-foreground bg-muted/40 rounded-xl border border-dashed">
                        Step 3 is locked. Please verify identity documents in
                        Step 2 above to unlock affidavit generation and upload.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
                        <div className="p-4 bg-background rounded-xl border space-y-3">
                          <h4 className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-1.5">
                            <Download className="w-3.5 h-3.5 text-rose-600" />
                            Download Affidavit Template
                          </h4>
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            Click below to open and print the pre-filled
                            statutory affidavit (Blank E-Stamp page with donor
                            signature, followed by affidavit clauses and
                            verification).
                          </p>
                          <Button
                            size="sm"
                            onClick={() =>
                              downloadEggAffidavitTemplate(selectedReg)
                            }
                            className="w-full h-9 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-900 text-white gap-2 shadow-xs"
                          >
                            <Download className="w-3.5 h-3.5" /> Download &amp;
                            Print Affidavit Template
                          </Button>
                        </div>

                        <div className="p-4 bg-background rounded-xl border space-y-3">
                          <h4 className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-1.5">
                            <Upload className="w-3.5 h-3.5 text-emerald-600" />
                            Upload Signed &amp; Notarized Affidavit
                          </h4>

                          {hasAffidavit ? (
                            <div className="space-y-3">
                              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-xl flex items-center justify-between text-xs">
                                <div className="flex items-center gap-2">
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                  <div>
                                    <span className="font-semibold text-emerald-900 dark:text-emerald-300">
                                      Current Affidavit:
                                    </span>{" "}
                                    <span className="font-mono text-muted-foreground text-[11px] truncate max-w-[180px] inline-block align-bottom">
                                      {selectedReg.documents?.affidavit
                                        ?.fileName || "affidavit.pdf"}
                                    </span>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onPreviewMedia({
                                      url: selectedReg.documents?.affidavit
                                        ?.url,
                                      title: "Uploaded Affidavit",
                                    })
                                  }
                                  className="text-xs text-rose-600 hover:text-rose-700 font-bold flex items-center gap-1 cursor-pointer bg-white dark:bg-slate-900 px-2.5 py-1 rounded-lg border shadow-2xs"
                                >
                                  <Eye className="w-3.5 h-3.5" /> View
                                </button>
                              </div>

                              <FileUploadField
                                label="Replace Notarized Affidavit"
                                value={selectedReg.documents?.affidavit as any}
                                folder="affidavit"
                                accept=".pdf,.png,.jpg,.jpeg,.webp"
                                onChange={onAffidavitUpload}
                                description="Click 'Replace' to select and upload a new signed & notarized affidavit file, or 'X' to remove."
                              />
                            </div>
                          ) : (
                            <div className="space-y-2">
                              <p className="text-xs text-muted-foreground">
                                Upload the stamped and notarized affidavit (PDF
                                or high-resolution image).
                              </p>
                              <FileUploadField
                                label="Upload Notarized Affidavit (PDF / Image)"
                                value={undefined as any}
                                folder="affidavit"
                                accept=".pdf,.png,.jpg,.jpeg,.webp"
                                onChange={onAffidavitUpload}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Step 4: Hospital & Deal Tier Allocation */}
                  <div
                    className={`p-5 rounded-2xl border transition-all shadow-xs ${
                      !hasAffidavit
                        ? "bg-muted/20 border-dashed opacity-60"
                        : wf.step4Complete
                          ? "bg-emerald-50/50 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-800"
                          : "bg-blue-50/50 border-blue-200 dark:bg-blue-950/20 dark:border-blue-800 ring-1 ring-blue-300"
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-3 mb-3">
                      <div className="flex items-center gap-2">
                        {!hasAffidavit ? (
                          <Lock className="w-4 h-4 text-muted-foreground" />
                        ) : (
                          <Building2
                            className={`w-4.5 h-4.5 ${wf.step4Complete ? "text-emerald-600" : "text-blue-600"}`}
                          />
                        )}
                        <div>
                          <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
                            Step 4: Hospital Allocation &amp; Deal Configuration
                          </h3>
                          <p className="text-xs text-muted-foreground">
                            Select ART clinic, choose Deal Tier (Registry,
                            Normal, or Profile), and specify schedule dates.
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {wf.step4Complete ? (
                          <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />{" "}
                            Hospital &amp; Deals Configured ✓
                          </span>
                        ) : hasAffidavit ? (
                          <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-100 text-blue-800 border border-blue-200 flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-blue-600" />{" "}
                            Setup Required
                          </span>
                        ) : (
                          <span className="text-xs font-bold px-3 py-1 rounded-full bg-muted text-muted-foreground border flex items-center gap-1.5">
                            <Lock className="w-3.5 h-3.5" /> Locked (Upload
                            Affidavit First)
                          </span>
                        )}
                      </div>
                    </div>

                    {!hasAffidavit ? (
                      <div className="p-4 text-center text-xs text-muted-foreground bg-muted/40 rounded-xl border border-dashed">
                        Step 4 is locked. Please upload the signed and notarized
                        affidavit in Step 3 to unlock hospital and deal
                        configuration.
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div
                            className={`p-3 rounded-xl border text-xs space-y-1 transition-all ${
                              isRegistry
                                ? "bg-teal-50 border-teal-300 ring-2 ring-teal-500/20 dark:bg-teal-950/30"
                                : "bg-background border-border"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-teal-800 dark:text-teal-300 flex items-center gap-1">
                                🏛️ Option 1: Registry
                              </span>
                              {isRegistry && (
                                <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-teal-200 text-teal-900">
                                  Active
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-muted-foreground">
                              Direct ART Bank Registry allocation.{" "}
                              <strong>
                                No donor deal required (₹0 donor payout).
                              </strong>
                            </p>
                          </div>

                          <div
                            className={`p-3 rounded-xl border text-xs space-y-1 transition-all ${
                              !isRegistry &&
                              (selectedReg.donorDeal?.donorCategory ===
                                "normal" ||
                                selectedReg.clinicDeal?.donorCategory ===
                                  "normal")
                                ? "bg-blue-50 border-blue-300 ring-2 ring-blue-500/20 dark:bg-blue-950/30"
                                : "bg-background border-border"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-blue-800 dark:text-blue-300 flex items-center gap-1">
                                👤 Option 2: Normal
                              </span>
                              {!isRegistry &&
                                (selectedReg.donorDeal?.donorCategory ===
                                  "normal" ||
                                  selectedReg.clinicDeal?.donorCategory ===
                                    "normal") && (
                                  <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-blue-200 text-blue-900">
                                    Active
                                  </span>
                                )}
                            </div>
                            <p className="text-[11px] text-muted-foreground">
                              Standard donor tier.{" "}
                              <strong>
                                Includes custom donor compensation deal.
                              </strong>
                            </p>
                          </div>

                          <div
                            className={`p-3 rounded-xl border text-xs space-y-1 transition-all ${
                              !isRegistry &&
                              (selectedReg.donorDeal?.donorCategory ===
                                "profile" ||
                                selectedReg.clinicDeal?.donorCategory ===
                                  "profile")
                                ? "bg-purple-50 border-purple-300 ring-2 ring-purple-500/20 dark:bg-purple-950/30"
                                : "bg-background border-border"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-purple-800 dark:text-purple-300 flex items-center gap-1">
                                ⭐ Option 3: Profile
                              </span>
                              {!isRegistry &&
                                (selectedReg.donorDeal?.donorCategory ===
                                  "profile" ||
                                  selectedReg.clinicDeal?.donorCategory ===
                                    "profile") && (
                                  <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-purple-200 text-purple-900">
                                    Active
                                  </span>
                                )}
                            </div>
                            <p className="text-[11px] text-muted-foreground">
                              Premium donor tier.{" "}
                              <strong>
                                Includes custom donor compensation deal.
                              </strong>
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                          <div className="p-3 bg-background rounded-xl border text-xs space-y-1">
                            <span className="text-[10px] text-muted-foreground font-semibold uppercase flex items-center gap-1">
                              <Building2 className="w-3 h-3 text-blue-500" />{" "}
                              Assigned Hospital
                            </span>
                            <div className="font-bold text-foreground">
                              {selectedReg.assignedHospital?.name || (
                                <span className="text-amber-600">
                                  Not assigned yet
                                </span>
                              )}
                            </div>
                            {selectedReg.assignedHospital?.city && (
                              <div className="text-[10px] text-muted-foreground">
                                {selectedReg.assignedHospital.city},{" "}
                                {selectedReg.assignedHospital.state}
                              </div>
                            )}
                          </div>

                          <div className="p-3 bg-background rounded-xl border text-xs space-y-1">
                            <span className="text-[10px] text-muted-foreground font-semibold uppercase flex items-center gap-1">
                              <CreditCard className="w-3 h-3 text-emerald-500" />{" "}
                              Donor Deal Status
                            </span>
                            {isRegistry ? (
                              <div className="font-bold text-teal-700 dark:text-teal-300">
                                Registry (₹0 Payout)
                              </div>
                            ) : (selectedReg.donorDeal?.compensationAmount &&
                                Number(
                                  selectedReg.donorDeal.compensationAmount
                                ) > 0) ||
                              (selectedReg.donorDeal?.totalAgreedAmount &&
                                Number(
                                  selectedReg.donorDeal.totalAgreedAmount
                                ) > 0) ? (
                              <div className="font-bold text-emerald-600 font-mono text-sm">
                                ₹
                                {(
                                  Number(
                                    selectedReg.donorDeal.compensationAmount
                                  ) ||
                                  Number(
                                    selectedReg.donorDeal.totalAgreedAmount
                                  )
                                ).toLocaleString()}
                              </div>
                            ) : (
                              <div className="text-amber-600 font-semibold text-xs">
                                Not configured
                              </div>
                            )}
                            <div className="text-[10px] text-muted-foreground">
                              {selectedReg.donorDeal?.paymentTerms ||
                                "Full on Retrieval"}
                            </div>
                          </div>

                          <div className="p-3 bg-background rounded-xl border text-xs space-y-1">
                            <span className="text-[10px] text-muted-foreground font-semibold uppercase flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-teal-500" />{" "}
                              Recruitment Date
                            </span>
                            <div className="font-bold text-foreground">
                              {formatDisplayDate(selectedReg.recruitmentDate) ||
                                "—"}
                            </div>
                          </div>

                          <div className="p-3 bg-background rounded-xl border text-xs space-y-1">
                            <span className="text-[10px] text-muted-foreground font-semibold uppercase flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-teal-500" />{" "}
                              Supply Date
                            </span>
                            <div className="font-bold text-foreground">
                              {formatDisplayDate(selectedReg.supplyDate) || "—"}
                            </div>
                          </div>
                        </div>

                        <div className="flex justify-end pt-1">
                          <Button
                            size="sm"
                            onClick={() => onOpenDealModal(selectedReg)}
                            className="h-9 px-4 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white gap-1.5 shadow-xs"
                          >
                            <Building2 className="w-3.5 h-3.5" />
                            {selectedReg.assignedHospital
                              ? "Edit Hospital & Deal Setup"
                              : "Select Hospital & Configure Deal"}
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Review Notes & Application Decision Center */}
                  <div className="p-5 rounded-2xl bg-muted/40 border space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
                      Clinical Reviewer Remarks &amp; Pipeline Actions
                    </h3>
                    <textarea
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      placeholder="Enter clinical assessment notes or verification remarks..."
                      rows={2}
                      className="w-full p-3 text-xs bg-background border rounded-xl focus:ring-1 focus:ring-rose-500"
                    />

                    <div className="flex flex-wrap gap-2 justify-end pt-1 items-center">
                      <Button
                        size="sm"
                        disabled={actionLoading}
                        onClick={() =>
                          onUpdateStatus(
                            selectedReg.registrationId,
                            "UNDER_REVIEW"
                          )
                        }
                        variant="outline"
                        className="h-9 text-xs text-purple-600 border-purple-200 hover:bg-purple-50 rounded-xl"
                      >
                        <Clock className="w-3.5 h-3.5 mr-1" /> Mark Under Review
                      </Button>
                      <Button
                        size="sm"
                        disabled={actionLoading}
                        onClick={() =>
                          onUpdateStatus(selectedReg.registrationId, "REJECTED")
                        }
                        variant="outline"
                        className="h-9 text-xs text-red-600 border-red-200 hover:bg-red-50 rounded-xl"
                      >
                        <X className="w-3.5 h-3.5 mr-1" /> Reject Application
                      </Button>

                      {[
                        "APPROVED",
                        "FILE_COMPLETED",
                        "COMPLETED",
                        "WAITING_FORM13",
                      ].includes(selectedReg.status) && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-100 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-xs font-bold border border-emerald-200">
                          <Check className="w-3.5 h-3.5 text-emerald-600" />{" "}
                          Approved &amp; Moved to Management
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
      </DialogContent>
    </Dialog>
  );
}
