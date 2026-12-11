"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DataTableSkeleton } from "@/components/ui/data-table-skeleton";
import { CustomPagination } from "@/components/ui/custom-pagination";
import {
  Plus,
  Edit,
  Eye,
  Trash2,
  RefreshCw,
  MoreHorizontal,
  GitBranch,
  Stethoscope,
} from "lucide-react";

interface HospitalTableProps {
  hospitals: any[];
  loading: boolean;
  isAdmin: boolean;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onOpenBranchManager: (hospital: any, startAdding: boolean) => void;
  onOpenClinicDashboard: (hospital: any, tab?: "info" | "branches" | "financial" | "history") => void;
  onToggleStatus: (hospital: any) => void;
  onOpenEdit: (hospital: any) => void;
  onSoftDelete: (id: string) => void;
}

export function HospitalTable({
  hospitals,
  loading,
  isAdmin,
  currentPage,
  totalPages,
  onPageChange,
  onOpenBranchManager,
  onOpenClinicDashboard,
  onToggleStatus,
  onOpenEdit,
  onSoftDelete,
}: HospitalTableProps) {
  return (
    <Card className="rounded-2xl border-[#1d3840]/12 dark:border-slate-800 bg-white dark:bg-slate-950 overflow-hidden shadow-sm">
      {loading ? (
        <DataTableSkeleton rows={6} hasCheckbox={false} />
      ) : hospitals.length === 0 ? (
        <div className="text-center py-20 text-[#536c72] text-xs">
          No partner clinics registered in this scope.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-[#faf7f0]/70 dark:bg-slate-900 text-[#536c72] font-semibold border-b border-[#1d3840]/10 dark:border-slate-800">
              <tr>
                <th className="p-3.5">Hospital Name</th>
                <th className="p-3.5">Registration No.</th>
                <th className="p-3.5">Type</th>
                <th className="p-3.5">Location</th>
                <th className="p-3.5">Contact Person</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Hospital Deal</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1d3840]/10 dark:divide-slate-900">
              {hospitals.map((h) => (
                <tr key={h._id} className="hover:bg-[#faf7f0]/70 dark:hover:bg-slate-900/50">
                  <td className="p-3.5">
                    <div className="space-y-1">
                      <div className="font-bold font-mono text-[#162d34] dark:text-white flex items-center gap-1.5">
                        <span>{h.name}</span>
                        {h.shortName && (
                          <span className="text-[10px] text-[#536c72] font-sans">({h.shortName})</span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {h.branches && h.branches.length > 0 ? (
                          <button
                            type="button"
                            onClick={() => onOpenBranchManager(h, false)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300 border border-teal-200/60 hover:bg-teal-100 transition-colors cursor-pointer"
                            title="Click to view and manage branches"
                          >
                            <GitBranch className="w-3 h-3 text-teal-600" />
                            <span>
                              {h.branches.length} {h.branches.length === 1 ? "Branch" : "Branches"}
                            </span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onOpenBranchManager(h, true)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200/80 hover:bg-amber-100 transition-colors cursor-pointer shadow-2xs"
                            title="No branches added yet. Click to add a branch!"
                          >
                            <Plus className="w-3 h-3 text-amber-600" />
                            <span>+ Add Branch</span>
                          </button>
                        )}

                        {h.doctors && h.doctors.length > 0 ? (
                          <button
                            type="button"
                            onClick={() => onOpenClinicDashboard(h, "info")}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-200/60 hover:bg-purple-100 transition-colors cursor-pointer"
                            title="Click to view clinic details"
                          >
                            <Stethoscope className="w-3 h-3 text-purple-600" />
                            <span>
                              {h.doctors.length} {h.doctors.length === 1 ? "Doctor" : "Doctors"}
                            </span>
                          </button>
                        ) : h.doctorName ? (
                          <button
                            type="button"
                            onClick={() => onOpenClinicDashboard(h, "info")}
                            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
                            title="Click to view clinic details"
                          >
                            <Stethoscope className="w-2.5 h-2.5 text-purple-500" />
                            <span>Dr. {h.doctorName.replace(/^Dr\.?\s*/i, "")}</span>
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </td>
                  <td className="p-3.5 text-[#41595f] font-mono text-[11px]">
                    {h.registrationNumber || "—"}
                  </td>
                  <td className="p-3.5 text-[#41595f]">{h.hospitalType || "Clinic / Hospital"}</td>
                  <td className="p-3.5 text-[#41595f]">
                    {[h.city, h.state].filter(Boolean).join(", ") || (
                      <span className="text-[#536c72] italic text-[11px]">Location unassigned</span>
                    )}
                  </td>
                  <td className="p-3.5">
                    {h.contactPerson || h.mobileNumber ? (
                      <div className="space-y-0.5">
                        <div className="font-semibold text-[#1d3840] dark:text-slate-300">
                          {h.contactPerson || "—"}
                        </div>
                        {h.mobileNumber && (
                          <div className="text-[10px] text-[#536c72] font-mono">{h.mobileNumber}</div>
                        )}
                      </div>
                    ) : (
                      <span className="text-[#536c72] italic text-[11px]">No contact listed</span>
                    )}
                  </td>
                  <td className="p-3.5">
                    <button
                      type="button"
                      onClick={() => onToggleStatus(h)}
                      disabled={!isAdmin}
                      title={
                        isAdmin
                          ? `Click to toggle status (Currently ${h.status || "ACTIVE"})`
                          : `Status: ${h.status || "ACTIVE"}`
                      }
                      className={`group inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
                        h.status === "ACTIVE"
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200/60 hover:bg-emerald-100"
                          : h.status === "INACTIVE"
                          ? "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 border border-rose-200/60 hover:bg-rose-100"
                          : "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200/60 hover:bg-amber-100"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          h.status === "ACTIVE" ? "bg-emerald-500 animate-pulse" : "bg-rose-500"
                        }`}
                      />
                      <span>{h.status || "ACTIVE"}</span>
                      {isAdmin && (
                        <span className="opacity-0 group-hover:opacity-100 text-[9px] text-[#536c72] ml-0.5">
                          ⇄
                        </span>
                      )}
                    </button>
                  </td>
                  <td className="p-3.5 font-mono">
                    <div className="space-y-1 text-[11px]">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[9px] uppercase font-bold text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 px-1 py-0.5 rounded border border-teal-200/50">
                          Egg
                        </span>
                        <span className="font-semibold text-[#162d34] dark:text-slate-200">
                          ₹{(h.eggDonorDealPrice || h.donorDealPrice || 65000).toLocaleString()}
                        </span>
                        <span className="text-[10px] text-purple-600 dark:text-purple-400">
                          / ₹{(h.eggProfileDonorDealPrice || h.profiledonorDealPrice || 85000).toLocaleString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[9px] uppercase font-bold text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-1 py-0.5 rounded border border-blue-200/50">
                          Sperm
                        </span>
                        <span className="font-semibold text-[#162d34] dark:text-slate-200">
                          ₹{(h.spermDonorDealPrice || 15000).toLocaleString()}
                        </span>
                        <span className="text-[10px] text-purple-600 dark:text-purple-400">
                          / ₹{(h.spermProfileDonorDealPrice || 25000).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="p-3.5 text-right">
                    <div className="flex items-center justify-end">
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-8 w-8 p-0 rounded-lg text-[#536c72] hover:text-foreground hover:bg-[#edf5f2] dark:hover:bg-slate-800"
                              title="Actions"
                            >
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          }
                        />
                        <DropdownMenuContent align="end" className="w-48 rounded-xl shadow-lg border">
                          <DropdownMenuItem
                            onClick={() => onOpenClinicDashboard(h, "info")}
                            className="text-xs font-medium cursor-pointer flex items-center gap-2 py-2"
                          >
                            <Eye className="w-4 h-4 text-blue-600" /> View Clinic Dashboard
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => onOpenBranchManager(h, true)}
                            className="text-xs font-semibold cursor-pointer flex items-center gap-2 py-2 text-teal-700 dark:text-teal-400"
                          >
                            <Plus className="w-4 h-4 text-teal-600" /> + Add Branch
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => onOpenBranchManager(h, false)}
                            className="text-xs font-medium cursor-pointer flex items-center gap-2 py-2 text-[#1d3840] dark:text-slate-300"
                          >
                            <GitBranch className="w-4 h-4 text-[#536c72]" /> Manage Branches (
                            {h.branches?.length || 0})
                          </DropdownMenuItem>
                          {isAdmin && (
                            <>
                              <DropdownMenuItem
                                onClick={() => onToggleStatus(h)}
                                className="text-xs font-medium cursor-pointer flex items-center gap-2 py-2"
                              >
                                <RefreshCw className="w-4 h-4 text-[#41595f]" />
                                <span>Mark as {h.status === "ACTIVE" ? "Inactive" : "Active"}</span>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => onOpenEdit(h)}
                                className="text-xs font-medium cursor-pointer flex items-center gap-2 py-2"
                              >
                                <Edit className="w-4 h-4 text-emerald-600" /> Edit Clinic Details
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => onSoftDelete(h._id)}
                                className="text-xs font-medium cursor-pointer flex items-center gap-2 py-2 text-rose-600 focus:text-rose-600 focus:bg-rose-50 dark:focus:bg-rose-950/50"
                              >
                                <Trash2 className="w-4 h-4 text-rose-600" /> Archive / Delete
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!loading && hospitals.length > 0 && (
        <CustomPagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={onPageChange}
          itemName="hospitals"
        />
      )}
    </Card>
  );
}
