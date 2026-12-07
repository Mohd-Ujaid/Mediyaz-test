"use client";

import type { Dispatch, SetStateAction } from "react";
import { CheckCircle2, Download, Eye, FileCheck, FileWarning, Printer, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { DocItem } from "../constants";

interface ViewerDocState {
  isOpen: boolean;
  title: string;
  fileUrl: string | null;
  fileName?: string;
  donorName?: string;
  donorId?: string;
}

interface DocumentStatusModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedReg: any | null;
  downloadingZipId: string | null;
  getRegistrationDocuments: (reg: any) => DocItem[];
  onPrintRegistration: (reg: any) => void;
  onDownloadAllDocuments: (reg: any) => void;
  onDownloadSingleFile: (url: string, filename: string) => void;
  setViewerDoc: Dispatch<SetStateAction<ViewerDocState>>;
}

export function DocumentStatusModal({
  open,
  onOpenChange,
  selectedReg,
  downloadingZipId,
  getRegistrationDocuments,
  onPrintRegistration,
  onDownloadAllDocuments,
  onDownloadSingleFile,
  setViewerDoc,
}: DocumentStatusModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl p-6">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold flex items-center gap-2 text-foreground">
            <FileCheck className="w-5 h-5 text-teal-600" />
            Document Status &amp; Upload Verification
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            View all compliance, legal, medical, and KYC documents for registration #{selectedReg?.registrationId}
          </DialogDescription>
        </DialogHeader>

        {selectedReg && (() => {
          const docs = getRegistrationDocuments(selectedReg);
          const uploadedCount = docs.filter((d) => d.isUploaded).length;
          const totalDocs = docs.length;
          const percentage = Math.round((uploadedCount / totalDocs) * 100);

          return (
            <div className="space-y-4 pt-2 text-xs">
              <div className="p-4 rounded-xl bg-gradient-to-r from-teal-50 to-emerald-50 dark:from-teal-950/40 dark:to-emerald-950/40 border border-teal-200 dark:border-teal-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-sm text-foreground">
                      {selectedReg.personalInfo?.fullName || "N/A"}{" "}
                      <span className="font-normal text-muted-foreground">({selectedReg.registrationId})</span>
                    </div>
                    <div className="text-[11px] text-muted-foreground mt-0.5">
                      Donor ID: <span className="font-mono font-bold text-teal-600">{selectedReg.donorId || "Pending"}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black ${
                        uploadedCount === totalDocs
                          ? "bg-emerald-600 text-white"
                          : uploadedCount >= 5
                          ? "bg-blue-600 text-white"
                          : "bg-amber-600 text-white"
                      }`}
                    >
                      {uploadedCount}/{totalDocs} Documents Uploaded ({percentage}%)
                    </span>
                  </div>
                </div>

                <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 rounded-full ${
                      uploadedCount === totalDocs
                        ? "bg-emerald-500"
                        : uploadedCount >= 5
                        ? "bg-blue-500"
                        : "bg-amber-500"
                    }`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <Button
                    size="sm"
                    onClick={() => onPrintRegistration(selectedReg)}
                    className="bg-teal-600 hover:bg-teal-700 text-white rounded-xl h-8 px-3 text-xs font-semibold gap-1.5 shadow-sm"
                    title="Print complete registration file"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Print Documents (PDF)
                  </Button>

                  <Button
                    size="sm"
                    variant="outline"
                    disabled={downloadingZipId === selectedReg.registrationId}
                    onClick={() => onDownloadAllDocuments(selectedReg)}
                    className="rounded-xl h-8 px-3 text-xs font-semibold gap-1.5 border-teal-300 dark:border-teal-800 text-teal-700 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950"
                    title="Package all documents into a single ZIP file"
                  >
                    {downloadingZipId === selectedReg.registrationId ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                    Download All Documents (ZIP)
                  </Button>
                </div>
              </div>

              <div className="space-y-3">
                {[
                  { category: "dossier", title: "Complete Registration Documents & Official PDF" },
                  { category: "legal", title: "Legal & ART Compliance" },
                  { category: "identity", title: "Identity & KYC Documents" },
                  { category: "medical", title: "Medical & Lab Investigation Reports" },
                ].map((group) => {
                  const groupDocs = docs.filter((d) => d.category === group.category);
                  if (groupDocs.length === 0) return null;

                  return (
                    <div key={group.category} className="space-y-1.5">
                      <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">
                        {group.title}
                      </span>

                      <div className="divide-y rounded-xl border bg-card overflow-hidden">
                        {groupDocs.map((doc) => (
                          <div
                            key={doc.key}
                            className="p-3 flex items-center justify-between gap-3 hover:bg-muted/30 transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              {doc.isUploaded ? (
                                <div className="w-7 h-7 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
                                  <CheckCircle2 className="w-4 h-4" />
                                </div>
                              ) : (
                                <div className="w-7 h-7 rounded-full bg-rose-500/10 text-rose-600 flex items-center justify-center shrink-0">
                                  <FileWarning className="w-4 h-4" />
                                </div>
                              )}

                              <div>
                                <div className="font-bold text-foreground text-xs flex items-center gap-1.5">
                                  <span>{doc.name}</span>
                                  {doc.isSystemPdf && (
                                    <span className="px-1.5 py-0.2 bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300 rounded text-[9px] font-black uppercase tracking-wider">
                                      Official PDF
                                    </span>
                                  )}
                                </div>
                                <div className="text-[10px] text-muted-foreground mt-0.5">
                                  {doc.isUploaded ? (
                                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                                      ✓ Available {doc.fileName ? `(${doc.fileName})` : ""}
                                    </span>
                                  ) : (
                                    <span className="text-rose-600 dark:text-rose-400 font-semibold">
                                      ✗ Not Uploaded / Missing
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="shrink-0 flex items-center gap-1.5">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                  doc.isUploaded
                                    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200"
                                    : "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border border-rose-200"
                                }`}
                              >
                                {doc.isUploaded ? "Uploaded" : "Missing"}
                              </span>

                              {doc.isUploaded && doc.url && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setViewerDoc({
                                        isOpen: true,
                                        title: `${doc.name} - ${selectedReg.personalInfo?.fullName || selectedReg.registrationId}`,
                                        fileUrl: doc.url || null,
                                        fileName: `${doc.key}.pdf`,
                                        donorName: selectedReg.personalInfo?.fullName,
                                        donorId: selectedReg.donorId || selectedReg.registrationId,
                                      })
                                    }
                                    className="px-2 py-1 rounded-lg text-teal-600 hover:text-teal-700 hover:bg-teal-50 dark:hover:bg-teal-950 flex items-center gap-1 font-semibold text-[11px] border border-teal-200 dark:border-teal-800 cursor-pointer"
                                    title="View Document"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                    <span>View</span>
                                  </button>

                                  {doc.isSystemPdf ? (
                                    <button
                                      onClick={() => onPrintRegistration(selectedReg)}
                                      className="px-2 py-1 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-muted flex items-center gap-1 font-semibold text-[11px] border"
                                      title="Print Registration Documents"
                                    >
                                      <Printer className="w-3.5 h-3.5 text-teal-600" />
                                      <span>Print</span>
                                    </button>
                                  ) : (
                                    <button
                                      onClick={() => onDownloadSingleFile(doc.url!, doc.fileName || `${doc.name}.pdf`)}
                                      className="px-2 py-1 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-muted flex items-center gap-1 font-semibold text-[11px] border"
                                      title="Download File"
                                    >
                                      <Download className="w-3.5 h-3.5 text-teal-600" />
                                      <span>Download</span>
                                    </button>
                                  )}
                                </>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="bg-muted/30 p-3 rounded-xl border text-[11px] text-muted-foreground">
                <p>
                  <strong>Note for Admin:</strong> To upload new files, replace missing documents, or manage affidavits, please open the registration inside <strong>Registration Management</strong>.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t">
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    onClick={() => onPrintRegistration(selectedReg)}
                    className="bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs h-8 px-3 gap-1 shadow-sm font-semibold"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Print Documents
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={downloadingZipId === selectedReg.registrationId}
                    onClick={() => onDownloadAllDocuments(selectedReg)}
                    className="rounded-xl text-xs h-8 px-3 gap-1 font-semibold border-teal-300 dark:border-teal-800 text-teal-700 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950"
                  >
                    {downloadingZipId === selectedReg.registrationId ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                    Download All (ZIP)
                  </Button>
                </div>
                <Button variant="outline" onClick={() => onOpenChange(false)} className="rounded-xl text-xs h-8 px-4">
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
