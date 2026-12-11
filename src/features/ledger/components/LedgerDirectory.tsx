"use client";

import dynamic from "next/dynamic";
import { useLedgerDirectory } from "../hooks/useLedgerDirectory";
import { LedgerHeader } from "./LedgerHeader";
import { ClinicLedgerView } from "./ClinicLedgerView";
import { DonorLedgerView } from "./DonorLedgerView";

const ReactPdfViewer = dynamic(
  () => import("@/features/pdf-preview/components/ReactPdfViewer"),
  {
    ssr: false,
    loading: () => (
      <div className="flex flex-col h-screen w-screen justify-center items-center font-sans gap-3.5 bg-[#faf7f0]/70 select-none">
        <div className="w-11 h-11 border-4 border-teal-600 border-t-transparent rounded-full animate-spin" />
        <div className="text-center">
          <div className="text-[#162d34] font-semibold text-sm">Preparing Document</div>
          <div className="text-[#536c72] text-xs mt-1">Loading PDF Statement...</div>
        </div>
      </div>
    ),
  }
);

export function LedgerDirectory() {
  const l = useLedgerDirectory();

  return (
    <div className="space-y-6 pb-12">
      <LedgerHeader
        activeTab={l.activeTab}
        setActiveTab={l.setActiveTab}
        loading={l.loading}
        pdfGenerating={l.pdfGenerating}
        isDownloadingZip={l.isDownloadingZip}
        downloadProgress={l.downloadProgress}
        clinicCount={l.clinicEntries.length}
        donorCount={l.donorEntries.length}
        onViewPdf={l.handleViewPdf}
        onDownloadAllPdfs={() => l.handleDownloadAllPdfs()}
        onDownloadPdf={l.handleDownloadPdf}
        onRefresh={l.loadLedgerData}
        onExportExcel={l.handleExportExcel}
      />

      {l.activeTab === "clinic" && (
        <ClinicLedgerView
          loading={l.loading}
          clinicTotals={l.clinicTotals}
          donorTotals={l.donorTotals}
          clinicAccounts={l.clinicAccounts}
          clinicEntries={l.clinicEntries}
          paginatedClinicEntries={l.paginatedClinicEntries}
          clinicPage={l.clinicPage}
          setClinicPage={l.setClinicPage}
          clinicPageSize={l.clinicPageSize}
          setClinicPageSize={l.setClinicPageSize}
          totalClinicPages={l.totalClinicPages}
          search={l.search}
          setSearch={l.setSearch}
          selectedHospitalId={l.selectedHospitalId}
          setSelectedHospitalId={l.setSelectedHospitalId}
          selectedBranch={l.selectedBranch}
          setSelectedBranch={l.setSelectedBranch}
          selectedYear={l.selectedYear}
          setSelectedYear={l.setSelectedYear}
          selectedMonth={l.selectedMonth}
          setSelectedMonth={l.setSelectedMonth}
          availableYears={l.availableYears}
          availableBranches={l.availableBranches}
          hospitalsList={l.hospitalsList}
          startDate={l.startDate}
          setStartDate={l.setStartDate}
          endDate={l.endDate}
          setEndDate={l.setEndDate}
          statusFilter={l.statusFilter}
          setStatusFilter={l.setStatusFilter}
          donorTypeFilter={l.donorTypeFilter}
          setDonorTypeFilter={l.setDonorTypeFilter}
          hasActiveFilters={l.hasActiveFilters}
          selectedIds={l.selectedIds}
          setSelectedIds={l.setSelectedIds}
          isDownloadingZip={l.isDownloadingZip}
          downloadProgress={l.downloadProgress}
          tableDensity={l.tableDensity}
          setTableDensity={l.setTableDensity}
          visibleClinicCols={l.visibleClinicCols}
          setVisibleClinicCols={l.setVisibleClinicCols}
          onSearchSubmit={l.handleSearchSubmit}
          onResetFilters={l.handleResetFilters}
          onSelectAll={l.handleSelectAll}
          onToggleRow={l.handleToggleRow}
          onDownloadAllPdfs={() => l.handleDownloadAllPdfs()}
        />
      )}

      {l.activeTab === "donor" && (
        <DonorLedgerView
          loading={l.loading}
          donorTotals={l.donorTotals}
          donorEntries={l.donorEntries}
          paginatedDonorEntries={l.paginatedDonorEntries}
          donorPage={l.donorPage}
          setDonorPage={l.setDonorPage}
          donorPageSize={l.donorPageSize}
          setDonorPageSize={l.setDonorPageSize}
          totalDonorPages={l.totalDonorPages}
          search={l.search}
          setSearch={l.setSearch}
          selectedHospitalId={l.selectedHospitalId}
          setSelectedHospitalId={l.setSelectedHospitalId}
          selectedBranch={l.selectedBranch}
          setSelectedBranch={l.setSelectedBranch}
          selectedYear={l.selectedYear}
          setSelectedYear={l.setSelectedYear}
          selectedMonth={l.selectedMonth}
          setSelectedMonth={l.setSelectedMonth}
          availableYears={l.availableYears}
          availableBranches={l.availableBranches}
          hospitalsList={l.hospitalsList}
          clinicAccounts={l.clinicAccounts}
          startDate={l.startDate}
          setStartDate={l.setStartDate}
          endDate={l.endDate}
          setEndDate={l.setEndDate}
          statusFilter={l.statusFilter}
          setStatusFilter={l.setStatusFilter}
          donorTypeFilter={l.donorTypeFilter}
          setDonorTypeFilter={l.setDonorTypeFilter}
          hasActiveFilters={l.hasActiveFilters}
          tableDensity={l.tableDensity}
          setTableDensity={l.setTableDensity}
          onSearchSubmit={l.handleSearchSubmit}
          onResetFilters={l.handleResetFilters}
        />
      )}

      {l.isPdfViewerOpen && (
        <div className="fixed inset-0 z-[9999] bg-[#edf5f2] flex flex-col overflow-hidden">
          {l.isPdfLoading ? (
            <div className="flex flex-col h-screen w-screen justify-center items-center font-sans gap-3.5 bg-[#faf7f0]/70 select-none">
              <div className="w-11 h-11 border-4 border-teal-600 border-t-transparent rounded-full animate-spin" />
              <div className="text-center">
                <div className="text-[#162d34] font-semibold text-sm">Preparing Document</div>
                <div className="text-[#536c72] text-xs mt-1">Generating {l.pdfViewerData.title}...</div>
              </div>
            </div>
          ) : (
            <ReactPdfViewer
              pdfBlob={l.pdfViewerData.pdfBlob}
              pdfUrl={l.pdfViewerData.pdfUrl}
              title={l.pdfViewerData.title}
              fileName={l.pdfViewerData.fileName}
              onBack={() => {
                if (l.pdfViewerData.pdfUrl && l.pdfViewerData.pdfUrl.startsWith("blob:")) {
                  URL.revokeObjectURL(l.pdfViewerData.pdfUrl);
                }
                l.setIsPdfViewerOpen(false);
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}
