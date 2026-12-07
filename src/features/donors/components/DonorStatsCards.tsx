"use client";

import { Card } from "@/components/ui/card";
import {
  CheckCircle2,
  Clock,
  Dna,
  Heart,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { DonorDirectoryMode } from "../constants";

interface DonorStatsCardsProps {
  mode: DonorDirectoryMode;
  stats: {
    total: number;
    egg: number;
    sperm: number;
    available: number;
    quarantine: number;
    allocated: number;
  };
}

export function DonorStatsCards({ mode, stats }: DonorStatsCardsProps) {
  if (mode === "all") {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <Card className="p-5 rounded-2xl border bg-card/70 backdrop-blur-xs shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Total Donors
            </span>
            <span className="p-2.5 rounded-xl bg-primary/10 text-primary">
              <Layers className="h-4 w-4" />
            </span>
          </div>
          <div className="text-3xl font-bold mt-3 text-foreground">
            {stats.total}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Total profiles stored in MongoDB
          </p>
        </Card>

        <Card className="p-5 rounded-2xl border bg-card/70 backdrop-blur-xs shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-rose-600 dark:text-rose-400 uppercase tracking-wider">
              Egg Donors (Oocytes)
            </span>
            <span className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600">
              <Heart className="h-4 w-4" />
            </span>
          </div>
          <div className="text-3xl font-bold text-rose-600 dark:text-rose-400 mt-3">
            {stats.egg}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Female vitrified oocyte donors
          </p>
        </Card>

        <Card className="p-5 rounded-2xl border bg-card/70 backdrop-blur-xs shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#285b63] dark:text-teal-400 uppercase tracking-wider">
              Sperm Donors (Semen)
            </span>
            <span className="p-2.5 rounded-xl bg-teal-50 dark:bg-teal-950/40 text-[#285b63] dark:text-teal-400">
              <Dna className="h-4 w-4" />
            </span>
          </div>
          <div className="text-3xl font-bold text-[#285b63] dark:text-teal-400 mt-3">
            {stats.sperm}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Male cryo-quarantined donors
          </p>
        </Card>

        <Card className="p-5 rounded-2xl border bg-card/70 backdrop-blur-xs shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              Ready / Available
            </span>
            <span className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <div className="text-3xl font-bold text-emerald-600 dark:text-emerald-400 mt-3">
            {stats.available}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Immediately matching for cycles
          </p>
        </Card>
      </div>
    );
  }

  const isEgg = mode === "egg";

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
      <Card className="p-5 rounded-2xl border bg-card/70 backdrop-blur-xs shadow-xs hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between">
          <span
            className={`text-xs font-semibold uppercase tracking-wider ${
              isEgg
                ? "text-rose-600 dark:text-rose-400"
                : "text-[#285b63] dark:text-teal-400"
            }`}
          >
            {isEgg ? "Total Egg Donors" : "Total Sperm Donors"}
          </span>
          <span
            className={`p-2.5 rounded-xl ${
              isEgg
                ? "bg-rose-50 dark:bg-rose-950/40 text-rose-600"
                : "bg-teal-50 dark:bg-teal-950/40 text-[#285b63] dark:text-teal-400"
            }`}
          >
            <Layers className="h-4 w-4" />
          </span>
        </div>
        <div className="text-3xl font-bold mt-3 text-foreground">
          {stats.total}
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          {isEgg
            ? "Verified oocyte profiles in DB"
            : "Verified semen profiles in DB"}
        </p>
      </Card>

      <Card className="p-5 rounded-2xl border bg-card/70 backdrop-blur-xs shadow-xs hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
            Available / Ready
          </span>
          <span className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600">
            <CheckCircle2 className="h-4 w-4" />
          </span>
        </div>
        <div className="text-3xl font-bold text-emerald-600 dark:text-emerald-400 mt-3">
          {stats.available}
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          {isEgg
            ? "Ready for vitrified cycle match"
            : "Cryopreserved vials for IUI/ICSI"}
        </p>
      </Card>

      <Card className="p-5 rounded-2xl border bg-card/70 backdrop-blur-xs shadow-xs hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
            Cryo Quarantine
          </span>
          <span className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600">
            <Clock className="h-4 w-4" />
          </span>
        </div>
        <div className="text-3xl font-bold text-amber-600 dark:text-amber-400 mt-3">
          {stats.quarantine}
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          {isEgg
            ? "In serology window testing"
            : "Mandatory 6-month quarantine"}
        </p>
      </Card>

      <Card className="p-5 rounded-2xl border bg-card/70 backdrop-blur-xs shadow-xs hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-purple-600 dark:text-purple-400 uppercase tracking-wider">
            Allocated / Sold
          </span>
          <span className="p-2.5 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-600">
            <ShieldCheck className="h-4 w-4" />
          </span>
        </div>
        <div className="text-3xl font-bold text-purple-600 dark:text-purple-400 mt-3">
          {stats.allocated}
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          {isEgg
            ? "Matched with intending parents"
            : "Allocated to clinical ART cycle"}
        </p>
      </Card>
    </div>
  );
}
