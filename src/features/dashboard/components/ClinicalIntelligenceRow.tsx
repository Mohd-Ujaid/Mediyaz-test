"use client";

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts";
import { Filter, Award, ShieldCheck, ChevronRight, AlertCircle } from "lucide-react";
import Link from "next/link";

export interface ScreeningFunnelStage {
  stage: string;
  count: number;
  rate: string;
  fill?: string;
}

export interface ReferralSourceItem {
  name: string;
  value: number;
  fill?: string;
}

export interface ComplianceRadarPoint {
  subject: string;
  score: number;
  fullMark: number;
}

interface ClinicalIntelligenceRowProps {
  screeningFunnel: ScreeningFunnelStage[];
  referralDistribution: ReferralSourceItem[];
  complianceRadar: ComplianceRadarPoint[];
  complianceSampleSize?: number;
  referralCount: number;
  totalRewardsPaid: number;
  pendingRewards: number;
}

const FUNNEL_PALETTE = ["#285b63", "#1d3840", "#3a7d87", "#d9a441", "#10b981"];
const REFERRAL_PALETTE = ["#285b63", "#1d3840", "#4d9fa2", "#d9a441", "#c53b2c", "#536c72"];

const RADAR_SHORT_LABELS: Record<string, string> = {
  "Identity & KYC": "KYC",
  "Serology Screen": "Serology",
  "Blood & Genetics": "Genetics",
  "Form 13/14 Consent": "Form 13/14",
  "Clinical Vitals": "Vitals",
  "Age Eligibility": "Age Cap",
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

export function ClinicalIntelligenceRow({
  screeningFunnel,
  referralDistribution,
  complianceRadar,
  complianceSampleSize = 0,
  referralCount,
  totalRewardsPaid,
  pendingRewards,
}: ClinicalIntelligenceRowProps) {
  const maxFunnelCount = useMemo(
    () => Math.max(...screeningFunnel.map((s) => s.count || 0), 1),
    [screeningFunnel]
  );

  const sortedReferrals = useMemo(
    () =>
      [...referralDistribution]
        .sort((a, b) => (b.value || 0) - (a.value || 0))
        .slice(0, 6),
    [referralDistribution]
  );

  const radarDisplayData = useMemo(
    () =>
      (complianceRadar || []).map((item) => ({
        ...item,
        shortLabel: RADAR_SHORT_LABELS[item.subject] || item.subject,
      })),
    [complianceRadar]
  );

  const avgCompliance = useMemo(() => {
    if (!complianceRadar || complianceRadar.length === 0) return 0;
    const sum = complianceRadar.reduce((acc, item) => acc + (item.score || 0), 0);
    return Math.round(sum / complianceRadar.length);
  }, [complianceRadar]);

  const lowestPillar = useMemo(() => {
    if (!complianceRadar || complianceRadar.length === 0) return null;
    return complianceRadar.reduce((min, cur) => (cur.score < min.score ? cur : min), complianceRadar[0]);
  }, [complianceRadar]);

  return (
    <section
      aria-label="Clinical funnel, referral channels, and ART compliance"
      className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-4 sm:gap-6 min-w-0"
    >
      {/* 1. Screening Conversion Funnel */}
      <Card className="xl:col-span-4 flex flex-col justify-between min-w-0 overflow-hidden shadow-subtle">
        <CardHeader className="p-4 sm:p-5 pb-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <CardTitle className="text-[15px] font-semibold text-foreground flex items-center gap-2">
                <Filter className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                Screening Conversion Funnel
              </CardTitle>
              <CardDescription className="text-xs mt-0.5">
                Stage progression from inquiry to clinic allocation
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-4 sm:p-5 pt-1 flex-1 flex flex-col justify-between gap-4">
          {screeningFunnel.length === 0 ? (
            <div className="h-[200px] sm:h-[220px] flex flex-col items-center justify-center text-center px-4 rounded-xl bg-muted/40 border border-dashed border-border">
              <Filter className="w-5 h-5 text-muted-foreground mb-1.5" aria-hidden="true" />
              <p className="text-xs font-semibold text-foreground">No funnel activity in window</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Stage conversion rates appear as inquiries progress through screening.
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {screeningFunnel.map((item, idx) => {
                const widthPct = Math.max(8, Math.round(((item.count || 0) / maxFunnelCount) * 100));
                const barColor = FUNNEL_PALETTE[idx % FUNNEL_PALETTE.length];
                return (
                  <div key={item.stage} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-foreground truncate">{item.stage}</span>
                      <div className="flex items-center gap-2 shrink-0 tabular-nums">
                        <span className="font-bold text-foreground">{item.count.toLocaleString("en-IN")}</span>
                        <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded-md bg-secondary text-primary min-w-[42px] text-center">
                          {item.rate}
                        </span>
                      </div>
                    </div>
                    <div className="h-2 w-full rounded-full bg-secondary overflow-hidden" aria-hidden="true">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${widthPct}%`, backgroundColor: barColor }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="pt-3 border-t border-border flex items-center justify-between text-xs">
            <span className="text-muted-foreground">5-stage ART Act workflow</span>
            <Link
              href="/manage-registrations"
              className="focus-ring min-h-[36px] sm:min-h-0 rounded inline-flex items-center gap-0.5 font-semibold text-primary hover:text-[#c53b2c] transition-colors"
            >
              Review Queue <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* 2. Referral & Acquisition Channels (Horizontal BarChart) */}
      <Card className="xl:col-span-4 flex flex-col justify-between min-w-0 overflow-hidden shadow-subtle">
        <CardHeader className="p-4 sm:p-5 pb-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <CardTitle className="text-[15px] font-semibold text-foreground flex items-center gap-2">
                <Award className="w-4 h-4 text-[#9c7624] dark:text-[#e3c582] shrink-0" aria-hidden="true" />
                <span className="truncate">Referral &amp; Sourcing Channels</span>
              </CardTitle>
              <CardDescription className="text-xs mt-0.5">
                Donor acquisition mix across clinics, agents, and referrals
              </CardDescription>
            </div>
            <span className="text-xs font-semibold text-primary bg-secondary px-2 py-0.5 rounded-lg tabular-nums shrink-0">
              {referralCount} Logged
            </span>
          </div>
        </CardHeader>
        <CardContent className="p-4 sm:p-5 pt-1 flex-1 flex flex-col justify-between gap-3">
          {sortedReferrals.length === 0 ? (
            <div className="h-[200px] sm:h-[220px] flex flex-col items-center justify-center text-center px-4 rounded-xl bg-muted/40 border border-dashed border-border">
              <Award className="w-5 h-5 text-muted-foreground mb-1.5" aria-hidden="true" />
              <p className="text-xs font-semibold text-foreground">No referrals logged in window</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Channel breakdown appears once donor referrals are recorded.
              </p>
            </div>
          ) : (
            <div className="w-full h-[205px] sm:h-[220px] min-w-0">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <BarChart
                  data={sortedReferrals}
                  layout="vertical"
                  margin={{ top: 4, right: 14, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                  <XAxis
                    type="number"
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                    style={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={92}
                    tickLine={false}
                    axisLine={false}
                    style={{ fontSize: 11, fill: "var(--foreground)" }}
                    tickFormatter={(v: string) => (v.length > 13 ? `${v.slice(0, 12)}…` : v)}
                  />
                  <Tooltip
                    formatter={(val: any) => [`${val} referrals`, "Volume"]}
                    contentStyle={TOOLTIP_STYLE}
                  />
                  <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={15}>
                    {sortedReferrals.map((entry, idx) => (
                      <Cell
                        key={`ref-cell-${entry.name}-${idx}`}
                        fill={REFERRAL_PALETTE[idx % REFERRAL_PALETTE.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="pt-3 border-t border-border flex items-center justify-between gap-2 text-xs tabular-nums flex-wrap">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-muted-foreground">
                Paid: <strong className="text-foreground">{formatInr(totalRewardsPaid)}</strong>
              </span>
              <span className="text-muted-foreground">
                Pending: <strong className="text-[#9c7624] dark:text-[#e3c582]">{formatInr(pendingRewards)}</strong>
              </span>
            </div>
            <Link
              href="/agents"
              className="focus-ring min-h-[36px] sm:min-h-0 rounded inline-flex items-center gap-0.5 font-semibold text-primary hover:text-[#c53b2c] transition-colors shrink-0"
            >
              Partners <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* 3. ART Act Compliance Radar */}
      <Card className="md:col-span-2 xl:col-span-4 flex flex-col justify-between min-w-0 overflow-hidden shadow-subtle">
        <CardHeader className="p-4 sm:p-5 pb-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <CardTitle className="text-[15px] font-semibold text-foreground flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                <span className="truncate">ART Act Compliance Radar</span>
              </CardTitle>
              <CardDescription className="text-xs mt-0.5">
                {complianceSampleSize > 0
                  ? `Computed across ${complianceSampleSize.toLocaleString("en-IN")} donor files`
                  : "6-pillar statutory screening & consent readiness"}
              </CardDescription>
            </div>
            {complianceRadar.length > 0 && (
              <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800 px-2 py-0.5 rounded-lg tabular-nums shrink-0">
                {avgCompliance}% Avg
              </span>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-4 sm:p-5 pt-0 flex-1 flex flex-col justify-between gap-2">
          {radarDisplayData.length === 0 ? (
            <div className="h-[200px] sm:h-[220px] flex flex-col items-center justify-center text-center px-4 rounded-xl bg-muted/40 border border-dashed border-border">
              <ShieldCheck className="w-5 h-5 text-muted-foreground mb-1.5" aria-hidden="true" />
              <p className="text-xs font-semibold text-foreground">No donor files in selected window</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Compliance scores calculate live from KYC, serology, and consent documents.
              </p>
            </div>
          ) : (
            <div className="w-full h-[215px] sm:h-[225px] min-w-0">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <RadarChart cx="50%" cy="50%" outerRadius="68%" data={radarDisplayData}>
                  <PolarGrid stroke="var(--border)" />
                  <PolarAngleAxis
                    dataKey="shortLabel"
                    tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  />
                  <PolarRadiusAxis
                    angle={30}
                    domain={[0, 100]}
                    tick={false}
                    axisLine={false}
                  />
                  <Tooltip
                    labelFormatter={(_, payload) => payload?.[0]?.payload?.subject || ""}
                    formatter={(val: any) => [`${val}%`, "Compliance Score"]}
                    contentStyle={TOOLTIP_STYLE}
                  />
                  <Radar
                    name="Readiness"
                    dataKey="score"
                    stroke="#285b63"
                    strokeWidth={2}
                    fill="#285b63"
                    fillOpacity={0.22}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="pt-3 border-t border-border flex items-center justify-between gap-2 text-xs">
            {lowestPillar && lowestPillar.score < 95 ? (
              <span className="inline-flex items-center gap-1.5 text-muted-foreground truncate tabular-nums">
                <AlertCircle className="w-3.5 h-3.5 text-[#d9a441] shrink-0" aria-hidden="true" />
                <span className="truncate">
                  Lowest: <strong className="text-foreground">{lowestPillar.subject}</strong> ({lowestPillar.score}%)
                </span>
              </span>
            ) : (
              <span className="text-muted-foreground truncate">KYC, serology, genetics &amp; Form 13/14</span>
            )}
            <Link
              href="/audit-logs"
              className="focus-ring min-h-[36px] sm:min-h-0 rounded inline-flex items-center gap-0.5 font-semibold text-primary hover:text-[#c53b2c] transition-colors shrink-0"
            >
              Audits <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
