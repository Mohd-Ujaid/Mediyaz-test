"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar, CheckCircle2, Clock, CreditCard, FileText, User } from "lucide-react";
import { getDonorDealInfo } from "../utils";

interface EggPaymentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  paymentReg: any | null;
  paymentForm: {
    status: "PAID" | "PENDING";
    paidDate: string;
    paidBy: string;
    paymentReference: string;
  };
  setPaymentForm: React.Dispatch<
    React.SetStateAction<{
      status: "PAID" | "PENDING";
      paidDate: string;
      paidBy: string;
      paymentReference: string;
    }>
  >;
  savingPayment: boolean;
  onSave: () => void;
}

export default function EggPaymentModal({
  open,
  onOpenChange,
  paymentReg,
  paymentForm,
  setPaymentForm,
  savingPayment,
  onSave,
}: EggPaymentModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl p-5">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-sm font-bold text-[#162d34] dark:text-white">
            <CreditCard className="w-4 h-4 text-emerald-600" /> Donor Compensation Payout
          </DialogTitle>
          <DialogDescription className="text-xs text-[#536c72]">
            Donor:{" "}
            <span className="font-semibold text-[#1d3840] dark:text-slate-300">
              {paymentReg?.personalInfo?.fullName}
            </span>
            {paymentReg?.donorId ? ` • Donor ID: ${paymentReg.donorId}` : ""} • Payout Amount:{" "}
            <span className="font-bold text-emerald-600 font-mono">
              ₹{paymentReg ? getDonorDealInfo(paymentReg).amount.toLocaleString() : 0}
            </span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3.5 py-2">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#1d3840] dark:text-slate-300">
              Payment Status:
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPaymentForm((prev) => ({ ...prev, status: "PAID" }))}
                className={`p-2.5 rounded-xl border text-left text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                  paymentForm.status === "PAID"
                    ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 ring-2 ring-emerald-400"
                    : "border-[#1d3840]/12 dark:border-slate-800 text-[#41595f] hover:bg-[#faf7f0]/70"
                }`}
              >
                <span>✓ Paid to Donor</span>
                {paymentForm.status === "PAID" && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setPaymentForm((prev) => ({ ...prev, status: "PENDING" }))}
                className={`p-2.5 rounded-xl border text-left text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                  paymentForm.status === "PENDING"
                    ? "border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 ring-2 ring-amber-400"
                    : "border-[#1d3840]/12 dark:border-slate-800 text-[#41595f] hover:bg-[#faf7f0]/70"
                }`}
              >
                <span>⏳ Not Paid / Pending</span>
                {paymentForm.status === "PENDING" && <Clock className="w-4 h-4 text-amber-600" />}
              </button>
            </div>
          </div>

          {paymentForm.status === "PAID" && (
            <>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#1d3840] dark:text-slate-300 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-emerald-600" /> Paid Date:
                </label>
                <Input
                  type="date"
                  value={paymentForm.paidDate}
                  onChange={(e) =>
                    setPaymentForm((prev) => ({ ...prev, paidDate: e.target.value }))
                  }
                  className="rounded-xl border-[#1d3840]/12 dark:border-slate-800 text-xs"
                  required
                />
                <p className="text-[10px] text-[#536c72]">
                  The exact date on which compensation was paid out to the donor.
                </p>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#1d3840] dark:text-slate-300 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-blue-600" /> Recorded / Authorizer Name:
                </label>
                <Input
                  type="text"
                  value={paymentForm.paidBy}
                  onChange={(e) =>
                    setPaymentForm((prev) => ({ ...prev, paidBy: e.target.value }))
                  }
                  placeholder="e.g. Admin / Accounts Officer"
                  className="rounded-xl border-[#1d3840]/12 dark:border-slate-800 text-xs"
                  required
                />
                <p className="text-[10px] text-[#536c72]">
                  Staff or admin who authorized or marked this payment.
                </p>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#1d3840] dark:text-slate-300 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-[#536c72]" /> Payment Reference / UTR
                  (Optional):
                </label>
                <Input
                  type="text"
                  value={paymentForm.paymentReference}
                  onChange={(e) =>
                    setPaymentForm((prev) => ({ ...prev, paymentReference: e.target.value }))
                  }
                  placeholder="e.g. UPI / NEFT-2026-981729 / Cheque #1293"
                  className="rounded-xl border-[#1d3840]/12 dark:border-slate-800 text-xs"
                />
              </div>
            </>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-[#1d3840]/10 dark:border-slate-800">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="rounded-xl text-xs"
              disabled={savingPayment}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={onSave}
              disabled={savingPayment}
              className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs"
            >
              {savingPayment ? "Saving..." : "Save Payout Status"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
