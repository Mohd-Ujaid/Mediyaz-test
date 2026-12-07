"use client";

import { Building2, Check, FileText, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { COMMON_ANNEXURES, EGG_SECTIONS, SPERM_SECTIONS, type DocItem } from "../constants";

interface PrintConfigModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedReg: any | null;
  donorTypeFilter: string;
  printWithHeader: boolean;
  setPrintWithHeader: (v: boolean) => void;
  printSections: string[];
  setPrintSections: (v: string[]) => void;
  printAttachments: string[];
  printExtraDocUrl: string;
  setPrintExtraDocUrl: (v: string) => void;
  getRegistrationDocuments: (reg: any) => DocItem[];
  onTogglePrintSection: (key: string, donorType: string) => void;
  onTogglePrintAttachment: (id: string) => void;
  onQuickPrint: (reg: any, withHeader: boolean) => void;
  onExecutePrint: () => void;
}

export function PrintConfigModal({
  open,
  onOpenChange,
  selectedReg,
  donorTypeFilter,
  printWithHeader,
  setPrintWithHeader,
  printSections,
  setPrintSections,
  printAttachments,
  printExtraDocUrl,
  setPrintExtraDocUrl,
  getRegistrationDocuments,
  onTogglePrintSection,
  onTogglePrintAttachment,
  onQuickPrint,
  onExecutePrint,
}: PrintConfigModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl p-6">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold flex items-center gap-2 text-foreground">
            <Printer className="w-5 h-5 text-teal-600" />
            Print Options &amp; Letterhead Configuration
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Select what to print (Registration Form, Contract, Consent, Affidavits) and choose between Clinic Letterhead or Blank paper format for registration #{selectedReg?.registrationId}
          </DialogDescription>
        </DialogHeader>

        {selectedReg && (() => {
          const donorType = selectedReg.donorType || donorTypeFilter || "egg";
          const sectionList = donorType === "sperm" ? SPERM_SECTIONS : EGG_SECTIONS;
          const availableDocs = getRegistrationDocuments(selectedReg).filter(
            (d) => d.isUploaded && d.url && !d.isSystemPdf
          );

          return (
            <div className="space-y-5 pt-2 text-xs">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-foreground text-xs uppercase tracking-wider">
                    1. Letterhead Format
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    Choose if you need branding or blank layout
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPrintWithHeader(true)}
                    className={`p-3.5 rounded-xl border-2 text-left transition-all relative ${
                      printWithHeader
                        ? "border-teal-600 bg-teal-50/50 dark:bg-teal-950/40 text-teal-900 dark:text-teal-200 shadow-sm"
                        : "border-border hover:bg-muted/40 text-muted-foreground"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="font-bold text-xs flex items-center gap-1.5 text-foreground">
                        <Building2 className="w-4 h-4 text-teal-600" />
                        <span>With Clinic Letterhead</span>
                      </div>
                      {printWithHeader && (
                        <span className="w-4 h-4 rounded-full bg-teal-600 text-white flex items-center justify-center text-[10px]">
                          <Check className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">
                      Includes Mediyaz ART Bank header, branding, logo, registration number, and clinic contact details. Recommended for standard PDF printing and electronic records.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPrintWithHeader(false)}
                    className={`p-3.5 rounded-xl border-2 text-left transition-all relative ${
                      !printWithHeader
                        ? "border-teal-600 bg-teal-50/50 dark:bg-teal-950/40 text-teal-900 dark:text-teal-200 shadow-sm"
                        : "border-border hover:bg-muted/40 text-muted-foreground"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="font-bold text-xs flex items-center gap-1.5 text-foreground">
                        <FileText className="w-4 h-4 text-teal-600" />
                        <span>Without Letterhead (Clean)</span>
                      </div>
                      {!printWithHeader && (
                        <span className="w-4 h-4 rounded-full bg-teal-600 text-white flex items-center justify-center text-[10px]">
                          <Check className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">
                      No background graphic or top logo. Clean top margins designed for printing directly on pre-printed physical ART Clinic stationery.
                    </p>
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-foreground text-xs uppercase tracking-wider">
                    2. What to Print (Document Sections)
                  </span>
                  <button
                    type="button"
                    onClick={() => setPrintSections([])}
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border transition-all ${
                      printSections.length === 0
                        ? "bg-teal-600 text-white border-teal-600 shadow-sm"
                        : "border-slate-300 dark:border-slate-700 text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    ✓ Full File (All Sections)
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {sectionList.map((item) => {
                    const isSelected = printSections.length === 0 || printSections.includes(item.key);

                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => onTogglePrintSection(item.key, donorType)}
                        className={`p-2.5 rounded-xl border text-left transition-all flex items-start justify-between gap-2 ${
                          isSelected
                            ? "border-teal-500 bg-teal-50/40 dark:bg-teal-950/30 text-foreground"
                            : "border-border hover:bg-muted/30 text-muted-foreground opacity-60"
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="font-bold text-xs flex items-center gap-1.5">
                            <span>{item.label}</span>
                          </div>
                          <div className="text-[10px] text-muted-foreground line-clamp-1">{item.desc}</div>
                        </div>
                        <span
                          className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                            isSelected
                              ? "bg-teal-600 border-teal-600 text-white"
                              : "border-slate-300 dark:border-slate-600"
                          }`}
                        >
                          {isSelected && <Check className="w-2.5 h-2.5" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <span className="font-bold text-foreground text-xs uppercase tracking-wider block">
                  3. Attach Annexures &amp; Official Seals
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {COMMON_ANNEXURES.map((item) => {
                    const isSelected = printAttachments.includes(item.id);

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onTogglePrintAttachment(item.id)}
                        className={`p-2.5 rounded-xl border text-left transition-all flex items-start justify-between gap-2 ${
                          isSelected
                            ? "border-teal-500 bg-teal-50/40 dark:bg-teal-950/30 text-foreground"
                            : "border-border hover:bg-muted/30 text-muted-foreground opacity-60"
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="font-bold text-xs flex items-center gap-1.5">
                            <span>{item.label}</span>
                          </div>
                          <div className="text-[10px] text-muted-foreground line-clamp-1">{item.desc}</div>
                        </div>
                        <span
                          className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                            isSelected
                              ? "bg-teal-600 border-teal-600 text-white"
                              : "border-slate-300 dark:border-slate-600"
                          }`}
                        >
                          {isSelected && <Check className="w-2.5 h-2.5" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {availableDocs.length > 0 && (
                <div className="space-y-2">
                  <span className="font-bold text-foreground text-xs uppercase tracking-wider block">
                    4. Merge Uploaded Document into Print (Optional)
                  </span>
                  <select
                    value={printExtraDocUrl}
                    onChange={(e) => setPrintExtraDocUrl(e.target.value)}
                    className="w-full h-9 rounded-xl border border-input bg-background px-3 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="">-- None (Only Print Registration &amp; Forms) --</option>
                    {availableDocs.map((doc) => (
                      <option key={doc.key} value={doc.url}>
                        Attach: {doc.name} {doc.fileName ? `(${doc.fileName})` : ""}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t">
                <div className="text-[11px] text-muted-foreground">
                  Selected: <strong className="text-foreground">{printWithHeader ? "With Letterhead" : "Without Letterhead"}</strong> • {printSections.length === 0 ? "All Sections" : `${printSections.length} Sections`} • {printAttachments.length} Annexures
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => onOpenChange(false)}
                    className="rounded-xl text-xs h-9 px-3"
                  >
                    Cancel
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => onQuickPrint(selectedReg, false)}
                    className="rounded-xl text-xs h-9 px-3 text-slate-700 dark:text-slate-300 hover:text-teal-600"
                    title="Quick print without letterhead background"
                  >
                    Print Without Letterhead
                  </Button>

                  <Button
                    type="button"
                    onClick={onExecutePrint}
                    className="bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl text-xs h-9 px-4 gap-1.5 shadow-md"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Proceed to Print
                  </Button>
                </div>
              </div>
            </div>
          );
        })()}
      </DialogContent>
    </Dialog>
  );
}
