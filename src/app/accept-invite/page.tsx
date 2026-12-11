"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { signIn } from "@/lib/auth";
import {
  ShieldCheck,
  ShieldAlert,
  Loader2,
  Lock,
  User as UserIcon,
  Phone,
  Mail,
  CheckCircle2,
  ArrowRight,
  Eye,
  EyeOff,
} from "lucide-react";
import { toast } from "sonner";

function AcceptInviteContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [validating, setValidating] = useState(true);
  const [inviteData, setInviteData] = useState<any>(null);
  const [validationError, setValidationError] = useState("");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    async function validateToken() {
      if (!token) {
        setValidationError("Invitation token is missing. Please check your invitation email link.");
        setValidating(false);
        return;
      }

      try {
        const res = await fetch(`/api/invitations/validate?token=${encodeURIComponent(token)}`);
        const data = await res.json();

        if (!data.success) {
          setValidationError(data.error || "Invalid or expired invitation.");
        } else {
          setInviteData(data.invitation);
        }
      } catch {
        setValidationError("Failed to connect to the server. Please verify your connection.");
      } finally {
        setValidating(false);
      }
    }

    validateToken();
  }, [token]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError("");

    if (!name.trim()) {
      setSubmitError("Please enter your full name.");
      return;
    }

    if (password.length < 8) {
      setSubmitError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setSubmitError("Passwords do not match.");
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/api/invitations/accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          name: name.trim(),
          phone: phone.trim(),
          password,
        }),
      });

      const data = await res.json();
      if (!data.success) {
        setSubmitError(data.error || "Failed to set up account.");
        setSubmitting(false);
        return;
      }

      // Automatically sign in the user
      await signIn.email({
        email: inviteData.email,
        password,
      });

      toast.success("Account created successfully! Redirecting to dashboard...");
      setTimeout(() => {
        window.location.replace("/dashboard");
      }, 600);
    } catch {
      setSubmitError("An error occurred during account creation. Please try again.");
      setSubmitting(false);
    }
  }

  if (validating) {
    return (
      <main className="min-h-screen w-full flex items-center justify-center p-4">
        <div className="text-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#285b63] mx-auto" />
          <p className="text-xs text-[#536c72] font-medium">Validating invitation credentials...</p>
        </div>
      </main>
    );
  }

  if (validationError) {
    return (
      <main className="min-h-screen w-full flex items-center justify-center bg-[#faf7f0] dark:bg-slate-950 p-4">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-[#1d3840]/12 dark:border-slate-800 rounded-3xl p-8 shadow-xl text-center space-y-4">
          <div className="flex justify-center">
            <img src="/logo.webp" alt="Mediyaz ART Bank" className="h-16 w-auto object-contain" />
          </div>
          <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 border border-rose-200 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h1 className="font-editorial text-2xl font-semibold text-[#162d34] dark:text-white">Invitation Unavailable</h1>
          <p className="text-xs text-[#41595f] dark:text-slate-300 leading-relaxed">
            {validationError}
          </p>
          <div className="pt-2">
            <Link
              href="/login"
              className="w-full min-h-[44px] h-[44px] inline-flex items-center justify-center rounded-xl text-xs font-bold bg-[#285b63] hover:bg-[#1d464d] text-white shadow-sm transition-colors"
            >
              Go to Portal Login
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen w-full flex items-center justify-center bg-[#faf7f0] dark:bg-slate-950 font-sans p-4 sm:p-8">
      <div className="w-full max-w-lg space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center pb-1">
            <img src="/logo.webp" alt="Mediyaz ART Bank" className="h-20 w-auto object-contain" />
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#edf5f2] text-[#285b63] border border-[#285b63]/20 text-xs font-bold tracking-wide">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Authorized Staff Invitation</span>
          </div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#162d34] dark:text-white">
            Accept Staff Invitation
          </h1>
          <p className="text-xs text-[#536c72]">
            Set up your credentials to join the Mediyaz ART Bank operations portal
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-[#1d3840]/12 dark:border-slate-800 p-6 sm:p-8 rounded-3xl shadow-xl space-y-5">
          {/* Invite Summary Badge */}
          <div className="p-4 bg-[#faf7f0]/70 dark:bg-slate-950 rounded-2xl border border-[#1d3840]/12 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-[#536c72] font-medium">Assigned Role:</span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#285b63] text-white">
                {inviteData?.roleDisplayName || inviteData?.role}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#536c72]">Email:</span>
              <span className="font-mono font-bold text-[#162d34] dark:text-white">
                {inviteData?.email}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#536c72]">Invited By:</span>
              <span className="font-medium text-[#1d3840] dark:text-slate-300">
                {inviteData?.invitedByName}
              </span>
            </div>
          </div>

          {submitError && (
            <div className="p-3.5 text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 rounded-2xl flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
              <span className="flex-1 leading-relaxed">{submitError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="invite-name" className="text-xs font-bold text-[#1d3840] dark:text-slate-300">
                Full Legal Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#536c72]">
                  <UserIcon className="w-4 h-4" aria-hidden="true" />
                </div>
                <Input
                  id="invite-name"
                  type="text"
                  placeholder="e.g. Dr. Ayesha Khan"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="pl-10 rounded-xl min-h-[44px] h-[44px] text-xs"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="invite-phone" className="text-xs font-bold text-[#1d3840] dark:text-slate-300">
                Phone Number (Optional)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#536c72]">
                  <Phone className="w-4 h-4" aria-hidden="true" />
                </div>
                <Input
                  id="invite-phone"
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="pl-10 rounded-xl min-h-[44px] h-[44px] text-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="invite-password" className="text-xs font-bold text-[#1d3840] dark:text-slate-300">
                Create Security Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#536c72]">
                  <Lock className="w-4 h-4" aria-hidden="true" />
                </div>
                <Input
                  id="invite-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Minimum 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-12 rounded-xl min-h-[44px] h-[44px] text-xs"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 min-w-[44px] min-h-[44px] flex items-center justify-center text-[#536c72] hover:text-[#41595f] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] text-[#536c72]">Must be at least 8 characters.</p>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="invite-confirm-password" className="text-xs font-bold text-[#1d3840] dark:text-slate-300">
                Confirm Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#536c72]">
                  <Lock className="w-4 h-4" aria-hidden="true" />
                </div>
                <Input
                  id="invite-confirm-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="pl-10 rounded-xl min-h-[44px] h-[44px] text-xs"
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl font-bold text-xs min-h-[44px] h-[44px] flex items-center justify-center gap-2 bg-[#285b63] hover:bg-[#1d464d] text-white shadow-md cursor-pointer mt-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Complete Setup & Activate Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </form>
        </div>
      </div>
    </main>
  );
}

export default function AcceptInvitePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#285b63]" />
        </div>
      }
    >
      <AcceptInviteContent />
    </Suspense>
  );
}
