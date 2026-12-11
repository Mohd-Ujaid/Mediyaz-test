"use client";

import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Building2,
  Check,
  Edit,
  GitBranch,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Plus,
  Stethoscope,
  Trash2,
  XCircle,
} from "lucide-react";
import { INDIAN_STATES, INITIAL_BRANCH_FORM, STATE_CITIES } from "../constants";

interface BranchManagerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  branchModalHospital: any | null;
  isModalAddingBranch: boolean;
  setIsModalAddingBranch: (val: boolean) => void;
  modalBranchForm: any;
  setModalBranchForm: (form: any) => void;
  editingModalBranchId: string | null;
  setEditingModalBranchId: (id: string | null) => void;
  newModalBranchDoctor: string;
  setNewModalBranchDoctor: (val: string) => void;
  onAddModalBranchDoctor: () => void;
  onRemoveModalBranchDoctor: (idx: number) => void;
  isBranchActionLoading: boolean;
  onSaveBranch: () => void;
  onDeleteBranch: (branchId: string) => void;
}

export default function BranchManagerDialog({
  open,
  onOpenChange,
  branchModalHospital,
  isModalAddingBranch,
  setIsModalAddingBranch,
  modalBranchForm,
  setModalBranchForm,
  editingModalBranchId,
  setEditingModalBranchId,
  newModalBranchDoctor,
  setNewModalBranchDoctor,
  onAddModalBranchDoctor,
  onRemoveModalBranchDoctor,
  isBranchActionLoading,
  onSaveBranch,
  onDeleteBranch,
}: BranchManagerDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl rounded-3xl max-h-[85vh] overflow-y-auto p-0 border border-[#1d3840]/12 dark:border-slate-800 shadow-2xl">
        {branchModalHospital && (
          <>
            <div className="bg-gradient-to-r from-teal-50/80 via-slate-50/50 to-emerald-50/40 dark:from-slate-900 dark:to-teal-950/30 p-6 pb-4 border-b border-[#1d3840]/10 dark:border-slate-800/80">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-teal-600/10 text-teal-600 flex items-center justify-center shrink-0 ring-1 ring-teal-500/20">
                    <GitBranch className="w-5 h-5" />
                  </div>
                  <div>
                    <DialogTitle className="text-lg font-bold text-[#162d34] dark:text-white">
                      {branchModalHospital.name}
                    </DialogTitle>
                    <DialogDescription className="text-xs text-[#536c72] mt-0.5">
                      Manage clinic branches, in-charges, pickup points, and branch-specific financial deals.
                    </DialogDescription>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {!isModalAddingBranch && (
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        const hospDoctors = Array.isArray(branchModalHospital.doctors)
                          ? branchModalHospital.doctors
                              .map((d: any) => (typeof d === "string" ? d : d.name))
                              .filter(Boolean)
                          : branchModalHospital.doctorName
                          ? branchModalHospital.doctorName
                              .split(",")
                              .map((s: string) => s.trim())
                              .filter(Boolean)
                          : [];
                        setModalBranchForm({
                          ...INITIAL_BRANCH_FORM,
                          registrationNumber: branchModalHospital.registrationNumber || "",
                          gstNumber: branchModalHospital.gstNumber || "",
                          contactPerson: branchModalHospital.contactPerson || "",
                          mobileNumber: branchModalHospital.mobileNumber || "",
                          email: branchModalHospital.email || "",
                          addressLine1: branchModalHospital.addressLine1 || "",
                          addressLine2: branchModalHospital.addressLine2 || "",
                          city: branchModalHospital.city || "",
                          state: branchModalHospital.state || "",
                          pincode: branchModalHospital.pincode || "",
                          pickupLocation: branchModalHospital.pickupLocation || "",
                          doctorName: branchModalHospital.doctorName || "",
                          doctors: hospDoctors,
                          isMainBranch:
                            !branchModalHospital.branches ||
                            branchModalHospital.branches.length === 0,
                        });
                        setEditingModalBranchId(null);
                        setIsModalAddingBranch(true);
                      }}
                      className="bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs gap-1.5 h-8.5 shadow-xs shrink-0 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add New Branch
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onOpenChange(false)}
                    className="rounded-xl text-xs h-8.5 px-3 border-[#1d3840]/12 dark:border-slate-800 text-[#41595f] hover:text-[#162d34] cursor-pointer"
                  >
                    Done
                  </Button>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-4 text-xs">
              {isModalAddingBranch && (
                <div className="p-4 rounded-2xl bg-teal-50/40 dark:bg-teal-950/20 border border-teal-200/80 dark:border-teal-900/60 space-y-3.5 animate-in fade-in-50 duration-200">
                  <div className="flex items-center justify-between">
                    <h5 className="font-bold text-teal-900 dark:text-teal-300 text-xs flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-teal-600" />
                      {editingModalBranchId ? "Edit Branch" : "Add New Clinic Branch"}
                    </h5>
                    <span className="text-[10px] text-teal-600 font-mono font-semibold">
                      {editingModalBranchId ? "Editing" : "New Branch"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1 sm:col-span-2">
                      <label className="font-bold text-[#1d3840] dark:text-slate-300">
                        Branch Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={modalBranchForm.branchName}
                        onChange={(e) =>
                          setModalBranchForm({ ...modalBranchForm, branchName: e.target.value })
                        }
                        className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-teal-500 bg-white dark:bg-slate-900 border-[#1d3840]/12 dark:border-slate-800"
                        placeholder="e.g. Indiranagar Branch or South Delhi Center"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-[#1d3840] dark:text-slate-300">
                        ART Registration No.
                      </label>
                      <input
                        type="text"
                        value={modalBranchForm.registrationNumber}
                        onChange={(e) =>
                          setModalBranchForm({
                            ...modalBranchForm,
                            registrationNumber: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-teal-500 bg-white dark:bg-slate-900 border-[#1d3840]/12 dark:border-slate-800 font-mono uppercase"
                        placeholder={
                          branchModalHospital.registrationNumber
                            ? `Inherits: ${branchModalHospital.registrationNumber}`
                            : "e.g. MH/ART/2023/001"
                        }
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-[#1d3840] dark:text-slate-300">
                        GSTIN (Tax ID)
                      </label>
                      <input
                        type="text"
                        value={modalBranchForm.gstNumber}
                        onChange={(e) =>
                          setModalBranchForm({ ...modalBranchForm, gstNumber: e.target.value })
                        }
                        className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-teal-500 bg-white dark:bg-slate-900 border-[#1d3840]/12 dark:border-slate-800 font-mono uppercase"
                        placeholder="e.g. 27AAAAA0000A1Z5"
                      />
                    </div>

                    <div className="space-y-1 sm:col-span-2">
                      <label className="font-bold text-[#1d3840] dark:text-slate-300 flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <Stethoscope className="w-4 h-4 text-teal-600" />
                          <span>Treating Doctors for this Branch:</span>
                        </span>
                        {modalBranchForm.doctors && modalBranchForm.doctors.length > 0 && (
                          <span className="text-[10px] text-purple-600 dark:text-purple-400 font-semibold">
                            {modalBranchForm.doctors.length}{" "}
                            {modalBranchForm.doctors.length === 1 ? "doctor" : "doctors"}
                          </span>
                        )}
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newModalBranchDoctor}
                          onChange={(e) => setNewModalBranchDoctor(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              onAddModalBranchDoctor();
                            }
                          }}
                          placeholder="e.g. Dr. Sunita Rao (MBBS, MS)"
                          className="flex-1 px-3 py-2 border rounded-xl focus:outline-none focus:border-teal-500 bg-white dark:bg-slate-900 border-[#1d3840]/12 dark:border-slate-800 text-xs"
                        />
                        <Button
                          type="button"
                          onClick={onAddModalBranchDoctor}
                          size="sm"
                          className="bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs h-9 cursor-pointer gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add Doctor
                        </Button>
                      </div>
                      {modalBranchForm.doctors && modalBranchForm.doctors.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {modalBranchForm.doctors.map((doc: string, idx: number) => (
                            <span
                              key={idx}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-semibold bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-200/60"
                            >
                              <Stethoscope className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                              <span>{doc.startsWith("Dr.") ? doc : `Dr. ${doc}`}</span>
                              <XCircle
                                className="w-3.5 h-3.5 text-purple-400 hover:text-purple-700 cursor-pointer ml-0.5"
                                onClick={() => onRemoveModalBranchDoctor(idx)}
                              />
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-[#1d3840] dark:text-slate-300">
                        Contact Person
                      </label>
                      <input
                        type="text"
                        value={modalBranchForm.contactPerson}
                        onChange={(e) =>
                          setModalBranchForm({ ...modalBranchForm, contactPerson: e.target.value })
                        }
                        className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-teal-500 bg-white dark:bg-slate-900 border-[#1d3840]/12 dark:border-slate-800"
                        placeholder="e.g. Center Manager"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-[#1d3840] dark:text-slate-300">
                        Contact Phone
                      </label>
                      <input
                        type="text"
                        value={modalBranchForm.mobileNumber}
                        onChange={(e) =>
                          setModalBranchForm({ ...modalBranchForm, mobileNumber: e.target.value })
                        }
                        className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-teal-500 bg-white dark:bg-slate-900 border-[#1d3840]/12 dark:border-slate-800"
                        placeholder="e.g. +91 98765 43210"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-[#1d3840] dark:text-slate-300">
                        Branch Email
                      </label>
                      <input
                        type="email"
                        value={modalBranchForm.email}
                        onChange={(e) =>
                          setModalBranchForm({ ...modalBranchForm, email: e.target.value })
                        }
                        className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-teal-500 bg-white dark:bg-slate-900 border-[#1d3840]/12 dark:border-slate-800"
                        placeholder="e.g. branch@clinic.com"
                      />
                    </div>

                    <div className="space-y-1 sm:col-span-2">
                      <label className="font-bold text-[#1d3840] dark:text-slate-300">
                        Address Line 1
                      </label>
                      <input
                        type="text"
                        value={modalBranchForm.addressLine1}
                        onChange={(e) =>
                          setModalBranchForm({ ...modalBranchForm, addressLine1: e.target.value })
                        }
                        className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-teal-500 bg-white dark:bg-slate-900 border-[#1d3840]/12 dark:border-slate-800"
                        placeholder="Street, building, floor"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-[#1d3840] dark:text-slate-300">State</label>
                      <select
                        value={modalBranchForm.state}
                        onChange={(e) =>
                          setModalBranchForm({
                            ...modalBranchForm,
                            state: e.target.value,
                            city: "",
                          })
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
                      {modalBranchForm.state && STATE_CITIES[modalBranchForm.state] ? (
                        <select
                          value={modalBranchForm.city}
                          onChange={(e) =>
                            setModalBranchForm({ ...modalBranchForm, city: e.target.value })
                          }
                          className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-teal-500 bg-white dark:bg-slate-900 border-[#1d3840]/12 dark:border-slate-800"
                        >
                          <option value="">Select City</option>
                          {STATE_CITIES[modalBranchForm.state].map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          value={modalBranchForm.city}
                          onChange={(e) =>
                            setModalBranchForm({ ...modalBranchForm, city: e.target.value })
                          }
                          className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-teal-500 bg-white dark:bg-slate-900 border-[#1d3840]/12 dark:border-slate-800"
                          placeholder="e.g. Mumbai"
                        />
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-[#1d3840] dark:text-slate-300">
                        Pincode
                      </label>
                      <input
                        type="text"
                        value={modalBranchForm.pincode}
                        onChange={(e) =>
                          setModalBranchForm({ ...modalBranchForm, pincode: e.target.value })
                        }
                        className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-teal-500 bg-white dark:bg-slate-900 border-[#1d3840]/12 dark:border-slate-800 font-mono"
                        placeholder="e.g. 400001"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-[#1d3840] dark:text-slate-300">
                        Default OPU / Pickup Location
                      </label>
                      <input
                        type="text"
                        value={modalBranchForm.pickupLocation}
                        onChange={(e) =>
                          setModalBranchForm({
                            ...modalBranchForm,
                            pickupLocation: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-teal-500 bg-white dark:bg-slate-900 border-[#1d3840]/12 dark:border-slate-800"
                        placeholder="e.g. OT 2"
                      />
                    </div>

                    <div className="sm:col-span-2 flex items-center justify-between gap-2 pt-1 border-t border-teal-200/50">
                      <span className="text-[11px] font-semibold text-[#41595f] dark:text-[#536c72]">
                        Branch Status:
                      </span>
                      <select
                        value={modalBranchForm.status}
                        onChange={(e) =>
                          setModalBranchForm({ ...modalBranchForm, status: e.target.value })
                        }
                        className="px-2.5 py-1 text-xs border rounded-lg bg-white dark:bg-slate-900 border-[#1d3840]/12 dark:border-slate-800"
                      >
                        <option value="ACTIVE">Active Branch</option>
                        <option value="INACTIVE">Inactive Branch</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2 border-t border-teal-200/60 dark:border-teal-900/40">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isBranchActionLoading}
                      onClick={() => {
                        setIsModalAddingBranch(false);
                        setEditingModalBranchId(null);
                        setModalBranchForm(INITIAL_BRANCH_FORM);
                      }}
                      className="rounded-xl text-xs h-8"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      disabled={isBranchActionLoading}
                      onClick={onSaveBranch}
                      className="bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs h-8 gap-1.5 shadow-xs"
                    >
                      {isBranchActionLoading ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving...
                        </>
                      ) : (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          {editingModalBranchId ? "Update Branch" : "Add Branch"}
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              )}

              {!branchModalHospital.branches || branchModalHospital.branches.length === 0 ? (
                <div className="text-center py-10 px-4 rounded-2xl border border-dashed border-[#1d3840]/12 dark:border-slate-800 bg-[#faf7f0]/70 dark:bg-slate-900/20">
                  <div className="w-12 h-12 rounded-2xl bg-teal-50 dark:bg-teal-950/50 text-teal-600 dark:text-teal-400 mx-auto flex items-center justify-center mb-3 ring-1 ring-teal-500/20">
                    <GitBranch className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-[#162d34] dark:text-slate-200 text-sm">
                    No Branches Added Yet
                  </h4>
                  <p className="text-xs text-[#536c72] max-w-sm mx-auto mt-1">
                    This clinic only has its primary address. You can add branches or IVF satellite centers now.
                  </p>
                  {!isModalAddingBranch && (
                    <Button
                      type="button"
                      onClick={() => {
                        setModalBranchForm(INITIAL_BRANCH_FORM);
                        setEditingModalBranchId(null);
                        setIsModalAddingBranch(true);
                      }}
                      variant="outline"
                      className="mt-4 rounded-xl text-xs gap-1.5 border-teal-200 text-teal-700 hover:bg-teal-50 dark:border-teal-800 dark:text-teal-300"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add First Branch
                    </Button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3">
                  {branchModalHospital.branches.map((b: any, index: number) => (
                    <div
                      key={b._id || index}
                      className="p-4 rounded-2xl border border-[#1d3840]/12 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-teal-500/40 transition-all shadow-xs"
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-[#162d34] dark:text-white text-sm">
                              {b.branchName}
                            </span>
                            {b.branchCode && (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-[#edf5f2] dark:bg-slate-800 text-[#41595f] dark:text-slate-300">
                                {b.branchCode}
                              </span>
                            )}
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                b.status === "ACTIVE"
                                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                                  : "bg-[#edf5f2] text-[#536c72]"
                              }`}
                            >
                              {b.status || "ACTIVE"}
                            </span>
                          </div>
                          {(b.registrationNumber || b.gstNumber) && (
                            <div className="flex items-center gap-1.5 flex-wrap mt-1">
                              {b.registrationNumber && (
                                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300 border border-purple-200/60 dark:border-purple-800/40 font-semibold">
                                  Reg: {b.registrationNumber}
                                </span>
                              )}
                              {b.gstNumber && (
                                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200/60 dark:border-amber-800/40 font-semibold">
                                  GST: {b.gstNumber}
                                </span>
                              )}
                            </div>
                          )}
                          {((b.doctors && b.doctors.length > 0) || b.doctorName) && (
                            <div className="text-[11px] text-teal-700 dark:text-teal-400 font-medium flex items-center gap-1 mt-1 flex-wrap">
                              <Stethoscope className="w-3.5 h-3.5 shrink-0" />
                              <span>
                                {b.doctors && b.doctors.length > 0
                                  ? b.doctors
                                      .map((d: any) => (typeof d === "string" ? d : d.name))
                                      .join(", ")
                                  : `Dr. ${b.doctorName}`}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              const bDoctors =
                                Array.isArray(b.doctors) && b.doctors.length > 0
                                  ? b.doctors
                                      .map((d: any) => (typeof d === "string" ? d : d.name))
                                      .filter(Boolean)
                                  : b.doctorName
                                  ? b.doctorName
                                      .split(",")
                                      .map((s: string) => s.trim())
                                      .filter(Boolean)
                                  : [];
                              setModalBranchForm({ ...b, doctors: bDoctors });
                              setNewModalBranchDoctor("");
                              setEditingModalBranchId(b._id);
                              setIsModalAddingBranch(true);
                            }}
                            className="h-8 w-8 p-0 text-[#536c72] hover:text-teal-600 rounded-lg cursor-pointer"
                            title="Edit Branch"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => onDeleteBranch(b._id)}
                            className="h-8 w-8 p-0 text-[#536c72] hover:text-rose-600 rounded-lg cursor-pointer"
                            title="Delete Branch"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-[#41595f] dark:text-[#536c72] border-t border-[#1d3840]/10 dark:border-slate-800/60 pt-2.5">
                        {(b.contactPerson || b.mobileNumber) && (
                          <div className="flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-[#536c72] shrink-0" />
                            <span className="truncate">
                              {b.contactPerson ? `${b.contactPerson} • ` : ""}
                              {b.mobileNumber || "—"}
                            </span>
                          </div>
                        )}
                        {b.email && (
                          <div className="flex items-center gap-1.5">
                            <Mail className="w-3.5 h-3.5 text-[#536c72] shrink-0" />
                            <span className="truncate">{b.email}</span>
                          </div>
                        )}
                        {(b.city || b.state) && (
                          <div className="flex items-center gap-1.5 sm:col-span-2">
                            <MapPin className="w-3.5 h-3.5 text-[#536c72] shrink-0" />
                            <span className="truncate">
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
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
