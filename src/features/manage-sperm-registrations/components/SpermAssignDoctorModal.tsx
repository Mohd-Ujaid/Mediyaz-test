"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AlertCircle, Building2, Check, GitBranch, Loader2, Stethoscope, Trash2 } from "lucide-react";
import { extractBranchDoctors } from "../utils";

interface SpermAssignDoctorModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  doctorAssignReg: any | null;
  hospitals: any[];
  doctorModalBranchId: string;
  setDoctorModalBranchId: (id: string) => void;
  selectedDoctorName: string;
  setSelectedDoctorName: (name: string) => void;
  customDoctorInput: string;
  setCustomDoctorInput: (val: string) => void;
  actionLoading: boolean;
  onAssignDoctor: (docName: string, branchInfo?: { branchName: string; branchId: string }) => void;
}

export default function SpermAssignDoctorModal({
  open,
  onOpenChange,
  doctorAssignReg,
  hospitals,
  doctorModalBranchId,
  setDoctorModalBranchId,
  selectedDoctorName,
  setSelectedDoctorName,
  customDoctorInput,
  setCustomDoctorInput,
  actionLoading,
  onAssignDoctor,
}: SpermAssignDoctorModalProps) {
  const hospId =
    doctorAssignReg?.assignedHospital?._id ||
    doctorAssignReg?.assignedHospitalId ||
    (typeof doctorAssignReg?.assignedHospital === "string" &&
    doctorAssignReg?.assignedHospital.length === 24
      ? doctorAssignReg?.assignedHospital
      : null);
  const hospName =
    doctorAssignReg?.assignedHospital?.name ||
    (typeof doctorAssignReg?.assignedHospital === "string"
      ? doctorAssignReg?.assignedHospital
      : "");

  const matchedHosp = hospitals.find(
    (h) =>
      (hospId && (h._id === hospId || String(h._id) === String(hospId))) ||
      (hospName && h.name?.toLowerCase().trim() === hospName.toLowerCase().trim())
  );

  const hasBranches = Array.isArray(matchedHosp?.branches) && matchedHosp.branches.length > 0;
  const currentBranch = hasBranches
    ? matchedHosp.branches.find(
        (b: any) =>
          b._id === doctorModalBranchId ||
          b.branchName === doctorModalBranchId ||
          b.branchName === doctorAssignReg?.assignedBranch ||
          b._id === doctorAssignReg?.assignedBranchId
      ) || matchedHosp.branches[0]
    : null;

  const branchDocs = extractBranchDoctors(matchedHosp, currentBranch);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-[#162d34] dark:text-white text-base font-bold">
            <Stethoscope className="w-5 h-5 text-purple-600" /> Assign Treating Doctor
          </DialogTitle>
          <DialogDescription className="text-xs text-[#536c72]">
            Assign treating doctor for donor{" "}
            <strong className="text-purple-700 dark:text-purple-300 font-bold">
              {doctorAssignReg?.personalInfo?.fullName ||
                doctorAssignReg?.donorId ||
                doctorAssignReg?.registrationId}
            </strong>
            .
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2 text-xs">
          <div className="space-y-3">
            {matchedHosp ? (
              <div className="p-3 bg-teal-50/60 dark:bg-teal-950/30 border border-teal-200/80 dark:border-teal-900/60 rounded-xl space-y-2">
                <div className="flex items-center gap-1.5 font-bold text-teal-800 dark:text-teal-300">
                  <Building2 className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                  <span>{matchedHosp.name}</span>
                </div>

                {hasBranches ? (
                  <div className="space-y-1">
                    <label className="text-[10px] text-teal-700 dark:text-teal-400 font-bold uppercase tracking-wider flex items-center gap-1">
                      <GitBranch className="w-3 h-3 text-teal-600" />
                      <span>Branch:</span>
                    </label>
                    <select
                      value={currentBranch?._id || currentBranch?.branchName || ""}
                      onChange={(e) => {
                        const bId = e.target.value;
                        setDoctorModalBranchId(bId);
                        const newB = matchedHosp.branches.find(
                          (b: any) => b._id === bId || b.branchName === bId
                        );
                        if (newB) {
                          const newDocs = extractBranchDoctors(matchedHosp, newB);
                          if (newDocs.length > 0) {
                            setSelectedDoctorName(`Dr. ${newDocs[0]}`);
                            setCustomDoctorInput("");
                          }
                        }
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-teal-200 dark:border-teal-800 bg-white dark:bg-slate-900 text-xs font-semibold text-[#162d34] dark:text-slate-200 focus:outline-none focus:border-teal-500"
                    >
                      {matchedHosp.branches.map((b: any, bIdx: number) => (
                        <option key={b._id || bIdx} value={b._id || b.branchName}>
                          {b.branchName} {b.city ? `• ${b.city}` : ""}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="flex items-center gap-1 text-[11px] text-teal-700 dark:text-teal-400 pl-5">
                    <span>Main Center Facility</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-xl space-y-1 text-amber-800 dark:text-amber-300">
                <div className="flex items-center gap-1.5 font-bold">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>No Hospital Assigned</span>
                </div>
                <p className="text-[11px] text-amber-700 dark:text-amber-400">
                  Please assign a hospital &amp; branch to this donor first to view affiliated doctors, or enter doctor name manually below.
                </p>
              </div>
            )}

            <div className="space-y-2">
              <label className="font-bold text-[#1d3840] dark:text-slate-300 flex items-center justify-between">
                <span>Treating Doctor:</span>
                {selectedDoctorName && (
                  <span className="text-[10px] text-purple-600 dark:text-purple-400 font-semibold">
                    Dr. {selectedDoctorName.replace(/^Dr\.?\s*/i, "")}
                  </span>
                )}
              </label>

              {branchDocs.length > 0 ? (
                <div className="space-y-1.5">
                  <div className="text-[10px] text-[#536c72] font-semibold flex items-center gap-1">
                    <Stethoscope className="w-3 h-3 text-purple-600" />
                    <span>
                      Doctors available at {currentBranch?.branchName || matchedHosp?.name} (
                      {branchDocs.length}):
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {branchDocs.map((doc, idx) => {
                      const isSelected =
                        selectedDoctorName.replace(/^Dr\.?\s*/i, "").trim().toLowerCase() ===
                        doc.trim().toLowerCase();
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setSelectedDoctorName(`Dr. ${doc}`);
                            setCustomDoctorInput("");
                          }}
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center gap-1.5 ${
                            isSelected
                              ? "bg-purple-600 text-white border-purple-600 shadow-xs"
                              : "bg-purple-50 hover:bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800"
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
                </div>
              ) : matchedHosp ? (
                <div className="text-[11px] text-[#536c72] italic p-2.5 rounded-xl bg-[#faf7f0]/70 dark:bg-slate-900 border border-[#1d3840]/10 dark:border-slate-800">
                  No doctors currently registered specifically for{" "}
                  {currentBranch?.branchName ? `"${currentBranch.branchName}"` : matchedHosp.name}. Type doctor name below.
                </div>
              ) : null}

              <div className="pt-1">
                <input
                  type="text"
                  placeholder="Type doctor name (e.g. Dr. Sonia Malik)..."
                  value={
                    customDoctorInput ||
                    (selectedDoctorName
                      ? `Dr. ${selectedDoctorName.replace(/^Dr\.?\s*/i, "")}`
                      : "")
                  }
                  onChange={(e) => {
                    setCustomDoctorInput(e.target.value);
                    setSelectedDoctorName(e.target.value);
                  }}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#1d3840]/12 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 shadow-xs"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-3 border-t">
            <div>
              {doctorAssignReg?.assignedDoctor && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => onAssignDoctor("")}
                  disabled={actionLoading}
                  className="h-8 text-rose-600 hover:text-rose-700 hover:bg-rose-50 text-xs rounded-xl cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5 mr-1" /> Unassign Doctor
                </Button>
              )}
            </div>
            <div className="flex gap-2">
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
                onClick={() => {
                  const bObj = matchedHosp?.branches?.find(
                    (b: any) =>
                      b._id === doctorModalBranchId || b.branchName === doctorModalBranchId
                  );
                  onAssignDoctor(
                    selectedDoctorName,
                    bObj ? { branchName: bObj.branchName, branchId: bObj._id } : undefined
                  );
                }}
                disabled={actionLoading || !selectedDoctorName.trim()}
                className="bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs gap-1 font-bold cursor-pointer"
              >
                {actionLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Check className="w-3.5 h-3.5" />
                )}
                Save Doctor
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
