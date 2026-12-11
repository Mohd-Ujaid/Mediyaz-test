interface CsvExportPayload {
  range: string;
  modality: string;
  stats: {
    activeDonors: number;
    eggDonors: number;
    spermDonors: number;
    totalRegistrations: number;
    pendingRegistrations: number;
    approvedRegistrations: number;
    conversionRate: string;
    totalHospitals: number;
    activeHospitals: number;
    totalInvoicedAmount: number;
    totalReceivedAmount: number;
    totalPendingReceivables: number;
    totalInquiries: number;
    totalConsultations: number;
    monthlyAnalytics: Array<{
      month: string;
      inquiries: number;
      registrations: number;
      bookings: number;
      eggCycles?: number;
      spermCycles?: number;
      invoicedAmount: number;
      receivedAmount: number;
      netMargin?: number;
    }>;
    bloodGroupStats: Array<{ bloodGroup: string; units: number }>;
    topPartnerClinics: Array<{
      name: string;
      city: string;
      totalDonors: number;
      eggDonors: number;
      spermDonors: number;
      billed: number;
      received?: number;
    }>;
  };
}

function csvCell(value: string | number | undefined | null): string {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportDashboardCsv({ range, modality, stats }: CsvExportPayload) {
  const rows: string[][] = [];
  const exportedAt = new Date().toLocaleString("en-IN");

  rows.push(["Mediyaz ART Bank — Executive Dashboard Summary"]);
  rows.push(["Exported At", exportedAt, "Timeframe", range.toUpperCase(), "Modality", modality.toUpperCase()]);
  rows.push([]);

  rows.push(["EXECUTIVE KPI SUMMARY"]);
  rows.push(["Metric", "Value"]);
  rows.push(["Active ART Donors", String(stats.activeDonors)]);
  rows.push(["Egg Donors", String(stats.eggDonors)]);
  rows.push(["Sperm Donors", String(stats.spermDonors)]);
  rows.push(["Total Intake Applications", String(stats.totalRegistrations)]);
  rows.push(["Pending Review", String(stats.pendingRegistrations)]);
  rows.push(["Approved & Completed", String(stats.approvedRegistrations)]);
  rows.push(["Conversion Rate (%)", `${stats.conversionRate}%`]);
  rows.push(["Affiliate Clinics (Active / Total)", `${stats.activeHospitals} / ${stats.totalHospitals}`]);
  rows.push(["Candidate Queries", String(stats.totalInquiries)]);
  rows.push(["Consultations", String(stats.totalConsultations)]);
  rows.push(["Gross Invoiced (INR)", String(stats.totalInvoicedAmount)]);
  rows.push(["Collections Received (INR)", String(stats.totalReceivedAmount)]);
  rows.push(["Pending Receivables (INR)", String(stats.totalPendingReceivables)]);
  rows.push([]);

  rows.push(["MONTHLY TRAJECTORY"]);
  rows.push([
    "Month",
    "Inquiries",
    "Registrations",
    "Consultations",
    "Egg Cycles",
    "Sperm Cycles",
    "Invoiced (INR)",
    "Received (INR)",
    "Net Margin (INR)",
  ]);
  (stats.monthlyAnalytics || []).forEach((m) => {
    rows.push([
      m.month,
      String(m.inquiries),
      String(m.registrations),
      String(m.bookings),
      String(m.eggCycles ?? 0),
      String(m.spermCycles ?? 0),
      String(m.invoicedAmount),
      String(m.receivedAmount),
      String(m.netMargin ?? 0),
    ]);
  });
  rows.push([]);

  rows.push(["BLOOD GROUP CENSUS"]);
  rows.push(["Blood Group", "Donor Profiles"]);
  (stats.bloodGroupStats || []).forEach((b) => {
    rows.push([b.bloodGroup, String(b.units)]);
  });
  rows.push([]);

  rows.push(["TOP PARTNER CLINICS"]);
  rows.push(["Clinic", "City", "Total Cases", "Egg", "Sperm", "Billed (INR)", "Received (INR)"]);
  (stats.topPartnerClinics || []).forEach((h) => {
    rows.push([
      h.name,
      h.city,
      String(h.totalDonors),
      String(h.eggDonors),
      String(h.spermDonors),
      String(h.billed),
      String(h.received ?? 0),
    ]);
  });

  const csvContent = "\uFEFF" + rows.map((r) => r.map(csvCell).join(",")).join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `mediyaz-dashboard-${range}-${modality}-${dateStamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
