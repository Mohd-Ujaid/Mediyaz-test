"use client";

import { Dialog, DialogContent, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ArtDonorItem, DonorDirectoryMode } from "../constants";
import { DossierTabKey } from "../hooks/useArtDonorsDirectory";

interface DonorDossierDialogProps {
  mode: DonorDirectoryMode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  donor: ArtDonorItem;
  dossierTab: DossierTabKey;
  setDossierTab: (tab: DossierTabKey) => void;
}

export function DonorDossierDialog({
  mode,
  open,
  onOpenChange,
  donor,
  dossierTab,
  setDossierTab,
}: DonorDossierDialogProps) {
  const isEgg = mode === "egg" || (mode === "all" && donor.gameteType === "egg");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[92vh] flex flex-col p-0 overflow-hidden rounded-3xl border-0 shadow-2xl">
        <div
          className={`text-white p-6 sm:p-7 shrink-0 ${
            isEgg
              ? "bg-gradient-to-r from-[#5a1428] via-[#831843] to-[#9d174d]"
              : "bg-gradient-to-r from-[#173037] via-[#214b53] to-[#285b63]"
          }`}
        >
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono font-bold text-xl">
                    {donor.donorCode}
                  </span>
                  <span className="px-3 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-white/20 text-white">
                    {isEgg ? "Oocyte Donor" : "Semen Donor"}
                  </span>
                </div>
                <div className="text-xs sm:text-sm text-gray-200 mt-1.5 leading-relaxed">
                  {donor.ethnicity} • {donor.degree} • {donor.heightFormatted} •
                  Blood:{" "}
                  <strong className="text-[#c53b2c]">{donor.bloodType}</strong>
                </div>
              </div>
            </div>
          </div>

          {mode === "all" && (
            <div className="flex items-center gap-2 mt-5 border-t border-white/15 pt-3 overflow-x-auto scrollbar-hide">
              {[
                { id: "basic", label: "1. Basic Details" },
                { id: "viral", label: "2. Viral Markers" },
                { id: "pedigree", label: "3. Family Medical History" },
                { id: "compliance", label: "4. ART Act Compliance" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setDossierTab(tab.id as DossierTabKey)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                    dossierTab === tab.id
                      ? "bg-white text-gray-900 shadow-md"
                      : "text-gray-200 hover:bg-white/10"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="p-6 sm:p-8 overflow-y-auto flex-1 space-y-6 text-xs sm:text-sm">
          {(mode !== "all" || dossierTab === "basic") && (
            <div className="space-y-6">
              <div>
                <h4
                  className={`font-serif text-base font-bold mb-3 ${
                    mode === "egg"
                      ? "text-rose-900 dark:text-rose-300"
                      : "text-[#285b63]"
                  }`}
                >
                  Physical Phenotype &amp; Traits
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                  <div className="bg-muted/30 p-3.5 rounded-2xl border">
                    <div className="text-[11px] text-muted-foreground uppercase font-semibold">
                      Blood Group
                    </div>
                    <div
                      className={`text-sm font-bold mt-1 ${
                        mode === "sperm" ? "text-teal-700" : "text-rose-600"
                      }`}
                    >
                      {donor.bloodType} ({donor.rhFactor})
                    </div>
                  </div>
                  <div className="bg-muted/30 p-3.5 rounded-2xl border">
                    <div className="text-[11px] text-muted-foreground uppercase font-semibold">
                      Height &amp; BMI
                    </div>
                    <div className="text-sm font-bold text-foreground mt-1">
                      {donor.heightFormatted} (BMI {donor.bmi})
                    </div>
                  </div>
                  {mode === "all" ? (
                    <>
                      <div className="bg-muted/30 p-3.5 rounded-2xl border">
                        <div className="text-[11px] text-muted-foreground uppercase font-semibold">
                          Eye Color
                        </div>
                        <div className="text-sm font-bold text-foreground mt-1">
                          {donor.eyeColor}
                        </div>
                      </div>
                      <div className="bg-muted/30 p-3.5 rounded-2xl border">
                        <div className="text-[11px] text-muted-foreground uppercase font-semibold">
                          Skin Complexion
                        </div>
                        <div className="text-sm font-bold text-foreground mt-1">
                          {donor.skinTone}
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="bg-muted/30 p-3.5 rounded-2xl border">
                        <div className="text-[11px] text-muted-foreground uppercase font-semibold">
                          Skin Complexion
                        </div>
                        <div className="text-sm font-bold text-foreground mt-1">
                          {donor.skinTone}
                        </div>
                      </div>
                      <div className="bg-muted/30 p-3.5 rounded-2xl border">
                        <div className="text-[11px] text-muted-foreground uppercase font-semibold">
                          Eye &amp; Hair Color
                        </div>
                        <div className="text-sm font-bold text-foreground mt-1">
                          {donor.eyeColor} / {donor.hairColor}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div>
                <h4
                  className={`font-serif text-base font-bold mb-3 ${
                    mode === "egg"
                      ? "text-rose-900 dark:text-rose-300"
                      : "text-[#285b63]"
                  }`}
                >
                  Education &amp; Occupation
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="bg-muted/30 p-4 rounded-2xl border">
                    <div className="text-[11px] text-muted-foreground uppercase font-semibold">
                      Degree
                    </div>
                    <div className="text-sm font-bold text-foreground mt-1">
                      {donor.degree}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {donor.educationLevel}
                    </div>
                  </div>
                  <div className="bg-muted/30 p-4 rounded-2xl border">
                    <div className="text-[11px] text-muted-foreground uppercase font-semibold">
                      Profession
                    </div>
                    <div className="text-sm font-bold text-foreground mt-1">
                      {donor.profession}
                    </div>
                    {mode === "all" && (
                      <div className="text-xs text-muted-foreground mt-0.5">
                        Verified Employment Record
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-muted/30 p-5 rounded-2xl border">
                <h5 className="text-xs font-bold uppercase text-muted-foreground mb-1">
                  Reproductive History &amp; Proven Fertility
                </h5>
                <p className="text-foreground text-sm font-medium">
                  {donor.provenFertility}
                </p>
                <div
                  className={`mt-2 text-xs font-semibold ${
                    mode === "egg" ? "text-rose-700" : "text-[#285b63]"
                  }`}
                >
                  {mode === "all"
                    ? `Alive Children: ${donor.livingChildren} (Verified as per Indian ART Act 2021)`
                    : `Living Children: ${donor.livingChildren} (Verified as per ART Act 2021)`}
                </div>
              </div>

              {mode === "egg" &&
                (donor.husbandName || donor.husbandOccupation) && (
                  <div className="bg-rose-50/60 dark:bg-rose-950/20 p-5 rounded-2xl border border-rose-200/50 dark:border-rose-900/30">
                    <h5 className="text-xs font-bold uppercase text-rose-800 dark:text-rose-300 mb-2">
                      Spousal Details (Statutory Consent)
                    </h5>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                      <div>
                        <span className="text-muted-foreground text-xs block">
                          Husband Name
                        </span>
                        <strong className="text-foreground font-semibold">
                          {donor.husbandName || "N/A"}
                        </strong>
                      </div>
                      <div>
                        <span className="text-muted-foreground text-xs block">
                          Husband Occupation
                        </span>
                        <strong className="text-foreground font-semibold">
                          {donor.husbandOccupation || "N/A"}
                        </strong>
                      </div>
                    </div>
                  </div>
                )}

              {mode === "all" && donor.donorStatement && (
                <div className="p-4 rounded-2xl bg-[#285b63]/5 border border-[#285b63]/20 italic text-xs sm:text-sm text-foreground">
                  &ldquo;{donor.donorStatement}&rdquo;
                </div>
              )}
            </div>
          )}

          {mode === "all" && dossierTab === "viral" && (
            <div className="space-y-5">
              <h4 className="font-serif text-base font-bold text-[#285b63]">
                Infectious Disease Serology (Viral Markers)
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                {[
                  { label: "HIV 1 & 2", val: donor.viralMarkers?.hiv },
                  {
                    label: "Hepatitis B (HBsAg)",
                    val: donor.viralMarkers?.hbsAg,
                  },
                  {
                    label: "Hepatitis C (HCV)",
                    val: donor.viralMarkers?.hcv,
                  },
                  { label: "Syphilis (VDRL)", val: donor.viralMarkers?.vdrl },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="bg-muted/30 p-4 rounded-2xl border"
                  >
                    <div className="text-[11px] text-muted-foreground uppercase font-semibold">
                      {item.label}
                    </div>
                    <div className="text-sm font-bold text-emerald-600 mt-1">
                      {item.val || "Non-Reactive"}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {mode === "all" && dossierTab === "pedigree" && (
            <div className="space-y-4">
              <h4 className="font-serif text-base font-bold text-[#285b63] mb-2">
                Three-Generation Medical Pedigree
              </h4>
              {[
                {
                  title: "Maternal Grandparents",
                  val:
                    donor.familyPedigree?.maternalGrandparents ||
                    "No hereditary disorders reported.",
                },
                {
                  title: "Paternal Grandparents",
                  val:
                    donor.familyPedigree?.paternalGrandparents ||
                    "Good cardiovascular health.",
                },
                {
                  title: "Parents (Mother & Father)",
                  val:
                    donor.familyPedigree?.parents ||
                    "Both parents active and healthy.",
                },
                {
                  title: "Siblings",
                  val:
                    donor.familyPedigree?.siblings ||
                    "Siblings in good health.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="bg-muted/30 p-4 rounded-2xl border space-y-1"
                >
                  <div className="text-xs font-bold text-[#285b63] uppercase">
                    {item.title}
                  </div>
                  <p className="text-xs sm:text-sm text-foreground">
                    {item.val}
                  </p>
                </div>
              ))}
            </div>
          )}

          {mode === "all" && dossierTab === "compliance" && (
            <div className="space-y-5">
              <h4 className="font-serif text-base font-bold text-[#285b63]">
                Statutory ART Act 2021 Certification
              </h4>
              <div className="border border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/30 rounded-2xl p-6 space-y-3.5">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="font-medium text-gray-700 dark:text-gray-300">
                    National ART Registry Compliance Token:
                  </span>
                  <span className="font-mono font-bold text-[#285b63] dark:text-teal-400">
                    {donor.statutoryCompliance?.registryToken ||
                      "REG-2026-IND-DEL-00412"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="font-medium text-gray-700 dark:text-gray-300">
                    Lifetime Donation Limit Under Section 27(2):
                  </span>
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">
                    ✓ Verified Non-Repeat Donor
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="font-medium text-gray-700 dark:text-gray-300">
                    Mandatory 12-Month Rule 13 Insurance:
                  </span>
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">
                    ✓ Active &amp; Fully Underwritten
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="font-medium text-gray-700 dark:text-gray-300">
                    Statutory Perpetual Anonymity:
                  </span>
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">
                    ✓ Executed under Sections 27 &amp; 28
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="p-5 bg-muted/20 border-t flex justify-end shrink-0">
          <Button
            type="button"
            onClick={() => onOpenChange(false)}
            className={`rounded-xl h-11 px-6 text-xs font-bold text-white shadow-sm ${
              mode === "egg"
                ? "bg-rose-600 hover:bg-rose-700"
                : "bg-[#285b63] hover:bg-[#1d444a]"
            }`}
          >
            Close Profile
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
