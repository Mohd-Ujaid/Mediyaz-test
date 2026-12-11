"use client";

import { useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Receipt,
  ShieldAlert,
} from "lucide-react";

export interface PendingReviewItem {
  id: string;
  registrationId: string;
  fullName: string;
  bloodGroup: string;
  donorType: "egg" | "sperm";
  status: string;
  createdAt: string;
  href: string;
}

export interface UnpaidInvoiceItem {
  id: string;
  invoiceNumber: string;
  hospitalName: string;
  donorName: string;
  donorType: string;
  billed: number;
  received: number;
  due: number;
  status: string;
  createdAt: string;
  href: string;
}

export interface PendingDeletionItem {
  id: string;
  resourceType: string;
  resourceTitle: string;
  reason: string;
  requestedByName: string;
  createdAt: string;
  href: string;
}

export interface ActionQueuesData {
  pendingReviews: PendingReviewItem[];
  pendingReviewsTotal: number;
  unpaidInvoices: UnpaidInvoiceItem[];
  unpaidInvoicesTotal: number;
  pendingDeletions: PendingDeletionItem[];
  pendingDeletionsTotal: number;
}

interface ActionRequiredPanelProps {
  queues: ActionQueuesData;
}

function formatInr(amount: number) {
  return "₹" + (amount || 0).toLocaleString("en-IN");
}

function formatShortDate(iso: string) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export function ActionRequiredPanel({ queues }: ActionRequiredPanelProps) {
  const [activeTab, setActiveTab] = useState<"reviews" | "invoices" | "deletions">("reviews");

  const totalActionItems =
    (queues.pendingReviewsTotal || 0) +
    (queues.unpaidInvoicesTotal || 0) +
    (queues.pendingDeletionsTotal || 0);

  const tabs = [
    {
      id: "reviews" as const,
      label: "Reviews",
      desktopLabel: "Pending Reviews",
      count: queues.pendingReviewsTotal || 0,
      icon: ClipboardList,
      viewAllHref: "/manage-registrations",
      viewAllLabel: "Open Screening Queue",
    },
    {
      id: "invoices" as const,
      label: "Invoices",
      desktopLabel: "Unpaid Invoices",
      count: queues.unpaidInvoicesTotal || 0,
      icon: Receipt,
      viewAllHref: "/invoices",
      viewAllLabel: "Open Invoice Tracker",
    },
    {
      id: "deletions" as const,
      label: "Deletions",
      desktopLabel: "Deletions",
      count: queues.pendingDeletionsTotal || 0,
      icon: ShieldAlert,
      viewAllHref: "/deletion-requests",
      viewAllLabel: "Review Deletions",
    },
  ];

  const currentTabMeta = tabs.find((t) => t.id === activeTab) || tabs[0];
  const visibleCount =
    activeTab === "reviews"
      ? Math.min(5, queues.pendingReviews.length)
      : activeTab === "invoices"
        ? Math.min(5, queues.unpaidInvoices.length)
        : Math.min(5, queues.pendingDeletions.length);

  return (
    <Card className="lg:col-span-8 flex flex-col justify-between overflow-hidden shadow-subtle min-w-0">
      <CardHeader className="p-4 sm:p-5 pb-3.5 border-b border-border">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#faf7f0] dark:bg-[#2a2518] border border-[#e3c582]/50 text-[#9c7624] dark:text-[#e3c582] flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <CardTitle className="text-[15px] font-semibold text-foreground flex items-center gap-2 flex-wrap">
                <span>Action Required</span>
                <span
                  className={`text-xs font-semibold px-2 py-0.5 rounded-md tabular-nums ${
                    totalActionItems > 0
                      ? "bg-[#faf7f0] text-[#9c7624] border border-[#e3c582]/50 dark:bg-[#2a2518] dark:text-[#e3c582]"
                      : "bg-secondary text-primary"
                  }`}
                >
                  {totalActionItems} open
                </span>
              </CardTitle>
              <CardDescription className="text-xs mt-0.5">
                Priority bottlenecks across screening, receivables, and governance
              </CardDescription>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Action required queues"
            className="grid grid-cols-3 md:inline-flex items-center gap-1 bg-secondary p-1 rounded-xl shrink-0 w-full md:w-auto"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`focus-ring min-h-[40px] md:min-h-[32px] px-2 md:px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? "bg-card text-primary shadow-2xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 hidden sm:inline shrink-0" aria-hidden="true" />
                  <span className="md:hidden">{tab.label}</span>
                  <span className="hidden md:inline">{tab.desktopLabel}</span>
                  <span
                    className={`px-1.5 rounded text-[11px] tabular-nums ${
                      tab.count > 0
                        ? isSelected
                          ? "bg-secondary text-primary font-bold"
                          : "bg-card/80 text-foreground font-semibold"
                        : "text-muted-foreground"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-4 sm:p-5 pt-2 flex-1 flex flex-col justify-between gap-3">
        {activeTab === "reviews" &&
          (queues.pendingReviews.length === 0 ? (
            <EmptyQueueState
              title="All donor intakes reviewed"
              description="There are no pending egg or sperm donor applications waiting for clinical review."
            />
          ) : (
            <div className="divide-y divide-border">
              {queues.pendingReviews.slice(0, 5).map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  className="focus-ring group min-h-[52px] py-3 px-2 -mx-2 rounded-xl hover:bg-secondary/60 active:bg-secondary flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[13px] font-semibold text-foreground group-hover:text-primary truncate transition-colors">
                        {item.fullName}
                      </span>
                      <span
                        className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded shrink-0 ${
                          item.donorType === "egg"
                            ? "bg-[#c53b2c]/10 text-[#c53b2c]"
                            : "bg-secondary text-primary"
                        }`}
                      >
                        {item.donorType}
                      </span>
                      {item.bloodGroup && item.bloodGroup !== "—" && (
                        <span className="text-[11px] font-semibold text-muted-foreground tabular-nums">
                          {item.bloodGroup}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 tabular-nums truncate">
                      {item.registrationId} · Submitted {formatShortDate(item.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                    <StatusBadge status={item.status} size="xs" />
                    <ChevronRight
                      className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              ))}
            </div>
          ))}

        {activeTab === "invoices" &&
          (queues.unpaidInvoices.length === 0 ? (
            <EmptyQueueState
              title="All clinic invoices settled"
              description="No outstanding clinic receivables in the selected window."
            />
          ) : (
            <div className="divide-y divide-border">
              {queues.unpaidInvoices.slice(0, 5).map((inv) => (
                <Link
                  key={`${inv.id}-${inv.invoiceNumber}`}
                  href={inv.href}
                  className="focus-ring group min-h-[52px] py-3 px-2 -mx-2 rounded-xl hover:bg-secondary/60 active:bg-secondary flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[13px] font-semibold text-foreground group-hover:text-primary truncate transition-colors">
                        {inv.hospitalName}
                      </span>
                      <span className="text-[11px] font-medium text-muted-foreground tabular-nums truncate">
                        {inv.invoiceNumber}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 truncate tabular-nums">
                      {inv.donorName} · Billed {formatInr(inv.billed)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
                    <div className="flex items-center sm:flex-col sm:items-end gap-2 sm:gap-0.5 tabular-nums">
                      <p className="text-xs font-bold text-[#c53b2c]">Due {formatInr(inv.due)}</p>
                      <StatusBadge status={inv.status} size="xs" />
                    </div>
                    <ChevronRight
                      className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              ))}
            </div>
          ))}

        {activeTab === "deletions" &&
          (queues.pendingDeletions.length === 0 ? (
            <EmptyQueueState
              title="No pending deletion requests"
              description="All staff deletion requests have been reviewed and resolved."
            />
          ) : (
            <div className="divide-y divide-border">
              {queues.pendingDeletions.slice(0, 5).map((del) => (
                <Link
                  key={del.id}
                  href={del.href}
                  className="focus-ring group min-h-[52px] py-3 px-2 -mx-2 rounded-xl hover:bg-secondary/60 active:bg-secondary flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[13px] font-semibold text-foreground group-hover:text-primary truncate transition-colors">
                        {del.resourceTitle}
                      </span>
                      <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-secondary text-muted-foreground">
                        {del.resourceType.replace(/_/g, " ")}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                      By {del.requestedByName} · {del.reason}
                    </p>
                  </div>
                  <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                    <span className="text-[11px] text-muted-foreground tabular-nums">
                      {formatShortDate(del.createdAt)}
                    </span>
                    <ChevronRight
                      className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              ))}
            </div>
          ))}

        <div className="pt-3 border-t border-border flex items-center justify-between gap-2 text-xs">
          <span className="text-muted-foreground tabular-nums">
            {visibleCount > 0 ? `Top ${visibleCount} priority items` : "Queue clear"}
          </span>
          <Link
            href={currentTabMeta.viewAllHref}
            className="focus-ring min-h-[36px] sm:min-h-0 rounded inline-flex items-center gap-0.5 font-semibold text-primary hover:text-[#c53b2c] transition-colors"
          >
            {currentTabMeta.viewAllLabel} <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

function EmptyQueueState({ title, description }: { title: string; description: string }) {
  return (
    <div className="py-8 sm:py-10 px-4 text-center rounded-xl bg-muted/40 border border-dashed border-border my-2">
      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mx-auto mb-1.5" aria-hidden="true" />
      <p className="text-sm font-semibold text-foreground">{title}</p>
      <p className="text-xs text-muted-foreground mt-0.5 max-w-sm mx-auto">{description}</p>
    </div>
  );
}
