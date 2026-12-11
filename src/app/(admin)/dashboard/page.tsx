"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DashboardSkeleton } from "@/components/ui/dashboard-skeleton";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  ClinicalIntelligenceRow,
  type ScreeningFunnelStage,
  type ReferralSourceItem,
  type ComplianceRadarPoint,
} from "@/features/dashboard/components/ClinicalIntelligenceRow";
import {
  ActionRequiredPanel,
  type ActionQueuesData,
} from "@/features/dashboard/components/ActionRequiredPanel";
import { exportDashboardCsv } from "@/features/dashboard/utils/exportDashboardCsv";
import {
  Activity,
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  Award,
  BarChart3,
  Building2,
  Calendar,
  ChevronRight,
  ClipboardList,
  Dna,
  DollarSign,
  Download,
  FileCheck2,
  FileText,
  Heart,
  Layers,
  LayoutGrid,
  MessageSquare,
  Minus,
  Receipt,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import {
  AreaChart,
  Area,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";
import { toast } from "sonner";
import Link from "next/link";

const CHART_COLORS = {
  teal: "#285b63",
  deepTeal: "#1d3840",
  coral: "#c53b2c",
  emerald: "#10b981",
  amber: "#d9a441",
  slate: "#536c72",
} as const;

type RangeKey = "30d" | "90d" | "6m" | "12m" | "all";
type ModalityKey = "all" | "egg" | "sperm";

const RANGE_OPTIONS: Array<{ id: RangeKey; label: string }> = [
  { id: "30d", label: "30D" },
  { id: "90d", label: "90D" },
  { id: "6m", label: "6M" },
  { id: "12m", label: "12M" },
  { id: "all", label: "All Time" },
];

const MODALITY_OPTIONS: Array<{ id: ModalityKey; label: string }> = [
  { id: "all", label: "All Donors" },
  { id: "egg", label: "Egg" },
  { id: "sperm", label: "Sperm" },
];

const CLINICAL_OPERATIONS = [
  {
    href: "/manage-registrations",
    label: "Egg Donor Registry",
    hint: "Screen & verify oocyte profiles",
    icon: Dna,
    tone: "text-[#c53b2c] bg-[#c53b2c]/10",
  },
  {
    href: "/manage-sperm-registrations",
    label: "Sperm Donor Registry",
    hint: "Manage semen donor screening",
    icon: Dna,
    tone: "text-primary bg-secondary",
  },
  {
    href: "/hospitals/completed-files",
    label: "Completed Dossiers",
    hint: "Statutory Form 13/14 & print files",
    icon: FileCheck2,
    tone: "text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50",
  },
  {
    href: "/invoices",
    label: "Invoice Tracker",
    hint: "Clinic billing & payment settlements",
    icon: Receipt,
    tone: "text-primary bg-secondary",
  },
  {
    href: "/ledger",
    label: "Accounts Ledger",
    hint: "Clinic statements & reconciliation",
    icon: DollarSign,
    tone: "text-[#9c7624] dark:text-[#e3c582] bg-[#faf7f0] dark:bg-[#2a2518]",
  },
] as const;

const ACTIVITY_FILTERS = [
  { id: "all", label: "All" },
  { id: "registration", label: "Intakes" },
  { id: "inquiry", label: "Queries" },
  { id: "audit", label: "Audits" },
] as const;

type ActivityFilterId = (typeof ACTIVITY_FILTERS)[number]["id"];

interface BloodGroupStat {
  bloodGroup: string;
  units: number;
}

interface MonthlyAnalytic {
  month: string;
  inquiries: number;
  registrations: number;
  bookings: number;
  eggCycles?: number;
  spermCycles?: number;
  invoicedAmount: number;
  receivedAmount: number;
  rewardsPaid: number;
  netMargin?: number;
}

interface ActivityItem {
  type: string;
  title: string;
  details: string;
  status: string;
  timestamp: string;
}

interface PartnerClinic {
  id?: string;
  name: string;
  shortName?: string;
  city: string;
  totalDonors: number;
  eggDonors: number;
  spermDonors: number;
  billed: number;
  received?: number;
}

interface DonorModalityStat {
  name: string;
  count: number;
  share: number;
  billed: number;
  fill?: string;
}

interface DashboardDeltas {
  label: string;
  activeDonorsPct: number | null;
  registrationsPct: number | null;
  invoicedPct: number | null;
  inquiriesPct: number | null;
}

interface DashboardStats {
  totalBookings: number;
  pendingBookings: number;
  totalRegistrations: number;
  pendingRegistrations: number;
  approvedRegistrations: number;
  draftRegistrations: number;
  rejectedRegistrations: number;
  suspendedRegistrations: number;
  totalServices: number;
  totalMessages: number;
  totalReviews: number;
  pendingReviews: number;
  totalInquiries: number;
  totalConsultations: number;
  activeDonors: number;
  spermDonors: number;
  eggDonors: number;
  totalHospitals: number;
  activeHospitals: number;
  totalInvoicedAmount: number;
  totalReceivedAmount: number;
  totalPendingReceivables: number;
  paidInvoicesCount: number;
  pendingInvoicesCount: number;
  bloodGroupStats: BloodGroupStat[];
  conversionRate: string;
  referralCount: number;
  totalRewardsPaid: number;
  pendingRewards: number;
  referralDistribution: ReferralSourceItem[];
  complianceRadar: ComplianceRadarPoint[];
  complianceSampleSize?: number;
  screeningFunnel: ScreeningFunnelStage[];
  monthlyAnalytics: MonthlyAnalytic[];
  recentActivities: ActivityItem[];
  topPartnerClinics: PartnerClinic[];
  totalAllocatedDonors: number;
  donorModalityStats: DonorModalityStat[];
  deltas: DashboardDeltas;
  actionQueues: ActionQueuesData;
}

const INITIAL_STATS: DashboardStats = {
  totalBookings: 0,
  pendingBookings: 0,
  totalRegistrations: 0,
  pendingRegistrations: 0,
  approvedRegistrations: 0,
  draftRegistrations: 0,
  rejectedRegistrations: 0,
  suspendedRegistrations: 0,
  totalServices: 0,
  totalMessages: 0,
  totalReviews: 0,
  pendingReviews: 0,
  totalInquiries: 0,
  totalConsultations: 0,
  activeDonors: 0,
  spermDonors: 0,
  eggDonors: 0,
  totalHospitals: 0,
  activeHospitals: 0,
  totalInvoicedAmount: 0,
  totalReceivedAmount: 0,
  totalPendingReceivables: 0,
  paidInvoicesCount: 0,
  pendingInvoicesCount: 0,
  bloodGroupStats: [],
  conversionRate: "0.0",
  referralCount: 0,
  totalRewardsPaid: 0,
  pendingRewards: 0,
  referralDistribution: [],
  complianceRadar: [],
  complianceSampleSize: 0,
  screeningFunnel: [],
  monthlyAnalytics: [],
  recentActivities: [],
  topPartnerClinics: [],
  totalAllocatedDonors: 0,
  donorModalityStats: [],
  deltas: {
    label: "vs prev 30d",
    activeDonorsPct: null,
    registrationsPct: null,
    invoicedPct: null,
    inquiriesPct: null,
  },
  actionQueues: {
    pendingReviews: [],
    pendingReviewsTotal: 0,
    unpaidInvoices: [],
    unpaidInvoicesTotal: 0,
    pendingDeletions: [],
    pendingDeletionsTotal: 0,
  },
};

const TOOLTIP_STYLE = {
  borderRadius: 10,
  border: "1px solid var(--border)",
  backgroundColor: "var(--card)",
  color: "var(--foreground)",
  boxShadow: "0 10px 28px -8px rgba(22, 45, 52, 0.14)",
  fontSize: 12,
};

function formatInr(amount: number) {
  return "₹" + (amount || 0).toLocaleString("en-IN");
}

function formatAxisInr(val: number) {
  if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
  if (val >= 1000) return `₹${(val / 1000).toFixed(0)}k`;
  return `₹${val}`;
}

function formatSyncTime(date: Date | null) {
  if (!date) return "";
  return date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
}

function formatRelativeTime(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const diffMin = Math.floor((Date.now() - date.getTime()) / 60000);
  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return date.toLocaleDateString("en-IN", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function DeltaPill({ pct, label }: { pct: number | null; label: string }) {
  if (pct === null || Number.isNaN(pct)) return null;
  const isPositive = pct > 0;
  const isNegative = pct < 0;
  const toneClass = isPositive
    ? "bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800"
    : isNegative
      ? "bg-rose-50 text-[#c53b2c] border-rose-200/80 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800"
      : "bg-secondary text-muted-foreground border-border";

  return (
    <span
      className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md border text-[11px] font-semibold tabular-nums ${toneClass}`}
      title={`${pct > 0 ? "+" : ""}${pct}% ${label}`}
    >
      {isPositive ? (
        <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
      ) : isNegative ? (
        <ArrowDownRight className="w-3 h-3" aria-hidden="true" />
      ) : (
        <Minus className="w-3 h-3" aria-hidden="true" />
      )}
      <span>{pct > 0 ? `+${pct}%` : `${pct}%`}</span>
    </span>
  );
}

export default function AdminDashboard() {
  const [mounted, setMounted] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);

  const [range, setRange] = useState<RangeKey>("all");
  const [modality, setModality] = useState<ModalityKey>("all");

  const [chartView, setChartView] = useState<"clinical" | "cycles" | "financial">("clinical");
  const [bloodView, setBloodView] = useState<"cards" | "chart">("cards");
  const [partnerViewTab, setPartnerViewTab] = useState<"clinics" | "billing" | "modality">("clinics");
  const [activityFilter, setActivityFilter] = useState<ActivityFilterId>("all");

  const [stats, setStats] = useState<DashboardStats>(INITIAL_STATS);

  const loadStats = useCallback(
    async (opts?: { isBackground?: boolean; forceRefresh?: boolean; nextRange?: RangeKey; nextModality?: ModalityKey }) => {
      const targetRange = opts?.nextRange ?? range;
      const targetModality = opts?.nextModality ?? modality;
      const isBackground = opts?.isBackground ?? false;

      if (isBackground) {
        setRefreshing(true);
      } else {
        setInitialLoading(true);
      }
      setErrorMessage(null);

      try {
        const params = new URLSearchParams({
          range: targetRange,
          modality: targetModality,
        });
        if (opts?.forceRefresh) {
          params.set("refresh", "1");
        }

        const res = await fetch(`/api/stats?${params.toString()}`);
        const data = await res.json();
        if (!res.ok || !data.success) {
          const msg =
            res.status === 401
              ? "Administrative session expired. Please sign in again."
              : data.error || "Unable to load clinical analytics.";
          setErrorMessage(msg);
          toast.error(msg);
          return;
        }

        if (data.stats) {
          setStats((prev) => ({
            ...prev,
            ...data.stats,
            referralDistribution: data.stats.referralDistribution || [],
            complianceRadar: data.stats.complianceRadar || [],
            screeningFunnel: data.stats.screeningFunnel || [],
            monthlyAnalytics: data.stats.monthlyAnalytics || [],
            recentActivities: data.stats.recentActivities || [],
            bloodGroupStats: data.stats.bloodGroupStats || [],
            topPartnerClinics: data.stats.topPartnerClinics || [],
            donorModalityStats: data.stats.donorModalityStats || [],
            deltas: data.stats.deltas || INITIAL_STATS.deltas,
            actionQueues: data.stats.actionQueues || INITIAL_STATS.actionQueues,
          }));
          setHasLoadedOnce(true);
          setLastSyncedAt(new Date());
        }
      } catch (err) {
        console.error("Failed to fetch clinical analytics:", err);
        const msg = "Connection interrupted while loading clinical analytics.";
        setErrorMessage(msg);
        toast.error(msg);
      } finally {
        setInitialLoading(false);
        setRefreshing(false);
      }
    },
    [range, modality]
  );

  useEffect(() => {
    setMounted(true);
    loadStats({ isBackground: false, nextRange: "all", nextModality: "all" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRangeChange = (nextRange: RangeKey) => {
    if (nextRange === range) return;
    setRange(nextRange);
    loadStats({ isBackground: hasLoadedOnce, nextRange, nextModality: modality });
  };

  const handleModalityChange = (nextModality: ModalityKey) => {
    if (nextModality === modality) return;
    setModality(nextModality);
    loadStats({ isBackground: hasLoadedOnce, nextRange: range, nextModality });
  };

  const handleResetFilters = () => {
    setRange("all");
    setModality("all");
    loadStats({ isBackground: hasLoadedOnce, nextRange: "all", nextModality: "all" });
  };

  const handleExportCsv = () => {
    try {
      exportDashboardCsv({ range, modality, stats });
      toast.success("Dashboard summary exported to CSV.");
    } catch (err) {
      console.error("CSV export failed:", err);
      toast.error("Failed to export dashboard summary.");
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "registration":
        return <Dna className="w-4 h-4 text-[#285b63] dark:text-[#81bebf]" aria-hidden="true" />;
      case "inquiry":
        return <FileText className="w-4 h-4 text-[#c53b2c]" aria-hidden="true" />;
      case "referral":
        return <Award className="w-4 h-4 text-[#9c7624] dark:text-[#e3c582]" aria-hidden="true" />;
      case "audit":
        return <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />;
      default:
        return <MessageSquare className="w-4 h-4 text-[#1d3840] dark:text-[#81bebf]" aria-hidden="true" />;
    }
  };

  const pipelineItems = useMemo(
    () => [
      { name: "Approved & Verified", shortName: "Approved", value: Number(stats.approvedRegistrations || 0), fill: CHART_COLORS.teal },
      { name: "In Screening", shortName: "Screening", value: Number(stats.pendingRegistrations || 0), fill: CHART_COLORS.amber },
      { name: "Intake Drafts", shortName: "Drafts", value: Number(stats.draftRegistrations || 0), fill: CHART_COLORS.deepTeal },
      { name: "Rejected", shortName: "Rejected", value: Number(stats.rejectedRegistrations || 0), fill: CHART_COLORS.coral },
      { name: "Suspended", shortName: "Suspended", value: Number(stats.suspendedRegistrations || 0), fill: CHART_COLORS.slate },
    ],
    [
      stats.approvedRegistrations,
      stats.pendingRegistrations,
      stats.draftRegistrations,
      stats.rejectedRegistrations,
      stats.suspendedRegistrations,
    ]
  );

  const activePipelineSlices = useMemo(
    () => pipelineItems.filter((item) => item.value > 0),
    [pipelineItems]
  );

  const filteredActivities = useMemo(() => {
    if (activityFilter === "all") return stats.recentActivities;
    return stats.recentActivities.filter((a) => a.type === activityFilter);
  }, [stats.recentActivities, activityFilter]);

  const partnerBillingData = useMemo(
    () =>
      (stats.topPartnerClinics || []).map((h) => ({
        name: h.shortName || (h.name.length > 14 ? `${h.name.slice(0, 13)}…` : h.name),
        billed: h.billed || 0,
        received: h.received || 0,
      })),
    [stats.topPartnerClinics]
  );

  const trajectoryTotals = useMemo(() => {
    const list = stats.monthlyAnalytics || [];
    return list.reduce(
      (acc, m) => ({
        inquiries: acc.inquiries + (m.inquiries || 0),
        registrations: acc.registrations + (m.registrations || 0),
        bookings: acc.bookings + (m.bookings || 0),
        eggCycles: acc.eggCycles + (m.eggCycles || 0),
        spermCycles: acc.spermCycles + (m.spermCycles || 0),
        invoiced: acc.invoiced + (m.invoicedAmount || 0),
        received: acc.received + (m.receivedAmount || 0),
        netMargin: acc.netMargin + (m.netMargin || 0),
      }),
      {
        inquiries: 0,
        registrations: 0,
        bookings: 0,
        eggCycles: 0,
        spermCycles: 0,
        invoiced: 0,
        received: 0,
        netMargin: 0,
      }
    );
  }, [stats.monthlyAnalytics]);

  const donorTotalForRatio = Math.max(stats.eggDonors + stats.spermDonors, 1);
  const eggSharePercent = Math.round((stats.eggDonors / donorTotalForRatio) * 100);
  const collectionRate =
    stats.totalInvoicedAmount > 0
      ? Math.min(100, Math.round((stats.totalReceivedAmount / stats.totalInvoicedAmount) * 100))
      : 0;
  const maxBloodUnits = Math.max(...(stats.bloodGroupStats || []).map((b) => b.units), 1);
  const totalBloodProfiles = (stats.bloodGroupStats || []).reduce((acc, b) => acc + (b.units || 0), 0);
  const hasMonthlyData = (stats.monthlyAnalytics || []).length > 0;
  const totalModalityCount = (stats.donorModalityStats || []).reduce(
    (acc, item) => acc + (item.count || 0),
    0
  );
  const hasActiveFilters = range !== "all" || modality !== "all";

  if (!mounted) return null;

  return (
    <div className="space-y-5 sm:space-y-6 pb-[max(3rem,env(safe-area-inset-bottom))]">
      {/* Streamlined Command Header + Cohesive Filter Strip */}
      <header className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-heading text-xl sm:text-2xl lg:text-[28px] font-bold text-foreground tracking-[-0.025em] leading-tight">
              Clinical &amp; Regulatory Command Center
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>ART donor screening, affiliate clinic allocations, and billing ledger</span>
              {lastSyncedAt && (
                <>
                  <span aria-hidden="true" className="text-border">·</span>
                  <span
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-primary tabular-nums"
                    title={`Last synced at ${lastSyncedAt.toLocaleTimeString("en-IN")}`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${refreshing ? "bg-[#d9a441] animate-pulse" : "bg-primary"}`}
                      aria-hidden="true"
                    />
                    {refreshing ? "Syncing…" : `Updated ${formatSyncTime(lastSyncedAt)}`}
                  </span>
                </>
              )}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0 w-full sm:w-auto">
            <Button
              variant="outline"
              size="sm"
              onClick={() => loadStats({ isBackground: hasLoadedOnce, forceRefresh: true })}
              disabled={initialLoading || refreshing}
              className="min-h-[44px] sm:min-h-[38px] w-full sm:w-auto"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${refreshing ? "animate-spin text-primary" : "text-muted-foreground"}`}
                aria-hidden="true"
              />
              <span>{refreshing ? "Syncing" : "Sync"}</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCsv}
              disabled={!hasLoadedOnce || initialLoading}
              className="min-h-[44px] sm:min-h-[38px] w-full sm:w-auto"
            >
              <Download className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
              <span>Export CSV</span>
            </Button>

            <Link
              href="/donor-registrations/egg"
              className="col-span-2 sm:col-span-1 focus-ring min-h-[44px] sm:min-h-[38px] px-4 py-2 rounded-xl bg-[#1d3840] hover:bg-[#162d34] dark:bg-primary dark:hover:bg-primary/90 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors duration-150 w-full sm:w-auto"
            >
              <span>Intake Pipeline</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Unified Filter Toolbar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-3 sm:py-2.5 sm:px-3.5 rounded-2xl bg-card border border-border">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-2.5 w-full md:w-auto">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground shrink-0">
              <Calendar className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
              <span>Window</span>
            </span>
            <div
              role="tablist"
              aria-label="Dashboard timeframe filter"
              className="grid grid-cols-5 sm:inline-flex items-center gap-0.5 bg-secondary p-1 sm:p-0.5 rounded-xl sm:rounded-lg w-full sm:w-auto"
            >
              {RANGE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={range === opt.id}
                  onClick={() => handleRangeChange(opt.id)}
                  className={`focus-ring min-h-[40px] sm:min-h-[30px] px-1.5 sm:px-2.5 py-1 text-xs font-semibold rounded-lg sm:rounded-md transition-colors cursor-pointer text-center whitespace-nowrap ${
                    range === opt.id
                      ? "bg-card text-primary shadow-2xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {opt.id === "all" ? (
                    <>
                      <span className="sm:hidden">All</span>
                      <span className="hidden sm:inline">All Time</span>
                    </>
                  ) : (
                    opt.label
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-2.5 w-full md:w-auto">
            <div className="flex items-center justify-between sm:justify-start gap-2">
              <span className="text-xs font-semibold text-muted-foreground">Modality</span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="sm:hidden focus-ring text-xs font-semibold text-primary inline-flex items-center gap-1 px-2 py-1 rounded-md cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  Reset
                </button>
              )}
            </div>
            <div
              role="tablist"
              aria-label="Donor modality filter"
              className="grid grid-cols-3 sm:inline-flex items-center gap-0.5 bg-secondary p-1 sm:p-0.5 rounded-xl sm:rounded-lg w-full sm:w-auto"
            >
              {MODALITY_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={modality === opt.id}
                  onClick={() => handleModalityChange(opt.id)}
                  className={`focus-ring min-h-[40px] sm:min-h-[30px] px-2 sm:px-2.5 py-1 text-xs font-semibold rounded-lg sm:rounded-md transition-colors cursor-pointer text-center whitespace-nowrap ${
                    modality === opt.id
                      ? "bg-card text-primary shadow-2xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="hidden sm:inline-flex focus-ring text-xs font-semibold text-muted-foreground hover:text-primary items-center gap-1 px-2 py-1 rounded-md transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                Reset
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Inline Error / Recovery Banner */}
      {errorMessage && (
        <div
          role="alert"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-xl border border-[#c53b2c]/30 bg-[#c53b2c]/5 text-foreground"
        >
          <div className="flex items-start sm:items-center gap-2.5 text-sm">
            <AlertCircle className="w-4 h-4 text-[#c53b2c] shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
            <span>
              <strong className="font-semibold">Telemetry sync failed:</strong> {errorMessage}
              {hasLoadedOnce ? " Showing last synced figures." : ""}
            </span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => loadStats({ isBackground: hasLoadedOnce, forceRefresh: true })}
            disabled={refreshing || initialLoading}
            className="shrink-0 self-start sm:self-auto"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            Retry
          </Button>
        </div>
      )}

      {initialLoading && !hasLoadedOnce ? (
        <DashboardSkeleton />
      ) : !hasLoadedOnce && errorMessage ? (
        <Card className="p-8 text-center shadow-subtle">
          <div className="max-w-md mx-auto space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#c53b2c]/10 text-[#c53b2c] flex items-center justify-center mx-auto">
              <AlertCircle className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="text-base font-semibold text-foreground">Unable to load dashboard telemetry</h2>
            <p className="text-sm text-muted-foreground">{errorMessage}</p>
            <div className="pt-1">
              <Button onClick={() => loadStats({ isBackground: false, forceRefresh: true })}>
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                Try Again
              </Button>
            </div>
          </div>
        </Card>
      ) : (
        <div className={`space-y-6 transition-opacity duration-150 ${refreshing ? "opacity-75" : "opacity-100"}`}>
          {/* Tier 1: Unified 4-Column Executive KPI Ledger Band (gap-px hairlines — zero phantom borders at 1/2/4 cols) */}
          <section
            aria-label="Primary operational metrics"
            className="rounded-2xl bg-border border border-border shadow-subtle overflow-hidden"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-px">
              {/* Cell 1: Active ART Donors */}
              <div className="p-4 sm:p-5 bg-card flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground">Active ART Donors</p>
                    <div className="flex items-baseline gap-2 mt-1.5 flex-wrap">
                      <p className="text-2xl sm:text-[28px] font-bold text-foreground tabular-nums tracking-tight leading-none">
                        {stats.activeDonors.toLocaleString("en-IN")}
                      </p>
                      <DeltaPill pct={stats.deltas?.activeDonorsPct ?? null} label={stats.deltas?.label || "vs prev"} />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1.5">Approved &amp; verified gametes</p>
                  </div>
                  <div className="w-8 h-8 rounded-lg bg-secondary text-primary flex items-center justify-center shrink-0">
                    <Heart className="w-4 h-4" aria-hidden="true" />
                  </div>
                </div>

                <div className="space-y-2 pt-3 border-t border-border/70">
                  <div className="h-1.5 w-full rounded-full bg-secondary overflow-hidden flex" aria-hidden="true">
                    <div
                      className="h-full bg-[#c53b2c] transition-all duration-300"
                      style={{ width: `${stats.activeDonors > 0 ? eggSharePercent : 0}%` }}
                    />
                    <div
                      className="h-full bg-[#285b63] transition-all duration-300"
                      style={{ width: `${stats.activeDonors > 0 ? 100 - eggSharePercent : 0}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                        <span className="w-2 h-2 rounded-full bg-[#c53b2c]" aria-hidden="true" />
                        {stats.eggDonors} Egg
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                        <span className="w-2 h-2 rounded-full bg-[#285b63]" aria-hidden="true" />
                        {stats.spermDonors} Sperm
                      </span>
                    </div>
                    <Link
                      href="/manage-registrations"
                      className="focus-ring min-h-[36px] sm:min-h-0 rounded text-primary hover:text-[#c53b2c] font-semibold inline-flex items-center gap-0.5 transition-colors"
                    >
                      Registry <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>

              {/* Cell 2: Intake Applications */}
              <div className="p-4 sm:p-5 bg-card flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground">Intake Applications</p>
                    <div className="flex items-baseline gap-2 mt-1.5 flex-wrap">
                      <p className="text-2xl sm:text-[28px] font-bold text-foreground tabular-nums tracking-tight leading-none">
                        {stats.totalRegistrations.toLocaleString("en-IN")}
                      </p>
                      <DeltaPill pct={stats.deltas?.registrationsPct ?? null} label={stats.deltas?.label || "vs prev"} />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1.5">
                      {modality === "all" ? "Egg & sperm donor profiles" : `${modality === "egg" ? "Egg" : "Sperm"} donor profiles`}
                    </p>
                  </div>
                  <div className="w-8 h-8 rounded-lg bg-[#faf7f0] dark:bg-[#2a2518] border border-[#e3c582]/40 text-[#9c7624] dark:text-[#e3c582] flex items-center justify-center shrink-0">
                    <ClipboardList className="w-4 h-4" aria-hidden="true" />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-border/70 text-xs tabular-nums">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-[#9c7624] dark:text-[#e3c582] bg-[#faf7f0] dark:bg-[#2a2518] px-2 py-0.5 rounded-md border border-[#e3c582]/50">
                      {stats.pendingRegistrations} In Review
                    </span>
                    <span className="text-muted-foreground font-medium">{stats.conversionRate}% Conv.</span>
                  </div>
                  <Link
                    href="/donor-registrations/egg"
                    className="focus-ring min-h-[36px] sm:min-h-0 rounded text-primary hover:text-[#c53b2c] font-semibold inline-flex items-center gap-0.5 transition-colors shrink-0"
                  >
                    Queue <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              {/* Cell 3: Invoiced Billing */}
              <div className="p-4 sm:p-5 bg-card flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-muted-foreground">Invoiced Billing</p>
                    <div className="flex items-baseline gap-2 mt-1.5 flex-wrap">
                      <p className="text-2xl sm:text-[28px] font-bold text-foreground tabular-nums tracking-tight leading-none truncate">
                        {formatInr(stats.totalInvoicedAmount)}
                      </p>
                      <DeltaPill pct={stats.deltas?.invoicedPct ?? null} label={stats.deltas?.label || "vs prev"} />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1.5 tabular-nums">
                      {stats.paidInvoicesCount} settled · {stats.pendingInvoicesCount} pending · {collectionRate}%
                    </p>
                  </div>
                  <div className="w-8 h-8 rounded-lg bg-secondary text-primary flex items-center justify-center shrink-0">
                    <Receipt className="w-4 h-4" aria-hidden="true" />
                  </div>
                </div>

                <div className="space-y-2 pt-3 border-t border-border/70">
                  <div className="h-1.5 w-full rounded-full bg-secondary overflow-hidden" aria-hidden="true">
                    <div
                      className="h-full bg-[#285b63] rounded-full transition-all duration-300"
                      style={{ width: `${collectionRate}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
                    <div className="flex items-center gap-2.5 min-w-0 flex-wrap">
                      <span className="text-primary font-semibold">Rec: {formatInr(stats.totalReceivedAmount)}</span>
                      <span className="text-[#c53b2c] font-semibold">Due: {formatInr(stats.totalPendingReceivables)}</span>
                    </div>
                    <Link
                      href="/invoices"
                      className="focus-ring min-h-[36px] sm:min-h-0 rounded text-primary hover:text-[#c53b2c] font-semibold inline-flex items-center gap-0.5 transition-colors shrink-0"
                    >
                      Invoices <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>

              {/* Cell 4: Network & Inquiries (Compact 2-Row Split) */}
              <div className="flex flex-col gap-px bg-border">
                <Link
                  href="/hospitals"
                  className="focus-ring group flex-1 min-h-[68px] p-4 sm:px-5 bg-card hover:bg-secondary/45 active:bg-secondary flex items-center justify-between gap-3 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-secondary text-primary flex items-center justify-center shrink-0">
                      <Building2 className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-muted-foreground">Affiliate Clinics</p>
                      <div className="flex items-baseline gap-2 mt-0.5 tabular-nums">
                        <span className="text-xl font-bold text-foreground">{stats.totalHospitals}</span>
                        <span className="text-xs font-semibold text-primary">
                          {stats.activeHospitals || stats.totalHospitals} active
                        </span>
                      </div>
                    </div>
                  </div>
                  <ChevronRight
                    className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0"
                    aria-hidden="true"
                  />
                </Link>

                <Link
                  href="/inquiries"
                  className="focus-ring group flex-1 min-h-[68px] p-4 sm:px-5 bg-card hover:bg-secondary/45 active:bg-secondary flex items-center justify-between gap-3 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-secondary text-primary flex items-center justify-center shrink-0">
                      <MessageSquare className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-muted-foreground">Candidate Queries</p>
                      <div className="flex items-baseline gap-2 mt-0.5 tabular-nums flex-wrap">
                        <span className="text-xl font-bold text-foreground">{stats.totalInquiries}</span>
                        <span className="text-xs text-muted-foreground">
                          {stats.totalConsultations} consulted
                        </span>
                      </div>
                    </div>
                  </div>
                  <ChevronRight
                    className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>
          </section>

          {/* Tier 2: Above-the-Fold Action Required Worklist (8 cols) + Clinical Operations Dock (4 cols) */}
          <section aria-label="Action required queues and clinical operations" className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
            <ActionRequiredPanel queues={stats.actionQueues} />

            {/* Clinical Operations Shortcut Dock */}
            <Card className="lg:col-span-4 flex flex-col justify-between overflow-hidden shadow-subtle bg-[#faf7f0]/55 dark:bg-card">
              <CardHeader className="p-4 sm:p-5 pb-3 border-b border-border">
                <CardTitle className="text-[15px] font-semibold text-foreground">
                  Clinical Operations
                </CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  Direct jump to daily screening &amp; billing workspaces
                </CardDescription>
              </CardHeader>
              <CardContent className="p-2.5 sm:p-3 flex-1 flex flex-col justify-between">
                <div className="divide-y divide-border/70">
                  {CLINICAL_OPERATIONS.map(({ href, label, hint, icon: Icon, tone }) => (
                    <Link
                      key={href}
                      href={href}
                      className="focus-ring group min-h-[52px] flex items-center justify-between gap-3 px-2.5 py-2.5 rounded-xl hover:bg-card dark:hover:bg-secondary/60 active:bg-card transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${tone}`}>
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[13px] font-semibold text-foreground group-hover:text-primary truncate transition-colors">
                            {label}
                          </p>
                          <p className="text-[11px] text-muted-foreground truncate">{hint}</p>
                        </div>
                      </div>
                      <ChevronRight
                        className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0"
                        aria-hidden="true"
                      />
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Tier 3: Primary Analytics Studio (8 + 4) */}
          <section aria-label="Clinical, cycle, and financial analytics" className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 min-w-0">
            {/* Multi-Chart Trajectory Studio with Inline Summary Strip */}
            <Card className="lg:col-span-8 min-w-0 overflow-hidden shadow-subtle">
              <CardHeader className="p-4 sm:p-5 pb-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <CardTitle className="text-[15px] font-semibold text-foreground flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                      Clinical &amp; Operational Trajectory
                    </CardTitle>
                    <CardDescription className="text-xs mt-0.5">
                      {chartView === "clinical"
                        ? "Area trend of pre-screening inquiries, completed registrations, and consultations"
                        : chartView === "cycles"
                          ? "Monthly Egg vs. Sperm donor intake cycle volume comparison"
                          : "Gross invoiced billing vs. collections received with net margin trend"}
                    </CardDescription>
                  </div>
                  <div
                    role="tablist"
                    aria-label="Trajectory chart mode"
                    className="grid grid-cols-3 sm:inline-flex items-center gap-1 bg-secondary p-1 rounded-xl shrink-0 w-full sm:w-auto"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={chartView === "clinical"}
                      onClick={() => setChartView("clinical")}
                      className={`focus-ring min-h-[40px] sm:min-h-[32px] px-2 sm:px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors duration-150 cursor-pointer text-center whitespace-nowrap ${
                        chartView === "clinical"
                          ? "bg-card text-primary shadow-2xs"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <span className="sm:hidden">Clinical</span>
                      <span className="hidden sm:inline">Clinical Flow</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={chartView === "cycles"}
                      onClick={() => setChartView("cycles")}
                      className={`focus-ring min-h-[40px] sm:min-h-[32px] px-2 sm:px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors duration-150 cursor-pointer text-center whitespace-nowrap ${
                        chartView === "cycles"
                          ? "bg-card text-primary shadow-2xs"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Egg vs. Sperm
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={chartView === "financial"}
                      onClick={() => setChartView("financial")}
                      className={`focus-ring min-h-[40px] sm:min-h-[32px] px-2 sm:px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors duration-150 cursor-pointer text-center whitespace-nowrap ${
                        chartView === "financial"
                          ? "bg-card text-primary shadow-2xs"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <span className="sm:hidden">Billing</span>
                      <span className="hidden sm:inline">Billing &amp; Margin</span>
                    </button>
                  </div>
                </div>

                {/* Inline Period Summary Strip */}
                {hasMonthlyData && (
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-3 mt-1 border-t border-border/70 text-xs tabular-nums">
                    {chartView === "clinical" ? (
                      <>
                        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                          <span className="w-2 h-2 rounded-full bg-[#c53b2c]" aria-hidden="true" />
                          Queries: <strong className="text-foreground">{trajectoryTotals.inquiries.toLocaleString("en-IN")}</strong>
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                          <span className="w-2 h-2 rounded-full bg-[#285b63]" aria-hidden="true" />
                          Registrations: <strong className="text-foreground">{trajectoryTotals.registrations.toLocaleString("en-IN")}</strong>
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                          <span className="w-2 h-2 rounded-full bg-[#10b981]" aria-hidden="true" />
                          Consultations: <strong className="text-foreground">{trajectoryTotals.bookings.toLocaleString("en-IN")}</strong>
                        </span>
                      </>
                    ) : chartView === "cycles" ? (
                      <>
                        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                          <span className="w-2 h-2 rounded-full bg-[#c53b2c]" aria-hidden="true" />
                          Egg Cycles: <strong className="text-foreground">{trajectoryTotals.eggCycles.toLocaleString("en-IN")}</strong>
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                          <span className="w-2 h-2 rounded-full bg-[#285b63]" aria-hidden="true" />
                          Sperm Cycles: <strong className="text-foreground">{trajectoryTotals.spermCycles.toLocaleString("en-IN")}</strong>
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                          <span className="w-2 h-2 rounded-full bg-[#285b63]" aria-hidden="true" />
                          Invoiced: <strong className="text-foreground">{formatInr(trajectoryTotals.invoiced)}</strong>
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                          <span className="w-2 h-2 rounded-full bg-[#10b981]" aria-hidden="true" />
                          Collected: <strong className="text-foreground">{formatInr(trajectoryTotals.received)}</strong>
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                          <span className="w-2 h-2 rounded-full bg-[#d9a441]" aria-hidden="true" />
                          Net Margin: <strong className="text-foreground">{formatInr(trajectoryTotals.netMargin)}</strong>
                        </span>
                      </>
                    )}
                  </div>
                )}
              </CardHeader>
              <CardContent className="p-4 sm:p-5 pt-1">
                {!hasMonthlyData ? (
                  <div className="h-[235px] sm:h-[275px] flex flex-col items-center justify-center text-center px-4 rounded-xl bg-muted/40 border border-dashed border-border">
                    <TrendingUp className="w-6 h-6 text-muted-foreground mb-2" aria-hidden="true" />
                    <p className="text-sm font-semibold text-foreground">No monthly telemetry recorded yet</p>
                    <p className="text-xs text-muted-foreground mt-1 max-w-xs">
                      Activity curves will appear here as donor intakes, consultations, and invoices are logged.
                    </p>
                  </div>
                ) : (
                  <div className="w-full h-[235px] sm:h-[275px] min-w-0 relative">
                    <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                      {chartView === "clinical" ? (
                        <AreaChart
                          data={stats.monthlyAnalytics}
                          margin={{ left: -12, right: 12, top: 8, bottom: 0 }}
                        >
                          <defs>
                            <linearGradient id="gradInquiries" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor={CHART_COLORS.coral} stopOpacity={0.2} />
                              <stop offset="95%" stopColor={CHART_COLORS.coral} stopOpacity={0.01} />
                            </linearGradient>
                            <linearGradient id="gradRegistrations" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor={CHART_COLORS.teal} stopOpacity={0.24} />
                              <stop offset="95%" stopColor={CHART_COLORS.teal} stopOpacity={0.02} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                          <XAxis
                            dataKey="month"
                            tickLine={false}
                            axisLine={false}
                            style={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                          />
                          <YAxis
                            tickLine={false}
                            axisLine={false}
                            allowDecimals={false}
                            style={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                          />
                          <Tooltip contentStyle={TOOLTIP_STYLE} />
                          <Area
                            type="monotone"
                            dataKey="inquiries"
                            name="Pre-screening Queries"
                            stroke={CHART_COLORS.coral}
                            strokeWidth={2.25}
                            fill="url(#gradInquiries)"
                            dot={{ r: 3, fill: CHART_COLORS.coral }}
                            activeDot={{ r: 5 }}
                          />
                          <Area
                            type="monotone"
                            dataKey="registrations"
                            name="Completed Registrations"
                            stroke={CHART_COLORS.teal}
                            strokeWidth={2.25}
                            fill="url(#gradRegistrations)"
                            dot={{ r: 3, fill: CHART_COLORS.teal }}
                            activeDot={{ r: 5 }}
                          />
                          <Area
                            type="monotone"
                            dataKey="bookings"
                            name="Consultations / Intakes"
                            stroke={CHART_COLORS.emerald}
                            strokeWidth={2}
                            strokeDasharray="4 4"
                            fill="transparent"
                            dot={{ r: 2.5, fill: CHART_COLORS.emerald }}
                          />
                        </AreaChart>
                      ) : chartView === "cycles" ? (
                        <BarChart
                          data={stats.monthlyAnalytics}
                          margin={{ left: -12, right: 12, top: 8, bottom: 0 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                          <XAxis
                            dataKey="month"
                            tickLine={false}
                            axisLine={false}
                            style={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                          />
                          <YAxis
                            tickLine={false}
                            axisLine={false}
                            allowDecimals={false}
                            style={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                          />
                          <Tooltip contentStyle={TOOLTIP_STYLE} />
                          <Bar
                            dataKey="eggCycles"
                            name="Egg Donor Cycles"
                            stackId="cycles"
                            fill={CHART_COLORS.coral}
                            radius={[0, 0, 4, 4]}
                            maxBarSize={40}
                          />
                          <Bar
                            dataKey="spermCycles"
                            name="Sperm Donor Cycles"
                            stackId="cycles"
                            fill={CHART_COLORS.teal}
                            radius={[6, 6, 0, 0]}
                            maxBarSize={40}
                          />
                        </BarChart>
                      ) : (
                        <ComposedChart
                          data={stats.monthlyAnalytics}
                          margin={{ left: -4, right: 12, top: 8, bottom: 0 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                          <XAxis
                            dataKey="month"
                            tickLine={false}
                            axisLine={false}
                            style={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                          />
                          <YAxis
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={formatAxisInr}
                            style={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                          />
                          <Tooltip
                            formatter={(val: any, name: any) => [formatInr(Number(val || 0)), name]}
                            contentStyle={TOOLTIP_STYLE}
                          />
                          <Bar dataKey="invoicedAmount" name="Gross Invoiced (₹)" fill={CHART_COLORS.teal} radius={[4, 4, 0, 0]} barSize={20} />
                          <Bar dataKey="receivedAmount" name="Collections (₹)" fill={CHART_COLORS.emerald} radius={[4, 4, 0, 0]} barSize={20} />
                          <Line
                            type="monotone"
                            dataKey="netMargin"
                            name="Net Margin (₹)"
                            stroke={CHART_COLORS.amber}
                            strokeWidth={2.5}
                            dot={{ r: 3.5, fill: CHART_COLORS.amber }}
                            activeDot={{ r: 5 }}
                          />
                        </ComposedChart>
                      )}
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Screening Pipeline Health Donut */}
            <Card className="lg:col-span-4 flex flex-col justify-between min-w-0 overflow-hidden shadow-subtle">
              <CardHeader className="p-5 pb-2">
                <CardTitle className="text-[15px] font-semibold text-foreground flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-primary" aria-hidden="true" />
                  Screening Pipeline Health
                </CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  Real-time status breakdown for clinical screening control
                </CardDescription>
              </CardHeader>
              <CardContent className="p-5 pt-0 flex-1 flex flex-col justify-between gap-3">
                <div className="relative w-full h-[215px] min-w-0">
                  {(() => {
                    const chartSlices =
                      activePipelineSlices.length > 0
                        ? activePipelineSlices
                        : [{ name: "Awaiting Intake Data", shortName: "Empty", value: 1, fill: "#dce5e7" }];

                    return (
                      <>
                        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={195}>
                          <PieChart>
                            <Pie
                              key={chartSlices.map((s) => `${s.name}-${s.value}`).join("|")}
                              data={chartSlices}
                              cx="50%"
                              cy="50%"
                              innerRadius={60}
                              outerRadius={82}
                              stroke="var(--card)"
                              strokeWidth={2}
                              dataKey="value"
                              isAnimationActive={false}
                            >
                              {chartSlices.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.fill} />
                              ))}
                            </Pie>
                            <Tooltip
                              formatter={(val: any, name: any) => [
                                activePipelineSlices.length > 0 ? `${val} candidates` : "No records",
                                name,
                              ]}
                              contentStyle={TOOLTIP_STYLE}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                          <span className="text-2xl font-bold text-foreground tabular-nums leading-none">
                            {stats.totalRegistrations || 0}
                          </span>
                          <span className="text-[11px] font-medium text-muted-foreground mt-1">
                            Candidates
                          </span>
                        </div>
                      </>
                    );
                  })()}
                </div>

                {/* Pipeline Legend — exact 1:1 color parity with chart slices */}
                <div className="grid grid-cols-2 gap-x-4 gap-y-2 pt-3 border-t border-border text-xs">
                  {pipelineItems.map((item) => (
                    <div key={item.shortName} className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: item.fill }}
                          aria-hidden="true"
                        />
                        <span className="text-muted-foreground truncate">{item.shortName}</span>
                      </div>
                      <strong className="text-foreground font-semibold tabular-nums">{item.value}</strong>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Tier 4: Clinical Intelligence Row (Live Funnel + Referral Channels + Live ART Compliance Radar) */}
          <ClinicalIntelligenceRow
            screeningFunnel={stats.screeningFunnel || []}
            referralDistribution={stats.referralDistribution || []}
            complianceRadar={stats.complianceRadar || []}
            complianceSampleSize={stats.complianceSampleSize || 0}
            referralCount={stats.referralCount || 0}
            totalRewardsPaid={stats.totalRewardsPaid || 0}
            pendingRewards={stats.pendingRewards || 0}
          />

          {/* Tier 5: Specimen Blood Group Census (Hairline-Divided Lab Matrix / Bar Graph Toggle) */}
          {stats.bloodGroupStats && stats.bloodGroupStats.length > 0 && (
            <Card className="p-4 sm:p-5 shadow-subtle">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-[15px] font-semibold text-foreground flex items-center gap-2">
                    <Layers className="w-4 h-4 text-[#c53b2c] shrink-0" aria-hidden="true" />
                    Specimen Blood Group Census
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5 tabular-nums">
                    ABO &amp; Rh inventory across {totalBloodProfiles.toLocaleString("en-IN")} typed donor profiles
                  </p>
                </div>

                <div
                  role="tablist"
                  aria-label="Blood group display mode"
                  className="grid grid-cols-2 sm:inline-flex items-center gap-1 bg-secondary p-1 rounded-xl shrink-0 w-full sm:w-auto"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={bloodView === "cards"}
                    onClick={() => setBloodView("cards")}
                    className={`focus-ring min-h-[40px] sm:min-h-[30px] px-2.5 py-1 text-xs font-semibold rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      bloodView === "cards"
                        ? "bg-card text-primary shadow-2xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                    Matrix
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={bloodView === "chart"}
                    onClick={() => setBloodView("chart")}
                    className={`focus-ring min-h-[40px] sm:min-h-[30px] px-2.5 py-1 text-xs font-semibold rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      bloodView === "chart"
                        ? "bg-card text-primary shadow-2xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
                    Bar Graph
                  </button>
                </div>
              </div>

              {bloodView === "cards" ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-px bg-border rounded-xl border border-border overflow-hidden">
                  {stats.bloodGroupStats.map((item) => {
                    const hasUnits = item.units > 0;
                    const fillPercent = hasUnits ? Math.max(12, Math.round((item.units / maxBloodUnits) * 100)) : 0;
                    const isRhNeg = item.bloodGroup.endsWith("-");
                    return (
                      <div
                        key={item.bloodGroup}
                        className={`p-3.5 text-center flex flex-col justify-between gap-2.5 ${
                          hasUnits ? "bg-card" : "bg-muted"
                        }`}
                      >
                        <div className="flex items-center justify-center">
                          <span
                            className={`inline-block text-xs font-bold px-2 py-0.5 rounded-md tabular-nums ${
                              hasUnits
                                ? isRhNeg
                                  ? "text-[#c53b2c] bg-[#c53b2c]/10 border border-[#c53b2c]/25"
                                  : "text-primary bg-secondary border border-primary/20"
                                : "text-muted-foreground bg-muted border border-border"
                            }`}
                          >
                            {item.bloodGroup}
                          </span>
                        </div>
                        <div>
                          <div
                            className={`text-xl font-bold tabular-nums leading-tight ${
                              hasUnits ? "text-foreground" : "text-muted-foreground"
                            }`}
                          >
                            {item.units}
                          </div>
                          <span className="text-[11px] text-muted-foreground">
                            {item.units === 1 ? "donor" : "donors"}
                          </span>
                        </div>
                        <div className="h-1 w-full rounded-full bg-secondary overflow-hidden" aria-hidden="true">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${fillPercent}%`,
                              backgroundColor: isRhNeg ? CHART_COLORS.coral : CHART_COLORS.teal,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="w-full h-[210px] min-w-0">
                  <ResponsiveContainer width="100%" height={210} minWidth={0}>
                    <BarChart
                      data={stats.bloodGroupStats}
                      margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                      <XAxis
                        dataKey="bloodGroup"
                        tickLine={false}
                        axisLine={false}
                        style={{ fontSize: 12, fontWeight: 600, fill: "var(--foreground)" }}
                      />
                      <YAxis
                        tickLine={false}
                        axisLine={false}
                        allowDecimals={false}
                        style={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                      />
                      <Tooltip
                        formatter={(val: any) => [`${val} donor profiles`, "Inventory"]}
                        contentStyle={TOOLTIP_STYLE}
                      />
                      <Bar dataKey="units" radius={[6, 6, 0, 0]} maxBarSize={44}>
                        {stats.bloodGroupStats.map((entry) => (
                          <Cell
                            key={`bg-${entry.bloodGroup}`}
                            fill={entry.bloodGroup.endsWith("-") ? CHART_COLORS.coral : CHART_COLORS.teal}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Card>
          )}

          {/* Tier 6: Operational Feeds & Partner Allocations (7 + 5) */}
          <section aria-label="Activity feed and partner allocations" className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
            {/* Live Clinical & Regulatory Feed */}
            <Card className="lg:col-span-7 shadow-subtle min-w-0">
              <CardHeader className="p-4 sm:p-5 pb-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <CardTitle className="text-[15px] font-semibold text-foreground flex items-center gap-2">
                      <Activity className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                      Live Clinical &amp; Regulatory Feed
                    </CardTitle>
                    <CardDescription className="text-xs mt-0.5">
                      Recent incoming donor intakes, affidavit filings, and system audits
                    </CardDescription>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
                    <div
                      role="tablist"
                      aria-label="Filter clinical feed"
                      className="grid grid-cols-4 sm:inline-flex items-center gap-0.5 bg-secondary p-1 sm:p-0.5 rounded-xl sm:rounded-lg text-[11px] font-semibold w-full sm:w-auto"
                    >
                      {ACTIVITY_FILTERS.map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          role="tab"
                          aria-selected={activityFilter === f.id}
                          onClick={() => setActivityFilter(f.id)}
                          className={`focus-ring min-h-[38px] sm:min-h-[28px] px-2 py-1 rounded-lg sm:rounded-md transition-colors cursor-pointer text-center ${
                            activityFilter === f.id
                              ? "bg-card text-primary shadow-2xs"
                              : "text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                    <Link
                      href="/audit-logs"
                      className="focus-ring min-h-[36px] sm:min-h-0 rounded text-xs font-semibold text-primary hover:text-[#c53b2c] inline-flex items-center justify-end sm:justify-start gap-0.5 shrink-0 transition-colors"
                    >
                      All Logs <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-4 sm:p-5 pt-0">
                {filteredActivities.length === 0 ? (
                  <div className="text-center py-10 px-4 rounded-xl bg-muted/40 border border-dashed border-border">
                    <Activity className="w-5 h-5 text-muted-foreground mx-auto mb-2" aria-hidden="true" />
                    <p className="text-sm font-semibold text-foreground">
                      {activityFilter === "all"
                        ? "No recent clinical activity"
                        : `No recent ${activityFilter} events`}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      New donor registrations, clinic allocations, and audit events will stream here.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-border">
                    {filteredActivities.map((act, idx) => (
                      <div key={`${act.timestamp}-${idx}`} className="py-3 flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="mt-0.5 w-8 h-8 rounded-lg bg-secondary border border-border flex items-center justify-center shrink-0">
                            {getActivityIcon(act.type)}
                          </div>
                          <div className="min-w-0">
                            <p className="text-[13px] font-semibold text-foreground truncate">
                              {act.title}
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                              {act.details}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between sm:flex-col sm:items-end gap-1 shrink-0 pl-11 sm:pl-0">
                          <StatusBadge status={act.status} size="xs" />
                          <time
                            dateTime={act.timestamp}
                            title={new Date(act.timestamp).toLocaleString("en-IN")}
                            className="text-[11px] text-muted-foreground tabular-nums"
                          >
                            {formatRelativeTime(act.timestamp)}
                          </time>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* ART Partner Allocations (Clinics / Billing Graph / Specimen Donut) */}
            <Card className="lg:col-span-5 flex flex-col justify-between overflow-hidden shadow-subtle min-w-0">
              <CardHeader className="p-4 sm:p-5 pb-3 border-b border-border">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="min-w-0">
                    <CardTitle className="text-[15px] font-semibold text-foreground flex items-center gap-2 truncate">
                      <Building2 className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                      ART Partner Allocations
                    </CardTitle>
                    <CardDescription className="text-xs mt-0.5 truncate">
                      {partnerViewTab === "clinics"
                        ? "Active donor case volume by partner center"
                        : partnerViewTab === "billing"
                          ? "Billed vs. received revenue across top clinics"
                          : "Specimen allocation & deal revenue share"}
                    </CardDescription>
                  </div>
                  <div
                    role="tablist"
                    aria-label="Partner allocation view"
                    className="grid grid-cols-3 sm:inline-flex rounded-xl sm:rounded-lg bg-secondary p-1 sm:p-0.5 text-[11px] font-semibold shrink-0 w-full sm:w-auto"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={partnerViewTab === "clinics"}
                      onClick={() => setPartnerViewTab("clinics")}
                      className={`focus-ring min-h-[38px] sm:min-h-[28px] px-2.5 py-1 rounded-lg sm:rounded-md transition-colors duration-150 cursor-pointer text-center ${
                        partnerViewTab === "clinics"
                          ? "bg-card text-primary shadow-2xs"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Clinics
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={partnerViewTab === "billing"}
                      onClick={() => setPartnerViewTab("billing")}
                      className={`focus-ring min-h-[38px] sm:min-h-[28px] px-2.5 py-1 rounded-lg sm:rounded-md transition-colors duration-150 cursor-pointer text-center ${
                        partnerViewTab === "billing"
                          ? "bg-card text-primary shadow-2xs"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Billing
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={partnerViewTab === "modality"}
                      onClick={() => setPartnerViewTab("modality")}
                      className={`focus-ring min-h-[38px] sm:min-h-[28px] px-2.5 py-1 rounded-lg sm:rounded-md transition-colors duration-150 cursor-pointer text-center ${
                        partnerViewTab === "modality"
                          ? "bg-card text-primary shadow-2xs"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Specimen
                    </button>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="p-5 flex-1 flex flex-col justify-between gap-4">
                {partnerViewTab === "clinics" ? (
                  <div className="space-y-4">
                    {!stats.topPartnerClinics || stats.topPartnerClinics.length === 0 ? (
                      <div className="text-center py-8 px-3 rounded-xl bg-muted/40 border border-dashed border-border">
                        <Building2 className="w-5 h-5 text-muted-foreground mx-auto mb-2" aria-hidden="true" />
                        <p className="text-xs font-semibold text-foreground">No clinic allocations yet</p>
                        <p className="text-[11px] text-muted-foreground mt-1">
                          Partner volume appears once donors are assigned to an IVF center.
                        </p>
                      </div>
                    ) : (
                      stats.topPartnerClinics.map((hosp, idx) => {
                        const maxCases = Math.max(
                          ...stats.topPartnerClinics.map((h) => h.totalDonors),
                          1
                        );
                        const percent = Math.min(100, Math.round((hosp.totalDonors / maxCases) * 100));
                        return (
                          <div key={hosp.id || idx} className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="w-5 h-5 rounded-md bg-secondary text-primary text-[11px] font-bold tabular-nums flex items-center justify-center shrink-0">
                                  {idx + 1}
                                </span>
                                <span className="font-semibold text-foreground truncate">
                                  {hosp.name}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                {hosp.city && (
                                  <span className="text-[11px] px-1.5 py-0.5 rounded bg-secondary text-muted-foreground font-medium">
                                    {hosp.city}
                                  </span>
                                )}
                                <span className="font-semibold text-foreground tabular-nums">
                                  {hosp.totalDonors} {hosp.totalDonors === 1 ? "case" : "cases"}
                                </span>
                              </div>
                            </div>
                            <div className="w-full bg-secondary h-1.5 rounded-full overflow-hidden" aria-hidden="true">
                              <div
                                className="bg-primary h-full rounded-full transition-all duration-300"
                                style={{ width: `${percent}%` }}
                              />
                            </div>
                            <div className="flex justify-between text-[11px] text-muted-foreground tabular-nums">
                              <span>
                                {hosp.eggDonors} Egg · {hosp.spermDonors} Sperm
                              </span>
                              <span className="font-semibold text-foreground">
                                {formatInr(hosp.billed)}
                              </span>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                ) : partnerViewTab === "billing" ? (
                  partnerBillingData.length === 0 ? (
                    <div className="text-center py-8 px-3 rounded-xl bg-muted/40 border border-dashed border-border">
                      <BarChart3 className="w-5 h-5 text-muted-foreground mx-auto mb-2" aria-hidden="true" />
                      <p className="text-xs font-semibold text-foreground">No clinic billing data yet</p>
                      <p className="text-[11px] text-muted-foreground mt-1">
                        Revenue comparisons appear once deals are billed to partner clinics.
                      </p>
                    </div>
                  ) : (
                    <div className="w-full h-[250px] min-w-0">
                      <ResponsiveContainer width="100%" height={250} minWidth={0}>
                        <BarChart
                          data={partnerBillingData}
                          layout="vertical"
                          margin={{ top: 4, right: 16, left: 4, bottom: 0 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                          <XAxis
                            type="number"
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={formatAxisInr}
                            style={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                          />
                          <YAxis
                            type="category"
                            dataKey="name"
                            width={84}
                            tickLine={false}
                            axisLine={false}
                            style={{ fontSize: 11, fill: "var(--foreground)" }}
                          />
                          <Tooltip
                            formatter={(val: any, name: any) => [formatInr(Number(val || 0)), name]}
                            contentStyle={TOOLTIP_STYLE}
                          />
                          <Legend verticalAlign="top" height={30} iconType="circle" wrapperStyle={{ fontSize: 11 }} />
                          <Bar dataKey="billed" name="Billed (₹)" fill={CHART_COLORS.teal} radius={[0, 4, 4, 0]} barSize={10} />
                          <Bar dataKey="received" name="Received (₹)" fill={CHART_COLORS.emerald} radius={[0, 4, 4, 0]} barSize={10} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )
                ) : (
                  <div className="space-y-4">
                    <div className="relative w-full h-[160px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={
                              stats.donorModalityStats && stats.donorModalityStats.length > 0
                                ? stats.donorModalityStats
                                : [
                                    { name: "Egg Donors", count: 0, fill: CHART_COLORS.teal },
                                    { name: "Sperm Donors", count: 0, fill: CHART_COLORS.deepTeal },
                                  ]
                            }
                            cx="50%"
                            cy="50%"
                            innerRadius={48}
                            outerRadius={66}
                            stroke="var(--card)"
                            strokeWidth={2}
                            dataKey="count"
                            isAnimationActive={false}
                          >
                            {(stats.donorModalityStats || []).map((entry, index) => (
                              <Cell
                                key={`modality-cell-${index}`}
                                fill={entry.fill || (index === 0 ? CHART_COLORS.teal : CHART_COLORS.deepTeal)}
                              />
                            ))}
                          </Pie>
                          <Tooltip
                            formatter={(val: any, name: any) => [`${val} profiles`, name]}
                            contentStyle={TOOLTIP_STYLE}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <span className="text-xl font-bold text-foreground tabular-nums leading-none">
                          {totalModalityCount}
                        </span>
                        <span className="text-[11px] font-medium text-muted-foreground mt-0.5">
                          Specimen
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-border">
                      {(stats.donorModalityStats || []).map((mod, idx) => (
                        <div
                          key={mod.name || idx}
                          className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-muted/60"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{
                                backgroundColor:
                                  mod.fill || (idx === 0 ? CHART_COLORS.teal : CHART_COLORS.deepTeal),
                              }}
                              aria-hidden="true"
                            />
                            <span className="font-semibold text-foreground truncate">{mod.name}</span>
                          </div>
                          <div className="text-right tabular-nums shrink-0">
                            <span className="font-semibold text-foreground mr-2">
                              {mod.count} ({mod.share}%)
                            </span>
                            <span className="text-[11px] font-semibold text-primary">
                              {formatInr(mod.billed)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Footer Quick Action */}
                <div className="pt-3 border-t border-border flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <ShieldCheck className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                    <span>
                      Allocated:{" "}
                      <strong className="text-foreground font-semibold tabular-nums">
                        {stats.totalAllocatedDonors ?? 0} Donors
                      </strong>
                    </span>
                  </div>
                  <Link
                    href="/hospitals/leaderboard"
                    className="focus-ring rounded inline-flex items-center gap-0.5 font-semibold text-primary hover:text-[#c53b2c] transition-colors"
                  >
                    Leaderboard <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </CardContent>
            </Card>
          </section>
        </div>
      )}
    </div>
  );
}
