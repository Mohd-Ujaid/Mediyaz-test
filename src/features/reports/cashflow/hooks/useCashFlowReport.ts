import { useEffect, useState } from "react";
import { toast } from "sonner";

export type CashFlowTab = "DONOR" | "MONTHLY" | "YEARLY" | "CLINIC" | "CASHBOOK";
export type PaymentStatusFilter =
  | "ALL"
  | "CLINIC_PENDING"
  | "DONOR_PENDING"
  | "SETTLED"
  | "PAID_ONLY"
  | "UNPAID_ONLY";

export function useCashFlowReport() {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<CashFlowTab>("DONOR");

  const [basis, setBasis] = useState<"cash" | "accrual">("cash");
  const [selectedYear, setSelectedYear] = useState("ALL");
  const [selectedFy, setSelectedFy] = useState("ALL");
  const [selectedMonth, setSelectedMonth] = useState("ALL");
  const [selectedHospitalId, setSelectedHospitalId] = useState("ALL");
  const [selectedDonorType, setSelectedDonorType] = useState("all");
  const [selectedPaymentStatus, setSelectedPaymentStatus] = useState<PaymentStatusFilter>("ALL");
  const [showBasisGuideModal, setShowBasisGuideModal] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [donorSearchTerm, setDonorSearchTerm] = useState("");
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);

  const [summary, setSummary] = useState<any>({});
  const [monthlyBreakdown, setMonthlyBreakdown] = useState<any[]>([]);
  const [fyBreakdown, setFyBreakdown] = useState<any[]>([]);
  const [yearlyBreakdown, setYearlyBreakdown] = useState<any[]>([]);
  const [clinicBreakdown, setClinicBreakdown] = useState<any[]>([]);
  const [donorBreakdown, setDonorBreakdown] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [availableYears, setAvailableYears] = useState<number[]>([]);
  const [availableFys, setAvailableFys] = useState<string[]>([]);

  const setQuickPreset = (preset: "ALL" | "THIS_MONTH" | "LAST_MONTH" | "CURRENT_FY") => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    setStartDate("");
    setEndDate("");

    if (preset === "ALL") {
      setSelectedYear("ALL");
      setSelectedFy("ALL");
      setSelectedMonth("ALL");
    } else if (preset === "THIS_MONTH") {
      setSelectedYear(String(currentYear));
      setSelectedFy("ALL");
      setSelectedMonth(String(currentMonth));
    } else if (preset === "LAST_MONTH") {
      const lastMonthDate = new Date(currentYear, now.getMonth() - 1, 1);
      setSelectedYear(String(lastMonthDate.getFullYear()));
      setSelectedFy("ALL");
      setSelectedMonth(String(lastMonthDate.getMonth() + 1));
    } else if (preset === "CURRENT_FY") {
      const fyStart = currentMonth >= 4 ? currentYear : currentYear - 1;
      const fyEnd = String(fyStart + 1).slice(-2);
      setSelectedYear("ALL");
      setSelectedFy(`${fyStart}-${fyEnd}`);
      setSelectedMonth("ALL");
    }
  };

  const isPresetActive = (preset: "ALL" | "THIS_MONTH" | "LAST_MONTH" | "CURRENT_FY") => {
    if (startDate || endDate) return false;
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    if (preset === "ALL") {
      return selectedYear === "ALL" && selectedFy === "ALL" && selectedMonth === "ALL";
    }
    if (preset === "THIS_MONTH") {
      return selectedYear === String(currentYear) && selectedMonth === String(currentMonth) && selectedFy === "ALL";
    }
    if (preset === "LAST_MONTH") {
      const lastMonthDate = new Date(currentYear, now.getMonth() - 1, 1);
      return (
        selectedYear === String(lastMonthDate.getFullYear()) &&
        selectedMonth === String(lastMonthDate.getMonth() + 1) &&
        selectedFy === "ALL"
      );
    }
    if (preset === "CURRENT_FY") {
      const fyStart = currentMonth >= 4 ? currentYear : currentYear - 1;
      const fyEnd = String(fyStart + 1).slice(-2);
      return selectedFy === `${fyStart}-${fyEnd}` && selectedYear === "ALL" && selectedMonth === "ALL";
    }
    return false;
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append("basis", basis);
      if (selectedYear !== "ALL") params.append("year", selectedYear);
      if (selectedFy !== "ALL") params.append("fy", selectedFy);
      if (selectedMonth !== "ALL") params.append("month", selectedMonth);
      if (selectedHospitalId !== "ALL") params.append("hospitalId", selectedHospitalId);
      if (selectedDonorType !== "all") params.append("donorType", selectedDonorType);
      if (startDate) params.append("startDate", startDate);
      if (endDate) params.append("endDate", endDate);

      const res = await fetch(`/api/reports/cashflow?${params.toString()}`);
      const data = await res.json();

      if (data.success) {
        setSummary(data.summary || {});
        setMonthlyBreakdown(data.monthlyBreakdown || []);
        setFyBreakdown(data.fyBreakdown || []);
        setYearlyBreakdown(data.yearlyBreakdown || []);
        setClinicBreakdown(data.clinicBreakdown || []);
        setDonorBreakdown(data.donorBreakdown || []);
        setTransactions(data.transactions || []);
        setHospitals(data.hospitals || []);
        if (data.meta) {
          setAvailableYears(data.meta.availableYears || []);
          setAvailableFys(data.meta.availableFys || []);
        }
      } else {
        toast.error(data.error || "Failed to load financial records");
      }
    } catch {
      toast.error("Network error while loading revenue details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [basis, selectedYear, selectedFy, selectedMonth, selectedHospitalId, selectedDonorType, startDate, endDate]);

  const handleExportExcel = async () => {
    try {
      const XLSX = await import("xlsx");
      let exportRows: any[] = [];
      let filename = `Mediyaz_Revenue_Report_${activeTab}`;

      if (activeTab === "MONTHLY") {
        exportRows = monthlyBreakdown.map((m) => ({
          Period: m.monthLabel,
          "Financial Year": m.fy,
          "Total Billed (INR)": m.billed,
          "Cash In (Clinic Paid)": m.cashIn,
          "Cash Out (Donor Paid)": m.cashOut,
          "Net Cash Flow (INR)": m.netCash,
          "Operating Margin (INR)": m.serviceMargin,
          "Margin %": `${m.marginRate}%`,
          "Total Cases": m.caseCount,
        }));
        filename = `Monthly_CashFlow_Revenue_${basis}`;
      } else if (activeTab === "YEARLY") {
        exportRows = fyBreakdown.map((f) => ({
          "Financial Year": f.fy,
          "Total Billed (INR)": f.billed,
          "Cash In (Clinic Paid)": f.cashIn,
          "Cash Out (Donor Paid)": f.cashOut,
          "Net Cash Flow (INR)": f.netCash,
          "Operating Margin (INR)": f.serviceMargin,
          "Margin %": `${f.marginRate}%`,
          "Total Cases": f.caseCount,
        }));
        filename = `Yearly_FY_Revenue_Report_${basis}`;
      } else if (activeTab === "CLINIC") {
        exportRows = clinicBreakdown.map((c, idx) => ({
          "S.No": idx + 1,
          "Clinic Name": c.hospitalName,
          State: c.state,
          "Total Cases": c.casesCount,
          "Total Billed (INR)": c.totalBilled,
          "Cash Received (INR)": c.cashReceived,
          "Pending Amount (INR)": c.pendingAmount,
          "Service Margin (INR)": c.serviceMargin,
          "Recovery %": `${c.recoveryRate}%`,
        }));
        filename = `Clinic_Wise_Revenue_${basis}`;
      } else if (activeTab === "DONOR") {
        exportRows = donorBreakdown.map((d) => ({
          "S.No": d.sNo,
          "Reg ID": d.registrationId,
          "Donor Name": d.donorName,
          Type: d.donorType.toUpperCase(),
          "Assigned Clinic": d.hospitalName,
          "Case Date": d.caseDate,
          "Clinic Deal Price (INR)": d.dealPrice,
          "Clinic Cash Paid (INR)": d.clinicReceivedAmount,
          "Clinic Due (INR)": d.clinicPendingAmount,
          "Clinic Payment Status": d.clinicPaymentStatus,
          "Donor Compensation (INR)": d.agreedCompensation,
          "Paid to Donor (INR)": d.paidAmount,
          "Donor Due (INR)": d.balancePending,
          "Donor Payment Status": d.paymentStatus,
          "Payment Date": d.paidAt,
          Reference: d.reference,
          "Company Margin (INR)": d.serviceCharge,
          "Margin Rate %": `${d.marginRate}%`,
          "Realized In-Hand Profit (INR)": d.netRealizedMargin,
        }));
        filename = "Donor_Clinic_Deal_Financial_Audit";
      } else if (activeTab === "CASHBOOK") {
        exportRows = transactions.map((tx) => ({
          "S.No": tx.sNo,
          Date: tx.dateStr,
          Type: tx.type === "IN" ? "INCOMING (+)" : "OUTGOING (-)",
          "Party / Description": tx.entityName,
          "Reg ID": tx.registrationId,
          "Amount (INR)": tx.amount,
          "Running Cash Balance": tx.runningBalance,
          Method: tx.method,
          Reference: tx.reference,
        }));
        filename = "Cash_Book_Ledger";
      }

      const ws = XLSX.utils.json_to_sheet(exportRows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Financial_Report");
      XLSX.writeFile(wb, `${filename}_${new Date().toISOString().split("T")[0]}.xlsx`);
      toast.success("Excel report exported successfully!");
    } catch {
      toast.error("Failed to export Excel report");
    }
  };

  const resetAllFilters = () => {
    setSelectedYear("ALL");
    setSelectedFy("ALL");
    setSelectedMonth("ALL");
    setSelectedHospitalId("ALL");
    setSelectedDonorType("all");
    setSelectedPaymentStatus("ALL");
    setStartDate("");
    setEndDate("");
  };

  const filteredTransactions = transactions.filter((tx) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      tx.entityName?.toLowerCase().includes(term) ||
      tx.registrationId?.toLowerCase().includes(term) ||
      tx.reference?.toLowerCase().includes(term)
    );
  });

  const filteredDonorBreakdown = donorBreakdown.filter((d) => {
    if (basis === "cash") {
      const hasCashMovement = (d.clinicReceivedAmount || 0) > 0 || (d.paidAmount || 0) > 0;
      if (!hasCashMovement) return false;
    }

    const isUnpaid = (d.clinicReceivedAmount || 0) === 0 && (d.paidAmount || 0) === 0;

    if (selectedPaymentStatus === "CLINIC_PENDING" && !(d.clinicPendingAmount > 0)) return false;
    if (selectedPaymentStatus === "DONOR_PENDING" && !(d.balancePending > 0)) return false;
    if (selectedPaymentStatus === "SETTLED" && (d.clinicPendingAmount > 0 || d.balancePending > 0)) return false;
    if (selectedPaymentStatus === "PAID_ONLY" && isUnpaid) return false;
    if (selectedPaymentStatus === "UNPAID_ONLY" && !isUnpaid) return false;

    if (!donorSearchTerm) return true;
    const term = donorSearchTerm.toLowerCase();
    return (
      d.donorName?.toLowerCase().includes(term) ||
      d.registrationId?.toLowerCase().includes(term) ||
      d.hospitalName?.toLowerCase().includes(term) ||
      d.reference?.toLowerCase().includes(term)
    );
  });

  return {
    loading,
    activeTab,
    setActiveTab,
    basis,
    setBasis,
    selectedYear,
    setSelectedYear,
    selectedFy,
    setSelectedFy,
    selectedMonth,
    setSelectedMonth,
    selectedHospitalId,
    setSelectedHospitalId,
    selectedDonorType,
    setSelectedDonorType,
    selectedPaymentStatus,
    setSelectedPaymentStatus,
    showBasisGuideModal,
    setShowBasisGuideModal,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    searchTerm,
    setSearchTerm,
    donorSearchTerm,
    setDonorSearchTerm,
    expandedRowId,
    setExpandedRowId,
    summary,
    monthlyBreakdown,
    fyBreakdown,
    yearlyBreakdown,
    clinicBreakdown,
    donorBreakdown,
    hospitals,
    availableYears,
    availableFys,
    setQuickPreset,
    isPresetActive,
    loadData,
    handleExportExcel,
    resetAllFilters,
    filteredTransactions,
    filteredDonorBreakdown,
  };
}
