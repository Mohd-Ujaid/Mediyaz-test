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
import { Calendar } from "lucide-react";

interface SpermScheduleDatesModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pickupReg: any | null;
  pickupDateValue: string;
  setPickupDateValue: (val: string) => void;
  recruitmentDateValue: string;
  setRecruitmentDateValue: (val: string) => void;
  supplyDateValue: string;
  setSupplyDateValue: (val: string) => void;
  savingPickupDate: boolean;
  onSave: () => void;
}

export default function SpermScheduleDatesModal({
  open,
  onOpenChange,
  pickupReg,
  pickupDateValue,
  setPickupDateValue,
  recruitmentDateValue,
  setRecruitmentDateValue,
  supplyDateValue,
  setSupplyDateValue,
  savingPickupDate,
  onSave,
}: SpermScheduleDatesModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl p-5">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-sm font-bold text-[#162d34] dark:text-white">
            <Calendar className="w-4 h-4 text-teal-600" /> Manage Clinical &amp; Schedule Dates
          </DialogTitle>
          <DialogDescription className="text-xs text-[#536c72]">
            Donor:{" "}
            <span className="font-semibold text-[#1d3840] dark:text-slate-300">
              {pickupReg?.personalInfo?.fullName}
            </span>{" "}
            ({pickupReg?.registrationId})
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3.5 py-2">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#1d3840] dark:text-slate-300 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-teal-600" />
              Scheduled Sample Collection Date:
            </label>
            <Input
              type="date"
              value={pickupDateValue}
              onChange={(e) => setPickupDateValue(e.target.value)}
              className="rounded-xl border-[#1d3840]/12 dark:border-slate-800 text-xs"
            />
            <p className="text-[10px] text-[#536c72]">
              Semen collection and cryopreservation date scheduled with partner clinic.
            </p>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#1d3840] dark:text-slate-300 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-blue-500" />
              Recruitment Date:
            </label>
            <Input
              type="date"
              value={recruitmentDateValue}
              onChange={(e) => setRecruitmentDateValue(e.target.value)}
              className="rounded-xl border-[#1d3840]/12 dark:border-slate-800 text-xs"
            />
            <p className="text-[10px] text-[#536c72]">
              Donor onboarding and recruitment confirmation date.
            </p>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#1d3840] dark:text-slate-300 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-emerald-500" />
              Supply Date:
            </label>
            <Input
              type="date"
              value={supplyDateValue}
              onChange={(e) => setSupplyDateValue(e.target.value)}
              className="rounded-xl border-[#1d3840]/12 dark:border-slate-800 text-xs"
            />
            <p className="text-[10px] text-[#536c72]">
              Scheduled or completed clinic sample dispatch / supply date.
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[#1d3840]/10 dark:border-slate-800">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="rounded-xl text-xs"
              disabled={savingPickupDate}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={onSave}
              disabled={savingPickupDate}
              className="bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs"
            >
              {savingPickupDate ? "Saving..." : "Save Dates"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
