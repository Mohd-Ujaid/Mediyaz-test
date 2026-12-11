"use client";

import React from "react";
import Link from "next/link";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FileUploadField } from "@/features/file-upload/components/FileUploadField";
import {
  AlertCircle,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Clock,
  Database,
  Edit3,
  Eye,
  FileBadge2,
  FileText,
  FlaskConical,
  HeartPulse,
  Loader2,
  Lock,
  Printer,
  RotateCcw,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { SemenCryoFormState, SpermLabFormState } from "../constants";
import { formatDisplayDate, getSpermWorkflowStatus } from "../utils";

interface SpermRegDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedReg: any | null;
  adminNotes: string;
  setAdminNotes: (notes: string) => void;
  labForm: SpermLabFormState;
  setLabForm: React.Dispatch<React.SetStateAction<SpermLabFormState>>;
  semenForm: SemenCryoFormState;
  setSemenForm: React.Dispatch<React.SetStateAction<SemenCryoFormState>>;
  actionLoading: boolean;
  onOpenPrint: (reg: any) => void;
  onOpenEdit: (reg: any) => void;
  onVerifyDocuments: (verify: boolean) => void;
  onUploadViralMarkers: (fileRef: any) => void;
  onUploadBloodReport: (fileRef: any) => void;
  onSaveLabReports: () => void;
  onIssueRule10Certificate: () => void;
  onSaveSemenAndStorage: () => void;
  onApproveAndMoveToManagement: () => void;
  onUpdateStatus: (regId: string, newStatus: string) => void;
  onPreviewMedia: (media: { url: string; title: string }) => void;
}

export function SpermRegDetailDialog({
  open,
  onOpenChange,
  selectedReg,
  adminNotes,
  setAdminNotes,
  labForm,
  setLabForm,
  semenForm,
  setSemenForm,
  actionLoading,
  onOpenPrint,
  onOpenEdit,
  onVerifyDocuments,
  onUploadViralMarkers,
  onUploadBloodReport,
  onSaveLabReports,
  onIssueRule10Certificate,
  onSaveSemenAndStorage,
  onApproveAndMoveToManagement,
  onUpdateStatus,
  onPreviewMedia,
}: SpermRegDetailDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl w-[98vw] sm:w-[96vw] lg:w-[95vw] xl:w-[94vw] 2xl:w-[92vw] max-w-[1600px] 2xl:max-w-[1720px] bg-background border shadow-2xl p-0 max-h-[94vh] flex flex-col overflow-hidden">
        {selectedReg &&
          (() => {
            const wf = getSpermWorkflowStatus(selectedReg);

            return (
              <div className="flex flex-col flex-1 overflow-hidden min-h-0">
                {/* Profile Header */}
                <div className="bg-background border-b px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4.5 flex flex-col md:flex-row items-start md:items-center gap-3 sm:gap-4 justify-between shrink-0 z-20 pr-12 sm:pr-16 select-none">
                  <div className="flex items-center gap-4 min-w-0">
                    {selectedReg.documents?.passportPhoto?.url ? (
                      <img
                        alt="Passport Photo"
                        src={selectedReg.documents.passportPhoto.url}
                        className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover border-2 border-teal-500 shadow-md shrink-0 cursor-pointer hover:opacity-90 transition"
                        onClick={() =>
                          onPreviewMedia({
                            url: selectedReg.documents.passportPhoto.url,
                            title: "Passport Photo",
                          })
                        }
                      />
                    ) : (
                      <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground border shrink-0">
                        No Photo
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="text-lg sm:text-xl font-bold text-foreground truncate">
                          {selectedReg.personalInfo?.fullName}
                        </h2>
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300 font-bold border border-teal-200">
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
                      <p className="text-xs text-muted-foreground mt-1 truncate">
                        Reg ID:{" "}
                        <span className="font-mono font-bold text-foreground">
                          {selectedReg.registrationId}
                        </span>
                        {selectedReg.donorId && (
                          <>
                            {" "}
                            • Donor ID:{" "}
                            <span className="font-mono font-bold text-teal-700 dark:text-teal-400">
                              {selectedReg.donorId}
                            </span>
                          </>
                        )}{" "}
                        • Gender: Male (Sperm Donor) • Age:{" "}
                        {selectedReg.personalInfo?.age || "—"} Yrs
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 shrink-0 w-full sm:w-auto justify-end">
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
                      className="h-8 rounded-xl text-xs gap-1.5 text-emerald-600 border-emerald-300 hover:bg-emerald-50 shadow-xs cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit Registration
                    </Button>
                  </div>
                </div>

                {/* Scrollable Body */}
                <div className="overflow-y-auto flex-1 p-4 sm:p-6 lg:p-8 space-y-5 sm:space-y-6">
                  {/* Pipeline Workflow Stepper */}
                  <div className="p-4 rounded-2xl border bg-gradient-to-br from-slate-50 to-white dark:from-slate-900/60 dark:to-slate-900/30 space-y-3 shadow-xs">
                    <div className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-teal-600" />
                      <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
                        Sperm Donor Automated Registration Pipeline
                      </h3>
                      {wf.allComplete ? (
                        <span className="ml-auto text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Transferred to
                          Management
                        </span>
                      ) : (
                        <span className="ml-auto text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-700 border border-amber-200 flex items-center gap-1">
                          <Clock className="w-3 h-3" /> Automated Step Flow
                          Active
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {[
                        {
                          num: 1,
                          label: "1. Document Verify",
                          sublabel: wf.step1Complete
                            ? "Identity & Aadhaar verified ✓"
                            : "Review Aadhaar, photo & sign",
                          done: wf.step1Complete,
                          locked: false,
                          icon: ShieldCheck,
                        },
                        {
                          num: 2,
                          label: "2. Viral & Blood Reports",
                          sublabel: wf.step2Complete
                            ? "Viral markers & CBC on file ✓"
                            : wf.step1Complete
                              ? "Upload viral marker & blood reports"
                              : "Verify documents in Step 1 first",
                          done: wf.step2Complete,
                          locked: !wf.step1Complete,
                          icon: FlaskConical,
                        },
                        {
                          num: 3,
                          label: "3. Certificate, Semen Values & Storage",
                          sublabel: wf.step3Complete
                            ? "Rule 10 issued & cryo stored ✓"
                            : wf.step2Complete
                              ? "Issue cert & enter motility/vials/storage"
                              : "Upload lab reports in Step 2 first",
                          done: wf.step3Complete,
                          locked: !wf.step2Complete,
                          icon: FileBadge2,
                        },
                      ].map((step, idx) => (
                        <div
                          key={idx}
                          className={`relative p-3 rounded-xl border text-xs transition-all ${
                            step.done
                              ? "bg-emerald-50/80 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-800"
                              : step.locked
                                ? "bg-muted/30 border-dashed border-border opacity-60"
                                : "bg-teal-50/70 border-teal-200 dark:bg-teal-950/20 dark:border-teal-800 ring-1 ring-teal-400"
                          }`}
                        >
                          {step.locked && (
                            <Lock className="w-3 h-3 absolute top-2.5 right-2.5 text-muted-foreground" />
                          )}
                          <div className="flex items-center gap-1.5 mb-1">
                            <div
                              className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                                step.done
                                  ? "bg-emerald-500 text-white"
                                  : step.locked
                                    ? "bg-muted text-muted-foreground"
                                    : "bg-teal-600 text-white"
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
                                    : "text-teal-800 dark:text-teal-300"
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

                  {/* STEP 1: DOCUMENT VERIFICATION */}
                  <div className="rounded-2xl border bg-card p-5 space-y-4 shadow-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-3">
                      <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                          <ShieldCheck className="w-4.5 h-4.5 text-teal-600" />
                          Step 1: First — Document Verify (Registration Form vs
                          Identity Documents)
                        </h3>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Compare applicant and family identity details
                          side-by-side with uploaded Aadhaar, photograph, and
                          signature.
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {wf.step1Complete ? (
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
                      <div className="p-4 rounded-xl bg-[#faf7f0]/70 dark:bg-slate-900/40 border space-y-3">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 flex items-center gap-1.5">
                            <FileText className="w-3.5 h-3.5" />
                            Registration Form Data (Submitted)
                          </h4>
                          <span className="text-[10px] text-muted-foreground font-semibold">
                            Male Semen Donor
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
                              Father&apos;s Name:
                            </span>
                            <span className="font-bold text-foreground text-sm">
                              {selectedReg.personalInfo?.fatherName ||
                                selectedReg.personalInfo?.spouseName ||
                                "—"}
                            </span>
                          </div>
                          <div className="p-2.5 bg-background rounded-lg border">
                            <span className="text-[10px] text-muted-foreground block font-semibold">
                              Mother&apos;s Name / Marital:
                            </span>
                            <span className="font-semibold text-foreground">
                              {selectedReg.personalInfo?.motherName || "—"} •{" "}
                              {selectedReg.personalInfo?.maritalStatus ||
                                "Single"}
                            </span>
                          </div>
                          <div className="p-2.5 bg-background rounded-lg border">
                            <span className="text-[10px] text-muted-foreground block font-semibold">
                              Date of Birth &amp; Age:
                            </span>
                            <span className="font-semibold text-foreground">
                              {selectedReg.personalInfo?.dateOfBirth || "—"} (
                              {selectedReg.personalInfo?.age || "—"} Years)
                              {selectedReg.personalInfo?.age &&
                                (Number(selectedReg.personalInfo.age) < 21 ||
                                  Number(selectedReg.personalInfo.age) >
                                    55) && (
                                  <span className="text-rose-600 font-bold ml-1 text-[10px]">
                                    (ART Act 21-55 Alert!)
                                  </span>
                                )}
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
                          <div className="p-2.5 bg-background rounded-lg border">
                            <span className="text-[10px] text-muted-foreground block font-semibold">
                              Blood Group &amp; Semen Analysis:
                            </span>
                            <span className="font-bold text-teal-700 dark:text-teal-400">
                              {selectedReg.personalInfo?.bloodGroup || "—"}
                              {selectedReg.donorInfo?.semenAnalysis &&
                                ` • ${selectedReg.donorInfo.semenAnalysis}`}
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
                                selectedReg.registrationSource ||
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
                      <div className="p-4 rounded-xl bg-[#faf7f0]/70 dark:bg-slate-900/40 border space-y-3">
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
                                      <FileText className="w-8 h-8 text-teal-600" />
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
                                      className="text-[11px] text-teal-600 dark:text-teal-400 hover:underline font-semibold flex items-center gap-1 cursor-pointer"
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
                        {wf.step1Complete ? (
                          <div className="text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4" />
                            Identity verified against registration data. Step 1
                            Complete! (Proceed to Step 2)
                          </div>
                        ) : (
                          <div className="text-[#1d3840] dark:text-slate-300">
                            Confirm that the name, father name, age (21–55), and
                            Aadhaar on the uploaded cards match the form above.
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {wf.step1Complete ? (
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
                            Step 2) <ArrowRight className="w-3.5 h-3.5 ml-1" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* STEP 2: UPLOAD VIRAL MARKER AND BLOOD REPORTS */}
                  <div
                    className={`p-5 rounded-2xl border transition-all shadow-xs ${
                      !wf.step1Complete
                        ? "bg-muted/20 border-dashed opacity-60"
                        : wf.step2Complete
                          ? "bg-emerald-50/50 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-800"
                          : "bg-teal-50/50 border-teal-200 dark:bg-teal-950/20 dark:border-teal-800 ring-1 ring-teal-300"
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-3 mb-3">
                      <div className="flex items-center gap-2">
                        {!wf.step1Complete ? (
                          <Lock className="w-4 h-4 text-muted-foreground" />
                        ) : (
                          <FlaskConical
                            className={`w-4.5 h-4.5 ${wf.step2Complete ? "text-emerald-600" : "text-teal-600"}`}
                          />
                        )}
                        <div>
                          <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
                            Step 2: Second — Upload Viral Marker and Blood
                            Reports
                          </h3>
                          <p className="text-xs text-muted-foreground">
                            Upload statutory viral infection screening (HIV,
                            HBsAg, HCV, VDRL) and complete blood count /
                            thalassemia reports.
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {wf.step2Complete ? (
                          <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />{" "}
                            Lab Reports Uploaded (Under Review) ✓
                          </span>
                        ) : wf.step1Complete ? (
                          <span className="text-xs font-bold px-3 py-1 rounded-full bg-teal-100 text-teal-800 border border-teal-200 flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-teal-600" />{" "}
                            Upload Lab Reports
                          </span>
                        ) : (
                          <span className="text-xs font-bold px-3 py-1 rounded-full bg-muted text-muted-foreground border flex items-center gap-1.5">
                            <Lock className="w-3.5 h-3.5" /> Locked (Verify
                            Documents in Step 1 First)
                          </span>
                        )}
                      </div>
                    </div>

                    {!wf.step1Complete ? (
                      <div className="p-4 text-center text-xs text-muted-foreground bg-muted/40 rounded-xl border border-dashed">
                        Step 2 is locked. Please verify identity documents in
                        Step 1 above to unlock lab reports upload.
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                          {/* 2A: Viral Markers Report */}
                          <div className="p-4 bg-background rounded-xl border space-y-3">
                            <div className="flex items-center justify-between">
                              <h4 className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-1.5">
                                <FlaskConical className="w-3.5 h-3.5 text-teal-600" />
                                1. Viral Markers Screening Report (HIV, HBsAg,
                                HCV, VDRL)
                              </h4>
                              {labForm.viralMarkersReport?.url && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-700">
                                  Uploaded
                                </span>
                              )}
                            </div>

                            <FileUploadField
                              label="Upload Viral Markers Report (PDF / Image)"
                              value={labForm.viralMarkersReport as any}
                              folder="lab-reports"
                              accept=".pdf,.png,.jpg,.jpeg,.webp"
                              onChange={onUploadViralMarkers}
                              description="Screening for HIV 1 & 2, HBsAg, Anti-HCV, and Syphilis (VDRL)."
                            />

                            <div className="pt-2 border-t space-y-2">
                              <span className="text-[11px] font-semibold text-muted-foreground block">
                                Screening Marker Interpretations:
                              </span>
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                                {[
                                  {
                                    key: "hivStatus",
                                    label: "HIV 1&2",
                                    val: labForm.hivStatus,
                                  },
                                  {
                                    key: "hbsagStatus",
                                    label: "HBsAg",
                                    val: labForm.hbsagStatus,
                                  },
                                  {
                                    key: "hepatitisCStatus",
                                    label: "HCV",
                                    val: labForm.hepatitisCStatus,
                                  },
                                  {
                                    key: "vdrl",
                                    label: "VDRL",
                                    val: labForm.vdrl,
                                  },
                                ].map((m) => (
                                  <div
                                    key={m.key}
                                    className="p-2 bg-muted/30 rounded-lg border"
                                  >
                                    <span className="text-[10px] text-muted-foreground block font-bold">
                                      {m.label}:
                                    </span>
                                    <select
                                      value={m.val}
                                      onChange={(e) =>
                                        setLabForm((prev) => ({
                                          ...prev,
                                          [m.key]: e.target.value,
                                        }))
                                      }
                                      className="w-full mt-1 text-[11px] font-bold p-1 bg-background border rounded"
                                    >
                                      <option value="Non-Reactive">
                                        Non-Reactive
                                      </option>
                                      <option value="Reactive">
                                        Reactive (Alert!)
                                      </option>
                                      <option value="Negative">Negative</option>
                                    </select>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>

                          {/* 2B: Blood Report */}
                          <div className="p-4 bg-background rounded-xl border space-y-3">
                            <div className="flex items-center justify-between">
                              <h4 className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-1.5">
                                <HeartPulse className="w-3.5 h-3.5 text-rose-600" />
                                2. Complete Blood Profile &amp; CBC Report
                              </h4>
                              {labForm.bloodReport?.url && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-700">
                                  Uploaded
                                </span>
                              )}
                            </div>

                            <FileUploadField
                              label="Upload Blood Test / CBC Report (PDF / Image)"
                              value={labForm.bloodReport as any}
                              folder="lab-reports"
                              accept=".pdf,.png,.jpg,.jpeg,.webp"
                              onChange={onUploadBloodReport}
                              description="CBC, Hemoglobin, Blood Grouping & Rh typing, Thalassemia screen."
                            />

                            <div className="pt-2 border-t text-xs space-y-1.5 text-muted-foreground">
                              <div className="flex items-center justify-between">
                                <span>Donor Blood Group:</span>
                                <span className="font-bold text-foreground bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                                  {selectedReg.personalInfo?.bloodGroup || "—"}
                                </span>
                              </div>
                              <p className="text-[11px] leading-relaxed">
                                Required for verifying donor biological
                                eligibility before Rule 10 statutory
                                certification.
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="p-3.5 rounded-xl border bg-muted/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="text-xs text-muted-foreground">
                            Saving viral markers and blood reports automatically
                            sets the registration status to{" "}
                            <strong className="text-teal-700 dark:text-teal-400">
                              UNDER_REVIEW
                            </strong>{" "}
                            and unlocks Step 3.
                          </div>

                          <Button
                            type="button"
                            size="sm"
                            onClick={onSaveLabReports}
                            disabled={actionLoading}
                            className="h-9 text-xs font-bold px-4 bg-teal-700 hover:bg-teal-800 text-white rounded-xl shadow-xs gap-1.5 shrink-0"
                          >
                            {actionLoading ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <CheckCircle2 className="w-4 h-4" />
                            )}
                            Save Lab Reports &amp; Advance to Step 3{" "}
                            <ArrowRight className="w-3.5 h-3.5 ml-1" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* STEP 3: ISSUE CERTIFICATE & SEMEN VALUES & STORAGE */}
                  <div
                    className={`p-5 rounded-2xl border transition-all shadow-xs ${
                      !wf.step2Complete
                        ? "bg-muted/20 border-dashed opacity-60"
                        : wf.step3Complete
                          ? "bg-emerald-50/50 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-800"
                          : "bg-purple-50/50 border-purple-200 dark:bg-purple-950/20 dark:border-purple-800 ring-1 ring-purple-300"
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-3 mb-3">
                      <div className="flex items-center gap-2">
                        {!wf.step2Complete ? (
                          <Lock className="w-4 h-4 text-muted-foreground" />
                        ) : (
                          <Award
                            className={`w-4.5 h-4.5 ${wf.step3Complete ? "text-emerald-600" : "text-purple-600"}`}
                          />
                        )}
                        <div>
                          <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
                            Step 3: Third — Issue Certificate, Semen Analytic
                            Values &amp; Cryo Storage Details
                          </h3>
                          <p className="text-xs text-muted-foreground">
                            Issue Rule 10 statutory clearance, record sperm
                            profile analytics (motility, each vial count), and
                            specify cryo storage coordinates (container no.,
                            canister, goblet).
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {wf.step3Complete ? (
                          <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />{" "}
                            Certificate &amp; Cryo Stored ✓
                          </span>
                        ) : wf.step2Complete ? (
                          <span className="text-xs font-bold px-3 py-1 rounded-full bg-purple-100 text-purple-800 border border-purple-200 flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-purple-600" />{" "}
                            Certificate &amp; Values Required
                          </span>
                        ) : (
                          <span className="text-xs font-bold px-3 py-1 rounded-full bg-muted text-muted-foreground border flex items-center gap-1.5">
                            <Lock className="w-3.5 h-3.5" /> Locked (Complete
                            Step 2 First)
                          </span>
                        )}
                      </div>
                    </div>

                    {!wf.step2Complete ? (
                      <div className="p-4 text-center text-xs text-muted-foreground bg-muted/40 rounded-xl border border-dashed">
                        Step 3 is locked. Please upload viral markers and blood
                        reports in Step 2 above to unlock certification and
                        semen analysis.
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {/* 3A: Rule 10 Certificate */}
                        <div className="p-4 bg-background rounded-xl border space-y-3">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-2.5">
                            <div>
                              <h4 className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-1.5">
                                <FileBadge2 className="w-4 h-4 text-purple-600" />
                                A. Certificate in terms of Rule 10 (Assisted
                                Reproductive Technology Act, 2021)
                              </h4>
                              <p className="text-[11px] text-muted-foreground mt-0.5">
                                Mandatory statutory certification confirming
                                donor is medically fit, free from HIV/HBsAg/HCV,
                                and semen qualifies for ART use.
                              </p>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              {selectedReg.certificateIssued ? (
                                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />{" "}
                                  Certificate Officially Issued
                                </span>
                              ) : (
                                <Button
                                  size="sm"
                                  onClick={onIssueRule10Certificate}
                                  disabled={actionLoading}
                                  className="h-8 text-xs font-bold bg-purple-700 hover:bg-purple-800 text-white rounded-xl shadow-xs gap-1.5"
                                >
                                  {actionLoading ? (
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                  ) : (
                                    <Award className="w-3.5 h-3.5" />
                                  )}
                                  Issue Certificate (Rule 10)
                                </Button>
                              )}

                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => onOpenPrint(selectedReg)}
                                className="h-8 text-xs rounded-xl border-purple-200 text-purple-700 hover:bg-purple-50 gap-1.5"
                              >
                                <Printer className="w-3.5 h-3.5" /> View / Print
                                Certificate
                              </Button>
                            </div>
                          </div>

                          {selectedReg.certificateIssued && (
                            <div className="text-[11px] text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 p-2.5 rounded-lg border border-emerald-200 flex items-center justify-between">
                              <span>
                                ✓ Statutory Rule 10 Certificate issued on{" "}
                                <strong>
                                  {formatDisplayDate(
                                    selectedReg.certificateIssuedAt ||
                                      new Date()
                                  ) || "—"}
                                </strong>{" "}
                                by{" "}
                                <strong>
                                  {selectedReg.certificateIssuedBy ||
                                    "Clinical Administrator"}
                                </strong>
                                .
                              </span>
                              <span className="font-mono text-[10px] text-muted-foreground">
                                ART ACT 2021 COMPLIANT
                              </span>
                            </div>
                          )}
                        </div>

                        {/* 3B: Semen Analytic Values */}
                        <div className="p-4 bg-background rounded-xl border space-y-3">
                          <div className="flex items-center justify-between">
                            <h4 className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-1.5">
                              <FlaskConical className="w-3.5 h-3.5 text-blue-600" />
                              B. Sperm Profile Analytic Values (Shown in Semen
                              Donor Profile &amp; Reports)
                            </h4>
                            <span className="text-[10px] text-muted-foreground font-semibold">
                              Laboratory Parameters
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                            <div className="space-y-1">
                              <label className="text-[11px] font-bold text-foreground flex items-center justify-between">
                                <span>
                                  Sperm Motility (% / Range){" "}
                                  <span className="text-rose-500">*</span>
                                </span>
                              </label>
                              <Input
                                value={semenForm.motility}
                                onChange={(e) =>
                                  setSemenForm((prev) => ({
                                    ...prev,
                                    motility: e.target.value,
                                  }))
                                }
                                placeholder="e.g. 70%-90% or 65% Progressive"
                                className="h-8 text-xs font-medium"
                              />
                              <div className="flex gap-1 pt-0.5">
                                {["70%-90%", "60%-70%", "50%-60%"].map(
                                  (opt) => (
                                    <button
                                      key={opt}
                                      type="button"
                                      onClick={() =>
                                        setSemenForm((prev) => ({
                                          ...prev,
                                          motility: opt,
                                        }))
                                      }
                                      className="text-[9px] px-1.5 py-0.5 bg-muted rounded hover:bg-slate-200 transition font-semibold"
                                    >
                                      {opt}
                                    </button>
                                  )
                                )}
                              </div>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[11px] font-bold text-foreground flex items-center justify-between">
                                <span>
                                  Each Vial Contains{" "}
                                  <span className="text-rose-500">*</span>
                                </span>
                              </label>
                              <Input
                                value={semenForm.eachVialContains}
                                onChange={(e) =>
                                  setSemenForm((prev) => ({
                                    ...prev,
                                    eachVialContains: e.target.value,
                                  }))
                                }
                                placeholder="e.g. 55-60 million Sperm"
                                className="h-8 text-xs font-medium"
                              />
                              <div className="flex gap-1 pt-0.5">
                                {[
                                  "55-60 million Sperm",
                                  "50 million Sperm",
                                  "40 million Sperm",
                                ].map((opt) => (
                                  <button
                                    key={opt}
                                    type="button"
                                    onClick={() =>
                                      setSemenForm((prev) => ({
                                        ...prev,
                                        eachVialContains: opt,
                                      }))
                                    }
                                    className="text-[9px] px-1.5 py-0.5 bg-muted rounded hover:bg-slate-200 transition font-semibold truncate"
                                  >
                                    {opt}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[11px] font-bold text-foreground">
                                Total Vials Cryopreserved{" "}
                                <span className="text-rose-500">*</span>
                              </label>
                              <Input
                                value={semenForm.totalVials}
                                onChange={(e) =>
                                  setSemenForm((prev) => ({
                                    ...prev,
                                    totalVials: e.target.value,
                                  }))
                                }
                                placeholder="e.g. 4 or 6 Vials"
                                className="h-8 text-xs font-medium"
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[11px] font-bold text-foreground">
                                Ejaculate Volume (mL)
                              </label>
                              <Input
                                value={semenForm.volume}
                                onChange={(e) =>
                                  setSemenForm((prev) => ({
                                    ...prev,
                                    volume: e.target.value,
                                  }))
                                }
                                placeholder="e.g. 2.5 ml"
                                className="h-8 text-xs font-medium"
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[11px] font-bold text-foreground">
                                Normal Morphology (%)
                              </label>
                              <Input
                                value={semenForm.morphology}
                                onChange={(e) =>
                                  setSemenForm((prev) => ({
                                    ...prev,
                                    morphology: e.target.value,
                                  }))
                                }
                                placeholder="e.g. >4% normal forms"
                                className="h-8 text-xs font-medium"
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[11px] font-bold text-foreground">
                                Liquefaction Time
                              </label>
                              <Input
                                value={semenForm.liquefactionTime}
                                onChange={(e) =>
                                  setSemenForm((prev) => ({
                                    ...prev,
                                    liquefactionTime: e.target.value,
                                  }))
                                }
                                placeholder="e.g. 25 mins"
                                className="h-8 text-xs font-medium"
                              />
                            </div>
                          </div>
                        </div>

                        {/* 3C: Cryo Storage Information */}
                        <div className="p-4 bg-background rounded-xl border space-y-3">
                          <div className="flex items-center justify-between">
                            <h4 className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-1.5">
                              <Database className="w-3.5 h-3.5 text-emerald-600" />
                              C. Information Where Sperm is Stored (Cryo Tank
                              Coordinates)
                            </h4>
                            <span className="text-[10px] text-muted-foreground font-semibold">
                              Liquid Nitrogen (-196°C) Coordinates
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                            <div className="space-y-1">
                              <label className="text-[11px] font-bold text-foreground">
                                Container / Cryo Tank No.{" "}
                                <span className="text-rose-500">*</span>
                              </label>
                              <Input
                                value={semenForm.containerNo}
                                onChange={(e) =>
                                  setSemenForm((prev) => ({
                                    ...prev,
                                    containerNo: e.target.value,
                                  }))
                                }
                                placeholder="e.g. Tank 01 / LN2-Alpha"
                                className="h-8 text-xs font-medium font-mono"
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[11px] font-bold text-foreground">
                                Canister No.{" "}
                                <span className="text-rose-500">*</span>
                              </label>
                              <Input
                                value={semenForm.canisterNo}
                                onChange={(e) =>
                                  setSemenForm((prev) => ({
                                    ...prev,
                                    canisterNo: e.target.value,
                                  }))
                                }
                                placeholder="e.g. Canister 03"
                                className="h-8 text-xs font-medium font-mono"
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[11px] font-bold text-foreground">
                                Goblet / Cane No.{" "}
                                <span className="text-rose-500">*</span>
                              </label>
                              <Input
                                value={semenForm.gobletNo}
                                onChange={(e) =>
                                  setSemenForm((prev) => ({
                                    ...prev,
                                    gobletNo: e.target.value,
                                  }))
                                }
                                placeholder="e.g. Cane B2 / Goblet 1"
                                className="h-8 text-xs font-medium font-mono"
                              />
                            </div>

                            <div className="space-y-1 sm:col-span-2">
                              <label className="text-[11px] font-bold text-foreground">
                                Storage Facility / Room Location
                              </label>
                              <Input
                                value={semenForm.storageLocation}
                                onChange={(e) =>
                                  setSemenForm((prev) => ({
                                    ...prev,
                                    storageLocation: e.target.value,
                                  }))
                                }
                                placeholder="e.g. Mediyaz ART Cryo Room - Cryo Bank Rack A"
                                className="h-8 text-xs font-medium"
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[11px] font-bold text-foreground">
                                Freezing / Cryo Date
                              </label>
                              <Input
                                type="date"
                                value={semenForm.freezingDate}
                                onChange={(e) =>
                                  setSemenForm((prev) => ({
                                    ...prev,
                                    freezingDate: e.target.value,
                                  }))
                                }
                                className="h-8 text-xs font-medium"
                              />
                            </div>
                          </div>

                          <div className="pt-1 flex items-center gap-2 text-xs">
                            <input
                              type="checkbox"
                              id="nitrogenLevelOk"
                              checked={semenForm.nitrogenLevelOk}
                              onChange={(e) =>
                                setSemenForm((prev) => ({
                                  ...prev,
                                  nitrogenLevelOk: e.target.checked,
                                }))
                              }
                              className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500"
                            />
                            <label
                              htmlFor="nitrogenLevelOk"
                              className="font-semibold text-[#1d3840] dark:text-slate-300 cursor-pointer"
                            >
                              Liquid Nitrogen Level Verified &amp; Maintained at
                              -196°C
                            </label>
                          </div>
                        </div>

                        <div className="p-3.5 rounded-xl border bg-muted/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="text-xs text-muted-foreground">
                            Saving sperm analytic values and cryo storage
                            coordinates completes Step 3. Once saved, approve
                            the donor to officially move to Sperm Donor
                            Management.
                          </div>

                          <Button
                            type="button"
                            size="sm"
                            onClick={onSaveSemenAndStorage}
                            disabled={actionLoading}
                            className="h-9 text-xs font-bold px-4 bg-purple-700 hover:bg-purple-800 text-white rounded-xl shadow-xs gap-1.5 shrink-0 cursor-pointer"
                          >
                            {actionLoading ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <CheckCircle2 className="w-4 h-4" />
                            )}
                            Save Semen Values &amp; Storage Details
                          </Button>
                        </div>

                        <div className="pt-2">
                          {wf.details.isApproved ? (
                            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-800 rounded-xl space-y-3">
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div className="space-y-0.5">
                                  <div className="text-sm font-bold text-emerald-900 dark:text-emerald-300 flex items-center gap-2">
                                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                                    Donor Officially Approved &amp; Active in
                                    Sperm Donor Management!
                                  </div>
                                  <p className="text-xs text-emerald-700 dark:text-emerald-400">
                                    Donor ID:{" "}
                                    <strong className="font-mono text-sm">
                                      {selectedReg.donorId}
                                    </strong>{" "}
                                    • Status:{" "}
                                    <strong>{selectedReg.status}</strong>
                                  </p>
                                </div>

                                <div className="flex items-center gap-2">
                                  <Link href="/manage-sperm-registrations">
                                    <Button
                                      type="button"
                                      className="h-10 px-5 text-xs font-bold bg-[#285b63] hover:bg-[#1e444a] text-white rounded-xl shadow-xs gap-1.5 cursor-pointer"
                                    >
                                      Go to Sperm Donor Management{" "}
                                      <ArrowRight className="w-3.5 h-3.5" />
                                    </Button>
                                  </Link>
                                  <Link href="/completed-files/sperm">
                                    <Button
                                      type="button"
                                      variant="outline"
                                      className="h-10 px-3.5 text-xs font-semibold rounded-xl border-emerald-300 cursor-pointer"
                                    >
                                      Completed Files
                                    </Button>
                                  </Link>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div className="p-4 rounded-xl border bg-gradient-to-r from-teal-50 via-sky-50 to-white dark:from-teal-950/30 dark:to-slate-900 border-teal-200 dark:border-teal-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="space-y-1">
                                <div className="text-xs font-bold text-teal-800 dark:text-teal-300 uppercase tracking-wider flex items-center gap-1.5">
                                  <CheckCircle2 className="w-4 h-4 text-teal-600" />
                                  Ready for Sperm Donor Management
                                </div>
                                <p className="text-xs text-muted-foreground">
                                  Complete clinical intake and cryo banking
                                  approved. Partner hospital, schedule dates,
                                  and donor payment are assigned in{" "}
                                  <strong>Sperm Donor Management</strong>.
                                </p>
                              </div>

                              <Button
                                type="button"
                                onClick={onApproveAndMoveToManagement}
                                disabled={actionLoading || !wf.step3Complete}
                                className="h-10 px-5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-md gap-2 shrink-0 cursor-pointer"
                              >
                                {actionLoading ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <CheckCircle2 className="w-4 h-4" />
                                )}
                                Approve &amp; Move to Sperm Donor Management ➔
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Review Notes & Secondary Actions */}
                  <div className="p-4 rounded-2xl bg-muted/40 border space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
                      Clinical Reviewer Remarks &amp; Quick Actions
                    </h3>
                    <textarea
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      placeholder="Enter clinical assessment notes or verification remarks..."
                      rows={2}
                      className="w-full p-3 text-xs bg-background border rounded-xl focus:ring-1 focus:ring-teal-500"
                    />

                    <div className="flex flex-wrap gap-2 justify-end pt-1">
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
