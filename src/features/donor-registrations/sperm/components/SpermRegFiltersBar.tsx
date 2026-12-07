"use client";

import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, RotateCcw } from "lucide-react";
import { BLOOD_GROUPS, SpermRegTab } from "../constants";

interface SpermRegFiltersBarProps {
  search: string;
  onSearchChange: (val: string) => void;
  statusFilter: string;
  onStatusFilterChange: (val: string) => void;
  bloodGroupFilter: string;
  onBloodGroupFilterChange: (val: string) => void;
  activeTab: SpermRegTab;
  onSetActiveTab: (tab: SpermRegTab) => void;
}

export function SpermRegFiltersBar({
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  bloodGroupFilter,
  onBloodGroupFilterChange,
  activeTab,
  onSetActiveTab,
}: SpermRegFiltersBarProps) {
  return (
    <Card className="p-3.5 sm:p-4 rounded-2xl border bg-card shadow-xs space-y-3.5">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80 md:w-96">
          <Input
            placeholder="Search code, name, father name, mother name, phone, aadhaar..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9 pr-4 h-10 text-xs rounded-xl"
          />
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end flex-wrap">
          <select
            value={statusFilter}
            onChange={(e) => {
              const val = e.target.value;
              onStatusFilterChange(val);
              if (val === "NEW" || val === "SUBMITTED") onSetActiveTab("new");
              else if (val === "DRAFT") onSetActiveTab("draft");
              else if (
                val === "UNDER_REVIEW" ||
                val === "DOCUMENTS_VERIFIED" ||
                val === "AFFIDAVIT_UPLOADED"
              )
                onSetActiveTab("in_process");
              else if (
                val === "APPROVED" ||
                val === "FILE_COMPLETED" ||
                val === "WAITING_FORM13" ||
                val === "COMPLETED"
              )
                onSetActiveTab("approved");
              else if (val === "REJECTED") onSetActiveTab("rejected");
              else if (val === "SUSPENDED") onSetActiveTab("suspended");
            }}
            className="h-10 px-3 rounded-xl border border-input bg-background text-xs cursor-pointer"
          >
            {activeTab === "new" ? (
              <>
                <option value="">All New Registrations</option>
                <option value="NEW">New</option>
                <option value="SUBMITTED">Submitted</option>
              </>
            ) : activeTab === "in_process" ? (
              <>
                <option value="">All In Process</option>
                <option value="UNDER_REVIEW">Under Review</option>
                <option value="DOCUMENTS_VERIFIED">Documents Verified</option>
                <option value="AFFIDAVIT_UPLOADED">Affidavit Uploaded</option>
              </>
            ) : activeTab === "approved" ? (
              <>
                <option value="">All Approved</option>
                <option value="APPROVED">Approved</option>
                <option value="FILE_COMPLETED">File Completed</option>
                <option value="WAITING_FORM13">Waiting Form 13</option>
              </>
            ) : activeTab === "draft" ? (
              <>
                <option value="">All Drafts</option>
                <option value="DRAFT">Draft (Incomplete)</option>
              </>
            ) : activeTab === "under_review" ? (
              <option value="UNDER_REVIEW">Under Review</option>
            ) : activeTab === "documents_verified" ? (
              <option value="DOCUMENTS_VERIFIED">Documents Verified</option>
            ) : activeTab === "affidavit_uploaded" ? (
              <option value="AFFIDAVIT_UPLOADED">Affidavit Uploaded</option>
            ) : activeTab === "rejected" ? (
              <option value="REJECTED">Rejected</option>
            ) : activeTab === "suspended" ? (
              <option value="SUSPENDED">Suspended</option>
            ) : (
              <>
                <option value="">All Registration Statuses</option>
                <option value="NEW">New</option>
                <option value="SUBMITTED">Submitted</option>
                <option value="DRAFT">Draft</option>
                <option value="DOCUMENTS_VERIFIED">Documents Verified</option>
                <option value="AFFIDAVIT_UPLOADED">Affidavit Uploaded</option>
                <option value="UNDER_REVIEW">Under Review</option>
                <option value="APPROVED">Approved</option>
                <option value="FILE_COMPLETED">File Completed</option>
                <option value="WAITING_FORM13">Waiting Form 13</option>
                <option value="REJECTED">Rejected</option>
                <option value="SUSPENDED">Suspended</option>
              </>
            )}
          </select>

          <select
            value={bloodGroupFilter}
            onChange={(e) => onBloodGroupFilterChange(e.target.value)}
            className="h-10 px-3 rounded-xl border border-input bg-background text-xs cursor-pointer"
          >
            <option value="">All Blood Groups</option>
            {BLOOD_GROUPS.map((bg) => (
              <option key={bg} value={bg}>
                {bg}
              </option>
            ))}
          </select>

          {(search || statusFilter || bloodGroupFilter) && (
            <Button
              variant="ghost"
              onClick={() => {
                onSearchChange("");
                onStatusFilterChange("");
                onBloodGroupFilterChange("");
              }}
              className="h-10 px-3 text-xs text-rose-600 gap-1"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
