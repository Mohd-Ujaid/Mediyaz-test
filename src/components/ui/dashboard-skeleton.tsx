"use client";

import React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";

export function DashboardSkeleton() {
  return (
    <div className="space-y-6 pb-12" aria-busy="true" aria-label="Loading clinical dashboard">
      {/* Tier 1: Unified 4-Column Executive KPI Ledger Band */}
      <div className="rounded-2xl bg-border border border-border overflow-hidden">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-px">
          {[1, 2, 3].map((n) => (
            <div key={n} className="p-4 sm:p-5 bg-card space-y-4">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <Skeleton className="h-3.5 w-28" />
                  <Skeleton className="h-7 w-24 rounded-md" />
                  <Skeleton className="h-3 w-36" />
                </div>
                <Skeleton className="h-8 w-8 rounded-lg" />
              </div>
              <div className="space-y-2 pt-3 border-t border-border/70">
                <Skeleton className="h-1.5 w-full rounded-full" />
                <div className="flex items-center justify-between">
                  <Skeleton className="h-3 w-28" />
                  <Skeleton className="h-3 w-14" />
                </div>
              </div>
            </div>
          ))}
          <div className="flex flex-col gap-px bg-border">
            {[1, 2].map((n) => (
              <div key={n} className="p-4 sm:px-5 bg-card flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-8 w-8 rounded-lg" />
                  <div className="space-y-1.5">
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="h-5 w-20" />
                  </div>
                </div>
                <Skeleton className="h-4 w-4 rounded" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tier 2: Action Required (8 cols) + Clinical Operations Dock (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-8 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1.5">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-3 w-64" />
            </div>
            <Skeleton className="h-8 w-64 rounded-xl" />
          </div>
          <div className="divide-y divide-border">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="py-3 flex items-center justify-between gap-3">
                <div className="space-y-1.5">
                  <Skeleton className="h-3.5 w-44" />
                  <Skeleton className="h-3 w-32" />
                </div>
                <Skeleton className="h-5 w-20 rounded-full" />
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-4 p-5 space-y-3">
          <div className="space-y-1.5 pb-2 border-b border-border">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-3 w-52" />
          </div>
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="py-1.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Skeleton className="h-8 w-8 rounded-lg" />
                <div className="space-y-1">
                  <Skeleton className="h-3.5 w-28" />
                  <Skeleton className="h-2.5 w-36" />
                </div>
              </div>
              <Skeleton className="h-4 w-4 rounded" />
            </div>
          ))}
        </Card>
      </div>

      {/* Tier 3: Analytics Charts Row (8 + 4) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-8 p-5">
          <div className="flex items-center justify-between mb-5">
            <div className="space-y-1.5">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-3.5 w-72" />
            </div>
            <Skeleton className="h-8 w-52 rounded-xl" />
          </div>
          <div className="h-[265px] w-full flex items-end gap-3 pt-4 px-2">
            {[40, 65, 50, 80, 60, 90, 75, 95, 70, 85, 60, 100].map((heightPercent, idx) => (
              <div key={idx} className="flex-1 flex flex-col justify-end items-center gap-2 h-full">
                <Skeleton
                  className="w-full rounded-t-md opacity-70"
                  style={{ height: `${heightPercent}%` }}
                />
                <Skeleton className="h-2.5 w-6" />
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-4 p-5 flex flex-col justify-between">
          <div>
            <Skeleton className="h-5 w-44 mb-1.5" />
            <Skeleton className="h-3.5 w-56" />
          </div>
          <div className="my-6 flex items-center justify-center">
            <div className="w-36 h-36 rounded-full border-8 border-border flex items-center justify-center animate-pulse">
              <div className="flex flex-col items-center gap-1.5">
                <Skeleton className="h-5 w-10" />
                <Skeleton className="h-2.5 w-14" />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-border">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex justify-between items-center">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-3 w-6" />
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Tier 4: Clinical Intelligence Row (3 Charts) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-6">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="xl:col-span-4 p-5 space-y-4">
            <div className="flex items-start justify-between">
              <div className="space-y-1.5">
                <Skeleton className="h-5 w-44" />
                <Skeleton className="h-3 w-52" />
              </div>
              <Skeleton className="h-5 w-16 rounded-lg" />
            </div>
            <div className="h-[200px] flex flex-col justify-center gap-3">
              <Skeleton className="h-3.5 w-full rounded-full" />
              <Skeleton className="h-3.5 w-5/6 rounded-full" />
              <Skeleton className="h-3.5 w-4/6 rounded-full" />
              <Skeleton className="h-3.5 w-3/6 rounded-full" />
              <Skeleton className="h-3.5 w-2/5 rounded-full" />
            </div>
            <div className="pt-3 border-t border-border flex justify-between">
              <Skeleton className="h-3 w-32" />
              <Skeleton className="h-3 w-16" />
            </div>
          </Card>
        ))}
      </div>

      {/* Tier 5: Blood Group Census */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1.5">
            <Skeleton className="h-5 w-52" />
            <Skeleton className="h-3 w-64" />
          </div>
          <Skeleton className="h-8 w-36 rounded-xl" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-px bg-border rounded-xl border border-border overflow-hidden">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="p-3.5 bg-card flex flex-col items-center gap-2.5">
              <Skeleton className="h-5 w-10 rounded-md" />
              <Skeleton className="h-6 w-8" />
              <Skeleton className="h-1 w-full rounded-full" />
            </div>
          ))}
        </div>
      </Card>

      {/* Tier 6: Activity Feed & Partner Allocations (7 + 5) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7 p-5">
          <div className="flex items-center justify-between mb-4">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-7 w-40 rounded-lg" />
          </div>
          <div className="divide-y divide-border">
            {[1, 2, 3, 4, 5].map((item) => (
              <div key={item} className="py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Skeleton className="w-8 h-8 rounded-lg shrink-0" />
                  <div className="space-y-1.5">
                    <Skeleton className="h-3.5 w-44" />
                    <Skeleton className="h-3 w-60" />
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <Skeleton className="h-5 w-20 rounded-full" />
                  <Skeleton className="h-2.5 w-16" />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-5 p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-7 w-40 rounded-lg" />
          </div>
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="space-y-1.5">
                <div className="flex justify-between">
                  <Skeleton className="h-3.5 w-32" />
                  <Skeleton className="h-3.5 w-14" />
                </div>
                <Skeleton className="h-1.5 w-full rounded-full" />
              </div>
            ))}
          </div>
          <div className="pt-3 border-t border-border flex justify-between">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-3.5 w-20" />
          </div>
        </Card>
      </div>
    </div>
  );
}

export default DashboardSkeleton;
