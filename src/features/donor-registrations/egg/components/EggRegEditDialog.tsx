"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FileUploadField } from "@/features/file-upload/components/FileUploadField";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileBadge2,
  FileText,
  Heart,
  Lock,
  ShieldCheck,
  User,
} from "lucide-react";
import { BLOOD_GROUPS } from "../constants";
import { downloadEggAffidavitTemplate } from "../utils";

interface EggRegEditDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedReg: any | null;
  editForm: any;
  setEditForm: React.Dispatch<React.SetStateAction<any>>;
  editTab: "details" | "documents" | "labReports" | "affidavit";
  setEditTab: (
    tab: "details" | "documents" | "labReports" | "affidavit"
  ) => void;
  actionLoading: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onPreviewMedia: (media: { url: string; title: string }) => void;
}

export function EggRegEditDialog({
  open,
  onOpenChange,
  selectedReg,
  editForm,
  setEditForm,
  editTab,
  setEditTab,
  actionLoading,
  onSubmit,
  onPreviewMedia,
}: EggRegEditDialogProps) {
  const hasViralMarker = !!(
    editForm.labReports?.viralMarkersReport?.url ||
    (Array.isArray(editForm.labReports?.viralMarkers)
      ? editForm.labReports?.viralMarkers[0]?.url
      : editForm.labReports?.viralMarkers?.url)
  );
  const hasBloodRpt = !!editForm.labReports?.bloodReport?.url;
  const hasInsurance = !!(
    editForm.labReports?.insurance?.url || editForm.documents?.insurance?.url
  );
  const hasHealthInsurance = !!editForm.labReports?.healthInsurance?.url;
  const hasPickup = !!selectedReg?.pickupDate;
  const prereqsMet =
    hasViralMarker &&
    hasBloodRpt &&
    hasInsurance &&
    hasHealthInsurance &&
    hasPickup;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl max-w-3xl bg-background border p-6 max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-base font-bold">
            Edit Egg Donor Registration &amp; Documents
          </DialogTitle>
          <DialogDescription className="text-xs">
            Update oocyte donor details, identity cards (Aadhaar), signature,
            and medical documents.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4 pt-2">
          {/* Tab Navigation */}
          <div className="flex border-b gap-4 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setEditTab("details")}
              className={`pb-2 border-b-2 transition-all flex items-center gap-1.5 ${
                editTab === "details"
                  ? "border-rose-600 text-rose-600 font-bold"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <User className="w-3.5 h-3.5" /> Personal &amp; Family Info
            </button>
            <button
              type="button"
              onClick={() => setEditTab("documents")}
              className={`pb-2 border-b-2 transition-all flex items-center gap-1.5 ${
                editTab === "documents"
                  ? "border-rose-600 text-rose-600 font-bold"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <FileText className="w-3.5 h-3.5" /> Identity Documents &amp;
              Signature
            </button>
            <button
              type="button"
              onClick={() => setEditTab("labReports")}
              className={`pb-2 border-b-2 transition-all flex items-center gap-1.5 ${
                editTab === "labReports"
                  ? "border-rose-600 text-rose-600 font-bold"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <Heart className="w-3.5 h-3.5" /> Lab Reports
            </button>
            <button
              type="button"
              onClick={() => setEditTab("affidavit")}
              className={`pb-2 border-b-2 transition-all flex items-center gap-1.5 ${
                editTab === "affidavit"
                  ? "border-rose-600 text-rose-600 font-bold"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {prereqsMet ? (
                <FileBadge2 className="w-3.5 h-3.5" />
              ) : (
                <Lock className="w-3.5 h-3.5 text-amber-500" />
              )}{" "}
              Form 13 / Affidavit
            </button>
          </div>

          {/* TAB 1: Personal Details */}
          {editTab === "details" && (
            <div className="space-y-4">
              <div className="p-2.5 rounded-lg bg-rose-50/60 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900 text-[11px] text-rose-800 dark:text-rose-300 flex items-center gap-2">
                <User className="w-3.5 h-3.5 shrink-0" />
                <span>
                  Fields marked <span className="font-bold text-rose-600">*</span>{" "}
                  match the registration form. Changes save directly to the
                  database.
                </span>
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">
                  Core Identity
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold">
                      Full Legal Name <span className="text-rose-500">*</span>
                    </label>
                    <Input
                      value={editForm.fullName || ""}
                      onChange={(e) =>
                        setEditForm({ ...editForm, fullName: e.target.value })
                      }
                      className="text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold">Gender</label>
                    <Input
                      value="Female"
                      readOnly
                      className="bg-muted cursor-not-allowed font-semibold text-rose-600 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold">
                      Date of Birth <span className="text-rose-500">*</span>
                    </label>
                    <Input
                      type="date"
                      value={editForm.dateOfBirth || ""}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          dateOfBirth: e.target.value,
                        })
                      }
                      className="text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold">
                      Aadhaar Card Number{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <Input
                      value={editForm.aadhaarNumber || ""}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          aadhaarNumber: e.target.value,
                        })
                      }
                      maxLength={12}
                      placeholder="12-digit"
                      className="text-xs font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold">
                      Blood Group <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={editForm.bloodGroup || ""}
                      onChange={(e) =>
                        setEditForm({ ...editForm, bloodGroup: e.target.value })
                      }
                      className="w-full h-10 px-3 rounded-xl border border-input bg-background text-xs"
                    >
                      <option value="">Select Blood Group</option>
                      {BLOOD_GROUPS.map((bg) => (
                        <option key={bg} value={bg}>
                          {bg}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold">Religion</label>
                    <Input
                      value={editForm.religion || ""}
                      onChange={(e) =>
                        setEditForm({ ...editForm, religion: e.target.value })
                      }
                      placeholder="e.g. Hindu, Muslim, Christian"
                      className="text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold">
                      Father&apos;s Name
                    </label>
                    <Input
                      value={editForm.fatherName || ""}
                      onChange={(e) =>
                        setEditForm({ ...editForm, fatherName: e.target.value })
                      }
                      placeholder="Father's full name"
                      className="text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold">
                      Marital Status
                    </label>
                    <select
                      value={editForm.maritalStatus || "Married"}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          maritalStatus: e.target.value,
                        })
                      }
                      className="w-full h-10 px-3 rounded-xl border border-input bg-background text-xs"
                    >
                      <option value="Married">Married</option>
                      <option value="Unmarried">Unmarried</option>
                      <option value="Divorced">Divorced</option>
                      <option value="Widowed">Widowed</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold">
                      Education / Qualification
                    </label>
                    <Input
                      value={editForm.education || ""}
                      onChange={(e) =>
                        setEditForm({ ...editForm, education: e.target.value })
                      }
                      placeholder="e.g. Graduate, 12th Pass"
                      className="text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold">
                      Occupation
                    </label>
                    <Input
                      value={editForm.occupation || ""}
                      onChange={(e) =>
                        setEditForm({ ...editForm, occupation: e.target.value })
                      }
                      placeholder="e.g. Homemaker, Farmer"
                      className="text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold">
                      Height (cm)
                    </label>
                    <Input
                      type="number"
                      value={editForm.height || ""}
                      onChange={(e) =>
                        setEditForm({ ...editForm, height: e.target.value })
                      }
                      placeholder="e.g. 158"
                      className="text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold">
                      Weight (kg)
                    </label>
                    <Input
                      type="number"
                      value={editForm.weight || ""}
                      onChange={(e) =>
                        setEditForm({ ...editForm, weight: e.target.value })
                      }
                      placeholder="e.g. 55"
                      className="text-xs"
                    />
                  </div>
                </div>
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-rose-600 mb-2">
                  Husband / Spouse Details
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-rose-600 font-bold">
                      Husband&apos;s Name{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <Input
                      value={editForm.husbandName || ""}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          husbandName: e.target.value,
                        })
                      }
                      placeholder="Husband full legal name"
                      className="text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-rose-600 font-bold">
                      Husband&apos;s Occupation{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <Input
                      value={editForm.husbandOccupation || ""}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          husbandOccupation: e.target.value,
                        })
                      }
                      placeholder="e.g. Service, Business, Farmer"
                      className="text-xs"
                    />
                  </div>
                </div>
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">
                  Contact Information
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold">
                      Mobile Number <span className="text-rose-500">*</span>
                    </label>
                    <Input
                      value={editForm.phone || ""}
                      onChange={(e) =>
                        setEditForm({ ...editForm, phone: e.target.value })
                      }
                      className="text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold">
                      Email Address
                    </label>
                    <Input
                      value={editForm.email || ""}
                      onChange={(e) =>
                        setEditForm({ ...editForm, email: e.target.value })
                      }
                      className="text-xs"
                    />
                  </div>
                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-[10px] font-semibold">
                      Current Address <span className="text-rose-500">*</span>
                    </label>
                    <Input
                      value={editForm.currentAddress || ""}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          currentAddress: e.target.value,
                        })
                      }
                      className="text-xs"
                    />
                  </div>
                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-[10px] font-semibold">
                      Permanent Address
                    </label>
                    <Input
                      value={editForm.permanentAddress || ""}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          permanentAddress: e.target.value,
                        })
                      }
                      placeholder="If different from current"
                      className="text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold">State</label>
                    <Input
                      value={editForm.state || ""}
                      onChange={(e) =>
                        setEditForm({ ...editForm, state: e.target.value })
                      }
                      placeholder="e.g. Maharashtra"
                      className="text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold">City</label>
                    <Input
                      value={editForm.city || ""}
                      onChange={(e) =>
                        setEditForm({ ...editForm, city: e.target.value })
                      }
                      placeholder="e.g. Pune"
                      className="text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold">Pincode</label>
                    <Input
                      value={editForm.pincode || ""}
                      onChange={(e) =>
                        setEditForm({ ...editForm, pincode: e.target.value })
                      }
                      maxLength={6}
                      placeholder="6-digit"
                      className="text-xs font-mono"
                    />
                  </div>
                </div>
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">
                  Emergency Contact
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold">
                      Contact Person Name
                    </label>
                    <Input
                      value={editForm.emergencyContactName || ""}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          emergencyContactName: e.target.value,
                        })
                      }
                      placeholder="Name of emergency contact"
                      className="text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold">
                      Contact Phone
                    </label>
                    <Input
                      value={editForm.emergencyContactPhone || ""}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          emergencyContactPhone: e.target.value,
                        })
                      }
                      placeholder="Mobile number"
                      className="text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold">
                      Relationship
                    </label>
                    <select
                      value={editForm.emergencyRelationship || "Husband"}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          emergencyRelationship: e.target.value,
                        })
                      }
                      className="w-full h-10 px-3 rounded-xl border border-input bg-background text-xs"
                    >
                      <option value="Husband">Husband</option>
                      <option value="Father">Father</option>
                      <option value="Mother">Mother</option>
                      <option value="Brother">Brother</option>
                      <option value="Sister">Sister</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Documents & KYC */}
          {editTab === "documents" && (
            <div className="space-y-4">
              <div className="p-3 bg-blue-50/60 dark:bg-blue-950/20 rounded-xl border border-blue-100 dark:border-blue-900 text-xs text-blue-800 dark:text-blue-300 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
                <span>
                  Upload or replace donor Aadhaar cards, passport photo, and
                  handwritten signatures.
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FileUploadField
                  label="Passport Photo"
                  value={editForm.documents?.passportPhoto || null}
                  onChange={(file) =>
                    setEditForm((prev: any) => ({
                      ...prev,
                      documents: { ...prev.documents, passportPhoto: file },
                    }))
                  }
                  accept=".png,.jpg,.jpeg,.webp"
                  folder="profile-images"
                  enableCrop={true}
                  cropMode="photo"
                />
                <FileUploadField
                  label="Aadhaar Card (Front)"
                  value={editForm.documents?.aadhaarFront || null}
                  onChange={(file) =>
                    setEditForm((prev: any) => ({
                      ...prev,
                      documents: { ...prev.documents, aadhaarFront: file },
                    }))
                  }
                  accept=".png,.jpg,.jpeg,.webp"
                  folder="documents"
                  enableCrop={true}
                  cropMode="document"
                />
                <FileUploadField
                  label="Aadhaar Card (Back)"
                  value={editForm.documents?.aadhaarBack || null}
                  onChange={(file) =>
                    setEditForm((prev: any) => ({
                      ...prev,
                      documents: { ...prev.documents, aadhaarBack: file },
                    }))
                  }
                  accept=".png,.jpg,.jpeg,.webp"
                  folder="documents"
                  enableCrop={true}
                  cropMode="document"
                />
                <FileUploadField
                  label="Donor Signature"
                  value={editForm.documents?.signature || null}
                  onChange={(file) =>
                    setEditForm((prev: any) => ({
                      ...prev,
                      documents: { ...prev.documents, signature: file },
                    }))
                  }
                  accept=".png,.jpg,.jpeg,.webp"
                  folder="documents"
                  enableCrop={true}
                  cropMode="signature"
                />
                <div className="sm:col-span-2">
                  <FileUploadField
                    label="Other Supporting Document"
                    value={editForm.documents?.otherDocument || null}
                    onChange={(file) =>
                      setEditForm((prev: any) => ({
                        ...prev,
                        documents: { ...prev.documents, otherDocument: file },
                      }))
                    }
                    accept=".pdf,.png,.jpg,.jpeg,.webp"
                    folder="documents"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Lab Reports */}
          {editTab === "labReports" && (
            <div className="space-y-4">
              <div className="p-3 bg-emerald-50/60 dark:bg-emerald-950/20 rounded-xl border border-emerald-100 dark:border-emerald-900 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                <Heart className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  Attach or update medical examination reports, viral screening,
                  and mandatory donor insurance.
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FileUploadField
                  label="Blood Test Report"
                  value={editForm.labReports?.bloodReport || null}
                  onChange={(file) =>
                    setEditForm((prev: any) => ({
                      ...prev,
                      labReports: { ...prev.labReports, bloodReport: file },
                    }))
                  }
                  accept=".pdf,.png,.jpg,.jpeg"
                  folder="documents"
                />

                <FileUploadField
                  label="Viral Markers Report (HIV, HBsAg, HCV, VDRL)"
                  value={
                    editForm.labReports?.viralMarkersReport ||
                    (Array.isArray(editForm.labReports?.viralMarkers)
                      ? editForm.labReports?.viralMarkers[0]
                      : editForm.labReports?.viralMarkers) ||
                    null
                  }
                  onChange={(file) =>
                    setEditForm((prev: any) => ({
                      ...prev,
                      labReports: {
                        ...prev.labReports,
                        viralMarkersReport: file,
                        viralMarkers: file ? [file] : [],
                      },
                    }))
                  }
                  accept=".pdf,.png,.jpg,.jpeg"
                  folder="documents"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FileUploadField
                  label="Life / Medical Insurance (Rule 13 — Mandatory)"
                  value={
                    editForm.labReports?.insurance ||
                    editForm.documents?.insurance ||
                    null
                  }
                  onChange={(file) =>
                    setEditForm((prev: any) => ({
                      ...prev,
                      labReports: { ...prev.labReports, insurance: file },
                      documents: { ...prev.documents, insurance: file },
                    }))
                  }
                  accept=".pdf,.png,.jpg,.jpeg"
                  folder="documents"
                />
                <FileUploadField
                  label="Health Insurance Policy (Mandatory)"
                  value={editForm.labReports?.healthInsurance || null}
                  onChange={(file) =>
                    setEditForm((prev: any) => ({
                      ...prev,
                      labReports: {
                        ...prev.labReports,
                        healthInsurance: file,
                      },
                    }))
                  }
                  accept=".pdf,.png,.jpg,.jpeg"
                  folder="documents"
                />
              </div>
            </div>
          )}

          {/* TAB 4: Affidavit (Form 13) */}
          {editTab === "affidavit" && (
            <div className="space-y-4">
              <div className="p-3 bg-amber-50/60 dark:bg-amber-950/20 rounded-xl border border-amber-100 dark:border-amber-900 text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2">
                <FileBadge2 className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  Download the pre-filled affidavit template, get it notarized on
                  Non-Judicial Stamp Paper, then upload the signed copy below.
                </span>
              </div>

              {!prereqsMet ? (
                <div className="rounded-2xl border-2 border-dashed border-amber-300 dark:border-amber-700 bg-amber-50/40 dark:bg-amber-950/20 p-6 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center shrink-0">
                      <Lock className="w-5 h-5 text-amber-600" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-amber-900 dark:text-amber-200">
                        Form 13 Upload is Locked
                      </p>
                      <p className="text-xs text-amber-700 dark:text-amber-400 mt-0.5">
                        Complete the 4 required medical files &amp; pickup date
                        before uploading Form 13 / Affidavit.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                      Required Steps:
                    </p>
                    <div className="space-y-1.5">
                      {[
                        {
                          ok: hasViralMarker,
                          text: (
                            <>
                              Step 1 — Upload{" "}
                              <strong>Viral Markers Report</strong> (HIV, HBsAg,
                              HCV, VDRL)
                            </>
                          ),
                          badge: "✓ Done",
                        },
                        {
                          ok: hasBloodRpt,
                          text: (
                            <>
                              Step 2 — Upload <strong>Blood Test Report</strong>
                            </>
                          ),
                          badge: "✓ Done",
                        },
                        {
                          ok: hasInsurance,
                          text: (
                            <>
                              Step 3 — Upload{" "}
                              <strong>Life / Medical Insurance Policy</strong>{" "}
                              (Rule 13 — Mandatory)
                            </>
                          ),
                          badge: "✓ Done",
                        },
                        {
                          ok: hasHealthInsurance,
                          text: (
                            <>
                              Step 4 — Upload{" "}
                              <strong>Health Insurance Policy</strong>{" "}
                              (Mandatory)
                            </>
                          ),
                          badge: "✓ Done",
                        },
                        {
                          ok: hasPickup,
                          text: (
                            <>
                              Step 5 — Set <strong>Pickup Date</strong> (via
                              Hospital &amp; Deal configuration)
                            </>
                          ),
                          badge: `✓ ${selectedReg?.pickupDate || ""}`,
                        },
                      ].map((item, idx) => (
                        <div
                          key={idx}
                          className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs font-semibold ${
                            item.ok
                              ? "bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/30 dark:border-emerald-800 dark:text-emerald-300"
                              : "bg-white border-amber-200 text-amber-900 dark:bg-slate-900 dark:border-amber-700 dark:text-amber-300"
                          }`}
                        >
                          {item.ok ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          ) : (
                            <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
                          )}
                          <span>{item.text}</span>
                          {item.ok && (
                            <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                              {item.badge}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-amber-100/60 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-[11px] text-amber-800 dark:text-amber-300">
                    <strong>⚠ Admin Notice:</strong> Form 13 (ART Donor
                    Affidavit) can only be uploaded after all 4 required medical
                    files (Viral Markers, Blood Report, Life Insurance, Health
                    Insurance) are on file and the pickup date is confirmed.
                    Please go to the <strong>&quot;Lab Reports&quot;</strong>{" "}
                    tab to upload missing documents, and use{" "}
                    <strong>&quot;Hospital &amp; Deal&quot;</strong> to set the
                    pickup date.
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="p-4 rounded-xl border bg-[#faf7f0]/70 dark:bg-slate-900/40 space-y-2">
                    <p className="text-xs font-bold">
                      Step-by-Step Instructions:
                    </p>
                    <ol className="text-[11px] space-y-1 list-decimal pl-4 text-muted-foreground">
                      <li>
                        Click{" "}
                        <strong className="text-foreground">
                          &quot;Download Affidavit Template&quot;
                        </strong>{" "}
                        below — a pre-filled affidavit opens in a new tab.
                      </li>
                      <li>
                        Print on{" "}
                        <strong className="text-foreground">
                          Non-Judicial Stamp Paper
                        </strong>{" "}
                        of appropriate denomination.
                      </li>
                      <li>
                        Donor must sign in front of a{" "}
                        <strong className="text-foreground">
                          Notary Public / Oath Commissioner
                        </strong>{" "}
                        who will stamp &amp; seal.
                      </li>
                      <li>
                        Scan the notarized document and{" "}
                        <strong className="text-foreground">upload below</strong>
                        .
                      </li>
                    </ol>
                    <button
                      type="button"
                      onClick={() => downloadEggAffidavitTemplate(selectedReg)}
                      className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 text-white text-xs font-bold hover:bg-slate-900 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" /> Download &amp; Print
                      Affidavit Template
                    </button>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-bold">
                      Upload Signed &amp; Notarized Affidavit
                    </p>
                    <FileUploadField
                      label="Signed Affidavit (Notarized on Stamp Paper)"
                      value={editForm.documents?.affidavit || null}
                      onChange={(file) =>
                        setEditForm((prev: any) => ({
                          ...prev,
                          documents: { ...prev.documents, affidavit: file },
                        }))
                      }
                      accept=".pdf,.png,.jpg,.jpeg"
                      folder="documents"
                    />
                    {editForm.documents?.affidavit?.url && (
                      <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Affidavit uploaded — </span>
                        <button
                          type="button"
                          onClick={() =>
                            onPreviewMedia({
                              url: editForm.documents.affidavit.url,
                              title: "Signed Affidavit",
                            })
                          }
                          className="underline flex items-center gap-0.5 cursor-pointer font-semibold text-rose-600 hover:text-rose-700"
                        >
                          View Document
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex gap-2 justify-end pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="rounded-xl text-xs h-9"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={actionLoading}
              className="rounded-xl text-xs h-9 bg-rose-600 hover:bg-rose-700 text-white font-bold"
            >
              {actionLoading ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
