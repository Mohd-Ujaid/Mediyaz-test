"use client";

import type { Dispatch, FormEvent, SetStateAction } from "react";
import { CheckCircle2, CreditCard, Lock, Percent, Receipt, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface HospitalPaymentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedReg: any | null;
  paymentForm: any;
  setPaymentForm: Dispatch<SetStateAction<any>>;
  actionLoading: boolean;
  onSaveHospitalPayment: (e: FormEvent) => void;
}

export function HospitalPaymentModal({
  open,
  onOpenChange,
  selectedReg,
  paymentForm,
  setPaymentForm,
  actionLoading,
  onSaveHospitalPayment,
}: HospitalPaymentModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg rounded-2xl p-6">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold flex items-center gap-2 text-foreground">
            <CreditCard className="w-5 h-5 text-teal-600" />
            Update Hospital Payment Status
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground mt-0.5">
            Record payment receipt and billing collection from the assigned ART Clinic.
          </DialogDescription>
        </DialogHeader>

        {selectedReg && (() => {
          const currentTotal = Number(paymentForm.totalAmount || paymentForm.hospitalDealPrice || 0);
          const currentServ = Number(paymentForm.serviceCharge !== undefined ? paymentForm.serviceCharge : 5000);
          const currentReimb = Math.max(0, currentTotal - currentServ);
          const currentGstAmt = Math.round(currentServ * 0.18);
          const currentTdsPct = Math.max(0, Math.min(10, Number(paymentForm.tdsPercentage !== undefined ? paymentForm.tdsPercentage : 2)));
          const currentTdsAmt = Math.round(currentTotal * (currentTdsPct / 100));
          const currentNetReceivable = Math.max(0, currentTotal - currentTdsAmt + currentGstAmt);
          const enteredRecvAmt = Number(paymentForm.hospitalReceivedAmount || 0);
          const pendingBal = Math.max(0, currentNetReceivable - enteredRecvAmt);

          return (
            <form onSubmit={onSaveHospitalPayment} className="space-y-4 pt-2">
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-300 text-xs flex items-start gap-2">
                <Lock className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <p>
                  <strong>Fixed Scope:</strong> Only Hospital Payment collection can be changed here. Donor compensation, donor payouts, hospital assignment, and retrieval schedule dates are managed under <strong>Registration Management</strong>.
                </p>
              </div>

              <div className="bg-muted/40 p-3.5 rounded-xl border space-y-2 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-muted-foreground block text-[10px] uppercase font-semibold">Registration ID</span>
                    <span className="font-bold text-foreground">{selectedReg.registrationId}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-[10px] uppercase font-semibold">Donor ID</span>
                    <span className="font-mono font-bold text-teal-600">{selectedReg.donorId || "N/A"}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-[10px] uppercase font-semibold">Donor Name</span>
                    <span className="font-bold text-foreground">{selectedReg.personalInfo?.fullName || "N/A"}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-[10px] uppercase font-semibold">Assigned Hospital</span>
                    <span className="font-bold text-foreground">
                      {typeof selectedReg.assignedHospital === "object" ? selectedReg.assignedHospital?.name : "Unassigned"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl border bg-[#faf7f0]/70 dark:bg-slate-800/50 space-y-3">
                <div className="flex items-center justify-between border-b pb-2">
                  <span className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-1.5">
                    <Receipt className="w-3.5 h-3.5 text-teal-600" />
                    Hospital Billing Breakdown
                  </span>
                  <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-300">
                    Reimbursement = Deal - Service Charge
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-foreground flex items-center justify-between">
                      <span>Total Deal Price (₹)</span>
                      <span className="text-[10px] text-teal-600 font-semibold">Gross</span>
                    </label>
                    <Input
                      type="number"
                      min={0}
                      value={paymentForm.totalAmount ?? paymentForm.hospitalDealPrice ?? ""}
                      onChange={(e) => {
                        const raw = e.target.value;
                        const newTotal = raw === "" ? ("" as any) : Number(raw);
                        const numTotal = Number(raw) || 0;
                        const newTdsAmt = Math.round(numTotal * (currentTdsPct / 100));
                        const newNetRec = Math.max(0, numTotal - newTdsAmt + currentGstAmt);
                        const isRec = paymentForm.hospitalPaymentStatus === "RECEIVED";
                        setPaymentForm({
                          ...paymentForm,
                          hospitalDealPrice: newTotal,
                          totalAmount: newTotal,
                          donorReimbursement: Math.max(0, numTotal - currentServ),
                          tdsAmount: newTdsAmt,
                          hospitalReceivedAmount: isRec ? newNetRec : paymentForm.hospitalReceivedAmount,
                        });
                      }}
                      className="h-9 text-xs font-bold"
                      placeholder="e.g. 60000"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-foreground flex items-center justify-between">
                      <span>Service Charge (₹)</span>
                      <span className="text-[10px] text-blue-600 font-semibold">Bank Fee</span>
                    </label>
                    <Input
                      type="number"
                      min={0}
                      value={paymentForm.serviceCharge !== undefined ? paymentForm.serviceCharge : ""}
                      onChange={(e) => {
                        const raw = e.target.value;
                        const newServ = raw === "" ? ("" as any) : Number(raw);
                        const numServ = Number(raw) || 0;
                        const newGst = Math.round(numServ * 0.18);
                        const newNetRec = Math.max(0, currentTotal - currentTdsAmt + newGst);
                        const isRec = paymentForm.hospitalPaymentStatus === "RECEIVED";
                        setPaymentForm({
                          ...paymentForm,
                          serviceCharge: newServ,
                          donorReimbursement: Math.max(0, currentTotal - numServ),
                          hospitalReceivedAmount: isRec ? newNetRec : paymentForm.hospitalReceivedAmount,
                        });
                      }}
                      className="h-9 text-xs font-bold"
                      placeholder="e.g. 5000"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-foreground flex items-center justify-between">
                      <span>Donor Reimb. (₹)</span>
                      <span className="text-[10px] text-amber-600 font-semibold">Exempt</span>
                    </label>
                    <Input
                      type="number"
                      min={0}
                      value={currentReimb}
                      readOnly
                      className="h-9 text-xs font-bold bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-300"
                    />
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-teal-500/10 border border-teal-500/30 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-muted-foreground uppercase font-bold block">Deal Breakdown Formula:</span>
                    <span className="text-xs text-muted-foreground">
                      Reimbursement ₹{currentReimb.toLocaleString("en-IN")} + Service ₹{currentServ.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <span className="text-base font-bold text-teal-700 dark:text-teal-300">
                    = ₹{currentTotal.toLocaleString("en-IN")} Deal
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl border bg-amber-500/5 border-amber-500/25 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-foreground flex items-center gap-1.5">
                    <Percent className="w-3.5 h-3.5 text-amber-600" />
                    <span>Hospital TDS Deduction (0% to 10%)</span>
                  </label>
                  <span className="text-[11px] font-bold text-amber-700 dark:text-amber-400">
                    -₹{currentTdsAmt.toLocaleString("en-IN")} (@{currentTdsPct}%)
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { label: "0% (No TDS)", value: 0 },
                    { label: "2% (Standard)", value: 2 },
                    { label: "5%", value: 5 },
                    { label: "7.5%", value: 7.5 },
                    { label: "10%", value: 10 },
                  ].map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => {
                        const newRate = preset.value;
                        const newTdsAmt = Math.round(currentTotal * (newRate / 100));
                        const newNetReceivable = Math.max(0, currentTotal - newTdsAmt + currentGstAmt);
                        const isRec = paymentForm.hospitalPaymentStatus === "RECEIVED";
                        setPaymentForm({
                          ...paymentForm,
                          tdsPercentage: newRate,
                          tdsAmount: newTdsAmt,
                          hospitalReceivedAmount: isRec ? newNetReceivable : paymentForm.hospitalReceivedAmount,
                        });
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                        currentTdsPct === preset.value
                          ? "bg-amber-600 text-white border-amber-600 shadow-xs"
                          : "bg-background border-[#1d3840]/12 dark:border-slate-700 text-[#1d3840] dark:text-slate-300 hover:bg-muted"
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2 pt-0.5">
                  <span className="text-[11px] text-muted-foreground whitespace-nowrap">Custom TDS Rate (%):</span>
                  <Input
                    type="number"
                    min={0}
                    max={10}
                    step={0.1}
                    value={paymentForm.tdsPercentage !== undefined && paymentForm.tdsPercentage !== null ? paymentForm.tdsPercentage : ""}
                    onChange={(e) => {
                      const raw = e.target.value;
                      if (raw === "") {
                        setPaymentForm({
                          ...paymentForm,
                          tdsPercentage: "" as any,
                          tdsAmount: 0,
                        });
                        return;
                      }
                      const val = Math.max(0, Math.min(10, Number(raw) || 0));
                      const newTdsAmt = Math.round(currentTotal * (val / 100));
                      const newNetReceivable = Math.max(0, currentTotal - newTdsAmt + currentGstAmt);
                      const isRec = paymentForm.hospitalPaymentStatus === "RECEIVED";
                      setPaymentForm({
                        ...paymentForm,
                        tdsPercentage: val,
                        tdsAmount: newTdsAmt,
                        hospitalReceivedAmount: isRec ? newNetReceivable : paymentForm.hospitalReceivedAmount,
                      });
                    }}
                    className="h-8 w-24 text-xs font-bold"
                  />
                  <span className="text-[10px] text-muted-foreground">Range: 0% to 10%</span>
                </div>

                <div className="bg-background/90 p-3 rounded-lg border text-[11px] space-y-1">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Hospital Deal Price (Gross):</span>
                    <span className="font-semibold text-foreground">₹{currentTotal.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Bank Service Charge (Facilitation Fee):</span>
                    <span className="font-semibold text-foreground">₹{currentServ.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Donor Reimbursement (Pure Expense):</span>
                    <span className="font-semibold text-foreground">₹{currentReimb.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                    <span>Add GST (+18% on Service Charge):</span>
                    <span className="font-semibold">+₹{currentGstAmt.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between text-amber-700 dark:text-amber-400">
                    <span>Less TDS Withheld (-{currentTdsPct}% on Deal):</span>
                    <span className="font-semibold">-₹{currentTdsAmt.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between font-bold text-teal-700 dark:text-teal-300 border-t pt-1">
                    <span>Net Remittance Receivable:</span>
                    <span>₹{currentNetReceivable.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between pt-0.5">
                    <span className="text-muted-foreground">Actual Bank Remittance Entered:</span>
                    <span className="font-bold text-emerald-600">₹{enteredRecvAmt.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between font-bold pt-0.5">
                    <span className="text-muted-foreground">Remaining Balance Pending:</span>
                    <span className={pendingBal > 0 ? "text-rose-600" : "text-emerald-600"}>
                      ₹{pendingBal.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-3 p-4 rounded-xl border bg-teal-500/5 border-teal-500/20">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-foreground flex items-center justify-between">
                    <span>Payment Received Status</span>
                    <span className="text-[10px] text-teal-600 font-semibold">Required</span>
                  </label>
                  <select
                    value={paymentForm.hospitalPaymentStatus}
                    onChange={(e) => {
                      const newStatus = e.target.value;
                      const isRec = newStatus === "RECEIVED";
                      setPaymentForm({
                        ...paymentForm,
                        hospitalPaymentStatus: newStatus,
                        isHospitalPaymentReceived: isRec,
                        hospitalReceivedAmount: isRec ? currentNetReceivable : paymentForm.hospitalReceivedAmount,
                        hospitalReceivedAt:
                          isRec && !paymentForm.hospitalReceivedAt
                            ? new Date().toISOString().split("T")[0]
                            : paymentForm.hospitalReceivedAt,
                      });
                    }}
                    className="w-full h-10 px-3 rounded-xl border bg-background text-xs font-bold focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="PENDING">Pending Payment (Not Received)</option>
                    <option value="RECEIVED">Payment Received (Full)</option>
                    <option value="PARTIALLY_RECEIVED">Partially Received</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-muted-foreground">Amount Received in Bank (₹)</label>
                    <Input
                      type="number"
                      value={
                        paymentForm.hospitalReceivedAmount !== undefined && paymentForm.hospitalReceivedAmount !== null
                          ? paymentForm.hospitalReceivedAmount
                          : ""
                      }
                      onChange={(e) =>
                        setPaymentForm({
                          ...paymentForm,
                          hospitalReceivedAmount: e.target.value === "" ? ("" as any) : Number(e.target.value),
                        })
                      }
                      className="h-9 rounded-lg text-xs font-bold"
                      placeholder="e.g. 58500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-muted-foreground">Payment Received Date</label>
                    <Input
                      type="date"
                      value={paymentForm.hospitalReceivedAt}
                      onChange={(e) => setPaymentForm({ ...paymentForm, hospitalReceivedAt: e.target.value })}
                      className="h-9 rounded-lg text-xs"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-muted-foreground">Payment Reference / UTR Number</label>
                  <Input
                    value={paymentForm.hospitalPaymentRef}
                    onChange={(e) => setPaymentForm({ ...paymentForm, hospitalPaymentRef: e.target.value })}
                    className="h-9 rounded-lg text-xs"
                    placeholder="NEFT / RTGS / UTR / Cheque Reference"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-muted-foreground">Collection Remarks / Notes</label>
                  <Input
                    value={paymentForm.hospitalNotes}
                    onChange={(e) => setPaymentForm({ ...paymentForm, hospitalNotes: e.target.value })}
                    className="h-9 rounded-lg text-xs"
                    placeholder="e.g. Cleared by Apollo Fertility accounts dept."
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                  className="rounded-xl text-xs h-9 px-4"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={actionLoading}
                  className="bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-xl text-xs h-9 px-5 gap-1.5 shadow-md"
                >
                  {actionLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                  Save Payment Status
                </Button>
              </div>
            </form>
          );
        })()}
      </DialogContent>
    </Dialog>
  );
}
