"use client";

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
import { DOCUMENTS_CONFIG } from "../constants";

interface EggEditDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editTab: "details" | "documents" | "labReports";
  setEditTab: (tab: "details" | "documents" | "labReports") => void;
  editForm: any;
  setEditForm: React.Dispatch<React.SetStateAction<any>>;
  actionLoading: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export default function EggEditDialog({
  open,
  onOpenChange,
  editTab,
  setEditTab,
  editForm,
  setEditForm,
  actionLoading,
  onSubmit,
}: EggEditDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl max-w-4xl bg-white dark:bg-slate-950 border dark:border-slate-800 p-6 max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-base font-bold">
            Edit Donor Registration Profile
          </DialogTitle>
          <DialogDescription className="text-xs">
            Adjust registry particulars manually below.
          </DialogDescription>
        </DialogHeader>

        <div className="flex border-b border-[#1d3840]/10 dark:border-slate-800 text-xs font-semibold mb-4 mt-2">
          <button
            type="button"
            onClick={() => setEditTab("details")}
            className={`pb-2 px-4 border-b-2 transition-all ${
              editTab === "details"
                ? "border-blue-600 text-blue-600 font-bold"
                : "border-transparent text-[#536c72] hover:text-[#1d3840]"
            }`}
          >
            General Details
          </button>
          <button
            type="button"
            onClick={() => setEditTab("documents")}
            className={`pb-2 px-4 border-b-2 transition-all ${
              editTab === "documents"
                ? "border-blue-600 text-blue-600 font-bold"
                : "border-transparent text-[#536c72] hover:text-[#1d3840]"
            }`}
          >
            KYC Documents
          </button>
          <button
            type="button"
            onClick={() => setEditTab("labReports")}
            className={`pb-2 px-4 border-b-2 transition-all ${
              editTab === "labReports"
                ? "border-blue-600 text-blue-600 font-bold"
                : "border-transparent text-[#536c72] hover:text-[#1d3840]"
            }`}
          >
            Clinical Lab Reports
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          {editTab === "details" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold flex items-center justify-between text-[#536c72]">
                    <span>Donor ID</span>
                    <span className="text-[9px] text-[#536c72] font-mono">System Assigned</span>
                  </label>
                  <Input
                    value={editForm.donorId || "—"}
                    disabled
                    readOnly
                    className="font-mono font-semibold bg-[#faf7f0]/70 dark:bg-slate-900 text-[#536c72] cursor-not-allowed border-[#1d3840]/12 dark:border-slate-800"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold">Full Legal Name</label>
                  <Input
                    value={editForm.fullName || ""}
                    onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold">Mobile Number</label>
                  <Input
                    value={editForm.phone || ""}
                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold">Email Address</label>
                  <Input
                    value={editForm.email || ""}
                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold">Father Name</label>
                  <Input
                    value={editForm.fatherName || ""}
                    onChange={(e) => setEditForm({ ...editForm, fatherName: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold">Mother Name</label>
                  <Input
                    value={editForm.motherName || ""}
                    onChange={(e) => setEditForm({ ...editForm, motherName: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold">Blood Group</label>
                  <Input
                    value={editForm.bloodGroup || ""}
                    onChange={(e) => setEditForm({ ...editForm, bloodGroup: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold">Pipeline Status</label>
                  <select
                    value={editForm.status || "APPROVED"}
                    onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                    className="w-full h-9 rounded-md border border-[#1d3840]/12 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 text-xs focus:outline-none focus:ring-1 focus:ring-teal-500 font-medium"
                  >
                    <option value="APPROVED">Approved</option>
                    <option value="WAITING_FORM13">Waiting Form 13</option>
                    <option value="FILE_COMPLETED">File Completed</option>
                    <option value="CANCELLED">Cancelled</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="UNDER_REVIEW">Under Review</option>
                    <option value="SUSPENDED">Suspended</option>
                    <option value="REJECTED">Rejected</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-semibold">Current Address</label>
                <textarea
                  value={editForm.currentAddress || ""}
                  onChange={(e) => setEditForm({ ...editForm, currentAddress: e.target.value })}
                  rows={2}
                  className="w-full text-xs p-2.5 border rounded-xl"
                />
              </div>
            </div>
          )}

          {editTab === "documents" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[50vh] overflow-y-auto pr-2">
              {DOCUMENTS_CONFIG.map(({ key, label, accept, folder }) => (
                <FileUploadField
                  key={key}
                  label={label}
                  value={editForm.documents?.[key] || null}
                  onChange={(file) => {
                    setEditForm((prev: any) => ({
                      ...prev,
                      documents: {
                        ...prev.documents,
                        [key]: file || null,
                      },
                    }));
                  }}
                  accept={accept}
                  folder={folder}
                  enableCrop={true}
                  cropMode={
                    key === "signature"
                      ? "signature"
                      : key === "passportPhoto"
                      ? "photo"
                      : "document"
                  }
                />
              ))}
            </div>
          )}

          {editTab === "labReports" && (
            <div className="space-y-6 max-h-[50vh] overflow-y-auto pr-2 text-left">
              <div className="p-3 rounded-xl bg-[#faf7f0]/70 dark:bg-slate-900 border border-[#1d3840]/12 dark:border-slate-800 space-y-2">
                <h4 className="text-xs font-bold text-[#1d3840] dark:text-slate-300">
                  Viral Markers (PDF only)
                </h4>
                <FileUploadField
                  label="Add Viral Marker PDF"
                  value={null}
                  accept=".pdf"
                  folder="documents"
                  onChange={(file) => {
                    if (file) {
                      const current = editForm.labReports?.viralMarkers || [];
                      setEditForm((prev: any) => ({
                        ...prev,
                        labReports: {
                          ...prev.labReports,
                          viralMarkers: [...current, file],
                        },
                      }));
                    }
                  }}
                />
                {editForm.labReports?.viralMarkers &&
                  editForm.labReports.viralMarkers.length > 0 && (
                    <div className="space-y-1 mt-2">
                      {editForm.labReports.viralMarkers.map((report: any, idx: number) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-slate-800 border border-[#1d3840]/12 dark:border-slate-700 text-xs"
                        >
                          <span className="text-xs font-medium text-[#41595f] truncate max-w-[200px]">
                            {report.name}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const updated = [...(editForm.labReports.viralMarkers || [])];
                              updated.splice(idx, 1);
                              setEditForm((prev: any) => ({
                                ...prev,
                                labReports: {
                                  ...prev.labReports,
                                  viralMarkers: updated,
                                },
                              }));
                            }}
                            className="text-xs text-red-500 hover:text-red-700 font-semibold"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
              </div>

              <FileUploadField
                label="Blood Report (PDF only)"
                value={editForm.labReports?.bloodReport || null}
                accept=".pdf"
                onChange={(file) => {
                  setEditForm((prev: any) => ({
                    ...prev,
                    labReports: {
                      ...prev.labReports,
                      bloodReport: file || null,
                    },
                  }));
                }}
                folder="documents"
              />

              <FileUploadField
                label="Life / Medical Insurance (Rule 13 — Mandatory)"
                value={editForm.labReports?.insurance || editForm.documents?.insurance || null}
                accept=".pdf,.png,.jpg,.jpeg"
                onChange={(file) => {
                  setEditForm((prev: any) => ({
                    ...prev,
                    labReports: { ...prev.labReports, insurance: file },
                    documents: { ...prev.documents, insurance: file },
                  }));
                }}
                folder="documents"
              />

              <FileUploadField
                label="Health Insurance Policy (Mandatory)"
                value={editForm.labReports?.healthInsurance || null}
                accept=".pdf,.png,.jpg,.jpeg"
                onChange={(file) => {
                  setEditForm((prev: any) => ({
                    ...prev,
                    labReports: { ...prev.labReports, healthInsurance: file },
                  }));
                }}
                folder="documents"
              />

              <div className="p-3 rounded-xl bg-[#faf7f0]/70 dark:bg-slate-900 border border-[#1d3840]/12 dark:border-slate-800 space-y-2">
                <h4 className="text-xs font-bold text-[#1d3840] dark:text-slate-300">
                  Other Reports (PDF only)
                </h4>
                <FileUploadField
                  label="Add Other Report PDF"
                  value={null}
                  accept=".pdf"
                  folder="documents"
                  onChange={(file) => {
                    if (file) {
                      const current = editForm.labReports?.otherReports || [];
                      setEditForm((prev: any) => ({
                        ...prev,
                        labReports: {
                          ...prev.labReports,
                          otherReports: [...current, file],
                        },
                      }));
                    }
                  }}
                />
                {editForm.labReports?.otherReports &&
                  editForm.labReports.otherReports.length > 0 && (
                    <div className="space-y-1 mt-2">
                      {editForm.labReports.otherReports.map((report: any, idx: number) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-slate-800 border border-[#1d3840]/12 dark:border-slate-700 text-xs"
                        >
                          <span className="text-xs font-medium text-[#41595f] truncate max-w-[200px]">
                            {report.name}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const updated = [...(editForm.labReports.otherReports || [])];
                              updated.splice(idx, 1);
                              setEditForm((prev: any) => ({
                                ...prev,
                                labReports: {
                                  ...prev.labReports,
                                  otherReports: updated,
                                },
                              }));
                            }}
                            className="text-xs text-red-500 hover:text-red-700 font-semibold"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
              </div>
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
              className="rounded-xl text-xs h-9 bg-blue-600 text-white font-bold"
            >
              Save Changes
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
