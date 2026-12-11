"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { 
  RefreshCw, 
  Search, 
  Heart, 
  MapPin, 
  User, 
  CreditCard,
  CheckCircle,
  FileCheck,
  Edit,
  Activity,
  MoreHorizontal
} from "lucide-react";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function AdminDonationsPage() {
  const [donations, setDonations] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter State
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // Details Modal
  const [selectedDonation, setSelectedDonation] = useState<any>(null);
  const [adminNotes, setAdminNotes] = useState("");
  const [updating, setUpdating] = useState(false);

  async function loadDonations() {
    setLoading(true);
    try {
      const res = await fetch("/api/donations");
      const data = await res.json();
      if (data.success) {
        setDonations(data.donations);
        setFiltered(data.donations);
      }
    } catch (err) {
      toast.error("Error fetching donations roster.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDonations();
  }, []);

  // Filter and search
  useEffect(() => {
    let result = donations;
    if (search.trim()) {
      const s = search.toLowerCase();
      result = result.filter(d => 
        d.referenceId.toLowerCase().includes(s) ||
        d.donorDetails.fullName.toLowerCase().includes(s) ||
        d.donorDetails.email.toLowerCase().includes(s) ||
        d.purpose.toLowerCase().includes(s)
      );
    }
    if (statusFilter) {
      result = result.filter(d => d.status === statusFilter);
    }
    setFiltered(result);
  }, [search, statusFilter, donations]);

  const handleOpenDetails = (donation: any) => {
    setSelectedDonation(donation);
    setAdminNotes(donation.adminNotes || "");
  };

  const handleUpdateStatusAndNotes = async (status: string) => {
    if (!selectedDonation) return;
    setUpdating(true);

    try {
      const res = await fetch("/api/donations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selectedDonation._id,
          status,
          adminNotes
        })
      });
      const data = await res.json();

      if (data.success) {
        toast.success(`Donation status updated to ${status}!`);
        setSelectedDonation(null);
        loadDonations();
      } else {
        toast.error(data.error || "Failed to update donation.");
      }
    } catch (err) {
      toast.error("Network error while updating donation.");
    } finally {
      setUpdating(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PENDING":
        return "bg-amber-100 text-amber-700 border-amber-200";
      case "VERIFIED":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "COMPLETED":
        return "bg-emerald-100 text-emerald-700 border-emerald-200";
      case "CANCELLED":
        return "bg-rose-100 text-rose-700 border-rose-200";
      default:
        return "bg-[#faf7f0]/70 text-[#536c72]";
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#1d3840]/12 pb-5">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#162d34] tracking-[-0.02em]">
            Donations Ledger
          </h1>
          <p className="text-xs sm:text-sm text-[#536c72] mt-1">
            Audit patient and corporate contribution receipts, verify payment methods, and log internal transaction notes.
          </p>
        </div>
        <Button onClick={loadDonations} variant="outline" disabled={loading}>
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-[#285b63]" : "text-[#536c72]"}`} aria-hidden="true" />
          <span>Refresh Ledger</span>
        </Button>
      </div>

      {/* Filters bar */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="relative sm:col-span-2">
          <Search className="w-4 h-4 text-[#536c72] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <Input 
            placeholder="Search by Receipt ID, contributor name, email, or fund purpose..." 
            className="pl-9 text-xs h-10 rounded-xl"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div>
          <select 
            aria-label="Filter by donation status"
            className="w-full h-10 rounded-xl border border-[#1d3840]/12 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-[#285b63]/20 focus:border-[#285b63]"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="PENDING">PENDING</option>
            <option value="VERIFIED">VERIFIED</option>
            <option value="COMPLETED">COMPLETED</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>
        </div>
        <div className="text-right flex items-center justify-end text-xs font-semibold text-[#536c72]">
          {filtered.length} logs found
        </div>
      </div>

      <Card className="rounded-2xl border-[#1d3840]/12 dark:border-slate-800 bg-white dark:bg-slate-950 overflow-hidden shadow-sm">
        {loading ? (
          <div className="text-center py-20 text-[#536c72] text-xs">Loading logs...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-[#536c72] text-xs">No donations found matching criteria.</div>
        ) : (
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left">
              <thead className="bg-[#faf7f0]/70 dark:bg-slate-900 text-[#536c72] font-semibold border-b dark:border-slate-800">
                <tr>
                  <th className="p-3">Reference ID</th>
                  <th className="p-3">Donor Name</th>
                  <th className="p-3">Purpose Fund</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y dark:divide-slate-900">
                {filtered.map((d) => (
                  <tr key={d._id} className="hover:bg-[#faf7f0]/70 dark:hover:bg-slate-900/50">
                    <td className="p-3 font-bold text-[#285b63] tracking-wider">{d.referenceId}</td>
                    <td className="p-3 font-semibold">
                      <div>{d.anonymous ? "Anonymous" : d.donorDetails.fullName}</div>
                      <div className="text-[10px] text-[#536c72] font-normal">{d.donorDetails.email}</div>
                    </td>
                    <td className="p-3">
                      <span className="font-medium text-[#162d34] dark:text-slate-200">{d.purpose}</span>
                    </td>
                    <td className="p-3 font-bold tabular-nums text-[#162d34] dark:text-white">
                      ₹{d.amount.toLocaleString("en-IN")}
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold border ${getStatusBadge(d.status)}`}>
                        {d.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex justify-end">
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-8 w-8 p-0 rounded-lg text-[#536c72] hover:text-foreground hover:bg-[#edf5f2] dark:hover:bg-slate-800"
                                title="Actions"
                              >
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            }
                          />
                          <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuItem
                              onClick={() => handleOpenDetails(d)}
                              className="cursor-pointer gap-2 text-xs font-semibold py-2"
                            >
                              <Edit className="w-4 h-4 text-[#285b63]" />
                              Audit Transaction
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* AUDIT DETAILS DIALOG */}
      <Dialog open={!!selectedDonation} onOpenChange={(open) => !open && setSelectedDonation(null)}>
        <DialogContent className="rounded-2xl max-w-lg bg-white dark:bg-slate-900 border dark:border-slate-800">
          <DialogHeader>
            <DialogTitle className="font-editorial text-lg font-semibold text-[#162d34] flex items-center gap-2">
              <Heart className="w-4 h-4 text-[#285b63]" aria-hidden="true" /> Audit Transaction: {selectedDonation?.referenceId}
            </DialogTitle>
            <DialogDescription className="text-[10px] text-[#536c72]">Audit donor information, verify simulated transaction IDs, and log notes.</DialogDescription>
          </DialogHeader>

          {selectedDonation && (
            <div className="space-y-4 text-xs pt-2">
              
              {/* Donor Profile */}
              <div className="p-4 rounded-xl bg-[#faf7f0]/70 dark:bg-slate-950 border space-y-2">
                <div className="flex items-center gap-1.5 font-bold text-[#1d3840] dark:text-slate-300">
                  <User className="w-4 h-4 text-[#536c72]" /> Donor Profile
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div><span className="text-[#536c72]">Full Name:</span> {selectedDonation.donorDetails.fullName}</div>
                  <div><span className="text-[#536c72]">Phone:</span> {selectedDonation.donorDetails.phone || "N/A"}</div>
                  <div className="col-span-2"><span className="text-[#536c72]">Email:</span> {selectedDonation.donorDetails.email}</div>
                  <div className="col-span-2 flex items-start gap-1"><MapPin className="w-3.5 h-3.5 text-[#536c72] shrink-0 mt-0.5" /> <span>{selectedDonation.donorDetails.address}, {selectedDonation.donorDetails.city}, {selectedDonation.donorDetails.country}</span></div>
                  <div><span className="text-[#536c72]">Anonymity Flag:</span> <span className="font-bold text-rose-600">{selectedDonation.anonymous ? "ANONYMOUS ON SEARCH" : "PUBLICLY DISCLOSED"}</span></div>
                </div>
              </div>

              {/* Payment Receipt details */}
              <div className="p-4 rounded-xl bg-[#faf7f0]/70 dark:bg-slate-950 border space-y-2">
                <div className="flex items-center gap-1.5 font-bold text-[#1d3840] dark:text-slate-300">
                  <CreditCard className="w-4 h-4 text-[#536c72]" /> Payment & Allocation Specs
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div><span className="text-[#536c72]">Fund Allocated:</span> <span className="font-bold text-[#162d34] dark:text-slate-200">{selectedDonation.purpose}</span></div>
                  <div><span className="text-[#536c72]">Contributed Amount:</span> <span className="font-bold tabular-nums text-[#1d3840]">₹{selectedDonation.amount.toLocaleString("en-IN")}</span></div>
                  <div><span className="text-[#536c72]">Payment Gateway:</span> {selectedDonation.paymentInfo.method}</div>
                  <div><span className="text-[#536c72]">Transaction ID:</span> {selectedDonation.paymentInfo.transactionId || "Pending Gateway Response"}</div>
                  {selectedDonation.message && <div className="col-span-2"><span className="text-[#536c72]">Donor Message:</span> <span className="italic">"{selectedDonation.message}"</span></div>}
                </div>
              </div>

              {/* Status and Notes updates */}
              <div className="space-y-2">
                <label htmlFor="donation-audit-notes" className="font-bold text-[#1d3840] dark:text-slate-300">Internal Audit Notes</label>
                <textarea 
                  id="donation-audit-notes"
                  rows={2}
                  className="w-full p-3 rounded-xl border border-[#1d3840]/12 dark:border-slate-800 bg-white dark:bg-slate-950 text-xs focus:outline-none focus:ring-2 focus:ring-[#285b63]/20 focus:border-[#285b63]"
                  placeholder="Record banking verification, wire confirmation details, or receipt letters sent..."
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-3 border-t justify-end">
                <Button 
                  onClick={() => handleUpdateStatusAndNotes("PENDING")} 
                  variant="outline" 
                  className="rounded-xl text-[10px] h-9 border-amber-200 text-amber-700 hover:bg-amber-50"
                  disabled={updating}
                >
                  Set Pending
                </Button>
                <Button 
                  onClick={() => handleUpdateStatusAndNotes("VERIFIED")} 
                  variant="outline" 
                  className="rounded-xl text-[10px] h-9 border-blue-200 text-blue-700 hover:bg-blue-50"
                  disabled={updating}
                >
                  Verify Payment
                </Button>
                <Button 
                  onClick={() => handleUpdateStatusAndNotes("COMPLETED")} 
                  className="rounded-xl text-[10px] h-9 bg-emerald-600 hover:bg-emerald-700 text-white"
                  disabled={updating}
                >
                  Mark Completed
                </Button>
                <Button 
                  onClick={() => handleUpdateStatusAndNotes("CANCELLED")} 
                  variant="outline" 
                  className="rounded-xl text-[10px] h-9 border-[#1d3840]/12"
                  disabled={updating}
                >
                  Cancel
                </Button>
              </div>

            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
