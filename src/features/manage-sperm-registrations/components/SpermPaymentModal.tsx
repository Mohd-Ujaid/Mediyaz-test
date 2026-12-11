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
import { Calendar, CheckCircle2, Clock, CreditCard, Loader2 } from "lucide-react";

export interface SpermPaymentFormState {
  donorCategory: "normal" | "profile" | "registry";
  compensationAmount: number;
  paymentTerms: string;
  paymentMethod: "bank_transfer" | "upi" | "cheque" | "cash";
  status: "PAID" | "PENDING";
  paidDate: string;
  paidBy: string;
  paymentReference: string;
}

interface SpermPaymentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  paymentReg: any | null;
  paymentForm: SpermPaymentFormState;
  setPaymentForm: React.Dispatch<React.SetStateAction<SpermPaymentFormState>>;
  savingPayment: boolean;
  onSave: () => void;
}

export default function SpermPaymentModal({
  open,
  onOpenChange,
  paymentReg,
  paymentForm,
  setPaymentForm,
  savingPayment,
  onSave,
}: SpermPaymentModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl rounded-2xl p-5 sm:p-6 max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base font-bold text-[#162d34] dark:text-white">
            <CreditCard className="w-5 h-5 text-emerald-600" /> Assign Donor Deal &amp; Payment Status
          </DialogTitle>
          <DialogDescription className="text-xs text-[#536c72]">
            Assign compensation deal, payment terms, and donor paid/pending status for{" "}
            <strong className="text-foreground">
              {paymentReg?.personalInfo?.fullName || paymentReg?.registrationId}
            </strong>
            {paymentReg?.donorId ? ` • Donor ID: ${paymentReg.donorId}` : ""}.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2 text-xs">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-foreground">Select Donor Deal Tier:</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                { key: "normal", title: "Normal Donor", desc: "Standard tier deal.", price: 5000, icon: "👤" },
                { key: "profile", title: "Profile Donor", desc: "Premium verified tier.", price: 10000, icon: "⭐" },
                { key: "registry", title: "Registry Allocation", desc: "Direct ART Bank allocation.", price: 0, icon: "🏛️" },
              ].map((cat) => {
                const isSelected = paymentForm.donorCategory === cat.key;
                return (
                  <div
                    key={cat.key}
                    onClick={() =>
                      setPaymentForm((prev) => ({
                        ...prev,
                        donorCategory: cat.key as any,
                        compensationAmount: cat.price,
                      }))
                    }
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? "bg-teal-50 border-teal-500 ring-2 ring-teal-500/20 dark:bg-teal-950/40 text-teal-900 dark:text-teal-200"
                        : "bg-background hover:bg-muted/40 border-[#1d3840]/12 dark:border-slate-800"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-xs flex items-center gap-1">
                        <span>{cat.icon}</span> {cat.title}
                      </span>
                      {isSelected && (
                        <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-teal-600 text-white">
                          Selected
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-muted-foreground">{cat.desc}</p>
                    <div className="font-mono font-bold text-xs mt-2 text-foreground">
                      ₹{cat.price.toLocaleString()} Payout
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 bg-muted/30 rounded-xl border">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-foreground">
                Compensation Amount (₹) <span className="text-rose-500">*</span>
              </label>
              <Input
                type="number"
                value={paymentForm.compensationAmount}
                onChange={(e) =>
                  setPaymentForm((prev) => ({
                    ...prev,
                    compensationAmount: Number(e.target.value),
                  }))
                }
                disabled={paymentForm.donorCategory === "registry"}
                className="h-8 text-xs font-mono font-bold"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-foreground">Payment Method</label>
              <select
                value={paymentForm.paymentMethod}
                onChange={(e) =>
                  setPaymentForm((prev) => ({
                    ...prev,
                    paymentMethod: e.target.value as any,
                  }))
                }
                className="w-full h-8 text-xs p-1.5 bg-background border rounded-lg font-medium"
              >
                <option value="bank_transfer">Bank Transfer (NEFT/RTGS/IMPS)</option>
                <option value="upi">UPI / GPay / PhonePe</option>
                <option value="cheque">Cheque</option>
                <option value="cash">Cash Voucher</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-foreground">Payment Terms</label>
              <Input
                value={paymentForm.paymentTerms}
                onChange={(e) =>
                  setPaymentForm((prev) => ({ ...prev, paymentTerms: e.target.value }))
                }
                className="h-8 text-xs font-medium"
              />
            </div>
          </div>

          <div className="space-y-2 pt-1 border-t">
            <label className="text-xs font-bold text-foreground flex items-center justify-between">
              <span>
                Donor Payout Status (Paid or Not Paid): <span className="text-rose-500">*</span>
              </span>
              <span className="text-[10px] text-muted-foreground font-normal">
                Toggle whether payout has been disbursed to donor.
              </span>
            </label>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setPaymentForm((prev) => ({ ...prev, status: "PAID" }))}
                className={`p-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold cursor-pointer transition-all ${
                  paymentForm.status === "PAID"
                    ? "bg-emerald-600 text-white border-emerald-700 shadow-sm ring-2 ring-emerald-500/30"
                    : "bg-background text-[#1d3840] hover:bg-[#faf7f0]/70 border-[#1d3840]/12 dark:border-slate-800"
                }`}
              >
                <CheckCircle2 className="w-4 h-4" /> ✓ DONOR PAID
              </button>

              <button
                type="button"
                onClick={() => setPaymentForm((prev) => ({ ...prev, status: "PENDING" }))}
                className={`p-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold cursor-pointer transition-all ${
                  paymentForm.status === "PENDING"
                    ? "bg-amber-500 text-white border-amber-600 shadow-sm ring-2 ring-amber-400/30"
                    : "bg-background text-[#1d3840] hover:bg-[#faf7f0]/70 border-[#1d3840]/12 dark:border-slate-800"
                }`}
              >
                <Clock className="w-4 h-4" /> ⏳ NOT PAID (PENDING)
              </button>
            </div>

            {paymentForm.status === "PAID" && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-muted-foreground flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-emerald-600" /> Paid Date
                  </label>
                  <Input
                    type="date"
                    value={paymentForm.paidDate}
                    onChange={(e) =>
                      setPaymentForm((prev) => ({ ...prev, paidDate: e.target.value }))
                    }
                    className="h-8 text-xs font-medium"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-muted-foreground">
                    Paid By (Officer / Staff)
                  </label>
                  <Input
                    value={paymentForm.paidBy}
                    onChange={(e) =>
                      setPaymentForm((prev) => ({ ...prev, paidBy: e.target.value }))
                    }
                    placeholder="e.g. Accounts / Manager"
                    className="h-8 text-xs font-medium"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-muted-foreground">
                    UTR / Transaction Ref No.
                  </label>
                  <Input
                    value={paymentForm.paymentReference}
                    onChange={(e) =>
                      setPaymentForm((prev) => ({ ...prev, paymentReference: e.target.value }))
                    }
                    placeholder="e.g. UTR-98321048123"
                    className="h-8 text-xs font-mono"
                  />
                </div>
              </div>
            )}
          </div>

          {paymentReg?.bankDetails && (
            <div className="p-3 bg-muted/40 rounded-xl border text-xs space-y-1">
              <span className="text-[10px] font-bold text-muted-foreground uppercase block">
                Donor Bank Account on File:
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div>
                  <span className="text-[9px] text-muted-foreground block">Holder:</span>
                  <span className="font-semibold text-foreground truncate block">
                    {paymentReg.bankDetails.accountHolderName ||
                      paymentReg.personalInfo?.fullName ||
                      "—"}
                  </span>
                </div>
                <div>
                  <span className="text-[9px] text-muted-foreground block">Bank:</span>
                  <span className="font-semibold text-foreground truncate block">
                    {paymentReg.bankDetails.bankName || "—"}
                  </span>
                </div>
                <div>
                  <span className="text-[9px] text-muted-foreground block">A/C Number:</span>
                  <span className="font-mono font-bold text-foreground truncate block">
                    {paymentReg.bankDetails.accountNumber || "—"}
                  </span>
                </div>
                <div>
                  <span className="text-[9px] text-muted-foreground block">IFSC / UPI:</span>
                  <span className="font-mono font-semibold text-foreground truncate block">
                    {paymentReg.bankDetails.ifscCode || paymentReg.bankDetails.upiId || "—"}
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-3 border-t border-[#1d3840]/10 dark:border-slate-800">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="rounded-xl text-xs h-9"
              disabled={savingPayment}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={onSave}
              disabled={savingPayment}
              className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs h-9 px-4 font-bold shadow-xs cursor-pointer"
            >
              {savingPayment ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
              )}
              Save Compensation &amp; Payment
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
