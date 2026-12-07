"use client";

import Link from "next/link";
import { ArrowRight, Shield } from "lucide-react";

export default function AdminSignupPage() {
  return (
    <main className="min-h-screen w-full flex items-center justify-center bg-gradient-to-b from-slate-50 via-white to-teal-50/30 dark:bg-slate-950 font-sans select-none p-4 sm:p-8 relative">
      <div className="w-full max-w-lg space-y-6 relative z-10 my-auto">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <img
              src="/logo.webp"
              alt="Mediyaz ART Bank"
              className="h-20 w-auto object-contain"
            />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Administrator Access
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Mediyaz ART Bank Clinical Operations Portal
            </p>
          </div>
        </div>

        {/* Notice Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-6 sm:p-8 rounded-3xl shadow-xl space-y-5 text-center">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-900 text-amber-600 dark:text-amber-400 mx-auto flex items-center justify-center">
            <Shield className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Invitation-Only Portal
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Public self-registration is disabled for clinical security and ART Act compliance. New team members must use the official invitation link sent by an Administrator or Operations Manager.
            </p>
          </div>
          <Link
            href="/login"
            className="inline-flex items-center justify-center gap-2 w-full rounded-xl font-bold text-xs min-h-[44px] h-[44px] bg-[#285b63] hover:bg-[#1d464d] text-white shadow-md transition-all"
          >
            <span>Go to Staff Sign In</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Security Notice */}
        <p className="text-center text-[11px] text-slate-600 dark:text-slate-400">
          Super Administrator authority is managed centrally and cannot be registered publicly.
        </p>
      </div>
    </main>
  );
}
