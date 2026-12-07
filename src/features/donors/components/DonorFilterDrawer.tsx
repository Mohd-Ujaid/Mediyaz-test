"use client";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import {
  Activity,
  MapPin,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  User,
  X,
} from "lucide-react";
import { INDIAN_STATES, getCitiesForState } from "@/config/indiaLocations";
import {
  AGE_OPTIONS_EGG,
  AGE_OPTIONS_SPERM,
  BLOOD_GROUPS,
  DonorDirectoryMode,
  EDUCATION_LEVELS,
  HEIGHT_OPTIONS_FEMALE,
  HEIGHT_OPTIONS_MALE,
  SKIN_TONES,
} from "../constants";

interface DonorFilterDrawerProps {
  mode: Exclude<DonorDirectoryMode, "all">;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeFilterCount: number;
  donorsCount: number;
  stateFilter: string;
  onStateChange: (val: string) => void;
  cityFilter: string;
  onCityChange: (val: string) => void;
  skinFilter: string;
  onSkinChange: (val: string) => void;
  heightFilter: string;
  onHeightChange: (val: string) => void;
  bloodFilter: string;
  onBloodChange: (val: string) => void;
  ageFilter: string;
  onAgeChange: (val: string) => void;
  availabilityFilter: string;
  onAvailabilityChange: (val: string) => void;
  educationFilter: string;
  onEducationChange: (val: string) => void;
  onResetFilters: () => void;
}

export function DonorFilterDrawer({
  mode,
  open,
  onOpenChange,
  activeFilterCount,
  donorsCount,
  stateFilter,
  onStateChange,
  cityFilter,
  onCityChange,
  skinFilter,
  onSkinChange,
  heightFilter,
  onHeightChange,
  bloodFilter,
  onBloodChange,
  ageFilter,
  onAgeChange,
  availabilityFilter,
  onAvailabilityChange,
  educationFilter,
  onEducationChange,
  onResetFilters,
}: DonorFilterDrawerProps) {
  const isEgg = mode === "egg";
  const heightOptions = isEgg ? HEIGHT_OPTIONS_FEMALE : HEIGHT_OPTIONS_MALE;
  const ageOptions = isEgg ? AGE_OPTIONS_EGG : AGE_OPTIONS_SPERM;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="w-full sm:max-w-md p-0 flex flex-col gap-0 z-[100] h-full bg-background border-l shadow-2xl overflow-hidden"
      >
        <div className="p-5 border-b flex items-center justify-between bg-muted/20 shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <SlidersHorizontal
                className={`h-4 w-4 ${isEgg ? "text-rose-600" : "text-[#285b63]"}`}
              />
              <SheetTitle className="font-bold text-base text-foreground">
                {isEgg ? "Filter Egg Donors" : "Filter Sperm Donors"}
              </SheetTitle>
              {activeFilterCount > 0 && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold text-white ${
                    isEgg ? "bg-rose-600" : "bg-[#285b63]"
                  }`}
                >
                  {activeFilterCount} Active
                </span>
              )}
            </div>
            <SheetDescription className="text-xs text-muted-foreground mt-1">
              Select geographic, phenotype &amp; clinical criteria
            </SheetDescription>
          </div>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="p-2 rounded-xl hover:bg-muted text-muted-foreground hover:text-foreground transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6 text-xs">
          {/* 1. LOCATION */}
          <div className="space-y-3">
            <div
              className={`flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${
                isEgg ? "text-rose-600" : "text-[#285b63]"
              }`}
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>Location (State &amp; City)</span>
            </div>

            <div>
              <label className="text-xs font-semibold text-foreground block mb-1.5">
                State
              </label>
              <select
                value={stateFilter}
                onChange={(e) => onStateChange(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-input bg-background text-xs font-medium text-foreground cursor-pointer focus:outline-hidden"
              >
                <option value="all">All States across India</option>
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-foreground block mb-1.5">
                City {stateFilter !== "all" && `(${stateFilter})`}
              </label>
              <select
                value={cityFilter}
                onChange={(e) => onCityChange(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-input bg-background text-xs font-medium text-foreground cursor-pointer focus:outline-hidden"
              >
                <option value="all">
                  {stateFilter === "all"
                    ? "All Major Cities"
                    : `All Cities in ${stateFilter}`}
                </option>
                {getCitiesForState(stateFilter).map((ct) => (
                  <option key={ct} value={ct}>
                    {ct}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="border-t border-border/40" />

          {/* 2. PHENOTYPIC TRAITS */}
          <div className="space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              <User className="h-3.5 w-3.5" />
              <span>Phenotypic Traits</span>
            </div>

            <div>
              <label className="text-xs font-semibold text-foreground block mb-1.5">
                Skin Tone / Complexion
              </label>
              <select
                value={skinFilter}
                onChange={(e) => onSkinChange(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-input bg-background text-xs font-medium text-foreground cursor-pointer focus:outline-hidden"
              >
                <option value="all">All Skin Tones</option>
                {SKIN_TONES.map((tone) => (
                  <option key={tone} value={tone}>
                    {tone}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-foreground block mb-1.5">
                Height Range
              </label>
              <select
                value={heightFilter}
                onChange={(e) => onHeightChange(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-input bg-background text-xs font-medium text-foreground cursor-pointer focus:outline-hidden"
              >
                {heightOptions.map((h) => (
                  <option key={h.value} value={h.value}>
                    {h.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="border-t border-border/40" />

          {/* 3. MEDICAL & COMPATIBILITY */}
          <div className="space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              <Activity className="h-3.5 w-3.5" />
              <span>Medical &amp; Compatibility</span>
            </div>

            <div>
              <label className="text-xs font-semibold text-foreground block mb-1.5">
                Blood Group
              </label>
              <select
                value={bloodFilter}
                onChange={(e) => onBloodChange(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-input bg-background text-xs font-medium text-foreground cursor-pointer focus:outline-hidden"
              >
                <option value="all">All Blood Groups</option>
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-foreground block mb-1.5">
                Donor Age Range
              </label>
              <select
                value={ageFilter}
                onChange={(e) => onAgeChange(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-input bg-background text-xs font-medium text-foreground cursor-pointer focus:outline-hidden"
              >
                {ageOptions.map((a) => (
                  <option key={a.value} value={a.value}>
                    {a.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="border-t border-border/40" />

          {/* 4. STATUS & EDUCATION */}
          <div className="space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Status &amp; Education</span>
            </div>

            <div>
              <label className="text-xs font-semibold text-foreground block mb-1.5">
                Availability Status
              </label>
              <select
                value={availabilityFilter}
                onChange={(e) => onAvailabilityChange(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-input bg-background text-xs font-medium text-foreground cursor-pointer focus:outline-hidden"
              >
                <option value="all">All Statuses</option>
                <option value="available">Available Immediately</option>
                <option value="quarantine">Cryo Quarantine</option>
                <option value="allocated">Allocated / Sold</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-foreground block mb-1.5">
                Education Level
              </label>
              <select
                value={educationFilter}
                onChange={(e) => onEducationChange(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-input bg-background text-xs font-medium text-foreground cursor-pointer focus:outline-hidden"
              >
                <option value="all">All Education Levels</option>
                {EDUCATION_LEVELS.map((ed) => (
                  <option key={ed.value} value={ed.value}>
                    {ed.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="p-4 border-t bg-muted/20 flex items-center gap-3 shrink-0">
          <Button
            type="button"
            variant="outline"
            onClick={onResetFilters}
            className="flex-1 h-11 rounded-xl text-xs font-semibold gap-1.5 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset All
          </Button>
          <Button
            type="button"
            onClick={() => onOpenChange(false)}
            className={`flex-1 h-11 rounded-xl text-xs font-bold text-white gap-1.5 cursor-pointer shadow-md ${
              isEgg
                ? "bg-rose-600 hover:bg-rose-700"
                : "bg-[#285b63] hover:bg-[#1d444a]"
            }`}
          >
            Show {donorsCount} Donors
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
