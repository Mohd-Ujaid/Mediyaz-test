"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  MapPin,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  AGE_OPTIONS_EGG,
  AGE_OPTIONS_SPERM,
  BLOOD_GROUPS,
  DonorDirectoryMode,
  HEIGHT_OPTIONS_FEMALE,
  HEIGHT_OPTIONS_MALE,
} from "../constants";

interface DonorFiltersBarProps {
  mode: DonorDirectoryMode;
  loading: boolean;
  search: string;
  setSearch: (v: string) => void;
  gameteFilter: "all" | "egg" | "sperm";
  setGameteFilter: (v: "all" | "egg" | "sperm") => void;
  stateFilter: string;
  setStateFilter: (v: string) => void;
  cityFilter: string;
  setCityFilter: (v: string) => void;
  skinFilter: string;
  setSkinFilter: (v: string) => void;
  bloodFilter: string;
  setBloodFilter: (v: string) => void;
  heightFilter: string;
  setHeightFilter: (v: string) => void;
  ageFilter: string;
  setAgeFilter: (v: string) => void;
  availabilityFilter: string;
  setAvailabilityFilter: (v: string) => void;
  activeFilterCount: number;
  onRefresh: () => void;
  onOpenFilterDrawer: () => void;
  onResetFilters: () => void;
  onSearchSubmit: (e: React.FormEvent) => void;
}

export function DonorFiltersBar({
  mode,
  loading,
  search,
  setSearch,
  gameteFilter,
  setGameteFilter,
  stateFilter,
  setStateFilter,
  cityFilter,
  setCityFilter,
  skinFilter,
  setSkinFilter,
  bloodFilter,
  setBloodFilter,
  heightFilter,
  setHeightFilter,
  ageFilter,
  setAgeFilter,
  availabilityFilter,
  setAvailabilityFilter,
  activeFilterCount,
  onRefresh,
  onOpenFilterDrawer,
  onResetFilters,
  onSearchSubmit,
}: DonorFiltersBarProps) {
  if (mode === "all") {
    return (
      <Card className="p-4 sm:p-5 rounded-2xl border shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-muted/60 rounded-xl w-full sm:w-fit shrink-0">
            <button
              type="button"
              onClick={() => setGameteFilter("all")}
              className={`min-h-[44px] sm:min-h-[36px] px-4 py-2 rounded-lg text-xs font-bold transition inline-flex items-center justify-center ${
                gameteFilter === "all"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              All Types
            </button>
            <button
              type="button"
              onClick={() => setGameteFilter("egg")}
              className={`min-h-[44px] sm:min-h-[36px] px-4 py-2 rounded-lg text-xs font-bold transition inline-flex items-center justify-center gap-2 ${
                gameteFilter === "egg"
                  ? "bg-rose-500 text-white shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-rose-200 shrink-0" />
              Egg Donors
            </button>
            <button
              type="button"
              onClick={() => setGameteFilter("sperm")}
              className={`min-h-[44px] sm:min-h-[36px] px-4 py-2 rounded-lg text-xs font-bold transition inline-flex items-center justify-center gap-2 ${
                gameteFilter === "sperm"
                  ? "bg-[#285b63] text-white shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-teal-200 shrink-0" />
              Sperm Donors
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            <form onSubmit={onSearchSubmit} className="relative w-full sm:flex-1 sm:w-72">
              <Input
                placeholder="Search code, profession, heritage..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-4 min-h-[44px] h-[44px] py-2 text-xs rounded-xl bg-background"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </form>

            <select
              value={bloodFilter}
              onChange={(e) => setBloodFilter(e.target.value)}
              className="min-h-[44px] h-[44px] px-3.5 py-2 rounded-xl border border-input bg-background text-xs font-medium text-foreground cursor-pointer focus:outline-hidden flex-1 sm:flex-initial"
            >
              <option value="all">All Blood Groups</option>
              {BLOOD_GROUPS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>

            <select
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
              className="min-h-[44px] h-[44px] px-3.5 py-2 rounded-xl border border-input bg-background text-xs font-medium text-foreground cursor-pointer focus:outline-hidden flex-1 sm:flex-initial"
            >
              <option value="all">All Availability</option>
              <option value="available">Available</option>
              <option value="quarantine">Quarantined</option>
              <option value="allocated">Allocated</option>
            </select>

            {(search ||
              bloodFilter !== "all" ||
              availabilityFilter !== "all" ||
              gameteFilter !== "all") && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onResetFilters}
                className="min-h-[44px] h-[44px] px-3 text-xs font-semibold text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl"
              >
                Reset Filters
              </Button>
            )}
          </div>
        </div>
      </Card>
    );
  }

  const isEgg = mode === "egg";
  const heightOptions = isEgg ? HEIGHT_OPTIONS_FEMALE : HEIGHT_OPTIONS_MALE;
  const ageOptions = isEgg ? AGE_OPTIONS_EGG : AGE_OPTIONS_SPERM;

  return (
    <Card className="p-4 sm:p-5 rounded-2xl border shadow-xs space-y-3">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <form
          onSubmit={onSearchSubmit}
          className="relative w-full sm:w-80 md:w-96"
        >
          <Input
            placeholder="Search code, state, city, profession, heritage..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 h-11 text-xs rounded-xl bg-background"
          />
          <Search className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
        </form>

        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
          <Button
            variant="outline"
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="h-11 px-3.5 rounded-xl text-xs gap-1.5"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            />
            <span className="hidden sm:inline">Refresh</span>
          </Button>

          <Button
            type="button"
            onClick={onOpenFilterDrawer}
            className={`h-11 px-4 rounded-xl text-xs font-bold gap-2 cursor-pointer shadow-xs transition-all ${
              activeFilterCount > 0
                ? isEgg
                  ? "bg-rose-600 hover:bg-rose-700 text-white"
                  : "bg-[#285b63] hover:bg-[#1f474d] text-white"
                : "bg-muted hover:bg-muted/80 text-foreground border"
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span
                className={`ml-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-white ${
                  isEgg ? "text-rose-600" : "text-[#285b63]"
                }`}
              >
                {activeFilterCount}
              </span>
            )}
          </Button>

          {activeFilterCount > 0 && (
            <Button
              variant="ghost"
              type="button"
              onClick={onResetFilters}
              className="h-11 px-3 rounded-xl text-xs text-muted-foreground hover:text-rose-600 gap-1"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Reset</span>
            </Button>
          )}
        </div>
      </div>

      {activeFilterCount > 0 && (
        <div className="flex items-center gap-2 flex-wrap pt-3 border-t border-border/40 text-xs">
          <span className="text-muted-foreground font-semibold text-[11px] uppercase tracking-wider">
            Active:
          </span>
          {stateFilter !== "all" && (
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-medium ${
                isEgg
                  ? "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border-rose-200/60"
                  : "bg-teal-50 text-[#285b63] dark:bg-teal-950/40 dark:text-teal-300 border-teal-200/60"
              }`}
            >
              <MapPin className="h-3 w-3" /> State: {stateFilter}
              <button
                type="button"
                onClick={() => {
                  setStateFilter("all");
                  setCityFilter("all");
                }}
                className="hover:text-rose-600"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
          {cityFilter !== "all" && (
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-medium ${
                isEgg
                  ? "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border-rose-200/60"
                  : "bg-teal-50 text-[#285b63] dark:bg-teal-950/40 dark:text-teal-300 border-teal-200/60"
              }`}
            >
              <MapPin className="h-3 w-3" /> City: {cityFilter}
              <button
                type="button"
                onClick={() => setCityFilter("all")}
                className="hover:text-rose-600"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
          {skinFilter !== "all" && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-muted border font-medium">
              Skin: {skinFilter}
              <button
                type="button"
                onClick={() => setSkinFilter("all")}
                className="hover:text-rose-600"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
          {bloodFilter !== "all" && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-muted border font-medium">
              Blood: {bloodFilter}
              <button
                type="button"
                onClick={() => setBloodFilter("all")}
                className="hover:text-rose-600"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
          {heightFilter !== "all" && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-muted border font-medium">
              Height:{" "}
              {heightOptions.find((h) => h.value === heightFilter)?.label ||
                heightFilter}
              <button
                type="button"
                onClick={() => setHeightFilter("all")}
                className="hover:text-rose-600"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
          {ageFilter !== "all" && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-muted border font-medium">
              Age:{" "}
              {ageOptions.find((a) => a.value === ageFilter)?.label ||
                ageFilter}
              <button
                type="button"
                onClick={() => setAgeFilter("all")}
                className="hover:text-rose-600"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
          {availabilityFilter !== "all" && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-muted border font-medium">
              Status: {availabilityFilter}
              <button
                type="button"
                onClick={() => setAvailabilityFilter("all")}
                className="hover:text-rose-600"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
          <button
            type="button"
            onClick={onResetFilters}
            className="text-[11px] text-rose-600 hover:underline font-semibold ml-auto"
          >
            Clear all
          </button>
        </div>
      )}
    </Card>
  );
}
