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
import {
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  CreditCard,
  Loader2,
  Stethoscope,
} from "lucide-react";
import { DealFormState, RecruitmentDateBounds } from "../constants";
import { formatDisplayDate } from "../utils";

interface EggRegDealModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedReg: any | null;
  hospitals: any[];
  dealForm: DealFormState;
  setDealForm: React.Dispatch<React.SetStateAction<DealFormState>>;
  recruitmentDateBounds: RecruitmentDateBounds;
  actionLoading: boolean;
  onHospitalChange: (hospitalId: string) => void;
  onCategoryChange: (category: "registry" | "normal" | "profile") => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function EggRegDealModal({
  open,
  onOpenChange,
  selectedReg,
  hospitals,
  dealForm,
  setDealForm,
  recruitmentDateBounds,
  actionLoading,
  onHospitalChange,
  onCategoryChange,
  onSubmit,
}: EggRegDealModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl max-w-2xl bg-background border p-6 max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <DialogTitle className="text-lg font-bold text-foreground">
                {dealForm.targetStatus === "APPROVED"
                  ? "Approve Egg Donor: Hospital Assignment & Setup"
                  : "Manage Hospital Assignment & Donor Deal"}
              </DialogTitle>
              <DialogDescription className="text-xs mt-0.5">
                Assign ART clinic, select donor category (Normal or Profile),
                and specify donor compensation.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-5 pt-3">
          {selectedReg && (
            <div className="p-3 bg-muted/40 rounded-xl border flex items-center justify-between text-xs">
              <div>
                <span className="font-bold text-foreground text-sm">
                  {selectedReg.personalInfo?.fullName}
                </span>
                <span className="text-muted-foreground ml-2">
                  (ID:{" "}
                  <span className="font-mono font-bold text-foreground">
                    {selectedReg.registrationId}
                  </span>
                  )
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-rose-100 text-rose-700 font-bold rounded text-[10px]">
                  Blood: {selectedReg.personalInfo?.bloodGroup || "—"}
                </span>
                <span className="px-2 py-0.5 bg-pink-100 text-pink-700 font-bold rounded text-[10px]">
                  Egg Donor (Female)
                </span>
              </div>
            </div>
          )}

          {/* SECTION 1: ASSIGN HOSPITAL */}
          <div className="space-y-2 border-b pb-4">
            <label className="text-xs font-bold text-foreground flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-blue-600" />
              1. Select ART Clinic / Hospital{" "}
              <span className="text-rose-600">*</span>
            </label>
            <select
              value={dealForm.assignedHospitalId}
              onChange={(e) => onHospitalChange(e.target.value)}
              required
              className="w-full p-2.5 text-xs bg-background border rounded-xl font-medium focus:ring-2 focus:ring-rose-500"
            >
              <option value="">— Select ART Hospital / Clinic —</option>
              {hospitals.map((hosp) => (
                <option key={hosp._id} value={hosp._id}>
                  {hosp.name} ({hosp.city}, {hosp.state})
                </option>
              ))}
            </select>

            {dealForm.assignedHospitalId &&
              (() => {
                const selHosp = hospitals.find(
                  (h) => h._id === dealForm.assignedHospitalId
                );
                const docs = selHosp?.doctors || [];
                const legacyDoc = selHosp?.doctorName;

                return (
                  <div className="pt-2">
                    <label className="text-[11px] font-bold text-foreground flex items-center gap-1.5 mb-1">
                      <Stethoscope className="w-3.5 h-3.5 text-purple-600" />
                      Assigned Treating Doctor
                    </label>
                    {docs.length > 0 ? (
                      <select
                        value={dealForm.assignedDoctor || ""}
                        onChange={(e) =>
                          setDealForm({
                            ...dealForm,
                            assignedDoctor: e.target.value,
                          })
                        }
                        className="w-full p-2 text-xs bg-background border rounded-xl font-medium focus:ring-2 focus:ring-purple-500"
                      >
                        <option value="">
                          — Select Treating Doctor from Clinic —
                        </option>
                        {docs.map((d: any) => (
                          <option key={d._id || d.name} value={d.name}>
                            {d.name.startsWith("Dr.")
                              ? d.name
                              : `Dr. ${d.name}`}{" "}
                            {d.specialization ? `(${d.specialization})` : ""}{" "}
                            {d.isPrimary ? "★ Primary" : ""}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="text"
                        value={dealForm.assignedDoctor}
                        onChange={(e) =>
                          setDealForm({
                            ...dealForm,
                            assignedDoctor: e.target.value,
                          })
                        }
                        placeholder={
                          legacyDoc
                            ? `e.g. Dr. ${legacyDoc}`
                            : "e.g. Dr. Sunita Rao"
                        }
                        className="w-full p-2 text-xs bg-background border rounded-xl font-medium focus:ring-2 focus:ring-purple-500"
                      />
                    )}
                  </div>
                );
              })()}
          </div>

          {/* SECTION 2: DONOR CATEGORY (REGISTRY VS NORMAL VS PROFILE) */}
          <div className="space-y-3 border-b pb-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-foreground flex items-center gap-1.5">
                2. Deal Option (Registry vs Normal vs Profile){" "}
                <span className="text-rose-600">*</span>
              </label>
              <span className="text-[10px] text-muted-foreground italic">
                Select option
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => onCategoryChange("registry")}
                className={`p-3 rounded-xl border text-left transition-all ${
                  dealForm.donorCategory === "registry"
                    ? "border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 ring-2 ring-emerald-400"
                    : "border-border hover:bg-muted/40"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-foreground">
                    Registry
                  </span>
                  {dealForm.donorCategory === "registry" && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  )}
                </div>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  Direct clinic registration (no donor deal)
                </p>
              </button>

              <button
                type="button"
                onClick={() => onCategoryChange("normal")}
                className={`p-3 rounded-xl border text-left transition-all ${
                  dealForm.donorCategory === "normal"
                    ? "border-blue-500 bg-blue-50/70 dark:bg-blue-950/40 ring-2 ring-blue-400"
                    : "border-border hover:bg-muted/40"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-foreground">
                    Normal
                  </span>
                  {dealForm.donorCategory === "normal" && (
                    <CheckCircle2 className="w-4 h-4 text-blue-600" />
                  )}
                </div>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  Standard ART bank screening &amp; matching
                </p>
              </button>

              <button
                type="button"
                onClick={() => onCategoryChange("profile")}
                className={`p-3 rounded-xl border text-left transition-all ${
                  dealForm.donorCategory === "profile"
                    ? "border-purple-500 bg-purple-50/70 dark:bg-purple-950/40 ring-2 ring-purple-400"
                    : "border-border hover:bg-muted/40"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-foreground">
                    Profile
                  </span>
                  {dealForm.donorCategory === "profile" && (
                    <CheckCircle2 className="w-4 h-4 text-purple-600" />
                  )}
                </div>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  Premium tier with verified profile
                </p>
              </button>
            </div>
          </div>

          {/* SECTION 4: DEAL WITH DONOR (Hidden for Registry) */}
          {dealForm.donorCategory !== "registry" ? (
            <div className="space-y-3 border-b pb-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-foreground flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-purple-600" />
                  4. Deal with Donor (Compensation Amount){" "}
                  <span className="text-rose-600">*</span>
                </label>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-foreground">
                  Donor Compensation Amount (₹ INR){" "}
                  <span className="text-rose-600">*</span>
                </label>
                <Input
                  type="number"
                  value={
                    dealForm.compensationAmount > 0
                      ? dealForm.compensationAmount
                      : ""
                  }
                  onChange={(e) =>
                    setDealForm({
                      ...dealForm,
                      compensationAmount: Number(e.target.value) || 0,
                    })
                  }
                  placeholder="Enter compensation amount manually (e.g. 45000)"
                  className="text-xs font-mono font-bold text-emerald-600"
                  required
                />
              </div>
            </div>
          ) : (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                <strong>Registry Option Selected:</strong> No donor compensation
                deal required for this registration.
              </span>
            </div>
          )}

          {/* APPROVAL & ADMIN NOTES */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-muted-foreground">
              Approval Remarks / Notes
            </label>
            <textarea
              value={dealForm.adminNotes}
              onChange={(e) =>
                setDealForm({ ...dealForm, adminNotes: e.target.value })
              }
              placeholder="Enter clinical assessment notes or specific terms for this egg donor match..."
              rows={2}
              className="w-full p-2.5 text-xs bg-background border rounded-xl"
            />
          </div>

          {/* SECTION 5: RECRUITMENT & SUPPLY DATES */}
          <div className="space-y-3 border-b pb-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-blue-600" />
                  Recruitment Date
                </label>
                <Input
                  type="date"
                  value={dealForm.recruitmentDate}
                  min={recruitmentDateBounds.minDate || undefined}
                  max={recruitmentDateBounds.maxDate || undefined}
                  onChange={(e) =>
                    setDealForm({
                      ...dealForm,
                      recruitmentDate: e.target.value,
                    })
                  }
                  className="rounded-xl text-xs h-9"
                />
                {(() => {
                  const minFormatted = formatDisplayDate(
                    recruitmentDateBounds.minDate
                  );
                  const maxFormatted =
                    formatDisplayDate(recruitmentDateBounds.maxDate) || "Today";
                  const isSameDate =
                    recruitmentDateBounds.minDate &&
                    recruitmentDateBounds.minDate ===
                      recruitmentDateBounds.maxDate;

                  if (isSameDate) {
                    return (
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 font-medium pt-0.5">
                        Selectable:{" "}
                        <span className="font-semibold text-foreground">
                          {minFormatted} (Today)
                        </span>
                      </p>
                    );
                  }

                  if (recruitmentDateBounds.minDate) {
                    return (
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 font-medium pt-0.5">
                        Selectable between{" "}
                        <span className="font-semibold text-foreground">
                          {minFormatted}
                        </span>{" "}
                        and{" "}
                        <span className="font-semibold text-foreground">
                          Today ({maxFormatted})
                        </span>
                      </p>
                    );
                  }

                  return (
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 font-medium pt-0.5">
                      Selectable up to{" "}
                      <span className="font-semibold text-foreground">
                        Today ({maxFormatted})
                      </span>
                    </p>
                  );
                })()}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-emerald-600" />
                  Supply Date
                </label>
                <Input
                  type="date"
                  value={dealForm.supplyDate}
                  onChange={(e) =>
                    setDealForm({ ...dealForm, supplyDate: e.target.value })
                  }
                  className="rounded-xl text-xs h-9"
                />
                <p className="text-[10px] text-muted-foreground">
                  Scheduled or completed hospital delivery / supply date.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="text-xs h-9 rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={actionLoading}
              className={`text-xs h-9 rounded-xl font-bold px-4 ${
                dealForm.targetStatus === "APPROVED"
                  ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                  : "bg-blue-600 hover:bg-blue-700 text-white"
              }`}
            >
              {actionLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />{" "}
                  Saving...
                </>
              ) : dealForm.targetStatus === "APPROVED" ? (
                <>
                  <Check className="w-3.5 h-3.5 mr-1.5" /> Confirm Hospital,
                  Deals &amp; Approve
                </>
              ) : (
                <>
                  <Building2 className="w-3.5 h-3.5 mr-1.5" /> Save Hospital
                  &amp; Deals
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
