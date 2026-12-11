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
import { Calendar, MapPin } from "lucide-react";

interface EggPickupModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pickupReg: any | null;
  pickupDateValue: string;
  setPickupDateValue: (val: string) => void;
  pickupLocationValue: string;
  setPickupLocationValue: (val: string) => void;
  savingPickupDate: boolean;
  onSave: () => void;
}

export default function EggPickupModal({
  open,
  onOpenChange,
  pickupReg,
  pickupDateValue,
  setPickupDateValue,
  pickupLocationValue,
  setPickupLocationValue,
  savingPickupDate,
  onSave,
}: EggPickupModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl p-5">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-sm font-bold text-[#162d34] dark:text-white">
            <Calendar className="w-4 h-4 text-teal-600" /> Set Oocyte Pickup Date
          </DialogTitle>
          <DialogDescription className="text-xs text-[#536c72]">
            Donor:{" "}
            <span className="font-semibold text-[#1d3840] dark:text-slate-300">
              {pickupReg?.personalInfo?.fullName}
            </span>{" "}
            ({pickupReg?.registrationId})
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#1d3840] dark:text-slate-300 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-rose-500" />
              Scheduled Oocyte Retrieval / Pickup Date:
            </label>
            <Input
              type="date"
              value={pickupDateValue}
              onChange={(e) => setPickupDateValue(e.target.value)}
              className="rounded-xl border-[#1d3840]/12 dark:border-slate-800 text-xs font-medium"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#1d3840] dark:text-slate-300 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-teal-600" />
              Donor OPU / Pickup Location:
            </label>
            <Input
              type="text"
              placeholder="e.g. Apollo Fertility, OT Room / City Clinic"
              value={pickupLocationValue}
              onChange={(e) => setPickupLocationValue(e.target.value)}
              className="rounded-xl border-[#1d3840]/12 dark:border-slate-800 text-xs font-medium"
            />
            <p className="text-[11px] text-[#536c72] dark:text-[#536c72]">
              Hospital/center operation theatre or clinic where donor OPU retrieval is conducted (appears in Clinic Ledger).
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#1d3840]/10 dark:border-slate-800">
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
              className="bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold gap-1 shadow-xs"
            >
              {savingPickupDate ? "Saving..." : "Save Pickup Date"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
