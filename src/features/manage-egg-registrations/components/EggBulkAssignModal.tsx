"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Building2, Check, GitBranch, Loader2, MapPin, Stethoscope } from "lucide-react";

interface BranchSelection {
  branchId: string;
  branchName: string;
  doctorName?: string;
}

interface EggBulkAssignModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedCount: number;
  hospitals: any[];
  bulkSelectedHospitalId: string | null;
  setBulkSelectedHospitalId: (id: string | null) => void;
  bulkSelectedBranch: BranchSelection | null;
  setBulkSelectedBranch: React.Dispatch<React.SetStateAction<BranchSelection | null>>;
  actionLoading: boolean;
  onConfirm: (hospitalId: string, branchInfo?: BranchSelection | null) => void;
}

export default function EggBulkAssignModal({
  open,
  onOpenChange,
  selectedCount,
  hospitals,
  bulkSelectedHospitalId,
  setBulkSelectedHospitalId,
  bulkSelectedBranch,
  setBulkSelectedBranch,
  actionLoading,
  onConfirm,
}: EggBulkAssignModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl rounded-2xl p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-[#162d34] dark:text-white text-base font-bold">
            <Building2 className="w-5 h-5 text-teal-600" /> Bulk Clinic &amp; Branch Mapping
          </DialogTitle>
          <DialogDescription className="text-xs text-[#536c72]">
            Assign{" "}
            <strong className="text-teal-700 dark:text-teal-300 font-bold">{selectedCount}</strong>{" "}
            selected applications to a single clinic and designated branch.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-4 pt-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-teal-800 dark:text-teal-300 pb-1 border-b border-[#1d3840]/10 dark:border-slate-800 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-teal-600" />
                <span>Choose Destination Clinic &amp; Branch</span>
              </span>
              <span className="text-[10px] text-teal-700 dark:text-teal-300 font-bold">
                Targeting {selectedCount} donors
              </span>
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-[#1d3840] dark:text-slate-300 flex items-center justify-between">
                <span>
                  1. Select Hospital / Clinic: <span className="text-red-500">*</span>
                </span>
                {bulkSelectedHospitalId && (
                  <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-0.5">
                    <Check className="w-3 h-3" /> Selected
                  </span>
                )}
              </label>
              <select
                value={bulkSelectedHospitalId || ""}
                onChange={(e) => {
                  const hospId = e.target.value;
                  setBulkSelectedHospitalId(hospId || null);
                  if (!hospId) {
                    setBulkSelectedBranch(null);
                    return;
                  }
                  const hosp = hospitals.find((h) => h._id === hospId);
                  if (hosp?.branches && hosp.branches.length > 0) {
                    const firstB = hosp.branches[0];
                    const firstDoc =
                      firstB.doctors && firstB.doctors.length > 0
                        ? typeof firstB.doctors[0] === "string"
                          ? firstB.doctors[0]
                          : firstB.doctors[0].name
                        : firstB.doctorName || "";
                    setBulkSelectedBranch({
                      branchId: firstB._id || "branch_0",
                      branchName: firstB.branchName,
                      doctorName: firstDoc,
                    });
                  } else {
                    setBulkSelectedBranch({
                      branchId: "main",
                      branchName: "Main Center",
                      doctorName: hosp?.doctorName || "",
                    });
                  }
                }}
                className="w-full px-3 py-2.5 rounded-xl border border-[#1d3840]/12 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 shadow-xs"
              >
                <option value="">-- Choose Partner Hospital / ART Clinic --</option>
                {hospitals.map((h) => (
                  <option key={h._id} value={h._id}>
                    {h.name} {h.shortName ? `(${h.shortName})` : ""} {h.city ? `• ${h.city}` : ""}
                  </option>
                ))}
              </select>
            </div>

            {bulkSelectedHospitalId &&
              (() => {
                const hosp = hospitals.find((h) => h._id === bulkSelectedHospitalId);
                const hasBranches = Array.isArray(hosp?.branches) && hosp.branches.length > 0;
                const branches = hosp?.branches || [];
                const currentBranchObj =
                  branches.find(
                    (b: any) =>
                      b._id === bulkSelectedBranch?.branchId ||
                      b.branchName === bulkSelectedBranch?.branchName
                  ) || (branches.length > 0 ? branches[0] : null);

                return (
                  <div className="space-y-3.5 p-3.5 rounded-2xl bg-teal-50/40 dark:bg-slate-900/60 border border-teal-200/60 dark:border-slate-800">
                    <div className="space-y-1.5">
                      <label className="font-bold text-[#1d3840] dark:text-slate-300 flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <GitBranch className="w-3.5 h-3.5 text-teal-600" />
                          <span>
                            2. Select Branch Center: <span className="text-red-500">*</span>
                          </span>
                        </span>
                        {hasBranches && (
                          <span className="text-[10px] text-teal-700 dark:text-teal-400 font-semibold">
                            {branches.length}{" "}
                            {branches.length === 1 ? "branch available" : "branches available"}
                          </span>
                        )}
                      </label>

                      {hasBranches ? (
                        <select
                          value={bulkSelectedBranch?.branchId || currentBranchObj?._id || ""}
                          onChange={(e) => {
                            const bId = e.target.value;
                            const b = branches.find(
                              (item: any, idx: number) =>
                                (item._id || `branch_${idx}`) === bId || item._id === bId
                            );
                            if (b) {
                              const doc =
                                b.doctors && b.doctors.length > 0
                                  ? typeof b.doctors[0] === "string"
                                    ? b.doctors[0]
                                    : b.doctors[0].name
                                  : b.doctorName || "";
                              setBulkSelectedBranch({
                                branchId: b._id || bId,
                                branchName: b.branchName,
                                doctorName: doc,
                              });
                            }
                          }}
                          className="w-full px-3 py-2.5 rounded-xl border border-[#1d3840]/12 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 shadow-xs"
                        >
                          {branches.map((b: any, bIdx: number) => {
                            const idVal = b._id || `branch_${bIdx}`;
                            const locStr = [b.city, b.state].filter(Boolean).join(", ");
                            return (
                              <option key={idVal} value={idVal}>
                                {b.branchName} {b.branchCode ? `(${b.branchCode})` : ""}{" "}
                                {locStr ? `• ${locStr}` : ""}
                              </option>
                            );
                          })}
                        </select>
                      ) : (
                        <div className="px-3 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-[#1d3840]/12 dark:border-slate-700 text-[#1d3840] dark:text-slate-300 text-xs flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                          <span>Single / Main Center (All operations based at main facility)</span>
                        </div>
                      )}
                    </div>

                    {currentBranchObj && (
                      <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-[#1d3840]/12 dark:border-slate-800 space-y-1.5 shadow-xs">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {currentBranchObj.registrationNumber && (
                            <span className="font-mono px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-200/60 text-[10px] font-semibold">
                              Reg No: {currentBranchObj.registrationNumber}
                            </span>
                          )}
                          {currentBranchObj.gstNumber && (
                            <span className="font-mono px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200/60 text-[10px] font-semibold">
                              GSTIN: {currentBranchObj.gstNumber}
                            </span>
                          )}
                          {currentBranchObj.pickupLocation && (
                            <span className="px-2 py-0.5 rounded-md bg-[#edf5f2] dark:bg-slate-800 text-[#41595f] dark:text-slate-300 text-[10px] font-medium">
                              OPU: {currentBranchObj.pickupLocation}
                            </span>
                          )}
                        </div>

                        {(currentBranchObj.addressLine1 ||
                          currentBranchObj.city ||
                          currentBranchObj.state) && (
                          <div className="text-[#536c72] dark:text-[#536c72] flex items-center gap-1.5 text-[11px] pt-0.5">
                            <MapPin className="w-3.5 h-3.5 text-[#536c72] shrink-0" />
                            <span>
                              {[
                                currentBranchObj.addressLine1,
                                currentBranchObj.city,
                                currentBranchObj.state,
                                currentBranchObj.pincode,
                              ]
                                .filter(Boolean)
                                .join(", ")}
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="space-y-1.5 pt-0.5">
                      <label className="font-bold text-[#1d3840] dark:text-slate-300 flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <Stethoscope className="w-3.5 h-3.5 text-purple-600" />
                          <span>3. Treatment Doctor for Selected Applications:</span>
                        </span>
                        {bulkSelectedBranch?.doctorName && (
                          <span className="text-[10px] text-purple-600 dark:text-purple-400 font-semibold">
                            Dr. {bulkSelectedBranch.doctorName.replace(/^Dr\.?\s*/i, "")}
                          </span>
                        )}
                      </label>

                      {currentBranchObj?.doctors && currentBranchObj.doctors.length > 0 ? (
                        <div className="space-y-2">
                          <select
                            value={
                              currentBranchObj.doctors.some((d: any) => {
                                const dName = typeof d === "string" ? d : d.name;
                                return (
                                  bulkSelectedBranch?.doctorName
                                    ?.replace(/^Dr\.?\s*/i, "")
                                    .trim()
                                    .toLowerCase() ===
                                  dName.replace(/^Dr\.?\s*/i, "").trim().toLowerCase()
                                );
                              })
                                ? bulkSelectedBranch?.doctorName || ""
                                : "__custom__"
                            }
                            onChange={(e) => {
                              const val = e.target.value;
                              setBulkSelectedBranch((prev) => ({
                                branchId: prev?.branchId || currentBranchObj._id || "branch_0",
                                branchName: prev?.branchName || currentBranchObj.branchName,
                                doctorName: val === "__custom__" ? "" : val,
                              }));
                            }}
                            className="w-full px-3 py-2.5 rounded-xl border border-[#1d3840]/12 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 shadow-xs"
                          >
                            {currentBranchObj.doctors.map((d: any, dIdx: number) => {
                              const dName = typeof d === "string" ? d : d.name;
                              return (
                                <option key={dIdx} value={dName}>
                                  Dr. {dName.replace(/^Dr\.?\s*/i, "")}
                                </option>
                              );
                            })}
                            <option value="__custom__">+ Enter Custom Doctor Name...</option>
                          </select>

                          {!currentBranchObj.doctors.some((d: any) => {
                            const dName = typeof d === "string" ? d : d.name;
                            return (
                              bulkSelectedBranch?.doctorName
                                ?.replace(/^Dr\.?\s*/i, "")
                                .trim()
                                .toLowerCase() ===
                              dName.replace(/^Dr\.?\s*/i, "").trim().toLowerCase()
                            );
                          }) && (
                            <input
                              type="text"
                              placeholder="Type Treatment Doctor name (e.g. Dr. Sunita Rao)..."
                              value={bulkSelectedBranch?.doctorName || ""}
                              onChange={(e) => {
                                const val = e.target.value;
                                setBulkSelectedBranch((prev) => ({
                                  branchId: prev?.branchId || currentBranchObj._id || "branch_0",
                                  branchName: prev?.branchName || currentBranchObj.branchName,
                                  doctorName: val,
                                }));
                              }}
                              className="w-full px-3 py-2 rounded-xl border border-[#1d3840]/12 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs focus:outline-none focus:border-teal-500"
                            />
                          )}
                        </div>
                      ) : (
                        <input
                          type="text"
                          placeholder="Enter Treatment Doctor name (e.g. Dr. Sunita Rao)..."
                          value={bulkSelectedBranch?.doctorName || ""}
                          onChange={(e) => {
                            const val = e.target.value;
                            setBulkSelectedBranch((prev) => ({
                              branchId: prev?.branchId || currentBranchObj?._id || "branch_0",
                              branchName:
                                prev?.branchName || currentBranchObj?.branchName || "Main Center",
                              doctorName: val,
                            }));
                          }}
                          className="w-full px-3 py-2.5 rounded-xl border border-[#1d3840]/12 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs focus:outline-none focus:border-teal-500"
                        />
                      )}
                    </div>
                  </div>
                );
              })()}
          </div>

          <div className="flex items-center justify-between gap-3 pt-3 border-t">
            <div className="text-[11px] text-[#536c72] truncate">
              {bulkSelectedHospitalId ? (
                <span>
                  Selected:{" "}
                  <strong className="text-teal-700 dark:text-teal-300">
                    {hospitals.find((h) => h._id === bulkSelectedHospitalId)?.name}
                  </strong>
                  {bulkSelectedBranch?.branchName && (
                    <>
                      {" "}
                      → <span className="font-semibold">{bulkSelectedBranch.branchName}</span>
                    </>
                  )}
                  {bulkSelectedBranch?.doctorName && (
                    <>
                      {" "}
                      •{" "}
                      <span className="text-purple-600 dark:text-purple-400 font-semibold">
                        Dr. {bulkSelectedBranch.doctorName.replace(/^Dr\.?\s*/i, "")}
                      </span>
                    </>
                  )}
                </span>
              ) : (
                <span>No hospital selected</span>
              )}
            </div>

            <div className="flex gap-2 shrink-0">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="rounded-xl text-xs cursor-pointer"
                disabled={actionLoading}
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={() => {
                  if (bulkSelectedHospitalId) {
                    onConfirm(bulkSelectedHospitalId, bulkSelectedBranch);
                  }
                }}
                className="bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs gap-1 cursor-pointer font-bold"
                disabled={!bulkSelectedHospitalId || actionLoading}
              >
                {actionLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Check className="w-3.5 h-3.5" />
                )}
                Confirm Bulk Assignment ({selectedCount})
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
