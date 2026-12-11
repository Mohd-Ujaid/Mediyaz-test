"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, LayoutDashboard, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AdminSectionError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[Admin Boundary Error]:", error?.digest || "unexpected-error");
  }, [error]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-[#1d3840]/12 dark:border-slate-800 rounded-2xl shadow-sm p-8 text-center space-y-5">
        <div className="mx-auto w-16 h-16 bg-rose-50 dark:bg-rose-950/40 rounded-2xl flex items-center justify-center border border-rose-200 dark:border-rose-900">
          <AlertTriangle className="w-8 h-8 text-rose-600 dark:text-rose-400" />
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-bold text-[#162d34] dark:text-slate-100 tracking-tight">
            Unable to load this section
          </h2>
          <p className="text-xs sm:text-sm text-[#536c72] dark:text-[#536c72] leading-relaxed">
            An unexpected error interrupted rendering for this admin view. Your navigation and session remain intact.
          </p>
        </div>

        {error?.digest && (
          <div className="bg-[#faf7f0]/70 dark:bg-slate-800/60 px-3 py-2 rounded-lg border border-[#1d3840]/12 dark:border-slate-800 text-[11px] font-mono text-[#536c72]">
            Reference ID: {error.digest}
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
          <Button onClick={() => reset()} variant="outline" className="w-full sm:w-auto rounded-xl text-xs h-9 gap-1.5">
            <RefreshCcw className="w-3.5 h-3.5" />
            Try Again
          </Button>
          <Link href="/dashboard" className="w-full sm:w-auto">
            <Button className="w-full rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs h-9 gap-1.5">
              <LayoutDashboard className="w-3.5 h-3.5" />
              Go to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
