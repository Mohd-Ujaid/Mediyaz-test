"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { signIn, signOut } from "@/lib/auth";
import {
  ShieldAlert,
  ShieldCheck,
  Loader2,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  KeyRound,
} from "lucide-react";

const adminLoginSchema = z.object({
  email: z.string().email({ message: "Please enter a valid administrator email" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
  rememberMe: z.boolean().optional(),
});

export default function AdminLoginPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<z.infer<typeof adminLoginSchema>>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: true,
    },
  });

  async function onSubmit(values: z.infer<typeof adminLoginSchema>) {
    setLoading(true);
    setError("");
    setSuccess(false);

    try {
      const result = await signIn.email({
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });

      if (result.error) {
        setError(result.error.message || "Invalid email or password.");
        setLoading(false);
        return;
      }

      const user = result.data?.user;
      if (user) {
        const role = (user as { role?: string }).role;

        if (role === "SUPER_ADMIN") {
          await signOut();
          setError(
            "Security Notice: Super Administrator credentials detected. Top-level authority must sign in through the Dedicated Super Admin Secure Console."
          );
          setLoading(false);
          return;
        }

        const allowedStaffRoles = [
          "ADMIN",
          "MANAGER",
          "EMPLOYEE",
          "DOCTOR",
          "STAFF",
          "RECEPTIONIST",
        ];

        if (role && allowedStaffRoles.includes(role)) {
          setSuccess(true);
          setTimeout(() => {
            window.location.replace("/dashboard");
          }, 600);
        } else {
          await signOut();
          setError("Access Denied: You do not have active staff privileges for this portal.");
          setLoading(false);
        }
      } else {
        setSuccess(true);
        setTimeout(() => {
          window.location.replace("/dashboard");
        }, 600);
      }
    } catch {
      setError("An unexpected network error occurred. Please verify your connection.");
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen w-full flex items-center justify-center bg-[#faf7f0] font-body p-4 sm:p-8 relative overflow-hidden">
      <div className="w-full max-w-md space-y-5 relative z-10 my-auto">
        <div className="bg-white border border-[#1d3840]/12 rounded-2xl overflow-hidden shadow-[0_18px_45px_-20px_rgba(22,45,52,0.16)]">
          {/* Calm Clinical Header */}
          <div className="bg-[#edf5f2] border-b border-[#285b63]/15 px-6 sm:px-8 py-7 text-center space-y-3">
            <div className="flex justify-center">
              <img
                src="/logo.webp"
                alt="Mediyaz ART Bank"
                className="h-16 sm:h-20 w-auto object-contain"
              />
            </div>

            <div>
              <h1 className="font-editorial text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#162d34]">
                Operations Portal Sign In
              </h1>
              <p className="text-xs sm:text-sm text-[#41595f] mt-1.5">
                Administrator, Manager &amp; Clinical Staff Authentication
              </p>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-5">
            {error && (
              <div
                role="alert"
                className="p-3.5 text-xs sm:text-sm font-medium text-[#162d34] bg-[#c53b2c]/8 border border-[#c53b2c]/25 rounded-xl flex items-start gap-2.5"
              >
                <ShieldAlert className="w-4 h-4 shrink-0 text-[#c53b2c] mt-0.5" aria-hidden="true" />
                <span className="flex-1 leading-relaxed">{error}</span>
              </div>
            )}

            <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-4">
              {/* Email Input */}
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-login-email"
                  className="block text-xs font-semibold text-[#162d34]"
                >
                  Administrative Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#536c72]">
                    <Mail className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <Input
                    id="admin-login-email"
                    placeholder="admin@mediyazartbank.com"
                    type="email"
                    autoComplete="email"
                    aria-invalid={Boolean(form.formState.errors.email)}
                    {...form.register("email")}
                    className="pl-10 min-h-[46px]"
                    disabled={loading || success}
                  />
                </div>
                {form.formState.errors.email && (
                  <p role="alert" className="text-xs font-medium text-[#c53b2c] pt-0.5">
                    {form.formState.errors.email.message}
                  </p>
                )}
              </div>

              {/* Password Input */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="admin-login-password"
                    className="block text-xs font-semibold text-[#162d34]"
                  >
                    Security Password
                  </label>
                  <Link
                    href="/forgot-password"
                    className="focus-ring text-xs font-semibold text-[#285b63] hover:text-[#c53b2c] hover:underline transition-colors rounded-sm px-1 py-1"
                  >
                    Forgot Password?
                  </Link>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#536c72]">
                    <Lock className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <Input
                    id="admin-login-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    aria-invalid={Boolean(form.formState.errors.password)}
                    {...form.register("password")}
                    className="pl-10 pr-12 min-h-[46px]"
                    disabled={loading || success}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="focus-ring absolute inset-y-0 right-0 min-w-[44px] min-h-[44px] flex items-center justify-center text-[#536c72] hover:text-[#162d34] cursor-pointer rounded-r-xl transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {form.formState.errors.password && (
                  <p role="alert" className="text-xs font-medium text-[#c53b2c] pt-0.5">
                    {form.formState.errors.password.message}
                  </p>
                )}
              </div>

              {/* Remember Session */}
              <div className="flex items-center justify-between pt-0.5">
                <label className="flex items-center gap-2.5 cursor-pointer text-xs font-medium text-[#41595f] select-none min-h-[40px] py-1">
                  <input
                    type="checkbox"
                    {...form.register("rememberMe")}
                    className="w-4 h-4 rounded border-[#1d3840]/30 accent-[#285b63]"
                  />
                  <span>Keep session signed in</span>
                </label>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                size="lg"
                variant={success ? "default" : "default"}
                className={`w-full min-h-[48px] text-sm mt-1 ${
                  success ? "bg-[#285b63] hover:bg-[#285b63]" : ""
                }`}
                disabled={loading || success}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Authenticating Credentials…</span>
                  </>
                ) : success ? (
                  <>
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                    <span>Access Granted</span>
                  </>
                ) : (
                  <>
                    <span>Sign In to Operations Portal</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </>
                )}
              </Button>

              <div className="pt-4 text-center border-t border-[#1d3840]/10">
                <p className="text-xs text-[#536c72]">
                  Need an Administrator or Staff account?{" "}
                  <Link
                    href="/signup"
                    className="focus-ring font-semibold text-[#285b63] hover:text-[#c53b2c] hover:underline inline-flex items-center px-1 py-1 rounded-sm"
                  >
                    Sign Up
                  </Link>
                </p>
              </div>
            </form>
          </div>
        </div>

        <div className="text-center">
          <Link
            href="/secure/login"
            className="focus-ring inline-flex items-center justify-center gap-2 text-xs font-semibold text-[#41595f] hover:text-[#162d34] transition-colors min-h-[44px] py-2 px-4 rounded-xl hover:bg-[#edf5f2]"
          >
            <KeyRound className="w-4 h-4 text-[#285b63]" aria-hidden="true" />
            <span>Dedicated Super Admin Secure Console</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
