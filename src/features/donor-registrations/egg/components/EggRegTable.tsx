"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CustomPagination } from "@/components/ui/custom-pagination";
import { DataTableSkeleton } from "@/components/ui/data-table-skeleton";
import {
  AlertCircle,
  Building2,
  Check,
  Clock,
  Copy,
  CreditCard,
  Edit3,
  ExternalLink,
  Eye,
  MoreHorizontal,
  Phone,
  PhoneCall,
  Printer,
  Stethoscope,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { EggRegTab, PORTAL_BASE_URL } from "../constants";
import { formatDisplayDate } from "../utils";

interface EggRegTableProps {
  registrations: any[];
  loading: boolean;
  activeTab: EggRegTab;
  currentPage: number;
  totalPages: number;
  totalCount: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onViewDetail: (reg: any, withNotes?: boolean) => void;
  onOpenEdit: (reg: any) => void;
  onOpenPrint: (reg: any) => void;
  onOpenDealModal: (reg: any) => void;
  onOpenDelete: (reg: any) => void;
}

export function EggRegTable({
  registrations,
  loading,
  activeTab,
  currentPage,
  totalPages,
  totalCount,
  itemsPerPage,
  onPageChange,
  onPageSizeChange,
  onViewDetail,
  onOpenEdit,
  onOpenPrint,
  onOpenDealModal,
  onOpenDelete,
}: EggRegTableProps) {
  return (
    <Card className="rounded-2xl border bg-card overflow-hidden shadow-xs">
      {loading ? (
        <DataTableSkeleton rows={8} />
      ) : registrations.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground text-xs">
          No matching egg donor registrations found in database.
        </div>
      ) : (
        <div className="overflow-x-auto w-full">
          <Table className="min-w-[1050px]">
            <TableHeader>
              {activeTab === "draft" ? (
                <TableRow className="bg-amber-50/50 dark:bg-amber-950/20">
                  <TableHead>Registration ID</TableHead>
                  <TableHead>Applicant Name</TableHead>
                  <TableHead>Aadhaar No.</TableHead>
                  <TableHead>Phone / Calling</TableHead>
                  <TableHead>Step Reached</TableHead>
                  <TableHead>Last Updated</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              ) : (
                <TableRow>
                  <TableHead>Registration ID</TableHead>
                  <TableHead>Applicant Name</TableHead>
                  <TableHead>Husband Details</TableHead>
                  <TableHead>Blood Group</TableHead>
                  <TableHead>Contact Details</TableHead>
                  <TableHead>Assigned Hospital</TableHead>
                  <TableHead>Donor Deal</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              )}
            </TableHeader>
            <TableBody>
              {registrations.map((reg) =>
                activeTab === "draft" ? (
                  <TableRow
                    key={reg._id}
                    className="hover:bg-amber-50/40 dark:hover:bg-amber-950/10"
                  >
                    <TableCell className="font-bold font-mono text-foreground">
                      <span className="text-amber-800 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 px-2 py-0.5 rounded text-[11px]">
                        {reg.registrationId}
                      </span>
                    </TableCell>

                    <TableCell className="font-semibold text-foreground">
                      <div>
                        {reg.personalInfo?.fullName || (
                          <span className="text-muted-foreground italic font-normal">
                            Name not filled yet
                          </span>
                        )}
                      </div>
                      {reg.personalInfo?.husbandName && (
                        <div className="text-[10px] text-muted-foreground">
                          Husband: {reg.personalInfo.husbandName}
                        </div>
                      )}
                    </TableCell>

                    <TableCell>
                      <div className="font-mono text-xs text-foreground">
                        {reg.personalInfo?.aadhaarNumber ? (
                          <span>
                            {reg.personalInfo.aadhaarNumber.slice(0, 4)}{" "}
                            {reg.personalInfo.aadhaarNumber.slice(4, 8)}{" "}
                            {reg.personalInfo.aadhaarNumber.slice(8)}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </div>
                    </TableCell>

                    <TableCell>
                      {reg.contactInfo?.mobileNumber ? (
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <a
                            href={`tel:${reg.contactInfo.mobileNumber}`}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-mono font-bold transition shadow-2xs"
                            title="Click to call applicant"
                          >
                            <Phone className="w-3.5 h-3.5 text-emerald-600" />
                            <span>{reg.contactInfo.mobileNumber}</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(
                                reg.contactInfo.mobileNumber
                              );
                              toast.success("Phone number copied!");
                            }}
                            className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground"
                            title="Copy number"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-muted-foreground text-xs">—</span>
                      )}
                    </TableCell>

                    <TableCell>
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100/80 text-amber-900 border border-amber-200">
                        <Clock className="w-3 h-3 text-amber-700" />
                        <span>Left at Step {reg.currentStep || 1} of 5</span>
                      </div>
                    </TableCell>

                    <TableCell className="text-xs text-muted-foreground">
                      {reg.updatedAt
                        ? new Date(reg.updatedAt).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "—"}
                    </TableCell>

                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {reg.contactInfo?.mobileNumber && (
                          <a
                            href={`tel:${reg.contactInfo.mobileNumber}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-xs"
                            title="Call applicant"
                          >
                            <PhoneCall className="w-3.5 h-3.5" /> Call
                          </a>
                        )}
                        <a
                          href={`${PORTAL_BASE_URL}/register/egg?draftId=${reg.registrationId}&step=${reg.currentStep || 1}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#285b63] hover:bg-[#1d464d] text-white text-xs font-bold transition shadow-xs"
                          title="Open pre-filled form to continue registration"
                        >
                          <ExternalLink className="w-3.5 h-3.5" /> Resume Form
                        </a>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            const url = `${PORTAL_BASE_URL}/register/egg?draftId=${reg.registrationId}&step=${reg.currentStep || 1}`;
                            navigator.clipboard.writeText(url);
                            toast.success(
                              "Direct resume link copied to clipboard!"
                            );
                          }}
                          className="rounded-xl h-8 px-2 text-xs"
                          title="Copy Direct Resume Link"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onViewDetail(reg, false)}
                          className="rounded-xl h-8 px-2.5 text-xs gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" /> View
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  <TableRow key={reg._id}>
                    <TableCell className="font-bold font-mono text-foreground">
                      <span>{reg.registrationId}</span>
                    </TableCell>
                    <TableCell className="font-semibold text-foreground">
                      <div>
                        {reg.personalInfo?.fullName || "Awaiting Name"}
                      </div>
                      {reg.referredBy && (
                        <div className="text-[10px] text-teal-600 dark:text-teal-400 font-medium mt-0.5">
                          Ref: {reg.referredBy}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="space-y-0.5">
                        <div className="font-medium text-foreground">
                          {reg.personalInfo?.husbandName ||
                            reg.personalInfo?.spouseName ||
                            "—"}
                        </div>
                        <div className="text-[10px] text-muted-foreground">
                          {reg.personalInfo?.husbandOccupation ||
                            reg.personalInfo?.spouseOccupation ||
                            "Occupation: Not specified"}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="font-bold text-rose-600">
                        {reg.personalInfo?.bloodGroup || "—"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-0.5">
                        <div className="font-medium text-foreground">
                          {reg.contactInfo?.mobileNumber || "—"}
                        </div>
                        <div className="text-[10px] text-muted-foreground">
                          {reg.contactInfo?.emailAddress || "—"}
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      {reg.assignedHospital ? (
                        <div className="space-y-0.5">
                          <div className="font-semibold text-foreground flex items-center gap-1">
                            <Building2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                            <span className="truncate max-w-[130px]">
                              {reg.assignedHospital.shortName ||
                                reg.assignedHospital.name}
                            </span>
                          </div>
                          <div className="text-[10px] text-muted-foreground">
                            {reg.assignedHospital.city || "Verified"}
                          </div>
                          {Boolean(
                            reg.clinicDeal?.hospitalDealPrice ||
                              reg.assignedHospital?.donorDealPrice
                          ) && (
                            <div className="text-[10px] font-bold text-blue-600 font-mono">
                              Deal: ₹
                              {Number(
                                reg.clinicDeal?.hospitalDealPrice ||
                                  reg.assignedHospital?.donorDealPrice
                              ).toLocaleString()}
                            </div>
                          )}
                          {reg.assignedDoctor && (
                            <div className="text-[10px] text-purple-700 dark:text-purple-300 font-semibold flex items-center gap-1">
                              <Stethoscope className="w-2.5 h-2.5" />
                              <span>
                                {reg.assignedDoctor.startsWith("Dr.")
                                  ? reg.assignedDoctor
                                  : `Dr. ${reg.assignedDoctor}`}
                              </span>
                            </div>
                          )}
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onOpenDealModal(reg)}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-300"
                        >
                          <AlertCircle className="w-3 h-3 text-amber-600" />{" "}
                          Assign Hospital
                        </button>
                      )}
                    </TableCell>

                    <TableCell>
                      {(() => {
                        const category =
                          reg.donorDeal?.donorCategory ||
                          reg.clinicDeal?.donorCategory ||
                          reg.hospitalDealType ||
                          "normal";
                        const amount =
                          Number(reg.donorDeal?.compensationAmount) ||
                          Number(reg.donorDeal?.totalAgreedAmount) ||
                          0;

                        if (amount > 0) {
                          return (
                            <div
                              className="space-y-0.5 cursor-pointer group"
                              onClick={() => onOpenDealModal(reg)}
                              title="Click to view or edit donor deal"
                            >
                              <div className="font-mono font-bold text-emerald-600 flex items-center gap-1 group-hover:underline">
                                ₹{amount.toLocaleString()}
                              </div>
                              <span
                                className={`inline-block text-[9px] font-bold px-1.5 py-0.5 rounded uppercase ${
                                  category === "profile"
                                    ? "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300 border border-purple-200"
                                    : "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 border border-blue-200"
                                }`}
                              >
                                {category === "profile" ? "Profile" : "Normal"}
                              </span>
                            </div>
                          );
                        }

                        if (
                          reg.hospitalDealType === "registry" ||
                          reg.clinicDeal?.donorCategory === "registry"
                        ) {
                          return (
                            <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                              Registry (₹0)
                            </span>
                          );
                        }

                        return (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onOpenDealModal(reg)}
                            className="h-6 px-2 text-[10px] font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 border-purple-200 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800"
                          >
                            <CreditCard className="w-3 h-3 mr-1" /> + Set Deal
                          </Button>
                        );
                      })()}
                    </TableCell>

                    <TableCell>
                      {(() => {
                        const status = reg.status || "NEW";
                        const isDone =
                          status === "APPROVED" ||
                          status === "FILE_COMPLETED" ||
                          status === "COMPLETED";
                        const isInProcess =
                          status === "DOCUMENTS_VERIFIED" ||
                          status === "AFFIDAVIT_UPLOADED" ||
                          status === "UNDER_REVIEW";
                        const isNew = status === "NEW" || status === "SUBMITTED";
                        const isDraft = status === "DRAFT";
                        const isRejected =
                          status === "REJECTED" || status === "SUSPENDED";

                        let iconNode: React.ReactNode = null;
                        let labelText = "";
                        let subBadge = "";
                        let statusTheme = "";

                        if (isDone) {
                          statusTheme =
                            "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800";
                          iconNode = (
                            <span className="w-3.5 h-3.5 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
                              <Check className="w-2.5 h-2.5 stroke-[3.5]" />
                            </span>
                          );
                          labelText = "Approved";
                        } else if (isInProcess) {
                          statusTheme =
                            "bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800";
                          iconNode = (
                            <span className="text-sky-600 dark:text-sky-400 text-xs font-mono font-bold leading-none select-none">
                              ✻
                            </span>
                          );
                          labelText = "In Process";
                          subBadge =
                            status === "DOCUMENTS_VERIFIED"
                              ? "Docs"
                              : status === "AFFIDAVIT_UPLOADED"
                                ? "Affidavit"
                                : "";
                        } else if (isNew) {
                          statusTheme =
                            "bg-teal-50 text-teal-700 border-teal-200 hover:bg-teal-100 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-800";
                          iconNode = (
                            <span className="w-2 h-2 rounded-full bg-teal-500 shrink-0" />
                          );
                          labelText = "New";
                        } else if (isDraft) {
                          statusTheme =
                            "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800";
                          iconNode = (
                            <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                          );
                          labelText = "Draft";
                        } else if (isRejected) {
                          statusTheme =
                            "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800";
                          iconNode = (
                            <span className="w-3.5 h-3.5 rounded-full bg-rose-500 text-white flex items-center justify-center shrink-0">
                              <X className="w-2.5 h-2.5 stroke-[3]" />
                            </span>
                          );
                          labelText = "Rejected";
                        } else {
                          statusTheme =
                            "bg-[#faf7f0]/70 text-[#1d3840] border-[#1d3840]/12 hover:bg-[#edf5f2] dark:bg-slate-900 dark:text-slate-300 dark:border-slate-700";
                          iconNode = (
                            <span className="w-2 h-2 rounded-full bg-slate-400 shrink-0" />
                          );
                          labelText = status.replace(/_/g, " ");
                        }

                        return (
                          <button
                            type="button"
                            onClick={() => onViewDetail(reg, false)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-all duration-150 shadow-2xs hover:scale-[1.03] active:scale-[0.97] cursor-pointer ${statusTheme}`}
                            title={`Status: ${status.replace(/_/g, " ")} — Click to review details`}
                          >
                            {iconNode}
                            <span>{labelText}</span>
                            {subBadge && (
                              <span className="text-[10px] opacity-80 font-normal">
                                ({subBadge})
                              </span>
                            )}
                          </button>
                        );
                      })()}

                      {(reg.recruitmentDate ||
                        reg.supplyDate ||
                        reg.pickupDate) && (
                        <div className="text-[10px] text-muted-foreground mt-1 space-y-0.5 font-normal">
                          {reg.recruitmentDate && (
                            <div>
                              Recruit:{" "}
                              <span className="font-semibold text-foreground">
                                {formatDisplayDate(reg.recruitmentDate)}
                              </span>
                            </div>
                          )}
                          {reg.supplyDate && (
                            <div>
                              Supply:{" "}
                              <span className="font-semibold text-foreground">
                                {formatDisplayDate(reg.supplyDate)}
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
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
                          <DropdownMenuContent
                            align="end"
                            className="w-52 rounded-xl shadow-lg border"
                          >
                            <DropdownMenuItem
                              onClick={() => onViewDetail(reg, true)}
                              className="text-xs font-medium cursor-pointer flex items-center gap-2 py-2"
                            >
                              <Eye className="w-4 h-4 text-blue-600" /> View /
                              Review Registration
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => onOpenEdit(reg)}
                              className="text-xs font-medium cursor-pointer flex items-center gap-2 py-2"
                            >
                              <Edit3 className="w-4 h-4 text-emerald-600" /> Edit
                              Details
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => onOpenPrint(reg)}
                              className="text-xs font-medium cursor-pointer flex items-center gap-2 py-2"
                            >
                              <Printer className="w-4 h-4 text-teal-600" />{" "}
                              Print Registration File
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => onOpenDealModal(reg)}
                              className="text-xs font-medium cursor-pointer flex items-center gap-2 py-2"
                            >
                              <Building2 className="w-4 h-4 text-blue-600" />{" "}
                              Hospital Deal
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => onOpenDelete(reg)}
                              className="text-xs font-medium cursor-pointer flex items-center gap-2 py-2 text-rose-600 focus:text-rose-600 focus:bg-rose-50 dark:focus:bg-rose-950/50"
                            >
                              <Trash2 className="w-4 h-4 text-rose-600" /> Delete
                              Registration
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              )}
            </TableBody>
          </Table>
        </div>
      )}
      {!loading && registrations.length > 0 && (
        <CustomPagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalCount={totalCount}
          pageSize={itemsPerPage}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
          itemName="egg registrations"
        />
      )}
    </Card>
  );
}
