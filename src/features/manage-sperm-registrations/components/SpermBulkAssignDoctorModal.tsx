"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Check, GitBranch, Loader2, Stethoscope } from "lucide-react";
import { extractBranchDoctors } from "../utils";

interface SpermBulkAssignDoctorModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedCount: number;
  hospitals: any[];
  bulkDoctorHospitalId: string;
  setBulkDoctorHospitalId: (id: string) => void;
  bulkDoctorBranchId: string;
  setBulkDoctorBranchId: (id: string) => void;
  bulkDoctorName: string;
  setBulkDoctorName: (name: string) => void;
  bulkCustomDoctorInput: string;
  setBulkCustomDoctorInput: (val: string) => void;
  actionLoading: boolean;
  onConfirm: (docName: string) => void;
}

export default function SpermBulkAssignDoctorModal({
  open,
  onOpenChange,
  selectedCount,
  hospitals,
  bulkDoctorHospitalId,
  setBulkDoctorHospitalId,
  bulkDoctorBranchId,
  setBulkDoctorBranchId,
  bulkDoctorName,
  setBulkDoctorName,
  bulkCustomDoctorInput,
  setBulkCustomDoctorInput,
  actionLoading,
  onConfirm,
}: SpermBulkAssignDoctorModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-[#162d34] dark:text-white text-base font-bold">
            <Stethoscope className="w-5 h-5 text-purple-600" /> Bulk Assign Treating Doctor
          </DialogTitle>
          <DialogDescription className="text-xs text-[#536c72]">
            Assign a treating doctor to{" "}
            <strong className="text-purple-700 dark:text-purple-300 font-bold">
              {selectedCount}
            </strong>{" "}
            selected registrations.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2 text-xs">
          <div className="space-y-1.5">
            <label className="font-bold text-[#1d3840] dark:text-slate-300 flex items-center justify-between">
              <span>1. Select Hospital / Clinic:</span>
            </label>
            <select
              value={bulkDoctorHospitalId}
              onChange={(e) => {
                const val = e.target.value;
                setBulkDoctorHospitalId(val);
                const h = hospitals.find((item) => item._id === val);
                if (h?.branches && h.branches.length > 0) {
                  setBulkDoctorBranchId(h.branches[0]._id || h.branches[0].branchName);
                } else {
                  setBulkDoctorBranchId("");
                }
                setBulkDoctorName("");
                setBulkCustomDoctorInput("");
              }}
              className="w-full px-3 py-2.5 rounded-xl border border-[#1d3840]/12 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold focus:outline-none focus:border-purple-500 shadow-xs"
            >
              <option value="">-- Choose Hospital to view branch doctors --</option>
              {hospitals.map((h) => (
                <option key={h._id} value={h._id}>
                  {h.name} {h.shortName ? `(${h.shortName})` : ""} {h.city ? `• ${h.city}` : ""}
                </option>
              ))}
            </select>
          </div>

          {bulkDoctorHospitalId &&
            (() => {
              const hosp = hospitals.find((h) => h._id === bulkDoctorHospitalId);
              const hasBranches = Array.isArray(hosp?.branches) && hosp.branches.length > 0;
              const selectedBranch = hasBranches
                ? hosp.branches.find(
                    (b: any) => b._id === bulkDoctorBranchId || b.branchName === bulkDoctorBranchId
                  ) || hosp.branches[0]
                : null;
              const branchDocs = extractBranchDoctors(hosp, selectedBranch);

              return (
                <div className="space-y-3.5 p-3 rounded-xl bg-purple-50/40 dark:bg-purple-950/20 border border-purple-200/60 dark:border-purple-900/60">
                  {hasBranches && (
                    <div className="space-y-1.5">
                      <label className="font-bold text-[#1d3840] dark:text-slate-300 flex items-center gap-1.5">
                        <GitBranch className="w-3.5 h-3.5 text-purple-600" />
                        <span>2. Select Branch Center:</span>
                      </label>
                      <select
                        value={selectedBranch?._id || selectedBranch?.branchName || ""}
                        onChange={(e) => {
                          setBulkDoctorBranchId(e.target.value);
                          setBulkDoctorName("");
                          setBulkCustomDoctorInput("");
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-[#1d3840]/12 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold focus:outline-none focus:border-purple-500 shadow-xs"
                      >
                        {hosp.branches.map((b: any, bIdx: number) => (
                          <option key={b._id || bIdx} value={b._id || b.branchName}>
                            {b.branchName} {b.city ? `• ${b.city}` : ""}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <span className="text-[10px] text-purple-900 dark:text-purple-300 font-bold flex items-center gap-1">
                      <Stethoscope className="w-3 h-3 text-purple-600" />
                      Doctors at {selectedBranch?.branchName || hosp?.name} ({branchDocs.length}):
                    </span>
                    {branchDocs.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {branchDocs.map((doc, idx) => {
                          const isSelected =
                            bulkDoctorName.replace(/^Dr\.?\s*/i, "").trim().toLowerCase() ===
                            doc.trim().toLowerCase();
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => {
                                setBulkDoctorName(`Dr. ${doc}`);
                                setBulkCustomDoctorInput("");
                              }}
                              className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center gap-1.5 ${
                                isSelected
                                  ? "bg-purple-600 text-white border-purple-600 shadow-xs"
                                  : "bg-white hover:bg-purple-100 text-purple-700 border-purple-200 dark:bg-slate-900 dark:text-purple-300 dark:border-purple-800"
                              }`}
                            >
                              <Stethoscope
                                className={`w-3 h-3 ${isSelected ? "text-white" : "text-purple-600"}`}
                              />
                              Dr. {doc}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-[11px] text-[#536c72] italic p-2 rounded-lg bg-white dark:bg-slate-900 border border-[#1d3840]/12 dark:border-slate-800">
                        No doctors listed specifically for this branch. Enter doctor name below.
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}

          <div className="space-y-1.5">
            <label className="font-bold text-[#1d3840] dark:text-slate-300 flex items-center justify-between">
              <span>Doctor Name to Assign:</span>
              {bulkDoctorName && (
                <span className="text-[10px] text-purple-600 dark:text-purple-400 font-semibold">
                  Dr. {bulkDoctorName.replace(/^Dr\.?\s*/i, "")}
                </span>
              )}
            </label>
            <input
              type="text"
              placeholder="Type doctor name (e.g., Dr. Sonia Malik)..."
              value={
                bulkCustomDoctorInput ||
                (bulkDoctorName ? `Dr. ${bulkDoctorName.replace(/^Dr\.?\s*/i, "")}` : "")
              }
              onChange={(e) => {
                setBulkCustomDoctorInput(e.target.value);
                setBulkDoctorName(e.target.value);
              }}
              className="w-full px-3 py-2.5 rounded-xl border border-[#1d3840]/12 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 shadow-xs"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={actionLoading}
              className="rounded-xl text-xs cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={() => onConfirm(bulkDoctorName)}
              disabled={actionLoading || !bulkDoctorName.trim()}
              className="bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs gap-1 font-bold cursor-pointer"
            >
              {actionLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Check className="w-3.5 h-3.5" />
              )}
              Confirm Doctor Assignment ({selectedCount})
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
