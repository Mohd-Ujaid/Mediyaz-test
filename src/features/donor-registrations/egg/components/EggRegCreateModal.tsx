"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { User } from "lucide-react";
import { BLOOD_GROUPS, CreateEggRegFormState } from "../constants";

interface EggRegCreateModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  createForm: CreateEggRegFormState;
  setCreateForm: React.Dispatch<React.SetStateAction<CreateEggRegFormState>>;
  createLoading: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export function EggRegCreateModal({
  open,
  onOpenChange,
  createForm,
  setCreateForm,
  createLoading,
  onSubmit,
}: EggRegCreateModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl max-w-xl bg-background border p-6">
        <DialogHeader>
          <DialogTitle className="text-base font-bold flex items-center gap-2">
            <User className="h-4 w-4 text-rose-600" />
            Register New Egg Donor (Oocytes)
          </DialogTitle>
          <DialogDescription className="text-xs">
            Direct registration for female egg donor. Gender is locked to
            Female and requires Husband details.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4 pt-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold">
                Donor Full Name <span className="text-rose-500">*</span>
              </label>
              <Input
                placeholder="Enter legal full name"
                value={createForm.fullName}
                onChange={(e) =>
                  setCreateForm({ ...createForm, fullName: e.target.value })
                }
                className="rounded-xl text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold">Gender</label>
              <Input
                value="Female"
                readOnly
                className="rounded-xl text-xs bg-muted font-bold text-rose-600 cursor-not-allowed"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-rose-600 font-bold">
                Husband&apos;s Name <span className="text-rose-500">*</span>
              </label>
              <Input
                placeholder="Enter husband's full name"
                value={createForm.husbandName}
                onChange={(e) =>
                  setCreateForm({ ...createForm, husbandName: e.target.value })
                }
                className="rounded-xl text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-rose-600 font-bold">
                Husband&apos;s Occupation{" "}
                <span className="text-rose-500">*</span>
              </label>
              <Input
                placeholder="e.g. Farmer, Business, Job"
                value={createForm.husbandOccupation}
                onChange={(e) =>
                  setCreateForm({
                    ...createForm,
                    husbandOccupation: e.target.value,
                  })
                }
                className="rounded-xl text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold">
                Aadhaar Card Number <span className="text-rose-500">*</span>
              </label>
              <Input
                placeholder="12-digit Aadhaar number"
                maxLength={12}
                value={createForm.aadhaarNumber}
                onChange={(e) =>
                  setCreateForm({
                    ...createForm,
                    aadhaarNumber: e.target.value,
                  })
                }
                className="rounded-xl text-xs font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold">
                Mobile Number <span className="text-rose-500">*</span>
              </label>
              <Input
                placeholder="10-digit mobile number"
                maxLength={10}
                value={createForm.mobileNumber}
                onChange={(e) =>
                  setCreateForm({ ...createForm, mobileNumber: e.target.value })
                }
                className="rounded-xl text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold">Date of Birth</label>
              <Input
                type="date"
                value={createForm.dateOfBirth}
                onChange={(e) =>
                  setCreateForm({ ...createForm, dateOfBirth: e.target.value })
                }
                className="rounded-xl text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold">Blood Group</label>
              <select
                value={createForm.bloodGroup}
                onChange={(e) =>
                  setCreateForm({ ...createForm, bloodGroup: e.target.value })
                }
                className="w-full h-10 px-3 rounded-xl border border-input bg-background text-xs"
              >
                <option value="">Select Blood Group</option>
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold">
              Admin Notes / Remarks
            </label>
            <textarea
              rows={2}
              placeholder="Optional administrative intake notes..."
              value={createForm.adminNotes}
              onChange={(e) =>
                setCreateForm({ ...createForm, adminNotes: e.target.value })
              }
              className="w-full p-2.5 rounded-xl border border-input bg-background text-xs"
            />
          </div>

          <div className="flex gap-2 justify-end pt-3 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="rounded-xl text-xs h-9"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createLoading}
              className="rounded-xl text-xs h-9 bg-rose-600 hover:bg-rose-700 text-white font-bold"
            >
              {createLoading ? "Submitting..." : "Create Egg Registration"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
