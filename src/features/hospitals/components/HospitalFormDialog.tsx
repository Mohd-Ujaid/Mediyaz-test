"use client";

import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  DollarSign,
  FileText,
  GitBranch,
  Loader2,
  MapPin,
  Stethoscope,
  Users,
} from "lucide-react";
import { INDIAN_STATES, STATE_CITIES } from "../constants";

interface HospitalFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedHospital: any | null;
  wizardStep: 1 | 2;
  setWizardStep: (step: 1 | 2) => void;
  formFields: any;
  setFormFields: (fields: any) => void;
  branchForm: any;
  setBranchForm: (form: any) => void;
  newBranchDoctor: string;
  setNewBranchDoctor: (val: string) => void;
  onAddBranchDoctor: () => void;
  onRemoveBranchDoctor: (idx: number) => void;
  isStep1Valid: boolean;
  isStep2Valid: boolean;
  isSubmitting: boolean;
  onSubmit: (e?: React.FormEvent, skipBranch?: boolean) => void;
}

export default function HospitalFormDialog({
  open,
  onOpenChange,
  selectedHospital,
  wizardStep,
  setWizardStep,
  formFields,
  setFormFields,
  branchForm,
  setBranchForm,
  newBranchDoctor,
  setNewBranchDoctor,
  onAddBranchDoctor,
  onRemoveBranchDoctor,
  isStep1Valid,
  isStep2Valid,
  isSubmitting,
  onSubmit,
}: HospitalFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl rounded-3xl max-h-[90vh] overflow-y-auto p-0 border border-[#1d3840]/12 dark:border-slate-800 shadow-2xl">
        <div className="bg-gradient-to-r from-teal-50/70 via-slate-50/50 to-emerald-50/40 dark:from-slate-900 dark:to-teal-950/30 p-6 pb-4 border-b border-[#1d3840]/10 dark:border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-teal-600/10 dark:bg-teal-500/20 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0 ring-1 ring-teal-500/20">
              <Building2 className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <DialogTitle className="text-xl font-extrabold text-[#162d34] dark:text-white tracking-tight">
                  {selectedHospital ? "Edit Hospital / ART Clinic" : "Register Hospital / ART Clinic"}
                </DialogTitle>
                <span className="text-xs px-2.5 py-1 rounded-full font-semibold bg-teal-100 dark:bg-teal-900/50 text-teal-700 dark:text-teal-300">
                  Step {wizardStep} of 2
                </span>
              </div>
              <DialogDescription className="text-xs text-[#536c72] dark:text-[#536c72] mt-0.5">
                {wizardStep === 1
                  ? "Step 1: Basic Information, Invoicing & ART Bank Donor Deals"
                  : `Step 2: Add Branch Location for ${formFields.name || "Clinic"}`}
              </DialogDescription>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-4">
            <button
              type="button"
              onClick={() => setWizardStep(1)}
              className={`flex items-center gap-2 p-2.5 rounded-xl border transition-all text-left ${
                wizardStep === 1
                  ? "bg-white dark:bg-slate-800 border-teal-500 shadow-sm ring-1 ring-teal-500/20"
                  : "bg-[#faf7f0]/70 dark:bg-slate-900/60 border-[#1d3840]/12 dark:border-slate-800 text-[#536c72]"
              }`}
            >
              <div
                className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold ${
                  wizardStep === 1
                    ? "bg-teal-600 text-white"
                    : isStep1Valid
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-200 dark:bg-slate-700 text-[#41595f] dark:text-[#536c72]"
                }`}
              >
                {isStep1Valid && wizardStep !== 1 ? <Check className="w-3.5 h-3.5" /> : "1"}
              </div>
              <div>
                <div className="font-bold text-xs text-[#162d34] dark:text-white">
                  1. Basic Info &amp; Deals
                </div>
                <div className="text-[10px] text-[#536c72]">Name, Invoicing &amp; Donor Deals</div>
              </div>
            </button>

            <button
              type="button"
              disabled={!isStep1Valid}
              onClick={() => isStep1Valid && setWizardStep(2)}
              className={`flex items-center gap-2 p-2.5 rounded-xl border transition-all text-left ${
                wizardStep === 2
                  ? "bg-white dark:bg-slate-800 border-teal-500 shadow-sm ring-1 ring-teal-500/20"
                  : isStep1Valid
                  ? "bg-[#faf7f0]/70 dark:bg-slate-900/60 border-[#1d3840]/12 dark:border-slate-800 text-[#1d3840] dark:text-slate-300 hover:border-slate-300"
                  : "opacity-50 cursor-not-allowed bg-[#edf5f2] border-dashed border-[#1d3840]/12 text-[#536c72]"
              }`}
            >
              <div
                className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold ${
                  wizardStep === 2
                    ? "bg-teal-600 text-white"
                    : "bg-slate-200 dark:bg-slate-700 text-[#41595f] dark:text-[#536c72]"
                }`}
              >
                2
              </div>
              <div>
                <div className="font-bold text-xs text-[#162d34] dark:text-white">
                  2. Add Branch Center
                </div>
                <div className="text-[10px] text-[#536c72]">Address, Contact &amp; Doctors</div>
              </div>
            </button>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (wizardStep === 1) {
              if (isStep1Valid) setWizardStep(2);
            } else {
              onSubmit(e, false);
            }
          }}
          className="p-6 space-y-5 text-xs"
        >
          {wizardStep === 1 && (
            <>
              <div className="p-3 bg-teal-50/70 dark:bg-teal-950/30 rounded-2xl border border-teal-200/60 dark:border-teal-900/40 flex items-start gap-2.5 text-xs text-teal-800 dark:text-teal-300">
                <Building2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <span>
                  Fill in the hospital basic details, invoicing settings, and donor deals. Branch details (Address, Reg No, GST, and Treatment Doctors) will be added in Step 2.
                </span>
              </div>

              <div className="space-y-3">
                <div className="text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 flex items-center gap-1.5 pb-1 border-b border-[#1d3840]/10 dark:border-slate-800">
                  <Building2 className="w-3.5 h-3.5" />
                  <span>1. Hospital Identification &amp; Type</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1 sm:col-span-2">
                    <label className="font-bold text-[#1d3840] dark:text-slate-300 flex items-center justify-between">
                      <span>
                        Hospital / ART Clinic Name <span className="text-red-500">*</span>
                      </span>
                      {formFields.name?.trim() && (
                        <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-0.5">
                          <Check className="w-3 h-3" /> Filled
                        </span>
                      )}
                    </label>
                    <input
                      id="input-hospital-name"
                      type="text"
                      value={formFields.name}
                      onChange={(e) => setFormFields({ ...formFields, name: e.target.value })}
                      className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 bg-white dark:bg-slate-900 border-[#1d3840]/12 dark:border-slate-800 text-sm font-medium"
                      placeholder="e.g. Apollo Fertility"
                    />
                  </div>

                  <div className="space-y-1 sm:col-span-2">
                    <label className="font-bold text-[#1d3840] dark:text-slate-300">
                      <span>
                        Hospital Type <span className="text-red-500">*</span>
                      </span>
                    </label>
                    <select
                      id="select-hospital-type"
                      value={formFields.hospitalType}
                      onChange={(e) => setFormFields({ ...formFields, hospitalType: e.target.value })}
                      className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 bg-white dark:bg-slate-900 border-[#1d3840]/12 dark:border-slate-800"
                    >
                      <option value="Proprietor">Proprietor</option>
                      <option value="LLP">LLP</option>
                      <option value="Private Limited">Private Limited</option>
                      <option value="Trust / Society">Trust / Society</option>
                      <option value="Other Option">Other Option</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 flex items-center gap-1.5 pb-1 border-b border-[#1d3840]/10 dark:border-slate-800">
                  <FileText className="w-3.5 h-3.5" />
                  <span>2. Invoicing &amp; Tax Settings</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label className="font-bold text-[#1d3840] dark:text-slate-300">
                      Want Tax Invoice?
                    </label>
                    <select
                      id="select-want-invoice"
                      value={formFields.wantInvoice ? "YES" : "NO"}
                      onChange={(e) =>
                        setFormFields({ ...formFields, wantInvoice: e.target.value === "YES" })
                      }
                      className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 bg-white dark:bg-slate-900 border-[#1d3840]/12 dark:border-slate-800"
                    >
                      <option value="YES">Yes (Generate Tax Invoice)</option>
                      <option value="NO">No (Direct Receipt / Voucher)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-[#1d3840] dark:text-slate-300">
                      Standard TDS Rate (%)
                    </label>
                    <div className="relative">
                      <input
                        id="input-tds-percentage"
                        type="number"
                        step="0.1"
                        min="0"
                        max="30"
                        value={
                          formFields.tdsPercentage !== undefined && formFields.tdsPercentage !== null
                            ? formFields.tdsPercentage
                            : ""
                        }
                        onChange={(e) =>
                          setFormFields({
                            ...formFields,
                            tdsPercentage: e.target.value === "" ? ("" as any) : Number(e.target.value),
                          })
                        }
                        className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 bg-white dark:bg-slate-900 border-[#1d3840]/12 dark:border-slate-800 pr-8 font-mono"
                        placeholder="Standard 2%"
                      />
                      <span className="absolute right-3 top-2 text-[#536c72] font-bold">%</span>
                    </div>
                    <div className="text-[10px] text-[#536c72]">
                      Standard TDS rate is 2% (Section 194C / 194J)
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 flex items-center justify-between pb-1 border-b border-[#1d3840]/10 dark:border-slate-800">
                  <span className="flex items-center gap-1.5">
                    <DollarSign className="w-3.5 h-3.5" />
                    <span>3. ART Bank Donor Deals</span>
                  </span>
                  <span className="text-[10px] text-[#536c72] font-normal">Agreed Donor Pricing</span>
                </div>

                <div className="bg-gradient-to-br from-teal-50/50 to-emerald-50/30 dark:from-teal-950/20 dark:to-emerald-950/10 p-3.5 rounded-xl border border-teal-100 dark:border-teal-900/40 space-y-2.5">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-teal-600"></span>
                    <h4 className="font-bold text-[#162d34] dark:text-slate-200">Egg Donor Deals</h4>
                    <span className="text-[10px] text-teal-600 bg-teal-100 dark:bg-teal-950 px-1.5 py-0.5 rounded font-semibold ml-auto">
                      Oocyte Gamete
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-semibold text-[#1d3840] dark:text-slate-300">
                        Normal Egg Donor Deal (₹)
                      </label>
                      <input
                        id="input-egg-deal"
                        type="number"
                        value={formFields.eggDonorDealPrice ?? ""}
                        onChange={(e) => {
                          const val = e.target.value === "" ? "" : Number(e.target.value);
                          setFormFields({ ...formFields, eggDonorDealPrice: val, donorDealPrice: val });
                        }}
                        className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-teal-500 font-mono bg-white dark:bg-slate-900 border-[#1d3840]/12 dark:border-slate-800"
                        placeholder="Enter deal amount (₹)"
                      />
                      <span className="text-[10px] text-[#536c72]">General egg donor deal</span>
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-[#1d3840] dark:text-slate-300">
                        Profile Egg Donor Deal (₹)
                      </label>
                      <input
                        id="input-egg-profile-deal"
                        type="number"
                        value={formFields.eggProfileDonorDealPrice ?? ""}
                        onChange={(e) => {
                          const val = e.target.value === "" ? "" : Number(e.target.value);
                          setFormFields({
                            ...formFields,
                            eggProfileDonorDealPrice: val,
                            profiledonorDealPrice: val,
                          });
                        }}
                        className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-teal-500 font-mono bg-white dark:bg-slate-900 border-[#1d3840]/12 dark:border-slate-800"
                        placeholder="Enter deal amount (₹)"
                      />
                      <span className="text-[10px] text-[#536c72]">Profile / VIP egg donor deal</span>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-blue-50/50 to-indigo-50/30 dark:from-blue-950/20 dark:to-indigo-950/10 p-3.5 rounded-xl border border-blue-100 dark:border-blue-900/40 space-y-2.5">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                    <h4 className="font-bold text-[#162d34] dark:text-slate-200">Sperm Donor Deals</h4>
                    <span className="text-[10px] text-blue-600 bg-blue-100 dark:bg-blue-950 px-1.5 py-0.5 rounded font-semibold ml-auto">
                      Semen Gamete
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-semibold text-[#1d3840] dark:text-slate-300">
                        Normal Sperm Donor Deal (₹)
                      </label>
                      <input
                        id="input-sperm-deal"
                        type="number"
                        value={formFields.spermDonorDealPrice ?? ""}
                        onChange={(e) => {
                          const val = e.target.value === "" ? "" : Number(e.target.value);
                          setFormFields({ ...formFields, spermDonorDealPrice: val });
                        }}
                        className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-blue-500 font-mono bg-white dark:bg-slate-900 border-[#1d3840]/12 dark:border-slate-800"
                        placeholder="Enter deal amount (₹)"
                      />
                      <span className="text-[10px] text-[#536c72]">General sperm donor deal</span>
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-[#1d3840] dark:text-slate-300">
                        Profile Sperm Donor Deal (₹)
                      </label>
                      <input
                        id="input-sperm-profile-deal"
                        type="number"
                        value={formFields.spermProfileDonorDealPrice ?? ""}
                        onChange={(e) => {
                          const val = e.target.value === "" ? "" : Number(e.target.value);
                          setFormFields({ ...formFields, spermProfileDonorDealPrice: val });
                        }}
                        className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-blue-500 font-mono bg-white dark:bg-slate-900 border-[#1d3840]/12 dark:border-slate-800"
                        placeholder="Enter deal amount (₹)"
                      />
                      <span className="text-[10px] text-[#536c72]">Profile / specific attributes</span>
                    </div>
                  </div>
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

                <div className="flex items-center gap-2">
                  {selectedHospital && (
                    <Button
                      id="btn-register-without-branch"
                      type="button"
                      disabled={!isStep1Valid || isSubmitting}
                      onClick={() => onSubmit(undefined, true)}
                      variant="outline"
                      className="rounded-xl text-xs h-9 px-4 border-teal-200 text-teal-700 hover:bg-teal-50 dark:border-teal-900/50 dark:text-teal-300 cursor-pointer"
                    >
                      {isSubmitting ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        "Save Hospital Details Only"
                      )}
                    </Button>
                  )}
                  <Button
                    id="btn-continue-step2"
                    type="button"
                    disabled={!isStep1Valid}
                    onClick={() => setWizardStep(2)}
                    className={`rounded-xl text-xs h-9 px-5 gap-1.5 font-semibold transition-all ${
                      isStep1Valid
                        ? "bg-teal-600 hover:bg-teal-700 text-white shadow-sm shadow-teal-600/30 cursor-pointer"
                        : "bg-slate-200 dark:bg-slate-800 text-[#536c72] dark:text-[#41595f] cursor-not-allowed"
                    }`}
                  >
                    <span>Continue to Add Branch</span>
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </>
          )}

          {wizardStep === 2 && (
            <>
              <div className="p-3 bg-teal-50/70 dark:bg-teal-950/30 rounded-2xl border border-teal-200/60 dark:border-teal-900/40 flex items-start justify-between gap-2.5 text-xs">
                <div className="flex items-start gap-2.5 text-teal-900 dark:text-teal-200">
                  <GitBranch className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold">
                      Branch Location for {formFields.name || "Hospital"}
                    </div>
                    <div className="text-[11px] text-teal-700/80 dark:text-teal-400 mt-0.5">
                      Enter the operational branch center details where treatments and procedures occur. (Minimum 1 branch required to register)
                    </div>
                  </div>
                </div>
                {formFields.branches?.length > 0 && (
                  <span className="text-[10px] font-semibold bg-teal-200/60 dark:bg-teal-900 text-teal-800 dark:text-teal-300 px-2 py-0.5 rounded-full shrink-0">
                    {formFields.branches.length}{" "}
                    {formFields.branches.length === 1 ? "branch" : "branches"}
                  </span>
                )}
              </div>

              <div className="space-y-3">
                <div className="text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 flex items-center gap-1.5 pb-1 border-b border-[#1d3840]/10 dark:border-slate-800">
                  <Building2 className="w-3.5 h-3.5" />
                  <span>1. Branch Center Details</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1 sm:col-span-2">
                    <label className="font-bold text-[#1d3840] dark:text-slate-300 flex items-center justify-between">
                      <span>
                        Branch Name <span className="text-red-500">*</span>
                      </span>
                      {branchForm.branchName?.trim() && (
                        <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-0.5">
                          <Check className="w-3 h-3" /> Filled
                        </span>
                      )}
                    </label>
                    <input
                      id="input-branch-name"
                      type="text"
                      value={branchForm.branchName}
                      onChange={(e) => setBranchForm({ ...branchForm, branchName: e.target.value })}
                      className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 bg-white dark:bg-slate-900 border-[#1d3840]/12 dark:border-slate-800 text-sm font-medium"
                      placeholder="e.g. Main Center / South Delhi Branch / Gurugram Center"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-[#1d3840] dark:text-slate-300">
                      ART Registration No.
                    </label>
                    <input
                      id="input-branch-art-reg"
                      type="text"
                      value={branchForm.registrationNumber || ""}
                      onChange={(e) =>
                        setBranchForm({ ...branchForm, registrationNumber: e.target.value })
                      }
                      className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-teal-500 bg-white dark:bg-slate-900 border-[#1d3840]/12 dark:border-slate-800 font-mono"
                      placeholder="e.g. ART-BANK-DE-2024-001"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-[#1d3840] dark:text-slate-300">
                      GSTIN (Branch Tax ID)
                    </label>
                    <input
                      id="input-branch-gstin"
                      type="text"
                      value={branchForm.gstNumber || ""}
                      onChange={(e) =>
                        setBranchForm({ ...branchForm, gstNumber: e.target.value.toUpperCase() })
                      }
                      className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-teal-500 bg-white dark:bg-slate-900 border-[#1d3840]/12 dark:border-slate-800 font-mono"
                      placeholder="e.g. 09AAACH5422A1Z9"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 flex items-center gap-1.5 pb-1 border-b border-[#1d3840]/10 dark:border-slate-800">
                  <Users className="w-3.5 h-3.5" />
                  <span>2. Primary Contact &amp; Medical In-Charge</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label className="font-bold text-[#1d3840] dark:text-slate-300">
                      Contact Person / In-Charge
                    </label>
                    <input
                      id="input-branch-contact"
                      type="text"
                      value={branchForm.contactPerson || ""}
                      onChange={(e) =>
                        setBranchForm({ ...branchForm, contactPerson: e.target.value })
                      }
                      className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-teal-500 bg-white dark:bg-slate-900 border-[#1d3840]/12 dark:border-slate-800"
                      placeholder="e.g. Dr. Anita Gupta / Mr. Sharma"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-[#1d3840] dark:text-slate-300">
                      Mobile Phone
                    </label>
                    <input
                      id="input-branch-mobile"
                      type="text"
                      value={branchForm.mobileNumber || ""}
                      onChange={(e) =>
                        setBranchForm({ ...branchForm, mobileNumber: e.target.value })
                      }
                      className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-teal-500 bg-white dark:bg-slate-900 border-[#1d3840]/12 dark:border-slate-800"
                      placeholder="e.g. +91 96939 28745"
                    />
                  </div>

                  <div className="space-y-1 sm:col-span-2">
                    <label className="font-bold text-[#1d3840] dark:text-slate-300">
                      Clinical Email
                    </label>
                    <input
                      id="input-branch-email"
                      type="email"
                      value={branchForm.email || ""}
                      onChange={(e) => setBranchForm({ ...branchForm, email: e.target.value })}
                      className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-teal-500 bg-white dark:bg-slate-900 border-[#1d3840]/12 dark:border-slate-800"
                      placeholder="e.g. artdesk@clinic.com"
                    />
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="font-bold text-[#1d3840] dark:text-slate-300 flex items-center gap-1.5">
                      <Stethoscope className="w-3.5 h-3.5 text-teal-600" />
                      <span>Treating Doctors (OPU / Embryo Transfer)</span>
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="input-branch-doctor"
                        type="text"
                        value={newBranchDoctor}
                        onChange={(e) => setNewBranchDoctor(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            onAddBranchDoctor();
                          }
                        }}
                        className="flex-1 px-3 py-2 border rounded-xl focus:outline-none focus:border-teal-500 bg-white dark:bg-slate-900 border-[#1d3840]/12 dark:border-slate-800"
                        placeholder="e.g. Dr. R. K. Singhal"
                      />
                      <Button
                        id="btn-add-branch-doctor"
                        type="button"
                        onClick={onAddBranchDoctor}
                        className="bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs px-3.5 cursor-pointer"
                      >
                        Add Doctor
                      </Button>
                    </div>

                    {branchForm.doctors && branchForm.doctors.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {branchForm.doctors.map((doc: string, idx: number) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-900 text-[11px] font-medium"
                          >
                            <Stethoscope className="w-3 h-3 text-teal-600" />
                            {doc}
                            <button
                              type="button"
                              onClick={() => onRemoveBranchDoctor(idx)}
                              className="ml-0.5 hover:text-red-500 font-bold"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 flex items-center gap-1.5 pb-1 border-b border-[#1d3840]/10 dark:border-slate-800">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>3. Branch Location &amp; Address</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1 sm:col-span-2">
                    <label className="font-bold text-[#1d3840] dark:text-slate-300">
                      Address Line 1
                    </label>
                    <input
                      id="input-branch-address1"
                      type="text"
                      value={branchForm.addressLine1 || ""}
                      onChange={(e) =>
                        setBranchForm({ ...branchForm, addressLine1: e.target.value })
                      }
                      className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-teal-500 bg-white dark:bg-slate-900 border-[#1d3840]/12 dark:border-slate-800"
                      placeholder="e.g. Suite 100, Healthcare Boulevard"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-[#1d3840] dark:text-slate-300">
                      Address Line 2 / Area
                    </label>
                    <input
                      id="input-branch-address2"
                      type="text"
                      value={branchForm.addressLine2 || ""}
                      onChange={(e) =>
                        setBranchForm({ ...branchForm, addressLine2: e.target.value })
                      }
                      className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-teal-500 bg-white dark:bg-slate-900 border-[#1d3840]/12 dark:border-slate-800"
                      placeholder="e.g. Near Metro Station"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-[#1d3840] dark:text-slate-300">State</label>
                    <select
                      id="select-branch-state"
                      value={branchForm.state || ""}
                      onChange={(e) =>
                        setBranchForm({ ...branchForm, state: e.target.value, city: "" })
                      }
                      className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-teal-500 bg-white dark:bg-slate-900 border-[#1d3840]/12 dark:border-slate-800"
                    >
                      <option value="">Select State</option>
                      {INDIAN_STATES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-[#1d3840] dark:text-slate-300">City</label>
                    {branchForm.state && STATE_CITIES[branchForm.state] ? (
                      <select
                        id="select-branch-city"
                        value={branchForm.city || ""}
                        onChange={(e) => setBranchForm({ ...branchForm, city: e.target.value })}
                        className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-teal-500 bg-white dark:bg-slate-900 border-[#1d3840]/12 dark:border-slate-800"
                      >
                        <option value="">Select City</option>
                        {STATE_CITIES[branchForm.state].map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        id="input-branch-city"
                        type="text"
                        value={branchForm.city || ""}
                        onChange={(e) => setBranchForm({ ...branchForm, city: e.target.value })}
                        className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-teal-500 bg-white dark:bg-slate-900 border-[#1d3840]/12 dark:border-slate-800"
                        placeholder="e.g. New Delhi"
                      />
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-[#1d3840] dark:text-slate-300">Pincode</label>
                    <input
                      id="input-branch-pincode"
                      type="text"
                      value={branchForm.pincode || ""}
                      onChange={(e) => setBranchForm({ ...branchForm, pincode: e.target.value })}
                      className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-teal-500 bg-white dark:bg-slate-900 border-[#1d3840]/12 dark:border-slate-800 font-mono"
                      placeholder="e.g. 110001"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#1d3840]/10 dark:border-slate-800">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setWizardStep(1)}
                  className="rounded-xl text-xs h-9 px-4 border-[#1d3840]/12 dark:border-slate-800 gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Back to Hospital Info
                </Button>

                <div className="flex items-center gap-2">
                  {selectedHospital && (
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => onSubmit(undefined, true)}
                      disabled={isSubmitting}
                      className="rounded-xl text-xs h-9 px-3.5 text-[#536c72] hover:text-[#1d3840] dark:hover:text-slate-300"
                    >
                      Skip Branch for Now
                    </Button>
                  )}

                  <Button
                    id="btn-complete-registration"
                    type="button"
                    disabled={isSubmitting || (!selectedHospital && !isStep2Valid)}
                    onClick={() => onSubmit(undefined, false)}
                    className={`rounded-xl text-xs h-9 px-5 gap-1.5 font-semibold transition-all ${
                      !selectedHospital && !isStep2Valid
                        ? "bg-slate-200 dark:bg-slate-800 text-[#536c72] dark:text-[#41595f] cursor-not-allowed"
                        : "bg-teal-600 hover:bg-teal-700 text-white shadow-sm shadow-teal-600/30 cursor-pointer"
                    }`}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving...
                      </>
                    ) : (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>{selectedHospital ? "Save Changes" : "Complete Registration"}</span>
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </>
          )}
        </form>
      </DialogContent>
    </Dialog>
  );
}
