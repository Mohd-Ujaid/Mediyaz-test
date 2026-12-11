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
  AlertCircle,
  CheckCircle2,
  Eye,
  FileCheck2,
  FileText,
  Loader2,
  Printer,
  Upload,
} from "lucide-react";
import { getForm13Info, getForm14Info } from "../utils";

interface SpermStatutoryFormModalProps {
  formType: "form13" | "form14";
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reg: any | null;
  uploading: boolean;
  onUpload: (file: File) => void;
  onRemove: () => void;
  onPrint: (reg: any) => void;
  onView: (title: string, url: string, name: string, reg: any) => void;
}

export default function SpermStatutoryFormModal({
  formType,
  open,
  onOpenChange,
  reg,
  uploading,
  onUpload,
  onRemove,
  onPrint,
  onView,
}: SpermStatutoryFormModalProps) {
  const isForm13 = formType === "form13";
  const formLabel = isForm13 ? "Form 13" : "Form 14";
  const info = isForm13 ? getForm13Info(reg) : getForm14Info(reg);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg rounded-2xl p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base font-bold text-[#162d34] dark:text-white">
            <FileCheck2
              className={`w-5 h-5 ${isForm13 ? "text-teal-600" : "text-indigo-600"}`}
            />
            {isForm13
              ? "Statutory Form 13 Management"
              : "Statutory Form 14 Certificate & Screening Management"}
          </DialogTitle>
          <DialogDescription className="text-xs text-[#536c72]">
            Donor:{" "}
            <span className="font-semibold text-[#1d3840] dark:text-slate-300">
              {reg?.personalInfo?.fullName}
            </span>{" "}
            ({reg?.registrationId}){reg?.donorId ? ` • Donor ID: ${reg.donorId}` : ""}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {reg && info.isUploaded ? (
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
                      {formLabel} Uploaded &amp; Clear
                    </div>
                    <div className="text-[10px] text-emerald-700 dark:text-emerald-400">
                      {isForm13
                        ? "Valid statutory consent & medical fitness certificate attached."
                        : "Valid statutory screening certificate attached."}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => onPrint(reg)}
                    className={`${
                      isForm13 ? "bg-teal-600 hover:bg-teal-700" : "bg-[#1d3840] hover:bg-[#162d34]"
                    } text-white rounded-xl text-xs h-8 px-3 gap-1 shadow-xs`}
                    title={`Print ${formLabel} PDF directly in website`}
                  >
                    <Printer className="w-3.5 h-3.5" /> Print {formLabel} PDF
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      onView(
                        isForm13
                          ? "Form 13 Statutory Consent PDF"
                          : "Form 14 Statutory Certificate PDF",
                        info.url!,
                        info.name,
                        reg
                      )
                    }
                    className="border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100/50 rounded-xl text-xs h-8 px-3"
                    title="View PDF inside website"
                  >
                    <Eye className="w-3.5 h-3.5" /> View
                  </Button>
                </div>
              </div>

              <div className="text-[11px] text-[#41595f] dark:text-[#536c72] flex flex-wrap items-center justify-between gap-2 border-t border-emerald-200/50 dark:border-emerald-800/50 pt-2">
                <div className="font-medium text-[#1d3840] dark:text-slate-200 flex items-center gap-1">
                  <FileText
                    className={`w-3.5 h-3.5 ${isForm13 ? "text-teal-600" : "text-indigo-600"}`}
                  />
                  <span className="truncate max-w-[260px]">{info.name}</span>
                </div>
                {info.uploadedAt && (
                  <div className="text-[10px] text-[#536c72]">
                    Uploaded on: {new Date(info.uploadedAt).toLocaleString("en-IN")}
                  </div>
                )}
              </div>
            </div>
          ) : isForm13 ? (
            <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-rose-800 dark:text-rose-300">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>Form 13 Not Uploaded (Incomplete File)</span>
              </div>
              <p className="text-[11px] text-rose-700 dark:text-rose-400 leading-relaxed">
                Form 13 is statutory and mandatory under ART Bank Regulations. Without uploading the signed Form 13 PDF, this sperm donor file cannot be marked complete. Please choose and upload the signed PDF below.
              </p>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Form 14 Not Uploaded (Screening Certificate)</span>
              </div>
              <p className="text-[11px] text-amber-700 dark:text-amber-400 leading-relaxed">
                Form 14 is the statutory Certificate &amp; Screening document under ART Regulations. Upload the completed and signed Form 14 PDF below.
              </p>
            </div>
          )}

          <div className="space-y-2 border-t pt-3 border-[#1d3840]/10 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-[#1d3840] dark:text-slate-300">
                {reg && info.isUploaded ? `Replace ${formLabel} PDF:` : `Upload ${formLabel} PDF:`}
              </label>
              <span className="text-[10px] text-[#536c72]">Supported: PDF files up to 10MB</span>
            </div>

            <div className="border border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-5 text-center space-y-3 bg-[#faf7f0]/70 dark:bg-slate-900/50">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#1d3840] dark:text-slate-300">
                  {uploading
                    ? `Uploading and processing ${formLabel} PDF...`
                    : `Select the completed, signed ${formLabel} PDF`}
                </p>
                <p className="text-[11px] text-[#536c72]">
                  Once uploaded, the PDF will be immediately visible here and ready to print.
                </p>
              </div>

              <label
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold cursor-pointer ${
                  isForm13 ? "bg-teal-600 hover:bg-teal-700" : "bg-[#1d3840] hover:bg-[#162d34]"
                } text-white transition-all shadow-sm ${
                  uploading ? "opacity-60 pointer-events-none" : ""
                }`}
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Uploading PDF...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    <span>
                      {reg && info.isUploaded ? "Choose Replacement PDF" : `Choose ${formLabel} PDF`}
                    </span>
                  </>
                )}
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  disabled={uploading}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onUpload(file);
                    e.target.value = "";
                  }}
                />
              </label>
            </div>
          </div>

          <div className="flex justify-between items-center pt-3 border-t border-[#1d3840]/10 dark:border-slate-800">
            {reg && info.isUploaded ? (
              <button
                type="button"
                onClick={onRemove}
                disabled={uploading}
                className="text-xs text-rose-500 hover:text-rose-700 font-medium hover:underline cursor-pointer"
              >
                Remove {formLabel}
              </button>
            ) : (
              <div />
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="rounded-xl text-xs h-9 px-4"
            >
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
