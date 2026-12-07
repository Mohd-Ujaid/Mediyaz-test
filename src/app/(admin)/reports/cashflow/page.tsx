"use client";

import dynamic from "next/dynamic";
import { useCashFlowReport } from "@/features/reports/cashflow/hooks/useCashFlowReport";
import { CashFlowHeader } from "@/features/reports/cashflow/components/CashFlowHeader";
import { CashFlowKpiCards } from "@/features/reports/cashflow/components/CashFlowKpiCards";
import { CashFlowFiltersBar } from "@/features/reports/cashflow/components/CashFlowFiltersBar";
import { DonorDealsAuditTab } from "@/features/reports/cashflow/components/DonorDealsAuditTab";
import { MonthlyYearlyTabs } from "@/features/reports/cashflow/components/MonthlyYearlyTabs";
import { ClinicCashbookTabs } from "@/features/reports/cashflow/components/ClinicCashbookTabs";

const BasisGuideModal = dynamic(
  () => import("@/features/reports/cashflow/components/BasisGuideModal").then((m) => m.BasisGuideModal),
  { ssr: false }
);

export default function CashFlowReportsPage() {
  const c = useCashFlowReport();

  return (
    <div className="space-y-6 pb-20">
      <CashFlowHeader
        basis={c.basis}
        setBasis={c.setBasis}
        loading={c.loading}
        onOpenBasisGuide={() => c.setShowBasisGuideModal(true)}
        onExportExcel={c.handleExportExcel}
        onRefresh={c.loadData}
      />

      <CashFlowKpiCards basis={c.basis} summary={c.summary} />

      <CashFlowFiltersBar
        activeTab={c.activeTab}
        setActiveTab={c.setActiveTab}
        selectedYear={c.selectedYear}
        setSelectedYear={c.setSelectedYear}
        selectedFy={c.selectedFy}
        setSelectedFy={c.setSelectedFy}
        selectedMonth={c.selectedMonth}
        setSelectedMonth={c.setSelectedMonth}
        selectedHospitalId={c.selectedHospitalId}
        setSelectedHospitalId={c.setSelectedHospitalId}
        selectedDonorType={c.selectedDonorType}
        setSelectedDonorType={c.setSelectedDonorType}
        selectedPaymentStatus={c.selectedPaymentStatus}
        setSelectedPaymentStatus={c.setSelectedPaymentStatus}
        startDate={c.startDate}
        setStartDate={c.setStartDate}
        endDate={c.endDate}
        setEndDate={c.setEndDate}
        availableYears={c.availableYears}
        availableFys={c.availableFys}
        hospitals={c.hospitals}
        setQuickPreset={c.setQuickPreset}
        isPresetActive={c.isPresetActive}
        onResetAllFilters={c.resetAllFilters}
      />

      {c.activeTab === "DONOR" && (
        <DonorDealsAuditTab
          basis={c.basis}
          donorSearchTerm={c.donorSearchTerm}
          setDonorSearchTerm={c.setDonorSearchTerm}
          expandedRowId={c.expandedRowId}
          setExpandedRowId={c.setExpandedRowId}
          filteredDonorBreakdown={c.filteredDonorBreakdown}
        />
      )}

      {(c.activeTab === "MONTHLY" || c.activeTab === "YEARLY") && (
        <MonthlyYearlyTabs
          activeTab={c.activeTab}
          basis={c.basis}
          monthlyBreakdown={c.monthlyBreakdown}
          fyBreakdown={c.fyBreakdown}
          yearlyBreakdown={c.yearlyBreakdown}
        />
      )}

      {(c.activeTab === "CLINIC" || c.activeTab === "CASHBOOK") && (
        <ClinicCashbookTabs
          activeTab={c.activeTab}
          basis={c.basis}
          clinicBreakdown={c.clinicBreakdown}
          filteredTransactions={c.filteredTransactions}
          searchTerm={c.searchTerm}
          setSearchTerm={c.setSearchTerm}
        />
      )}

      {c.showBasisGuideModal && (
        <BasisGuideModal
          basis={c.basis}
          setBasis={c.setBasis}
          onClose={() => c.setShowBasisGuideModal(false)}
        />
      )}
    </div>
  );
}
