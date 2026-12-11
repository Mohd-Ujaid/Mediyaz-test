"use client";

import React, { useMemo, useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { FileUploadField } from "@/features/file-upload/components/FileUploadField";
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  Award,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock,
  CreditCard,
  Download,
  Edit3,
  Eye,
  FileBadge2,
  FileCheck2,
  FileText,
  FolderOpen,
  Heart,
  Landmark,
  Loader2,
  Lock,
  MapPin,
  Maximize2,
  Phone,
  Printer,
  RotateCcw,
  RotateCw,
  ShieldCheck,
  Star,
  Stethoscope,
  Upload,
  User,
  Users,
  X,
  ZoomIn,
  ZoomOut,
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

type DossierTab = "pipeline" | "full_data" | "documents";

function displayVal(val: any, fallback = "—"): string {
  if (val === undefined || val === null) return fallback;
  const s = String(val).trim();
  return s.length > 0 ? s : fallback;
}

function isRiskFlag(val: any): boolean {
  if (!val) return false;
  const normalized = String(val).trim().toLowerCase();
  return (
    normalized.length > 0 &&
    !["no", "none", "never", "nil", "n/a", "normal", "negative", "—", "-"].includes(normalized)
  );
}

interface DataField {
  label: string;
  value: string;
  mono?: boolean;
  span?: 2;
  flag?: boolean;
}

function LedgerSection({
  title,
  subtitle,
  icon: Icon,
  fields,
  columns = 3,
}: {
  title: string;
  subtitle?: string;
  icon: React.ComponentType<{ className?: string }>;
  fields: DataField[];
  columns?: 2 | 3;
}) {
  const gridCols =
    columns === 2
      ? "grid-cols-1 sm:grid-cols-2"
      : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";

  return (
    <section className="rounded-2xl bg-card border border-border shadow-subtle overflow-hidden">
      <div className="px-4 sm:px-5 py-3.5 border-b border-border flex items-center justify-between gap-2 bg-muted/30">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-secondary text-primary flex items-center justify-center shrink-0">
            <Icon className="w-3.5 h-3.5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h3 className="text-[13px] font-semibold text-foreground truncate">{title}</h3>
            {subtitle && (
              <p className="text-[11px] text-muted-foreground truncate">{subtitle}</p>
            )}
          </div>
        </div>
      </div>

      <div className={`grid ${gridCols} gap-px bg-border`}>
        {fields.map((field, idx) => (
          <div
            key={`${field.label}-${idx}`}
            className={`p-3.5 sm:px-4 bg-card flex flex-col justify-between gap-1 ${
              field.span === 2 ? "sm:col-span-2" : ""
            }`}
          >
            <span className="text-[11px] font-medium text-muted-foreground">
              {field.label}
            </span>
            <span
              className={`text-[13px] leading-snug break-words ${
                field.value === "—"
                  ? "text-muted-foreground/70"
                  : field.flag
                    ? "font-semibold text-[#c53b2c]"
                    : "font-semibold text-foreground"
              } ${field.mono ? "tabular-nums font-mono text-xs" : ""}`}
            >
              {field.value}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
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
  const [activeTab, setActiveTab] = useState<DossierTab>("pipeline");
  const [inlineDocKey, setInlineDocKey] = useState<string | null>(null);
  const [galleryDocKey, setGalleryDocKey] = useState<string | null>(null);
  const [docZoom, setDocZoom] = useState(1);
  const [docRotation, setDocRotation] = useState(0);

  const selectInlineDoc = (key: string | null) => {
    setInlineDocKey(key);
    setDocZoom(1);
    setDocRotation(0);
  };

  const selectGalleryDoc = (key: string | null) => {
    setGalleryDocKey(key);
    setDocZoom(1);
    setDocRotation(0);
  };

  const allDocuments = useMemo(() => {
    if (!selectedReg) return [];
    const docs = selectedReg.documents || {};
    const labs = selectedReg.labReports || {};
    const mgmt = selectedReg.managementDocs || {};

    const items: Array<{
      key: string;
      group: "Identity" | "Statutory & Consent" | "Lab & Medical";
      label: string;
      doc: any;
      icon: React.ComponentType<{ className?: string }>;
    }> = [
      { key: "aadhaarFront", group: "Identity", label: "Donor Aadhaar (Front)", doc: docs.aadhaarFront, icon: ShieldCheck },
      { key: "aadhaarBack", group: "Identity", label: "Donor Aadhaar (Back)", doc: docs.aadhaarBack, icon: ShieldCheck },
      { key: "passportPhoto", group: "Identity", label: "Passport Photograph", doc: docs.passportPhoto, icon: User },
      { key: "signature", group: "Identity", label: "Donor Signature", doc: docs.signature, icon: Edit3 },
      { key: "husbandAadhaar", group: "Identity", label: "Husband Aadhaar (Front)", doc: docs.husbandAadhaar, icon: ShieldCheck },
      { key: "husbandAadhaarBack", group: "Identity", label: "Husband Aadhaar (Back)", doc: docs.husbandAadhaarBack, icon: ShieldCheck },
      { key: "husbandPan", group: "Identity", label: "Husband PAN Card", doc: docs.husbandPan, icon: FileText },
      { key: "affidavit", group: "Statutory & Consent", label: "Notarized Affidavit (Rule 14)", doc: docs.affidavit, icon: FileBadge2 },
      { key: "form13", group: "Statutory & Consent", label: "ART Form 13", doc: docs.form13 || selectedReg.form13, icon: FileCheck2 },
      { key: "form14", group: "Statutory & Consent", label: "ART Form 14", doc: docs.form14 || selectedReg.form14, icon: FileCheck2 },
      { key: "insurance", group: "Statutory & Consent", label: "Insurance Policy", doc: docs.insurance || labs.insurance, icon: ShieldCheck },
      { key: "lifeInsurance", group: "Statutory & Consent", label: "Life Insurance (Mgmt)", doc: mgmt.lifeInsurance, icon: ShieldCheck },
      { key: "healthInsurance", group: "Statutory & Consent", label: "Health Insurance (Mgmt)", doc: mgmt.healthInsurance, icon: ShieldCheck },
      { key: "viralMarkersReport", group: "Lab & Medical", label: "Viral Markers Report", doc: labs.viralMarkersReport || mgmt.viralMarkers, icon: Stethoscope },
      { key: "bloodReport", group: "Lab & Medical", label: "Blood Investigation Report", doc: labs.bloodReport || mgmt.bloodReport, icon: Activity },
      { key: "extraAttachment", group: "Statutory & Consent", label: "Extra Attachment", doc: docs.extraAttachment, icon: FileText },
      { key: "otherDocument", group: "Statutory & Consent", label: "Other Document", doc: docs.otherDocument, icon: FileText },
    ];

    if (Array.isArray(labs.viralMarkers)) {
      labs.viralMarkers.forEach((file: any, idx: number) => {
        if (file?.url) {
          items.push({
            key: `viral-${idx}`,
            group: "Lab & Medical",
            label: file.name || `Viral Marker Report #${idx + 1}`,
            doc: file,
            icon: Stethoscope,
          });
        }
      });
    } else if (labs.viralMarkers?.url) {
      items.push({
        key: "viral-single",
        group: "Lab & Medical",
        label: labs.viralMarkers.name || "Viral Markers",
        doc: labs.viralMarkers,
        icon: Stethoscope,
      });
    }

    if (Array.isArray(labs.otherReports)) {
      labs.otherReports.forEach((file: any, idx: number) => {
        if (file?.url) {
          items.push({
            key: `other-lab-${idx}`,
            group: "Lab & Medical",
            label: file.name || `Lab Report #${idx + 1}`,
            doc: file,
            icon: Stethoscope,
          });
        }
      });
    }

    return items;
  }, [selectedReg]);

  const identityDocs = useMemo(
    () => allDocuments.filter((d) => d.group === "Identity"),
    [allDocuments]
  );

  const uploadedIdentityDocs = useMemo(
    () => identityDocs.filter((d) => Boolean(d.doc?.url)),
    [identityDocs]
  );

  const uploadedAllDocs = useMemo(
    () => allDocuments.filter((d) => Boolean(d.doc?.url)),
    [allDocuments]
  );

  const activeInlineDoc = useMemo(
    () => (inlineDocKey ? identityDocs.find((d) => d.key === inlineDocKey && d.doc?.url) || null : null),
    [inlineDocKey, identityDocs]
  );

  const activeGalleryDoc = useMemo(
    () => (galleryDocKey ? allDocuments.find((d) => d.key === galleryDocKey && d.doc?.url) || null : null),
    [galleryDocKey, allDocuments]
  );

  const uploadedDocsCount = uploadedAllDocs.length;

  if (!selectedReg) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-lg" />
      </Dialog>
    );
  }

  const wf = getEggWorkflowStatus(selectedReg);
  const isDocVerified = wf.step2Complete;
  const hasAffidavit = wf.details.hasAffidavit;
  const isRegistry = wf.details.isRegistry;

  const p = selectedReg.personalInfo || {};
  const c = selectedReg.contactInfo || {};
  const m = selectedReg.medicalInfo || {};
  const d = selectedReg.donorInfo || {};
  const ec = selectedReg.emergencyContact || {};
  const ref = selectedReg.referral || {};
  const consent = selectedReg.consent || {};

  const fullCurrentAddress = [c.currentAddress, c.district, c.city, c.state, c.country]
    .filter(Boolean)
    .join(", ") + (c.pincode ? ` - ${c.pincode}` : "");

  const referralSummary = (() => {
    const parts: string[] = [];
    if (ref.sourceReferralType) parts.push(ref.sourceReferralType);
    if (ref.referrerName) parts.push(`Referrer: ${ref.referrerName}`);
    if (ref.patientOrDonorId) parts.push(`ID: ${ref.patientOrDonorId}`);
    if (ref.mobileNumber) parts.push(`Ph: ${ref.mobileNumber}`);
    if (ref.clinicName) parts.push(`Clinic: ${ref.clinicName}`);
    if (ref.department) parts.push(`Dept: ${ref.department}`);
    if (ref.employeeId) parts.push(`Emp ID: ${ref.employeeId}`);
    if (ref.otherSourceDetails) parts.push(ref.otherSourceDetails);
    if (selectedReg.agentCode) parts.push(`Agent: ${selectedReg.agentCode}`);
    if (selectedReg.referredBy) parts.push(`By: ${selectedReg.referredBy}`);
    return parts.length > 0 ? parts.join(" · ") : "Direct / Online Intake";
  })();

  const completedStepsCount = [
    wf.step1Complete,
    wf.step2Complete,
    wf.step3Complete,
    wf.step4Complete,
  ].filter(Boolean).length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="rounded-2xl w-[98vw] sm:w-[96vw] lg:w-[95vw] xl:w-[94vw] max-w-[1520px] bg-background border border-border shadow-2xl p-0 sm:p-0 max-h-[94vh] flex flex-col overflow-hidden"
      >
        <div className="flex flex-col flex-1 overflow-hidden min-h-0">
          {/* Sticky Clinical Dossier Header */}
          <div className="bg-card border-b border-border px-4 sm:px-6 lg:px-7 pt-4 pb-0 shrink-0 z-20">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 pb-4">
              <div className="flex items-start sm:items-center justify-between gap-3 min-w-0">
                <div className="flex items-center gap-3.5 min-w-0">
                {selectedReg.documents?.passportPhoto?.url ? (
                  <button
                    type="button"
                    onClick={() =>
                      onPreviewMedia({
                        url: selectedReg.documents.passportPhoto.url,
                        title: "Passport Photo",
                      })
                    }
                    className="focus-ring rounded-xl shrink-0 cursor-pointer group relative overflow-hidden border-2 border-primary/25"
                    aria-label="Preview passport photograph"
                  >
                    <img
                      alt={p.fullName || "Donor Passport Photo"}
                      src={selectedReg.documents.passportPhoto.url}
                      className="w-13 h-13 sm:w-14 sm:h-14 object-cover group-hover:scale-105 transition-transform"
                    />
                  </button>
                ) : (
                  <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-xl bg-secondary flex items-center justify-center text-[11px] font-semibold text-muted-foreground border border-border shrink-0">
                    No Photo
                  </div>
                )}

                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="font-heading text-lg sm:text-xl font-bold text-foreground tracking-[-0.02em] truncate">
                      {displayVal(p.fullName, "Unnamed Applicant")}
                    </h2>
                    {p.bloodGroup && (
                      <span className="text-xs px-2 py-0.5 rounded-md bg-[#c53b2c]/10 text-[#c53b2c] font-bold border border-[#c53b2c]/20 tabular-nums">
                        {p.bloodGroup}
                      </span>
                    )}
                    <StatusBadge
                      status={selectedReg.status === "SUBMITTED" ? "NEW" : selectedReg.status || "NEW"}
                      size="xs"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums">
                    <span>
                      Reg ID:{" "}
                      <strong className="font-mono text-foreground">{displayVal(selectedReg.registrationId)}</strong>
                    </span>
                    {selectedReg.donorId && (
                      <>
                        <span aria-hidden="true" className="text-border">·</span>
                        <span>
                          Donor ID:{" "}
                          <strong className="font-mono text-primary">{selectedReg.donorId}</strong>
                        </span>
                      </>
                    )}
                    <span aria-hidden="true" className="text-border">·</span>
                    <span>Egg Donor</span>
                    <span aria-hidden="true" className="text-border">·</span>
                    <span>Age {displayVal(p.age)} Yrs</span>
                    {selectedReg.createdAt && (
                      <>
                        <span aria-hidden="true" className="text-border">·</span>
                        <span>Submitted {formatDisplayDate(selectedReg.createdAt)}</span>
                      </>
                    )}
                  </p>
                </div>
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => onOpenChange(false)}
                  aria-label="Close registration details"
                  className="lg:hidden shrink-0 text-muted-foreground hover:text-foreground hover:bg-secondary"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </Button>
              </div>

              <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0 w-full lg:w-auto">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onOpenPrint(selectedReg)}
                  className="min-h-[40px] sm:min-h-[36px] w-full sm:w-auto"
                >
                  <Printer className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                  <span>Print Forms</span>
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    onOpenEdit(selectedReg);
                    onOpenChange(false);
                  }}
                  className="min-h-[40px] sm:min-h-[36px] w-full sm:w-auto"
                >
                  <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Edit Registration</span>
                </Button>
                <div className="hidden lg:flex items-center pl-2 ml-1 border-l border-border">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => onOpenChange(false)}
                    aria-label="Close registration details"
                    className="text-muted-foreground hover:text-foreground hover:bg-secondary"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Primary Dossier View Tabs */}
            <div
              role="tablist"
              aria-label="Registration dossier sections"
              className="flex items-center gap-1 overflow-x-auto no-scrollbar"
            >
              {[
                {
                  id: "pipeline" as const,
                  label: "Approval Pipeline",
                  badge: `${completedStepsCount}/4`,
                  icon: ShieldCheck,
                },
                {
                  id: "full_data" as const,
                  label: "Full Registration Data",
                  badge: "All Fields",
                  icon: ClipboardList,
                },
                {
                  id: "documents" as const,
                  label: "Documents & Labs",
                  badge: `${uploadedDocsCount} files`,
                  icon: FolderOpen,
                },
              ].map((tab) => {
                const Icon = tab.icon;
                const selected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative focus-visible:outline-none focus-visible:bg-secondary/60 min-h-[42px] px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
                      selected
                        ? "text-primary after:absolute after:bottom-0 after:inset-x-0 after:h-[2px] after:bg-primary after:rounded-full"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{tab.label}</span>
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md tabular-nums ${
                        selected
                          ? "bg-secondary text-primary"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {tab.badge}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scrollable Dossier Body */}
          <div className="overflow-y-auto flex-1 p-4 sm:p-6 lg:p-7 space-y-5 sm:space-y-6">
            {/* ============================================================== */}
            {/* TAB 1: APPROVAL PIPELINE (4-Step Gated Review & Actions)        */}
            {/* ============================================================== */}
            {activeTab === "pipeline" && (
              <>
                {/* 4-Step Pipeline Stepper (Unified Hairline Strip) */}
                <div className="rounded-2xl bg-card border border-border shadow-subtle overflow-hidden">
                  <div className="px-4 sm:px-5 py-3 border-b border-border flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-primary" aria-hidden="true" />
                      <h3 className="text-xs font-semibold text-foreground">
                        Egg Donor Approval Pipeline
                      </h3>
                    </div>
                    {wf.allComplete ? (
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800 inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" aria-hidden="true" /> Ready for Management
                      </span>
                    ) : (
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-[#faf7f0] text-[#9c7624] border border-[#e3c582]/50 dark:bg-[#2a2518] dark:text-[#e3c582] inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" aria-hidden="true" /> Step {Math.min(completedStepsCount + 1, 4)} of 4 Active
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-border">
                    {[
                      {
                        num: 1,
                        label: "Registration Info",
                        sublabel: "Personal, spouse & contact data",
                        done: wf.step1Complete,
                        locked: false,
                      },
                      {
                        num: 2,
                        label: "Document Verification",
                        sublabel: wf.step2Complete
                          ? "Identity docs matched with form"
                          : "Review uploaded docs vs form",
                        done: wf.step2Complete,
                        locked: false,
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
                      },
                    ].map((step) => (
                      <div
                        key={step.num}
                        className={`p-3.5 sm:p-4 flex items-start gap-2.5 ${
                          step.done
                            ? "bg-card"
                            : step.locked
                              ? "bg-muted/60"
                              : "bg-[#faf7f0]/75 dark:bg-[#2a2518]/35"
                        }`}
                      >
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 mt-0.5 ${
                            step.done
                              ? "bg-primary text-white"
                              : step.locked
                                ? "bg-muted text-muted-foreground border border-border"
                                : "bg-[#d9a441] text-white"
                          }`}
                        >
                          {step.done ? (
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : step.locked ? (
                            <Lock className="w-3 h-3" aria-hidden="true" />
                          ) : (
                            step.num
                          )}
                        </div>
                        <div className="min-w-0">
                          <p
                            className={`text-xs font-semibold truncate ${
                              step.locked ? "text-muted-foreground" : "text-foreground"
                            }`}
                          >
                            {step.label}
                          </p>
                          <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">
                            {step.sublabel}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Step 1 & 2: Side-by-Side Form vs Identity Documents */}
                <div className="rounded-2xl border border-border bg-card shadow-subtle overflow-hidden">
                  <div className="p-4 sm:p-5 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div>
                      <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                        Step 1 &amp; 2 — Identity &amp; Form Verification
                      </h3>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Compare submitted applicant &amp; husband details side-by-side against uploaded Aadhaar, photograph, and signature.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {isDocVerified ? (
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800 inline-flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> Verified
                        </span>
                      ) : (
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#faf7f0] text-[#9c7624] border border-[#e3c582]/50 dark:bg-[#2a2518] dark:text-[#e3c582] inline-flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" /> Verification Pending
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 xl:grid-cols-12 divide-y xl:divide-y-0 xl:divide-x divide-border">
                    {/* Left: Submitted Form Identity Summary */}
                    <div className="xl:col-span-5 bg-card flex flex-col">
                      <div className="px-4 sm:px-5 py-3 bg-muted/30 border-b border-border flex items-center justify-between">
                        <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                          <FileText className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                          Submitted Form Details
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveTab("full_data")}
                          className="focus-ring text-[11px] font-semibold text-primary hover:text-[#c53b2c] transition-colors cursor-pointer"
                        >
                          View All Fields →
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-border border-b border-border">
                        {[
                          { label: "Donor Full Name", value: displayVal(p.fullName) },
                          { label: "Husband / Spouse Name", value: displayVal(p.husbandName || p.spouseName) },
                          { label: "Date of Birth & Age", value: `${displayVal(p.dateOfBirth)} (${displayVal(p.age)} Yrs)`, mono: true },
                          { label: "Aadhaar Number", value: displayVal(p.aadhaarNumber), mono: true },
                          { label: "PAN Number", value: displayVal(p.panNumber), mono: true },
                          { label: "Marital Status & Blood", value: `${displayVal(p.maritalStatus)} · ${displayVal(p.bloodGroup)}` },
                          { label: "Mobile & Alt. Mobile", value: [c.mobileNumber, c.alternateMobile].filter(Boolean).join(" / ") || "—", mono: true },
                          { label: "Email Address", value: displayVal(c.emailAddress) },
                          { label: "Education & Occupation", value: `${displayVal(p.education)} · ${displayVal(p.occupation)}`, span: 2 },
                          { label: "Current Residential Address", value: fullCurrentAddress || "—", span: 2 },
                          { label: "Referral / Sourcing", value: referralSummary, span: 2 },
                        ].map((item, idx) => (
                          <div
                            key={idx}
                            className={`p-3 sm:px-4 bg-card flex flex-col gap-0.5 ${
                              item.span === 2 ? "sm:col-span-2" : ""
                            }`}
                          >
                            <span className="text-[11px] font-medium text-muted-foreground">
                              {item.label}
                            </span>
                            <span
                              className={`text-[13px] font-semibold text-foreground break-words ${
                                item.mono ? "font-mono text-xs tabular-nums" : ""
                              }`}
                            >
                              {item.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Right: Uploaded Identity Documents Grid OR Inline Side-by-Side Inspector */}
                    <div className="xl:col-span-7 flex flex-col bg-card">
                      <div className="px-4 sm:px-5 py-3 bg-muted/30 border-b border-border flex items-center justify-between gap-2">
                        {activeInlineDoc ? (
                          <div className="flex items-center gap-2 min-w-0">
                            <button
                              type="button"
                              onClick={() => selectInlineDoc(null)}
                              className="focus-ring text-xs font-semibold text-primary hover:text-[#c53b2c] inline-flex items-center gap-1 cursor-pointer shrink-0"
                            >
                              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>All Docs</span>
                            </button>
                            <span aria-hidden="true" className="text-border">·</span>
                            <span className="text-xs font-semibold text-foreground truncate">
                              {activeInlineDoc.label}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                            <ShieldCheck className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                            Uploaded Identity Documents
                          </span>
                        )}

                        {activeInlineDoc ? (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => setDocZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))))}
                              className="focus-ring p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary cursor-pointer"
                              aria-label="Zoom out"
                              title="Zoom out"
                            >
                              <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                            <span className="text-[11px] font-semibold text-muted-foreground tabular-nums w-10 text-center">
                              {Math.round(docZoom * 100)}%
                            </span>
                            <button
                              type="button"
                              onClick={() => setDocZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))}
                              className="focus-ring p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary cursor-pointer"
                              aria-label="Zoom in"
                              title="Zoom in"
                            >
                              <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDocRotation((r) => (r + 90) % 360)}
                              className="focus-ring p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary cursor-pointer"
                              aria-label="Rotate 90 degrees"
                              title="Rotate 90°"
                            >
                              <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                            <a
                              href={activeInlineDoc.doc.url}
                              download={activeInlineDoc.doc.fileName || activeInlineDoc.label}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="focus-ring p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary"
                              aria-label="Download document"
                              title="Download"
                            >
                              <Download className="w-3.5 h-3.5" aria-hidden="true" />
                            </a>
                            <button
                              type="button"
                              onClick={() =>
                                onPreviewMedia({
                                  url: activeInlineDoc.doc.url,
                                  title: activeInlineDoc.label,
                                })
                              }
                              className="focus-ring p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary cursor-pointer"
                              aria-label="Pop out full screen"
                              title="Pop out"
                            >
                              <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setActiveTab("documents")}
                            className="focus-ring text-[11px] font-semibold text-primary hover:text-[#c53b2c] transition-colors cursor-pointer"
                          >
                            All {uploadedDocsCount} Files →
                          </button>
                        )}
                      </div>

                      {activeInlineDoc ? (
                        <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                          {/* Enlarged Inline Canvas */}
                          <div className="relative w-full h-[360px] sm:h-[420px] rounded-xl border border-border bg-muted/40 overflow-auto flex items-center justify-center">
                            {!activeInlineDoc.doc.url.toLowerCase().endsWith(".pdf") ? (
                              <img
                                src={activeInlineDoc.doc.url}
                                alt={activeInlineDoc.label}
                                className="max-w-full max-h-full object-contain transition-transform duration-150 select-none"
                                style={{
                                  transform: `scale(${docZoom}) rotate(${docRotation}deg)`,
                                }}
                              />
                            ) : (
                              <iframe
                                src={activeInlineDoc.doc.url}
                                title={activeInlineDoc.label}
                                className="w-full h-full border-0"
                              />
                            )}
                          </div>

                          {/* Filmstrip & Prev/Next Switcher */}
                          <div className="flex items-center justify-between gap-2 pt-1">
                            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                              {uploadedIdentityDocs.map((docItem) => {
                                const isCurrent = docItem.key === activeInlineDoc.key;
                                return (
                                  <button
                                    key={docItem.key}
                                    type="button"
                                    onClick={() => selectInlineDoc(docItem.key)}
                                    className={`focus-ring px-2.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer border ${
                                      isCurrent
                                        ? "bg-primary text-white border-primary"
                                        : "bg-card text-muted-foreground border-border hover:text-foreground hover:bg-secondary"
                                    }`}
                                  >
                                    {docItem.label.replace("Donor ", "").replace("Husband ", "H. ")}
                                  </button>
                                );
                              })}
                            </div>

                            {uploadedIdentityDocs.length > 1 && (
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const idx = uploadedIdentityDocs.findIndex((d) => d.key === activeInlineDoc.key);
                                    const prevIdx = (idx - 1 + uploadedIdentityDocs.length) % uploadedIdentityDocs.length;
                                    selectInlineDoc(uploadedIdentityDocs[prevIdx].key);
                                  }}
                                  className="focus-ring p-1.5 rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-secondary cursor-pointer"
                                  aria-label="Previous document"
                                >
                                  <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const idx = uploadedIdentityDocs.findIndex((d) => d.key === activeInlineDoc.key);
                                    const nextIdx = (idx + 1) % uploadedIdentityDocs.length;
                                    selectInlineDoc(uploadedIdentityDocs[nextIdx].key);
                                  }}
                                  className="focus-ring p-1.5 rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-secondary cursor-pointer"
                                  aria-label="Next document"
                                >
                                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                          {identityDocs.map((item) => {
                            const hasDoc = Boolean(item.doc?.url);
                            const isImg =
                              hasDoc && !item.doc.url.toLowerCase().endsWith(".pdf");
                            const DocIcon = item.icon;

                            return (
                              <div
                                key={item.key}
                                className={`p-3 rounded-xl border flex flex-col justify-between gap-2.5 ${
                                  hasDoc
                                    ? "bg-card border-border"
                                    : "bg-muted/35 border-dashed border-border"
                                }`}
                              >
                                <div className="flex items-center justify-between gap-1.5">
                                  <span className="text-[11px] font-semibold text-foreground flex items-center gap-1.5 min-w-0">
                                    <DocIcon className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
                                    <span className="truncate">{item.label}</span>
                                  </span>
                                  <span
                                    className={`text-[10px] font-semibold px-1.5 py-0.5 rounded shrink-0 ${
                                      hasDoc
                                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                                        : "bg-rose-50 text-[#c53b2c] dark:bg-rose-950/40 dark:text-rose-300"
                                    }`}
                                  >
                                    {hasDoc ? "Uploaded" : "Missing"}
                                  </span>
                                </div>

                                {hasDoc && isImg ? (
                                  <button
                                    type="button"
                                    onClick={() => selectInlineDoc(item.key)}
                                    className="focus-ring w-full h-32 rounded-lg overflow-hidden border border-border bg-muted/40 cursor-pointer relative group flex items-center justify-center"
                                  >
                                    <img
                                      src={item.doc.url}
                                      alt={item.label}
                                      className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                                    />
                                    <span className="absolute inset-0 bg-[#162d34]/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-[11px] font-semibold gap-1.5">
                                      <Eye className="w-3.5 h-3.5" aria-hidden="true" /> Inspect Here
                                    </span>
                                  </button>
                                ) : hasDoc ? (
                                  <button
                                    type="button"
                                    onClick={() => selectInlineDoc(item.key)}
                                    className="focus-ring w-full h-32 rounded-lg border border-border bg-muted/40 flex flex-col items-center justify-center text-muted-foreground hover:text-foreground text-xs gap-1.5 cursor-pointer transition-colors"
                                  >
                                    <FileText className="w-7 h-7 text-[#c53b2c]" aria-hidden="true" />
                                    <span className="text-[11px] font-medium">Inspect PDF</span>
                                  </button>
                                ) : (
                                  <div className="w-full h-32 rounded-lg border border-dashed border-border flex items-center justify-center text-muted-foreground text-[11px]">
                                    Not uploaded
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Step 2 Verification Action Bar */}
                  <div className="p-4 sm:px-5 border-t border-border bg-muted/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="text-xs">
                      {isDocVerified ? (
                        <span className="text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                          Identity verified against registration data. Step 2 complete.
                        </span>
                      ) : (
                        <span className="text-muted-foreground">
                          Confirm that the name, husband name, age, and Aadhaar on the uploaded cards match the form.
                        </span>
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
                          className="min-h-[40px] sm:min-h-[36px] text-xs text-[#c53b2c] border-[#c53b2c]/30 hover:bg-[#c53b2c]/5 w-full sm:w-auto"
                        >
                          {actionLoading ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                          ) : (
                            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          <span>Reset Verification</span>
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => onVerifyDocuments(true)}
                          disabled={actionLoading}
                          className="min-h-[42px] sm:min-h-[38px] text-xs font-semibold px-4 bg-primary hover:bg-[#1d3840] text-white w-full sm:w-auto"
                        >
                          {actionLoading ? (
                            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                          ) : (
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          )}
                          <span>Confirm &amp; Verify Documents</span>
                        </Button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Step 3: Statutory Affidavit (Rule 14) */}
                <div
                  className={`p-4 sm:p-5 rounded-2xl border shadow-subtle transition-colors ${
                    !isDocVerified
                      ? "bg-muted/30 border-dashed border-border"
                      : "bg-card border-border"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3.5 mb-4 border-b border-border">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-secondary text-primary flex items-center justify-center shrink-0">
                        {!isDocVerified ? (
                          <Lock className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                        ) : (
                          <FileBadge2 className="w-4 h-4" aria-hidden="true" />
                        )}
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-foreground">
                          Step 3 — Statutory Affidavit (ART Act 2021, Rule 14)
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          Download pre-filled template, execute on non-judicial stamp paper with notary seal, and upload.
                        </p>
                      </div>
                    </div>

                    {hasAffidavit ? (
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800 inline-flex items-center gap-1.5 self-start sm:self-auto shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> Affidavit Uploaded
                      </span>
                    ) : isDocVerified ? (
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#faf7f0] text-[#9c7624] border border-[#e3c582]/50 dark:bg-[#2a2518] dark:text-[#e3c582] inline-flex items-center gap-1.5 self-start sm:self-auto shrink-0">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" /> Upload Required
                      </span>
                    ) : (
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-muted text-muted-foreground border border-border inline-flex items-center gap-1.5 self-start sm:self-auto shrink-0">
                        <Lock className="w-3.5 h-3.5" aria-hidden="true" /> Complete Step 2 First
                      </span>
                    )}
                  </div>

                  {!isDocVerified ? (
                    <div className="p-4 text-center text-xs text-muted-foreground bg-muted/40 rounded-xl border border-dashed border-border">
                      Verify identity documents in Step 2 above to unlock affidavit generation and upload.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
                      <div className="p-4 bg-muted/30 rounded-xl border border-border space-y-3">
                        <h4 className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                          <Download className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                          Download Pre-Filled Affidavit Template
                        </h4>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          Opens the print-ready statutory affidavit pre-populated with donor details, blank e-stamp page, and verification clauses.
                        </p>
                        <Button
                          size="sm"
                          onClick={() => downloadEggAffidavitTemplate(selectedReg)}
                          className="w-full min-h-[40px]"
                        >
                          <Download className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Download &amp; Print Template</span>
                        </Button>
                      </div>

                      <div className="p-4 bg-muted/30 rounded-xl border border-border space-y-3">
                        <h4 className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                          <Upload className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                          Signed &amp; Notarized Affidavit
                        </h4>

                        {hasAffidavit ? (
                          <div className="space-y-3">
                            <div className="p-3 bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-xl flex items-center justify-between gap-2 text-xs">
                              <div className="flex items-center gap-2 min-w-0">
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                                <span className="font-mono text-foreground text-[11px] truncate">
                                  {selectedReg.documents?.affidavit?.fileName || "affidavit.pdf"}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  onPreviewMedia({
                                    url: selectedReg.documents?.affidavit?.url,
                                    title: "Uploaded Affidavit",
                                  })
                                }
                                className="focus-ring text-xs text-primary hover:text-[#c53b2c] font-semibold inline-flex items-center gap-1 cursor-pointer bg-card px-2.5 py-1 rounded-lg border border-border shrink-0"
                              >
                                <Eye className="w-3.5 h-3.5" aria-hidden="true" /> View
                              </button>
                            </div>

                            <FileUploadField
                              label="Replace Notarized Affidavit"
                              value={selectedReg.documents?.affidavit as any}
                              folder="affidavit"
                              accept=".pdf,.png,.jpg,.jpeg,.webp"
                              onChange={onAffidavitUpload}
                              description="Upload a replacement signed & notarized affidavit file, or remove."
                            />
                          </div>
                        ) : (
                          <FileUploadField
                            label="Upload Notarized Affidavit (PDF / Image)"
                            value={undefined as any}
                            folder="affidavit"
                            accept=".pdf,.png,.jpg,.jpeg,.webp"
                            onChange={onAffidavitUpload}
                          />
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Step 4: Hospital Allocation & Deal Tier */}
                <div
                  className={`p-4 sm:p-5 rounded-2xl border shadow-subtle transition-colors ${
                    !hasAffidavit
                      ? "bg-muted/30 border-dashed border-border"
                      : "bg-card border-border"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3.5 mb-4 border-b border-border">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-secondary text-primary flex items-center justify-center shrink-0">
                        {!hasAffidavit ? (
                          <Lock className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                        ) : (
                          <Building2 className="w-4 h-4" aria-hidden="true" />
                        )}
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-foreground">
                          Step 4 — Hospital Allocation &amp; Deal Configuration
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          Assign partner ART clinic, deal tier (Registry, Normal, Profile), and schedule dates.
                        </p>
                      </div>
                    </div>

                    {wf.step4Complete ? (
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800 inline-flex items-center gap-1.5 self-start sm:self-auto shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> Configured
                      </span>
                    ) : hasAffidavit ? (
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-secondary text-primary border border-primary/25 inline-flex items-center gap-1.5 self-start sm:self-auto shrink-0">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" /> Setup Required
                      </span>
                    ) : (
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-muted text-muted-foreground border border-border inline-flex items-center gap-1.5 self-start sm:self-auto shrink-0">
                        <Lock className="w-3.5 h-3.5" aria-hidden="true" /> Upload Affidavit First
                      </span>
                    )}
                  </div>

                  {!hasAffidavit ? (
                    <div className="p-4 text-center text-xs text-muted-foreground bg-muted/40 rounded-xl border border-dashed border-border">
                      Upload the signed &amp; notarized affidavit in Step 3 to unlock hospital and deal configuration.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* 3 Deal Tiers (No Emojis — Clean Icons) */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {[
                          {
                            id: "registry",
                            label: "Registry Tier",
                            icon: Landmark,
                            active: isRegistry,
                            desc: "Direct ART Bank Registry allocation. ₹0 donor payout required.",
                          },
                          {
                            id: "normal",
                            label: "Normal Tier",
                            icon: User,
                            active:
                              !isRegistry &&
                              (selectedReg.donorDeal?.donorCategory === "normal" ||
                                selectedReg.clinicDeal?.donorCategory === "normal"),
                            desc: "Standard donor tier with custom donor compensation deal.",
                          },
                          {
                            id: "profile",
                            label: "Profile Tier",
                            icon: Star,
                            active:
                              !isRegistry &&
                              (selectedReg.donorDeal?.donorCategory === "profile" ||
                                selectedReg.clinicDeal?.donorCategory === "profile"),
                            desc: "Premium profile tier with custom donor compensation deal.",
                          },
                        ].map((tier) => {
                          const TierIcon = tier.icon;
                          return (
                            <div
                              key={tier.id}
                              className={`p-3.5 rounded-xl border text-xs space-y-1 transition-colors ${
                                tier.active
                                  ? "bg-secondary/70 border-primary/40 ring-1 ring-primary/20"
                                  : "bg-muted/30 border-border"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-semibold text-foreground inline-flex items-center gap-1.5">
                                  <TierIcon className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                                  {tier.label}
                                </span>
                                {tier.active && (
                                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-primary text-white">
                                    Active
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-muted-foreground leading-relaxed">
                                {tier.desc}
                              </p>
                            </div>
                          );
                        })}
                      </div>

                      {/* 4-Column Deal & Schedule Summary (Hairline Ledger) */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-border rounded-xl border border-border overflow-hidden">
                        <div className="p-3.5 bg-card space-y-1">
                          <span className="text-[11px] font-medium text-muted-foreground flex items-center gap-1">
                            <Building2 className="w-3 h-3 text-primary" aria-hidden="true" /> Assigned Hospital
                          </span>
                          <div className="text-[13px] font-semibold text-foreground">
                            {selectedReg.assignedHospital?.name || (
                              <span className="text-[#9c7624]">Not assigned yet</span>
                            )}
                          </div>
                          {selectedReg.assignedHospital?.city && (
                            <div className="text-[11px] text-muted-foreground">
                              {selectedReg.assignedHospital.city}
                              {selectedReg.assignedHospital.state ? `, ${selectedReg.assignedHospital.state}` : ""}
                            </div>
                          )}
                        </div>

                        <div className="p-3.5 bg-card space-y-1">
                          <span className="text-[11px] font-medium text-muted-foreground flex items-center gap-1">
                            <CreditCard className="w-3 h-3 text-primary" aria-hidden="true" /> Donor Deal
                          </span>
                          {isRegistry ? (
                            <div className="text-[13px] font-semibold text-primary">Registry (₹0 Payout)</div>
                          ) : Number(selectedReg.donorDeal?.compensationAmount || selectedReg.donorDeal?.totalAgreedAmount || 0) > 0 ? (
                            <div className="text-sm font-bold text-foreground tabular-nums">
                              ₹
                              {Number(
                                selectedReg.donorDeal.compensationAmount ||
                                  selectedReg.donorDeal.totalAgreedAmount
                              ).toLocaleString("en-IN")}
                            </div>
                          ) : (
                            <div className="text-xs font-semibold text-[#9c7624]">Not configured</div>
                          )}
                          <div className="text-[11px] text-muted-foreground">
                            {selectedReg.donorDeal?.paymentTerms || "Full on Retrieval"}
                          </div>
                        </div>

                        <div className="p-3.5 bg-card space-y-1">
                          <span className="text-[11px] font-medium text-muted-foreground flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-primary" aria-hidden="true" /> Recruitment Date
                          </span>
                          <div className="text-[13px] font-semibold text-foreground tabular-nums">
                            {formatDisplayDate(selectedReg.recruitmentDate) || "—"}
                          </div>
                        </div>

                        <div className="p-3.5 bg-card space-y-1">
                          <span className="text-[11px] font-medium text-muted-foreground flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-primary" aria-hidden="true" /> Supply / Pickup Date
                          </span>
                          <div className="text-[13px] font-semibold text-foreground tabular-nums">
                            {formatDisplayDate(selectedReg.supplyDate || selectedReg.pickupDate) || "—"}
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-end">
                        <Button
                          size="sm"
                          onClick={() => onOpenDealModal(selectedReg)}
                          className="min-h-[40px] sm:min-h-[36px] w-full sm:w-auto"
                        >
                          <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {selectedReg.assignedHospital
                              ? "Edit Hospital & Deal Setup"
                              : "Select Hospital & Configure Deal"}
                          </span>
                        </Button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Reviewer Remarks & Pipeline Actions */}
                <div className="p-4 sm:p-5 rounded-2xl bg-card border border-border shadow-subtle space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold text-foreground">
                      Clinical Reviewer Remarks &amp; Application Decision
                    </h3>
                    {["APPROVED", "FILE_COMPLETED", "COMPLETED", "WAITING_FORM13"].includes(
                      selectedReg.status
                    ) && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-semibold border border-emerald-200 dark:border-emerald-800">
                        <Check className="w-3.5 h-3.5" aria-hidden="true" /> Approved &amp; in Management
                      </span>
                    )}
                  </div>
                  <textarea
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    placeholder="Enter clinical assessment notes or verification remarks..."
                    rows={2}
                    className="focus-ring w-full p-3 text-xs bg-background border border-border rounded-xl text-foreground placeholder:text-muted-foreground"
                  />

                  <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2 justify-end pt-1">
                    <Button
                      size="sm"
                      disabled={actionLoading}
                      onClick={() =>
                        onUpdateStatus(selectedReg.registrationId, "UNDER_REVIEW")
                      }
                      variant="outline"
                      className="min-h-[42px] sm:min-h-[36px] text-xs w-full sm:w-auto"
                    >
                      <Clock className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                      <span>Mark Under Review</span>
                    </Button>
                    <Button
                      size="sm"
                      disabled={actionLoading}
                      onClick={() =>
                        onUpdateStatus(selectedReg.registrationId, "REJECTED")
                      }
                      variant="outline"
                      className="min-h-[42px] sm:min-h-[36px] text-xs text-[#c53b2c] border-[#c53b2c]/30 hover:bg-[#c53b2c]/5 w-full sm:w-auto"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Reject Application</span>
                    </Button>
                  </div>
                </div>
              </>
            )}

            {/* ============================================================== */}
            {/* TAB 2: FULL REGISTRATION DATA (100% OF SUBMITTED FIELDS)        */}
            {/* ============================================================== */}
            {activeTab === "full_data" && (
              <div className="space-y-5">
                <LedgerSection
                  title="Personal, Family & Physical Profile"
                  subtitle="Identity, demographics, physical attributes, and spouse details"
                  icon={User}
                  fields={[
                    { label: "Full Name", value: displayVal(p.fullName) },
                    { label: "Gender", value: displayVal(p.gender, "Female") },
                    { label: "Date of Birth", value: displayVal(p.dateOfBirth), mono: true },
                    { label: "Age", value: p.age ? `${p.age} Years` : "—", mono: true },
                    { label: "Blood Group", value: displayVal(p.bloodGroup) },
                    { label: "Marital Status", value: displayVal(p.maritalStatus) },
                    { label: "Aadhaar Number", value: displayVal(p.aadhaarNumber), mono: true },
                    { label: "PAN Number", value: displayVal(p.panNumber), mono: true },
                    { label: "Religion", value: displayVal(p.religion) },
                    { label: "Education", value: displayVal(p.education) },
                    { label: "Occupation", value: displayVal(p.occupation) },
                    { label: "Monthly Income", value: displayVal(p.monthlyIncome) },
                    { label: "Height", value: displayVal(p.height) },
                    { label: "Weight", value: displayVal(p.weight) },
                    { label: "Complexion", value: displayVal(p.complexion) },
                    { label: "Eye Color", value: displayVal(p.eyeColor) },
                    { label: "Hair Color", value: displayVal(p.hairColor) },
                    { label: "Hobbies / Interests", value: displayVal(p.hobby) },
                    { label: "Husband / Spouse Name", value: displayVal(p.husbandName || p.spouseName) },
                    { label: "Husband Occupation", value: displayVal(p.husbandOccupation || p.spouseOccupation) },
                    { label: "Husband Education", value: displayVal(p.husbandEducation || p.spouseEducation) },
                    { label: "Father's Name", value: displayVal(p.fatherName) },
                    { label: "Mother's Name", value: displayVal(p.motherName) },
                  ]}
                />

                <LedgerSection
                  title="Contact & Residential Information"
                  subtitle="Phone numbers, email, and current / permanent addresses"
                  icon={MapPin}
                  fields={[
                    { label: "Primary Mobile", value: displayVal(c.mobileNumber), mono: true },
                    { label: "Alternate Mobile", value: displayVal(c.alternateMobile), mono: true },
                    { label: "Email Address", value: displayVal(c.emailAddress) },
                    { label: "Current Address", value: displayVal(c.currentAddress), span: 2 },
                    { label: "Pincode", value: displayVal(c.pincode), mono: true },
                    { label: "Permanent Address", value: displayVal(c.permanentAddress), span: 2 },
                    { label: "City / Town", value: displayVal(c.city) },
                    { label: "District", value: displayVal(c.district) },
                    { label: "State", value: displayVal(c.state) },
                    { label: "Country", value: displayVal(c.country, "India") },
                  ]}
                />

                <LedgerSection
                  title="Medical & Lifestyle Screening"
                  subtitle="Clinical risk factors, lifestyle habits, and family medical history"
                  icon={Stethoscope}
                  fields={[
                    { label: "Diabetes", value: displayVal(m.diabetes), flag: isRiskFlag(m.diabetes) },
                    { label: "Hypertension", value: displayVal(m.hypertension), flag: isRiskFlag(m.hypertension) },
                    { label: "Smoking Status", value: displayVal(m.smokingStatus), flag: isRiskFlag(m.smokingStatus) },
                    { label: "Alcohol Consumption", value: displayVal(m.alcoholConsumption), flag: isRiskFlag(m.alcoholConsumption) },
                    { label: "Drug Use", value: displayVal(m.drugUse), flag: isRiskFlag(m.drugUse) },
                    { label: "Child Abnormality History", value: displayVal(m.childAbnormalityHistory), flag: isRiskFlag(m.childAbnormalityHistory) },
                    { label: "Genetic Disorders", value: displayVal(m.geneticDisorders), flag: isRiskFlag(m.geneticDisorders) },
                    { label: "Infectious Diseases", value: displayVal(m.infectiousDiseases), flag: isRiskFlag(m.infectiousDiseases) },
                    { label: "Psychological History", value: displayVal(m.psychologicalHistory), flag: isRiskFlag(m.psychologicalHistory) },
                    { label: "Previous Surgeries", value: displayVal(m.previousSurgeries) },
                    { label: "Allergies", value: displayVal(m.allergies) },
                    { label: "Current Medications", value: displayVal(m.currentMedications) },
                    { label: "General Medical History", value: displayVal(m.medicalHistory), span: 2 },
                    { label: "Fertility History", value: displayVal(m.fertilityHistory) },
                    { label: "Family Medical History", value: displayVal(m.familyMedicalHistory), span: 2 },
                  ]}
                />

                <LedgerSection
                  title="Gynecological, Obstetric & Donor History"
                  subtitle="Reproductive history, deliveries, hormonal details, and prior donations"
                  icon={Heart}
                  fields={[
                    { label: "Menstrual Cycle Details", value: displayVal(d.menstrualCycleDetails) },
                    { label: "Pregnancy History", value: displayVal(d.pregnancyHistory) },
                    { label: "Previous Egg Donation", value: displayVal(d.previousEggDonation), flag: isRiskFlag(d.previousEggDonation) },
                    { label: "Number of Deliveries", value: displayVal(d.numberOfDeliveries), mono: true },
                    { label: "Number of Abortions", value: displayVal(d.numberOfAbortions), mono: true },
                    { label: "Ovarian Reserve", value: displayVal(d.ovarianReserve) },
                    { label: "IVF History", value: displayVal(d.ivfHistory) },
                    { label: "Hormonal Test Details", value: displayVal(d.hormonalTestDetails) },
                    { label: "Contraceptive History", value: displayVal(d.contraceptiveHistory) },
                    { label: "Blood Transfusion History", value: displayVal(d.bloodTransfusionHistory), flag: isRiskFlag(d.bloodTransfusionHistory) },
                    { label: "Substance Abuse History", value: displayVal(d.substanceAbuseHistory), flag: isRiskFlag(d.substanceAbuseHistory) },
                    { label: "Obstetric History", value: displayVal(d.obstetricHistory), span: 2 },
                    { label: "Other Points of Note", value: displayVal(d.otherPointsOfNote), span: 2 },
                  ]}
                />

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <LedgerSection
                    title="Emergency Contact"
                    subtitle="Designated next-of-kin contact details"
                    icon={Phone}
                    columns={2}
                    fields={[
                      { label: "Contact Person Name", value: displayVal(ec.contactPersonName) },
                      { label: "Relationship", value: displayVal(ec.relationship) },
                      { label: "Phone Number", value: displayVal(ec.phoneNumber), mono: true },
                      { label: "Address", value: displayVal(ec.address) },
                    ]}
                  />

                  <LedgerSection
                    title="Referral & Sourcing Attribution"
                    subtitle="How the donor candidate was sourced"
                    icon={Users}
                    columns={2}
                    fields={[
                      { label: "Source Type", value: displayVal(ref.sourceReferralType, "Online / Direct") },
                      { label: "Referrer Name", value: displayVal(ref.referrerName || selectedReg.referredBy) },
                      { label: "Patient / Donor / Agent ID", value: displayVal(ref.patientOrDonorId || selectedReg.agentCode), mono: true },
                      { label: "Referrer Mobile", value: displayVal(ref.mobileNumber), mono: true },
                      { label: "Clinic / Department", value: [ref.clinicName, ref.department].filter(Boolean).join(" · ") || "—" },
                      { label: "Employee ID / Notes", value: [ref.employeeId, ref.otherSourceDetails].filter(Boolean).join(" · ") || "—" },
                    ]}
                  />
                </div>

                <LedgerSection
                  title="Legal Consent & Digital Attestation"
                  subtitle="Voluntary declaration and ART screening consent checkboxes"
                  icon={FileCheck2}
                  fields={[
                    { label: "Confirmed Truthfulness", value: consent.confirmTruth ? "Yes — Confirmed" : "Not confirmed" },
                    { label: "Voluntary Participation", value: consent.agreeVoluntary ? "Yes — Agreed" : "Not confirmed" },
                    { label: "Medical Screening Consent", value: consent.consentScreening ? "Yes — Consented" : "Not confirmed" },
                    { label: "Gamete Storage Permission", value: consent.allowStorage ? "Yes — Allowed" : "Not confirmed" },
                    { label: "Digital Signature", value: displayVal(consent.digitalSignature) },
                    { label: "Signature Date", value: displayVal(consent.signatureDate), mono: true },
                  ]}
                />
              </div>
            )}

            {/* ============================================================== */}
            {/* TAB 3: ALL DOCUMENTS & LAB REPORTS GALLERY (With Inline Viewer) */}
            {/* ============================================================== */}
            {activeTab === "documents" && (
              <div className="space-y-5">
                {activeGalleryDoc && (
                  <section className="rounded-2xl bg-card border border-border shadow-subtle overflow-hidden">
                    <div className="px-4 sm:px-5 py-3 bg-muted/30 border-b border-border flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <button
                          type="button"
                          onClick={() => selectGalleryDoc(null)}
                          className="focus-ring text-xs font-semibold text-primary hover:text-[#c53b2c] inline-flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Close Preview</span>
                        </button>
                        <span aria-hidden="true" className="text-border">·</span>
                        <span className="text-xs font-semibold text-foreground truncate">
                          {activeGalleryDoc.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => setDocZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))))}
                          className="focus-ring p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary cursor-pointer"
                          aria-label="Zoom out"
                        >
                          <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <span className="text-[11px] font-semibold text-muted-foreground tabular-nums w-10 text-center">
                          {Math.round(docZoom * 100)}%
                        </span>
                        <button
                          type="button"
                          onClick={() => setDocZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))}
                          className="focus-ring p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary cursor-pointer"
                          aria-label="Zoom in"
                        >
                          <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDocRotation((r) => (r + 90) % 360)}
                          className="focus-ring p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary cursor-pointer"
                          aria-label="Rotate 90 degrees"
                        >
                          <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <a
                          href={activeGalleryDoc.doc.url}
                          download={activeGalleryDoc.doc.fileName || activeGalleryDoc.label}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="focus-ring p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary"
                          aria-label="Download document"
                        >
                          <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="w-full h-[380px] sm:h-[440px] rounded-xl border border-border bg-muted/40 overflow-auto flex items-center justify-center">
                        {!activeGalleryDoc.doc.url.toLowerCase().endsWith(".pdf") ? (
                          <img
                            src={activeGalleryDoc.doc.url}
                            alt={activeGalleryDoc.label}
                            className="max-w-full max-h-full object-contain transition-transform duration-150 select-none"
                            style={{ transform: `scale(${docZoom}) rotate(${docRotation}deg)` }}
                          />
                        ) : (
                          <iframe
                            src={activeGalleryDoc.doc.url}
                            title={activeGalleryDoc.label}
                            className="w-full h-full border-0"
                          />
                        )}
                      </div>
                    </div>
                  </section>
                )}

                {(["Identity", "Lab & Medical", "Statutory & Consent"] as const).map((groupName) => {
                  const groupItems = allDocuments.filter((item) => item.group === groupName);
                  const uploadedInGroup = groupItems.filter((item) => Boolean(item.doc?.url)).length;

                  return (
                    <section
                      key={groupName}
                      className="rounded-2xl bg-card border border-border shadow-subtle overflow-hidden"
                    >
                      <div className="px-4 sm:px-5 py-3.5 border-b border-border bg-muted/30 flex items-center justify-between gap-2">
                        <h3 className="text-[13px] font-semibold text-foreground">{groupName} Files</h3>
                        <span className="text-xs font-semibold text-muted-foreground tabular-nums">
                          {uploadedInGroup} / {groupItems.length} uploaded
                        </span>
                      </div>

                      <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                        {groupItems.map((item) => {
                          const hasDoc = Boolean(item.doc?.url);
                          const isImg =
                            hasDoc && !item.doc.url.toLowerCase().endsWith(".pdf");
                          const isSelected = activeGalleryDoc?.key === item.key;
                          const DocIcon = item.icon;

                          return (
                            <div
                              key={item.key}
                              className={`p-3 rounded-xl border flex flex-col justify-between gap-2.5 ${
                                isSelected
                                  ? "bg-secondary/50 border-primary ring-1 ring-primary/25"
                                  : hasDoc
                                    ? "bg-card border-border"
                                    : "bg-muted/35 border-dashed border-border"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1.5">
                                <span className="text-xs font-semibold text-foreground flex items-center gap-1.5 min-w-0">
                                  <DocIcon className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
                                  <span className="truncate">{item.label}</span>
                                </span>
                                <span
                                  className={`text-[10px] font-semibold px-1.5 py-0.5 rounded shrink-0 ${
                                    hasDoc
                                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                                      : "bg-muted text-muted-foreground"
                                  }`}
                                >
                                  {hasDoc ? "Uploaded" : "Missing"}
                                </span>
                              </div>

                              {hasDoc && isImg ? (
                                <button
                                  type="button"
                                  onClick={() => selectGalleryDoc(item.key)}
                                  className="focus-ring w-full h-36 rounded-lg overflow-hidden border border-border bg-muted/40 cursor-pointer relative group flex items-center justify-center"
                                >
                                  <img
                                    src={item.doc.url}
                                    alt={item.label}
                                    className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                                  />
                                  <span className="absolute inset-0 bg-[#162d34]/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-[11px] font-semibold gap-1.5">
                                    <Eye className="w-3.5 h-3.5" aria-hidden="true" /> Inspect
                                  </span>
                                </button>
                              ) : hasDoc ? (
                                <button
                                  type="button"
                                  onClick={() => selectGalleryDoc(item.key)}
                                  className="focus-ring w-full h-36 rounded-lg border border-border bg-muted/40 flex flex-col items-center justify-center text-muted-foreground hover:text-foreground text-xs gap-1.5 cursor-pointer transition-colors"
                                >
                                  <FileText className="w-7 h-7 text-[#c53b2c]" aria-hidden="true" />
                                  <span className="text-[11px] font-medium truncate max-w-[90%]">
                                    {item.doc?.fileName || item.doc?.name || "Inspect PDF"}
                                  </span>
                                </button>
                              ) : (
                                <div className="w-full h-36 rounded-lg border border-dashed border-border flex items-center justify-center text-muted-foreground text-[11px]">
                                  Not uploaded
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
