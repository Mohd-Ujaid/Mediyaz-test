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
import { Download, Edit3 } from "lucide-react";
import { BLOOD_GROUPS, SPERM_DOCUMENTS_CONFIG } from "../constants";
import { downloadSpermAffidavitTemplate } from "../utils";

interface SpermRegEditDialogProps {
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
  onSaveEdit: () => void;
}

export function SpermRegEditDialog({
  open,
  onOpenChange,
  selectedReg,
  editForm,
  setEditForm,
  editTab,
  setEditTab,
  actionLoading,
  onSaveEdit,
}: SpermRegEditDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl max-w-4xl bg-background border shadow-2xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold flex items-center gap-2 text-foreground">
            <Edit3 className="w-5 h-5 text-teal-600" />
            Edit Sperm Donor Details
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Update personal info, contact details, lab screening, or uploaded
            documents for #{selectedReg?.registrationId}
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-2 border-b pb-3 pt-1">
          {[
            { key: "details", label: "Personal & Contact" },
            { key: "documents", label: "Documents" },
            { key: "labReports", label: "Lab Reports & Viral" },
            { key: "affidavit", label: "Affidavit" },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setEditTab(tab.key as any)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                editTab === tab.key
                  ? "bg-[#285b63] text-white shadow-xs"
                  : "bg-muted/30 text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="space-y-4 pt-2 text-xs">
          {editTab === "details" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="font-bold text-foreground">
                    Full Name *
                  </label>
                  <Input
                    value={editForm.personalInfo?.fullName || ""}
                    onChange={(e) =>
                      setEditForm((prev: any) => ({
                        ...prev,
                        personalInfo: {
                          ...prev.personalInfo,
                          fullName: e.target.value,
                        },
                      }))
                    }
                    className="rounded-xl h-10 text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-bold text-foreground">
                    Father&apos;s Name
                  </label>
                  <Input
                    value={editForm.personalInfo?.fatherName || ""}
                    onChange={(e) =>
                      setEditForm((prev: any) => ({
                        ...prev,
                        personalInfo: {
                          ...prev.personalInfo,
                          fatherName: e.target.value,
                        },
                      }))
                    }
                    className="rounded-xl h-10 text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-bold text-foreground">
                    Mother&apos;s Name
                  </label>
                  <Input
                    value={editForm.personalInfo?.motherName || ""}
                    onChange={(e) =>
                      setEditForm((prev: any) => ({
                        ...prev,
                        personalInfo: {
                          ...prev.personalInfo,
                          motherName: e.target.value,
                        },
                      }))
                    }
                    className="rounded-xl h-10 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="space-y-1.5">
                  <label className="font-bold text-foreground">
                    Blood Group
                  </label>
                  <select
                    value={editForm.personalInfo?.bloodGroup || ""}
                    onChange={(e) =>
                      setEditForm((prev: any) => ({
                        ...prev,
                        personalInfo: {
                          ...prev.personalInfo,
                          bloodGroup: e.target.value,
                        },
                      }))
                    }
                    className="w-full h-10 px-3 rounded-xl border border-input bg-background text-xs cursor-pointer"
                  >
                    <option value="">Select Blood Group</option>
                    {BLOOD_GROUPS.map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="font-bold text-foreground">
                    Date of Birth
                  </label>
                  <Input
                    type="date"
                    value={editForm.personalInfo?.dateOfBirth || ""}
                    onChange={(e) =>
                      setEditForm((prev: any) => ({
                        ...prev,
                        personalInfo: {
                          ...prev.personalInfo,
                          dateOfBirth: e.target.value,
                        },
                      }))
                    }
                    className="rounded-xl h-10 text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-bold text-foreground">Age</label>
                  <Input
                    type="number"
                    value={editForm.personalInfo?.age || ""}
                    onChange={(e) =>
                      setEditForm((prev: any) => ({
                        ...prev,
                        personalInfo: {
                          ...prev.personalInfo,
                          age: e.target.value,
                        },
                      }))
                    }
                    className="rounded-xl h-10 text-xs font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-bold text-foreground">
                    Marital Status
                  </label>
                  <select
                    value={editForm.personalInfo?.maritalStatus || "Single"}
                    onChange={(e) =>
                      setEditForm((prev: any) => ({
                        ...prev,
                        personalInfo: {
                          ...prev.personalInfo,
                          maritalStatus: e.target.value,
                        },
                      }))
                    }
                    className="w-full h-10 px-3 rounded-xl border border-input bg-background text-xs cursor-pointer"
                  >
                    <option value="Single">Single</option>
                    <option value="Married">Married</option>
                    <option value="Divorced">Divorced</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="font-bold text-foreground">
                    Mobile Number *
                  </label>
                  <Input
                    value={editForm.contactInfo?.mobileNumber || ""}
                    onChange={(e) =>
                      setEditForm((prev: any) => ({
                        ...prev,
                        contactInfo: {
                          ...prev.contactInfo,
                          mobileNumber: e.target.value,
                        },
                      }))
                    }
                    className="rounded-xl h-10 text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-bold text-foreground">
                    Email Address
                  </label>
                  <Input
                    value={editForm.contactInfo?.emailAddress || ""}
                    onChange={(e) =>
                      setEditForm((prev: any) => ({
                        ...prev,
                        contactInfo: {
                          ...prev.contactInfo,
                          emailAddress: e.target.value,
                        },
                      }))
                    }
                    className="rounded-xl h-10 text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-bold text-foreground">
                    Aadhaar Number
                  </label>
                  <Input
                    value={editForm.personalInfo?.aadhaarNumber || ""}
                    onChange={(e) =>
                      setEditForm((prev: any) => ({
                        ...prev,
                        personalInfo: {
                          ...prev.personalInfo,
                          aadhaarNumber: e.target.value,
                        },
                      }))
                    }
                    className="rounded-xl h-10 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="font-bold text-foreground">City</label>
                  <Input
                    value={editForm.contactInfo?.city || ""}
                    onChange={(e) =>
                      setEditForm((prev: any) => ({
                        ...prev,
                        contactInfo: {
                          ...prev.contactInfo,
                          city: e.target.value,
                        },
                      }))
                    }
                    className="rounded-xl h-10 text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-bold text-foreground">State</label>
                  <Input
                    value={editForm.contactInfo?.state || ""}
                    onChange={(e) =>
                      setEditForm((prev: any) => ({
                        ...prev,
                        contactInfo: {
                          ...prev.contactInfo,
                          state: e.target.value,
                        },
                      }))
                    }
                    className="rounded-xl h-10 text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-bold text-foreground">Pincode</label>
                  <Input
                    value={editForm.contactInfo?.pincode || ""}
                    onChange={(e) =>
                      setEditForm((prev: any) => ({
                        ...prev,
                        contactInfo: {
                          ...prev.contactInfo,
                          pincode: e.target.value,
                        },
                      }))
                    }
                    className="rounded-xl h-10 text-xs font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          {editTab === "documents" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {SPERM_DOCUMENTS_CONFIG.map((doc) => (
                <div
                  key={doc.key}
                  className="p-3.5 rounded-2xl border bg-muted/10 space-y-2"
                >
                  <div className="font-bold text-xs text-foreground">
                    {doc.label}
                  </div>
                  <FileUploadField
                    value={(editForm.documents?.[doc.key] || null) as any}
                    label={`Upload ${doc.label}`}
                    accept={doc.accept}
                    folder={doc.folder}
                    onChange={(fileRef) =>
                      setEditForm((prev: any) => ({
                        ...prev,
                        documents: {
                          ...prev.documents,
                          [doc.key]: fileRef,
                        },
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          )}

          {editTab === "labReports" && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="space-y-1.5">
                  <label className="font-bold text-foreground">
                    HIV 1 &amp; 2 Result
                  </label>
                  <Input
                    value={editForm.investigations?.hivStatus || ""}
                    onChange={(e) =>
                      setEditForm((prev: any) => ({
                        ...prev,
                        investigations: {
                          ...prev.investigations,
                          hivStatus: e.target.value,
                        },
                      }))
                    }
                    placeholder="e.g. Non-Reactive / Negative"
                    className="rounded-xl h-10 text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-bold text-foreground">
                    HBsAg Result
                  </label>
                  <Input
                    value={editForm.investigations?.hbsagStatus || ""}
                    onChange={(e) =>
                      setEditForm((prev: any) => ({
                        ...prev,
                        investigations: {
                          ...prev.investigations,
                          hbsagStatus: e.target.value,
                        },
                      }))
                    }
                    placeholder="e.g. Non-Reactive"
                    className="rounded-xl h-10 text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-bold text-foreground">
                    HCV Result
                  </label>
                  <Input
                    value={editForm.investigations?.hepatitisCStatus || ""}
                    onChange={(e) =>
                      setEditForm((prev: any) => ({
                        ...prev,
                        investigations: {
                          ...prev.investigations,
                          hepatitisCStatus: e.target.value,
                        },
                      }))
                    }
                    placeholder="e.g. Non-Reactive"
                    className="rounded-xl h-10 text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-bold text-foreground">
                    VDRL Result
                  </label>
                  <Input
                    value={editForm.investigations?.vdrl || ""}
                    onChange={(e) =>
                      setEditForm((prev: any) => ({
                        ...prev,
                        investigations: {
                          ...prev.investigations,
                          vdrl: e.target.value,
                        },
                      }))
                    }
                    placeholder="e.g. Non-Reactive"
                    className="rounded-xl h-10 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-3.5 rounded-2xl border bg-muted/10 space-y-2">
                  <div className="font-bold text-xs text-foreground">
                    Viral Markers PDF Report
                  </div>
                  <FileUploadField
                    value={(editForm.labReports?.viralMarkersReport || null) as any}
                    label="Upload Viral Markers Report"
                    accept=".pdf,.png,.jpg,.jpeg,.webp"
                    folder="reports"
                    onChange={(fileRef) =>
                      setEditForm((prev: any) => ({
                        ...prev,
                        labReports: {
                          ...prev.labReports,
                          viralMarkersReport: fileRef,
                        },
                      }))
                    }
                  />
                </div>

                <div className="p-3.5 rounded-2xl border bg-muted/10 space-y-2">
                  <div className="font-bold text-xs text-foreground">
                    Semen Analysis Report
                  </div>
                  <FileUploadField
                    value={(editForm.labReports?.semenAnalysisReport || null) as any}
                    label="Upload Semen Analysis Report"
                    accept=".pdf,.png,.jpg,.jpeg,.webp"
                    folder="reports"
                    onChange={(fileRef) =>
                      setEditForm((prev: any) => ({
                        ...prev,
                        labReports: {
                          ...prev.labReports,
                          semenAnalysisReport: fileRef,
                        },
                      }))
                    }
                  />
                </div>
              </div>
            </div>
          )}

          {editTab === "affidavit" && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl border bg-muted/20 space-y-3">
                <h4 className="font-bold text-xs text-foreground">
                  Download Statutory Template
                </h4>
                <p className="text-[11px] text-muted-foreground">
                  Download the pre-filled Form 15 affidavit template for
                  notarization.
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => downloadSpermAffidavitTemplate(selectedReg)}
                  className="rounded-xl text-xs h-8 border-teal-300 text-teal-700 hover:bg-teal-50 gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> Download Affidavit
                  Template
                </Button>
              </div>

              <div className="p-4 rounded-2xl border bg-muted/10 space-y-2">
                <h4 className="font-bold text-xs text-foreground">
                  Upload Signed &amp; Notarized Affidavit
                </h4>
                <FileUploadField
                  value={(editForm.documents?.affidavit || null) as any}
                  label="Upload Notarized Affidavit"
                  accept=".pdf,.png,.jpg,.jpeg,.webp"
                  folder="affidavits"
                  onChange={(fileRef) =>
                    setEditForm((prev: any) => ({
                      ...prev,
                      documents: {
                        ...prev.documents,
                        affidavit: fileRef,
                      },
                      affidavit: fileRef,
                    }))
                  }
                />
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 pt-4 border-t mt-4">
          <Button
            type="button"
            variant="ghost"
            onClick={() => onOpenChange(false)}
            className="rounded-xl text-xs"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={onSaveEdit}
            disabled={actionLoading}
            className="rounded-xl text-xs h-10 px-5 bg-[#285b63] hover:bg-[#1d464d] text-white font-bold"
          >
            Save Changes
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
