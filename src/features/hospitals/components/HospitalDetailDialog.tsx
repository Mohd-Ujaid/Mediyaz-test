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
  Building2,
  GitBranch,
  Mail,
  MapPin,
  Phone,
  Plus,
  Stethoscope,
} from "lucide-react";

interface HospitalDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedHospital: any | null;
  detailTab: "info" | "branches" | "financial" | "history";
  setDetailTab: (tab: "info" | "branches" | "financial" | "history") => void;
  isAdmin: boolean;
  onOpenAddDoctorModal: (hospitalId?: string, branchId?: string) => void;
  onOpenBranchManager: (hospital: any, startAdding?: boolean) => void;
}

export default function HospitalDetailDialog({
  open,
  onOpenChange,
  selectedHospital,
  detailTab,
  setDetailTab,
  isAdmin,
  onOpenAddDoctorModal,
  onOpenBranchManager,
}: HospitalDetailDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl rounded-2xl overflow-y-auto max-h-[88vh]">
        {selectedHospital && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-[#162d34] dark:text-white">
                <Building2 className="w-5 h-5 text-teal-600" /> {selectedHospital.name} Dashboard
              </DialogTitle>
              <DialogDescription className="text-xs text-[#536c72]">
                Partner clinic records, branches, contact, and financial details.
              </DialogDescription>
            </DialogHeader>

            <div className="flex border-b border-[#1d3840]/10 dark:border-slate-900 mb-4 text-xs font-semibold overflow-x-auto pb-0.5">
              <button
                onClick={() => setDetailTab("info")}
                className={`pb-2.5 px-3 border-b-2 transition-all whitespace-nowrap cursor-pointer ${
                  detailTab === "info"
                    ? "border-teal-600 text-teal-600 font-bold"
                    : "border-transparent text-[#536c72] hover:text-[#162d34]"
                }`}
              >
                General Details
              </button>
              <button
                onClick={() => setDetailTab("branches")}
                className={`pb-2.5 px-3 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  detailTab === "branches"
                    ? "border-teal-600 text-teal-600 font-bold"
                    : "border-transparent text-[#536c72] hover:text-[#162d34]"
                }`}
              >
                <GitBranch className="w-3.5 h-3.5" />
                Branches ({selectedHospital.branches?.length || 0})
              </button>
              {isAdmin && (
                <>
                  <button
                    onClick={() => setDetailTab("financial")}
                    className={`pb-2.5 px-3 border-b-2 transition-all whitespace-nowrap cursor-pointer ${
                      detailTab === "financial"
                        ? "border-teal-600 text-teal-600 font-bold"
                        : "border-transparent text-[#536c72] hover:text-[#162d34]"
                    }`}
                  >
                    Donor Deal Info
                  </button>
                  <button
                    onClick={() => setDetailTab("history")}
                    className={`pb-2.5 px-3 border-b-2 transition-all whitespace-nowrap cursor-pointer ${
                      detailTab === "history"
                        ? "border-teal-600 text-teal-600 font-bold"
                        : "border-transparent text-[#536c72] hover:text-[#162d34]"
                    }`}
                  >
                    Pricing Change Log
                  </button>
                </>
              )}
            </div>

            <div className="space-y-4 text-xs">
              {detailTab === "info" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3 bg-[#faf7f0]/70 dark:bg-slate-900 p-4 rounded-xl">
                    <div>
                      <span className="text-[#536c72]">Registration ID:</span>{" "}
                      <span className="font-semibold text-[#162d34] dark:text-slate-200">
                        {selectedHospital.registrationNumber}
                      </span>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-[#536c72]">Treating Doctors:</span>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => {
                              onOpenChange(false);
                              onOpenAddDoctorModal(selectedHospital._id, "main");
                            }}
                            className="text-[10px] text-teal-600 hover:text-teal-700 font-bold flex items-center gap-0.5 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" /> Add Doctor
                          </button>
                        )}
                      </div>
                      <span className="font-semibold text-[#162d34] dark:text-slate-200">
                        {selectedHospital.doctors && selectedHospital.doctors.length > 0
                          ? selectedHospital.doctors
                              .map((d: any) => (typeof d === "string" ? d : d.name))
                              .join(", ")
                          : selectedHospital.doctorName || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#536c72]">Default Pickup / OPU:</span>{" "}
                      <span className="font-semibold text-[#162d34] dark:text-slate-200">
                        {selectedHospital.pickupLocation || selectedHospital.city || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#536c72]">Tax Invoice:</span>{" "}
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          selectedHospital.wantInvoice !== false
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {selectedHospital.wantInvoice !== false ? "YES (Required)" : "NO (Direct)"}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#536c72]">Standard TDS Rate:</span>{" "}
                      <span className="font-bold font-mono text-orange-600">
                        {selectedHospital.tdsPercentage ?? 2}%
                      </span>
                    </div>
                    <div>
                      <span className="text-[#536c72]">GST Number:</span>{" "}
                      <span className="font-mono">{selectedHospital.gstNumber || "—"}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <h4 className="font-bold text-[#1d3840] dark:text-slate-300 border-b pb-0.5">
                        Contact Details
                      </h4>
                      <div>
                        <span className="text-[#536c72]">Person:</span>{" "}
                        <span className="font-semibold">{selectedHospital.contactPerson}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-[#536c72]" />{" "}
                        <span>{selectedHospital.email}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-[#536c72]" />{" "}
                        <span>{selectedHospital.mobileNumber}</span>
                      </div>
                      {selectedHospital.emergencyNumber && (
                        <div className="text-red-500 font-semibold">
                          Emergency: {selectedHospital.emergencyNumber}
                        </div>
                      )}
                    </div>
                    <div className="space-y-2">
                      <h4 className="font-bold text-[#1d3840] dark:text-slate-300 border-b pb-0.5">
                        Address Location
                      </h4>
                      <div className="flex gap-1.5">
                        <MapPin className="w-4 h-4 text-[#536c72] shrink-0 mt-0.5" />
                        <div>
                          <div>{selectedHospital.addressLine1}</div>
                          {selectedHospital.addressLine2 && (
                            <div>{selectedHospital.addressLine2}</div>
                          )}
                          <div>
                            {selectedHospital.city}, {selectedHospital.state} -{" "}
                            {selectedHospital.pincode}
                          </div>
                          <div className="text-[10px] text-[#536c72]">
                            {selectedHospital.country}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 pt-2 border-t dark:border-slate-800">
                    <div className="space-y-1">
                      <div className="font-bold text-[#1d3840] dark:text-slate-300">
                        Specializations:
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {selectedHospital.specializations?.map((spec: string) => (
                          <span
                            key={spec}
                            className="bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 px-2 py-0.5 rounded-lg text-[10px] font-semibold border border-blue-100 dark:border-blue-900/50"
                          >
                            {spec}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {detailTab === "branches" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b dark:border-slate-800">
                    <div>
                      <div className="font-bold text-[#162d34] dark:text-white">
                        Active Branches &amp; IVF Centers
                      </div>
                      <div className="text-[10px] text-[#536c72]">
                        Network centers associated with {selectedHospital.name}
                      </div>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => onOpenBranchManager(selectedHospital)}
                      className="bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs gap-1.5 h-8"
                    >
                      <Plus className="w-3.5 h-3.5" /> Manage / Add Branch
                    </Button>
                  </div>

                  {!selectedHospital.branches || selectedHospital.branches.length === 0 ? (
                    <div className="text-center py-8 px-4 rounded-xl border border-dashed border-[#1d3840]/12 dark:border-slate-800 bg-[#faf7f0]/70 dark:bg-slate-900/30">
                      <GitBranch className="w-8 h-8 text-[#536c72] mx-auto mb-2" />
                      <div className="font-semibold text-[#1d3840] dark:text-slate-300">
                        Single Location Center
                      </div>
                      <div className="text-[11px] text-[#536c72] max-w-xs mx-auto mt-0.5">
                        This clinic currently has no additional branches registered.
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onOpenBranchManager(selectedHospital)}
                        className="mt-3 rounded-xl text-xs gap-1 text-teal-600 border-teal-200"
                      >
                        <Plus className="w-3 h-3" /> Add Branch
                      </Button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-2.5">
                      {selectedHospital.branches.map((b: any, idx: number) => (
                        <div
                          key={b._id || idx}
                          className={`p-3 rounded-xl border ${
                            b.isMainBranch
                              ? "bg-teal-50/40 dark:bg-teal-950/20 border-teal-300 dark:border-teal-800"
                              : "bg-white dark:bg-slate-900 border-[#1d3840]/12 dark:border-slate-800"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-[#162d34] dark:text-slate-200 text-xs">
                                {b.branchName}
                              </span>
                              {b.branchCode && (
                                <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-[#edf5f2] dark:bg-slate-800 text-[#41595f]">
                                  {b.branchCode}
                                </span>
                              )}
                              {b.isMainBranch && (
                                <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                                  ★ Main
                                </span>
                              )}
                              {b.registrationNumber && (
                                <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-semibold bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300 border border-purple-200/50">
                                  Reg: {b.registrationNumber}
                                </span>
                              )}
                              {b.gstNumber && (
                                <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-semibold bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300 border border-amber-200/50">
                                  GST: {b.gstNumber}
                                </span>
                              )}
                            </div>
                            <span
                              className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                                b.status === "ACTIVE"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "bg-[#edf5f2] text-[#536c72]"
                              }`}
                            >
                              {b.status || "ACTIVE"}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2 text-[11px] text-[#41595f] dark:text-[#536c72]">
                            {(b.doctors && b.doctors.length > 0) || b.doctorName ? (
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <Stethoscope className="w-3 h-3 text-teal-600 shrink-0" />
                                <span>
                                  {b.doctors && b.doctors.length > 0
                                    ? b.doctors
                                        .map((d: any) => (typeof d === "string" ? d : d.name))
                                        .join(", ")
                                    : `Dr. ${b.doctorName}`}
                                </span>
                                {isAdmin && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onOpenChange(false);
                                      onOpenAddDoctorModal(
                                        selectedHospital._id,
                                        b._id || b.branchName
                                      );
                                    }}
                                    className="text-[10px] text-teal-600 hover:text-teal-700 font-bold ml-1 cursor-pointer"
                                  >
                                    + Add Doctor
                                  </button>
                                )}
                              </div>
                            ) : isAdmin ? (
                              <div className="flex items-center gap-1.5 text-[#536c72]">
                                <Stethoscope className="w-3 h-3 text-slate-300 shrink-0" />
                                <span>No treating doctor assigned</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    onOpenChange(false);
                                    onOpenAddDoctorModal(
                                      selectedHospital._id,
                                      b._id || b.branchName
                                    );
                                  }}
                                  className="text-[10px] text-teal-600 hover:text-teal-700 font-bold ml-1 cursor-pointer"
                                >
                                  + Assign Doctor
                                </button>
                              </div>
                            ) : null}
                            {(b.contactPerson || b.mobileNumber) && (
                              <div className="flex items-center gap-1.5">
                                <Phone className="w-3 h-3 text-[#536c72] shrink-0" />
                                <span>
                                  {b.contactPerson ? `${b.contactPerson}: ` : ""}
                                  {b.mobileNumber || "—"}
                                </span>
                              </div>
                            )}
                            {(b.city || b.state) && (
                              <div className="flex items-center gap-1.5 sm:col-span-2">
                                <MapPin className="w-3 h-3 text-[#536c72] shrink-0" />
                                <span>
                                  {[b.addressLine1, b.city, b.state, b.pincode]
                                    .filter(Boolean)
                                    .join(", ")}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {detailTab === "financial" && isAdmin && (
                <div className="space-y-4">
                  <div className="p-3.5 bg-gradient-to-br from-teal-50/60 to-emerald-50/40 dark:bg-slate-900 rounded-xl border border-teal-100 dark:border-teal-900/50 space-y-2">
                    <div className="font-bold text-teal-800 dark:text-teal-300 flex items-center justify-between">
                      <span>Egg Donor Deal Rates</span>
                      <span className="text-[10px] bg-teal-100 text-teal-700 px-2 py-0.5 rounded-full font-semibold">
                        Oocyte
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-2.5 bg-white dark:bg-slate-800 rounded-lg border border-teal-50 shadow-xs">
                        <div className="text-[10px] text-[#536c72] uppercase font-bold">
                          Normal Deal
                        </div>
                        <div className="text-base font-bold text-teal-700 font-mono">
                          ₹
                          {Number(
                            selectedHospital.eggDonorDealPrice ||
                              selectedHospital.donorDealPrice ||
                              65000
                          ).toLocaleString()}
                        </div>
                      </div>
                      <div className="p-2.5 bg-white dark:bg-slate-800 rounded-lg border border-teal-50 shadow-xs">
                        <div className="text-[10px] text-[#536c72] uppercase font-bold">
                          Profile Deal
                        </div>
                        <div className="text-base font-bold text-purple-700 font-mono">
                          ₹
                          {Number(
                            selectedHospital.eggProfileDonorDealPrice ||
                              selectedHospital.profiledonorDealPrice ||
                              85000
                          ).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-3.5 bg-gradient-to-br from-blue-50/60 to-indigo-50/40 dark:bg-slate-900 rounded-xl border border-blue-100 dark:border-blue-900/50 space-y-2">
                    <div className="font-bold text-blue-800 dark:text-blue-300 flex items-center justify-between">
                      <span>Sperm Donor Deal Rates</span>
                      <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-semibold">
                        Semen
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-2.5 bg-white dark:bg-slate-800 rounded-lg border border-blue-50 shadow-xs">
                        <div className="text-[10px] text-[#536c72] uppercase font-bold">
                          Normal Deal
                        </div>
                        <div className="text-base font-bold text-blue-700 font-mono">
                          ₹{Number(selectedHospital.spermDonorDealPrice || 15000).toLocaleString()}
                        </div>
                      </div>
                      <div className="p-2.5 bg-white dark:bg-slate-800 rounded-lg border border-blue-50 shadow-xs">
                        <div className="text-[10px] text-[#536c72] uppercase font-bold">
                          Profile Deal
                        </div>
                        <div className="text-base font-bold text-purple-700 font-mono">
                          ₹
                          {Number(
                            selectedHospital.spermProfileDonorDealPrice || 25000
                          ).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-3.5 bg-[#faf7f0]/70 dark:bg-slate-900 rounded-xl border space-y-2">
                    <div className="font-bold text-[#162d34] dark:text-slate-200">
                      Bank Service Charge &amp; Tax Summary
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-2.5 bg-white dark:bg-slate-800 rounded-lg border">
                        <div className="text-[10px] text-[#536c72] uppercase font-bold">
                          Service Charge (SAC 999321)
                        </div>
                        <div className="text-sm font-bold text-[#162d34] dark:text-slate-200 font-mono">
                          ₹{Number(selectedHospital.serviceCharge || 5000).toLocaleString()}
                        </div>
                      </div>
                      <div className="p-2.5 bg-white dark:bg-slate-800 rounded-lg border">
                        <div className="text-[10px] text-[#536c72] uppercase font-bold">
                          GST Applicable (18% on SC)
                        </div>
                        <div className="text-sm font-bold text-emerald-600 font-mono">
                          +₹{Math.round((selectedHospital.serviceCharge || 5000) * 0.18).toLocaleString()}
                        </div>
                      </div>
                    </div>
                    <div className="text-[10px] text-[#536c72]">
                      Total Service Fee with 18% GST: ₹
                      {(Number(selectedHospital.serviceCharge || 5000) * 1.18).toLocaleString()} | Standard TDS:{" "}
                      {selectedHospital.tdsPercentage ?? 2}%
                    </div>
                  </div>
                </div>
              )}

              {detailTab === "history" && isAdmin && (
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {selectedHospital.pricingHistory?.length === 0 ? (
                    <div className="text-center py-6 text-[#536c72]">
                      No pricing changes recorded yet.
                    </div>
                  ) : (
                    <div className="divide-y border border-[#1d3840]/10 dark:border-slate-900 rounded-xl">
                      {selectedHospital.pricingHistory.map((item: any, idx: number) => (
                        <div key={idx} className="p-3 flex justify-between items-center text-[10px]">
                          <div className="space-y-1">
                            <div className="font-semibold text-[#1d3840] dark:text-slate-300">
                              Deal Price:{" "}
                              <span className="font-bold text-teal-600">
                                {item.donorDealPrice} {item.currency}
                              </span>
                            </div>
                            <div className="text-[9px] text-[#536c72]">
                              Changed by: {item.changedBy?.name || item.changedBy?._id || "Unknown"}
                            </div>
                          </div>
                          <div className="text-[#536c72] font-mono text-right">
                            {new Date(item.changedAt).toLocaleString()}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
