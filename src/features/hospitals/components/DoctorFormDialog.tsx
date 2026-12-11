"use client";

import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Building2, Check, Loader2, Mail, Phone, Stethoscope } from "lucide-react";

interface DoctorFormState {
  name: string;
  specialization: string;
  regNumber: string;
  phone: string;
  email: string;
  isPrimary: boolean;
  status: "ACTIVE" | "INACTIVE";
}

interface DoctorFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingDoctorData: any | null;
  doctorForm: DoctorFormState;
  setDoctorForm: (form: DoctorFormState) => void;
  doctorModalHospitalId: string;
  setDoctorModalHospitalId: (id: string) => void;
  doctorModalBranchId: string;
  setDoctorModalBranchId: (id: string) => void;
  hospitals: any[];
  isDoctorSubmitting: boolean;
  onSaveDoctor: (e: React.FormEvent) => void;
}

export default function DoctorFormDialog({
  open,
  onOpenChange,
  editingDoctorData,
  doctorForm,
  setDoctorForm,
  doctorModalHospitalId,
  setDoctorModalHospitalId,
  doctorModalBranchId,
  setDoctorModalBranchId,
  hospitals,
  isDoctorSubmitting,
  onSaveDoctor,
}: DoctorFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl rounded-3xl max-h-[90vh] overflow-y-auto p-0 border border-[#1d3840]/12 dark:border-slate-800 shadow-2xl">
        <div className="bg-gradient-to-r from-teal-50/70 via-slate-50/50 to-emerald-50/40 dark:from-slate-900 dark:to-teal-950/30 p-6 pb-4 border-b border-[#1d3840]/10 dark:border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-teal-600/10 dark:bg-teal-500/20 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0 ring-1 ring-teal-500/20">
              <Stethoscope className="w-6 h-6" />
            </div>
            <div>
              <DialogTitle className="text-xl font-extrabold text-[#162d34] dark:text-white tracking-tight">
                {editingDoctorData ? "Edit Treating Doctor Profile" : "Register Treating Doctor"}
              </DialogTitle>
              <DialogDescription className="text-xs text-[#536c72] dark:text-[#536c72] mt-0.5">
                Associate treating clinicians with partner ART centers. NMC/MCI registration numbers are tracked for statutory compliance.
              </DialogDescription>
            </div>
          </div>
        </div>

        <form onSubmit={onSaveDoctor} className="p-6 space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1 sm:col-span-2">
              <label className="font-bold text-[#1d3840] dark:text-slate-300 flex items-center justify-between">
                <span>
                  Doctor Full Name <span className="text-red-500">*</span>
                </span>
                <span className="text-[10px] text-teal-600 font-medium">
                  Auto-prefixed with &quot;Dr.&quot;
                </span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-[#536c72] text-xs">
                  Dr.
                </span>
                <input
                  type="text"
                  required
                  placeholder="Anita Sharma"
                  value={doctorForm.name}
                  onChange={(e) => setDoctorForm({ ...doctorForm, name: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#1d3840]/12 dark:border-slate-800 bg-white dark:bg-slate-900 focus:outline-none focus:border-teal-500 text-xs font-semibold"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-[#1d3840] dark:text-slate-300">
                NMC / MCI Registration Number
              </label>
              <input
                type="text"
                placeholder="e.g. MCI-48201-MH"
                value={doctorForm.regNumber}
                onChange={(e) => setDoctorForm({ ...doctorForm, regNumber: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#1d3840]/12 dark:border-slate-800 bg-white dark:bg-slate-900 focus:outline-none focus:border-teal-500 text-xs font-mono font-semibold"
              />
              <span className="text-[10px] text-[#536c72]">
                Required under ART Act 2021 statutory reporting
              </span>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-[#1d3840] dark:text-slate-300">
                Clinical Specialization / Role
              </label>
              <select
                value={doctorForm.specialization}
                onChange={(e) =>
                  setDoctorForm({ ...doctorForm, specialization: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-[#1d3840]/12 dark:border-slate-800 bg-white dark:bg-slate-900 focus:outline-none focus:border-teal-500 text-xs font-medium"
              >
                <option value="Infertility & IVF Specialist">Infertility &amp; IVF Specialist</option>
                <option value="Senior IVF Consultant">Senior IVF Consultant</option>
                <option value="Clinical Embryologist">Clinical Embryologist</option>
                <option value="Consultant Gynecologist & Obstetrician">
                  Consultant Gynecologist &amp; Obstetrician
                </option>
                <option value="Andrologist & Micro-Surgeon">Andrologist &amp; Micro-Surgeon</option>
                <option value="Reproductive Endocrinologist">Reproductive Endocrinologist</option>
                <option value="Treating ART Physician">Treating ART Physician</option>
              </select>
            </div>
          </div>

          <div className="p-3.5 bg-[#faf7f0]/70 dark:bg-slate-900/60 rounded-2xl border border-[#1d3840]/12 dark:border-slate-800 space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5" /> Affiliated ART Clinic &amp; Branch
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-bold text-[#1d3840] dark:text-slate-300">
                  Partner ART Clinic <span className="text-red-500">*</span>
                </label>
                <select
                  value={doctorModalHospitalId}
                  onChange={(e) => {
                    setDoctorModalHospitalId(e.target.value);
                    setDoctorModalBranchId("main");
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-[#1d3840]/12 dark:border-slate-800 bg-white dark:bg-slate-900 focus:outline-none focus:border-teal-500 text-xs font-medium"
                >
                  <option value="">Select ART Clinic...</option>
                  {hospitals.map((h) => (
                    <option key={h._id} value={h._id}>
                      {h.name} {h.city ? `(${h.city})` : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#1d3840] dark:text-slate-300">
                  Clinic Center / Branch
                </label>
                <select
                  value={doctorModalBranchId}
                  onChange={(e) => setDoctorModalBranchId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#1d3840]/12 dark:border-slate-800 bg-white dark:bg-slate-900 focus:outline-none focus:border-teal-500 text-xs font-medium"
                >
                  <option value="main">Main Center (Default)</option>
                  {(() => {
                    const curHosp = hospitals.find((h) => h._id === doctorModalHospitalId);
                    if (!curHosp || !Array.isArray(curHosp.branches)) return null;
                    return curHosp.branches.map((b: any, bIdx: number) => (
                      <option key={b._id || bIdx} value={b._id || b.branchName}>
                        Branch: {b.branchName} {b.city ? `(${b.city})` : ""}
                      </option>
                    ));
                  })()}
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="font-bold text-[#1d3840] dark:text-slate-300 flex items-center gap-1">
                <Phone className="w-3 h-3 text-[#536c72]" /> Mobile / Direct Phone
              </label>
              <input
                type="tel"
                placeholder="+91 98765 43210"
                value={doctorForm.phone}
                onChange={(e) => setDoctorForm({ ...doctorForm, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#1d3840]/12 dark:border-slate-800 bg-white dark:bg-slate-900 focus:outline-none focus:border-teal-500 text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-[#1d3840] dark:text-slate-300 flex items-center gap-1">
                <Mail className="w-3 h-3 text-[#536c72]" /> Direct Email Address
              </label>
              <input
                type="email"
                placeholder="doctor@artclinic.com"
                value={doctorForm.email}
                onChange={(e) => setDoctorForm({ ...doctorForm, email: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#1d3840]/12 dark:border-slate-800 bg-white dark:bg-slate-900 focus:outline-none focus:border-teal-500 text-xs"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-[#faf7f0]/70 dark:bg-slate-900/40 rounded-xl border border-[#1d3840]/12 dark:border-slate-800">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[#1d3840] dark:text-slate-300">
              <input
                type="checkbox"
                checked={doctorForm.isPrimary}
                onChange={(e) =>
                  setDoctorForm({ ...doctorForm, isPrimary: e.target.checked })
                }
                className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500 border-slate-300"
              />
              <span>Designate as Primary Treating Doctor for this Center</span>
            </label>

            <div className="flex items-center gap-2">
              <span className="text-xs text-[#536c72] font-medium">Status:</span>
              <select
                value={doctorForm.status}
                onChange={(e) =>
                  setDoctorForm({ ...doctorForm, status: e.target.value as "ACTIVE" | "INACTIVE" })
                }
                className="px-2 py-1 rounded-lg border border-[#1d3840]/12 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-bold"
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#1d3840]/10 dark:border-slate-800">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="rounded-xl text-xs h-9 px-4 border-[#1d3840]/12 dark:border-slate-800"
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={isDoctorSubmitting || !doctorForm.name.trim() || !doctorModalHospitalId}
              className="rounded-xl text-xs h-9 px-5 gap-1.5 bg-teal-600 hover:bg-teal-700 text-white font-semibold shadow-sm cursor-pointer disabled:opacity-50"
            >
              {isDoctorSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving...
                </>
              ) : (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>{editingDoctorData ? "Save Changes" : "Register Doctor"}</span>
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
