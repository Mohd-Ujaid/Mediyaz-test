"use client";

import { Download, Eye, FileCheck, FileText, Printer, Receipt, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { DocItem } from "../constants";
import { formatDisplayDate } from "../utils";

interface CompletedFileDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedReg: any | null;
  downloadingZipId: string | null;
  getRegistrationDocuments: (reg: any) => DocItem[];
  onOpenInvoiceModal: (reg: any, readOnly?: boolean) => void;
  onOpenDocModal: () => void;
  onPrintRegistration: (reg: any) => void;
  onDownloadAllDocuments: (reg: any) => void;
}

export function CompletedFileDetailModal({
  open,
  onOpenChange,
  selectedReg,
  downloadingZipId,
  getRegistrationDocuments,
  onOpenInvoiceModal,
  onOpenDocModal,
  onPrintRegistration,
  onDownloadAllDocuments,
}: CompletedFileDetailModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl p-6">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            <FileText className="w-5 h-5 text-teal-600" />
            Completed File Details
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Full summary and document checklist for registration #{selectedReg?.registrationId}
          </DialogDescription>
        </DialogHeader>

        {selectedReg && (() => {
          const regDocs = getRegistrationDocuments(selectedReg);
          const uploadedCount = regDocs.filter((d) => d.isUploaded).length;

          return (
            <div className="space-y-4 text-xs pt-2">
              <div className="p-4 rounded-xl bg-gradient-to-r from-teal-50 to-blue-50 dark:from-teal-950/40 dark:to-blue-950/40 border flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-black text-foreground">
                    {selectedReg.personalInfo?.fullName || "N/A"}
                  </h3>
                  <div className="text-muted-foreground text-xs mt-0.5">
                    Registration ID: <span className="font-bold text-foreground">{selectedReg.registrationId}</span> • Donor ID:{" "}
                    <span className="font-bold text-teal-600">{selectedReg.donorId || "Unassigned"}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-teal-600 text-white">
                    {selectedReg.donorType ? selectedReg.donorType.toUpperCase() : "EGG"} DONOR
                  </span>
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300">
                    {selectedReg.status}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border bg-card space-y-2">
                  <h4 className="font-bold text-foreground text-xs uppercase tracking-wider border-b pb-1">
                    Personal Details
                  </h4>
                  <div className="space-y-1">
                    <div>
                      <span className="text-muted-foreground">Spouse / Husband:</span>{" "}
                      <span className="font-semibold">
                        {selectedReg.personalInfo?.husbandName || selectedReg.personalInfo?.spouseName || "N/A"}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Blood Group:</span>{" "}
                      <span className="font-bold text-teal-600">{selectedReg.personalInfo?.bloodGroup || "N/A"}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Date of Birth:</span>{" "}
                      <span>
                        {selectedReg.personalInfo?.dateOfBirth || "N/A"} ({selectedReg.personalInfo?.age || "N/A"} yrs)
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Education / Occupation:</span>{" "}
                      <span>
                        {selectedReg.personalInfo?.education || "N/A"} / {selectedReg.personalInfo?.occupation || "N/A"}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Height &amp; Weight:</span>{" "}
                      <span>
                        {selectedReg.personalInfo?.height || "N/A"} cm, {selectedReg.personalInfo?.weight || "N/A"} kg
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Aadhaar Number:</span>{" "}
                      <span className="font-mono">{selectedReg.personalInfo?.aadhaarNumber || "N/A"}</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl border bg-card space-y-2">
                  <h4 className="font-bold text-foreground text-xs uppercase tracking-wider border-b pb-1">
                    Contact &amp; Location
                  </h4>
                  <div className="space-y-1">
                    <div>
                      <span className="text-muted-foreground">Mobile:</span>{" "}
                      <span className="font-semibold">{selectedReg.contactInfo?.mobileNumber || "N/A"}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Email:</span>{" "}
                      <span>{selectedReg.contactInfo?.emailAddress || "N/A"}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Current City:</span>{" "}
                      <span>
                        {selectedReg.contactInfo?.city || "N/A"}, {selectedReg.contactInfo?.state || "N/A"}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Permanent Address:</span>{" "}
                      <span>{selectedReg.contactInfo?.permanentAddress || "N/A"}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Pincode:</span>{" "}
                      <span>{selectedReg.contactInfo?.pincode || "N/A"}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl border bg-card space-y-3">
                <h4 className="font-bold text-foreground text-xs uppercase tracking-wider border-b pb-1">
                  Financial Agreements &amp; Settlement
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-3 rounded-lg bg-teal-500/5 border border-teal-500/20 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-teal-800 dark:text-teal-300">ART Clinic Deal</span>
                      <div className="flex items-center gap-1.5">
                        {selectedReg.assignedHospital?.wantInvoice === false ||
                        selectedReg.clinicDeal?.billingMode === "NO_INVOICE" ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-200">
                            Without Invoice (Direct Bill)
                          </span>
                        ) : selectedReg.clinicDeal?.invoiceNumber ||
                          selectedReg.invoiceNumber ||
                          selectedReg.clinicDeal?.isInvoiceGenerated ||
                          selectedReg.isInvoiceGenerated ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              onOpenChange(false);
                              onOpenInvoiceModal(selectedReg, true);
                            }}
                            className="h-6 px-2 text-[10px] text-indigo-700 dark:text-indigo-300 border-indigo-400/50 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 rounded-md gap-1"
                          >
                            <Eye className="w-3 h-3 text-indigo-600" /> View Invoice (PDF)
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            onClick={() => {
                              onOpenChange(false);
                              onOpenInvoiceModal(selectedReg, false);
                            }}
                            className="h-6 px-2 text-[10px] bg-emerald-600 hover:bg-emerald-700 text-white rounded-md gap-1"
                          >
                            <Receipt className="w-3 h-3" /> Generate Invoice
                          </Button>
                        )}
                      </div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Assigned Clinic:</span>{" "}
                      <span className="font-semibold text-foreground">
                        {typeof selectedReg.assignedHospital === "object" ? selectedReg.assignedHospital?.name : "None"}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Agreed Price:</span>{" "}
                      <span className="font-black text-teal-600">
                        ₹{(selectedReg.clinicDeal?.hospitalDealPrice || 0).toLocaleString("en-IN")}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Payment Received Status:</span>{" "}
                      <span className="font-bold">{selectedReg.clinicDeal?.paymentStatus || "PENDING"}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Amount Collected:</span>{" "}
                      <span className="font-bold text-emerald-600">
                        ₹{(selectedReg.clinicDeal?.receivedAmount || 0).toLocaleString("en-IN")}
                      </span>
                    </div>
                    {selectedReg.clinicDeal?.paymentReference && (
                      <div>
                        <span className="text-muted-foreground">Payment Ref:</span>{" "}
                        <span className="font-mono">{selectedReg.clinicDeal.paymentReference}</span>
                      </div>
                    )}
                  </div>

                  <div className="p-3 rounded-lg bg-blue-500/5 border border-blue-500/20 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-blue-800 dark:text-blue-300">Deal with Donor</span>
                      <span className="text-[10px] text-muted-foreground italic">Managed in Registration</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Compensation Amount:</span>{" "}
                      <span className="font-black text-blue-600">
                        ₹{(selectedReg.donorDeal?.compensationAmount || 0).toLocaleString("en-IN")}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Donor Paid Status:</span>{" "}
                      <span className="font-bold">
                        {selectedReg.isDonorPaid ? "PAID" : selectedReg.donorDeal?.paymentStatus || "PENDING"}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Advance Paid:</span>{" "}
                      <span>₹{(selectedReg.donorDeal?.advanceAmount || 0).toLocaleString("en-IN")}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Balance Due:</span>{" "}
                      <span>₹{(selectedReg.donorDeal?.balanceAmount || 0).toLocaleString("en-IN")}</span>
                    </div>
                    {selectedReg.donorDeal?.paymentReference && (
                      <div>
                        <span className="text-muted-foreground">Payout Ref:</span>{" "}
                        <span className="font-mono">{selectedReg.donorDeal.paymentReference}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl border bg-card space-y-2">
                <div className="flex items-center justify-between border-b pb-1">
                  <h4 className="font-bold text-foreground text-xs uppercase tracking-wider">
                    Documents &amp; Compliance Status ({uploadedCount}/{regDocs.length} Uploaded)
                  </h4>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      onOpenChange(false);
                      onOpenDocModal();
                    }}
                    className="h-6 px-2 text-[10px] gap-1"
                  >
                    <FileCheck className="w-3 h-3 text-teal-600" /> Full Checklist
                  </Button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  {regDocs.map((doc) => (
                    <div key={doc.key} className="flex items-center justify-between p-2 rounded-lg border bg-muted/20">
                      <span className="text-muted-foreground font-medium">{doc.name}:</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          doc.isUploaded ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {doc.isUploaded ? "Uploaded" : "Missing"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-xl border bg-card space-y-2">
                <h4 className="font-bold text-foreground text-xs uppercase tracking-wider border-b pb-1">
                  Schedule Dates
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <span className="text-muted-foreground">Pickup Date:</span>{" "}
                    <span className="font-semibold block">{formatDisplayDate(selectedReg.pickupDate)}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Recruitment Date:</span>{" "}
                    <span className="font-semibold block">{formatDisplayDate(selectedReg.recruitmentDate)}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Supply Date:</span>{" "}
                    <span className="font-semibold block">{formatDisplayDate(selectedReg.supplyDate)}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t">
                <div className="flex flex-wrap items-center gap-2">
                  {selectedReg.assignedHospital?.wantInvoice !== false &&
                    selectedReg.clinicDeal?.billingMode !== "NO_INVOICE" && (
                      <Button
                        size="sm"
                        onClick={() => {
                          onOpenChange(false);
                          onOpenInvoiceModal(selectedReg);
                        }}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs h-9 px-3 gap-1.5 shadow-sm font-semibold"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                        Generate / Send Invoice
                      </Button>
                    )}
                  <Button
                    size="sm"
                    onClick={() => onPrintRegistration(selectedReg)}
                    className="bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs h-9 px-3 gap-1.5 shadow-sm font-semibold"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Print Documents &amp; Records
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={downloadingZipId === selectedReg.registrationId}
                    onClick={() => onDownloadAllDocuments(selectedReg)}
                    className="rounded-xl text-xs h-9 px-3 gap-1.5 font-semibold border-teal-300 dark:border-teal-800 text-teal-700 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950"
                  >
                    {downloadingZipId === selectedReg.registrationId ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                    Download All Documents (ZIP)
                  </Button>
                </div>
                <Button variant="outline" onClick={() => onOpenChange(false)} className="rounded-xl text-xs h-9 px-4">
                  Close
                </Button>
              </div>
            </div>
          );
        })()}
      </DialogContent>
    </Dialog>
  );
}
