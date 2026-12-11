"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Clock, Loader2 } from "lucide-react";

interface EggHistoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  historyTargetName: string;
  auditsLoading: boolean;
  auditLogs: any[];
}

export default function EggHistoryDialog({
  open,
  onOpenChange,
  historyTargetName,
  auditsLoading,
  auditLogs,
}: EggHistoryDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl bg-white dark:bg-slate-950 p-6 border dark:border-slate-800">
        <DialogHeader>
          <DialogTitle className="text-base font-bold text-[#162d34] dark:text-white flex items-center gap-1.5">
            <Clock className="w-5 h-5 text-teal-600" />
            Registration Edit History
          </DialogTitle>
          <DialogDescription className="text-xs">
            Audit log chain of status transitions and updates for &quot;{historyTargetName}&quot;.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-3 text-xs">
          {auditsLoading ? (
            <div className="flex justify-center items-center py-10 gap-2 text-[#536c72]">
              <Loader2 className="w-5 h-5 animate-spin" /> Fetching history chain...
            </div>
          ) : auditLogs.length === 0 ? (
            <div className="text-center py-10 text-[#536c72] italic">
              No edit or status logs recorded for this registration record.
            </div>
          ) : (
            <div className="space-y-4 max-h-[350px] overflow-y-auto pl-1 border-l-2 border-[#1d3840]/12 dark:border-slate-800">
              {auditLogs.map((log: any, index: number) => (
                <div key={index} className="text-xs pl-4 relative">
                  <div className="absolute -left-[5px] top-1.5 w-2 h-2 rounded-full bg-teal-500" />
                  <div className="font-bold text-[#162d34] dark:text-slate-200">{log.action}</div>
                  <p className="text-[11px] text-[#41595f] dark:text-[#536c72] mt-0.5 leading-relaxed">
                    {log.details}
                  </p>
                  <div className="text-[10px] text-[#536c72] mt-1 flex justify-between">
                    <span>
                      By: <strong>{log.performedBy}</strong>
                    </span>
                    <span>{new Date(log.createdAt).toLocaleString("en-IN")}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-end pt-2 border-t dark:border-slate-800">
            <Button
              onClick={() => onOpenChange(false)}
              className="rounded-xl text-xs h-9 px-4 bg-[#edf5f2] hover:bg-slate-200 text-[#1d3840] dark:bg-slate-900 dark:hover:bg-slate-800 dark:text-slate-300 cursor-pointer border dark:border-slate-800"
            >
              Close History
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
