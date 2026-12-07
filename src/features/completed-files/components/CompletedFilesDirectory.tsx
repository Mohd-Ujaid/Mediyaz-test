"use client";

import dynamic from "next/dynamic";
import { useCompletedFilesDirectory } from "../hooks/useCompletedFilesDirectory";
import { CompletedFilesHeader } from "./CompletedFilesHeader";
import { CompletedFilesKpiCards } from "./CompletedFilesKpiCards";
import { CompletedFilesFiltersBar } from "./CompletedFilesFiltersBar";
import { CompletedFilesTable } from "./CompletedFilesTable";

const HospitalPaymentModal = dynamic(
  () => import("./HospitalPaymentModal").then((m) => m.HospitalPaymentModal),
  { ssr: false }
);
const DocumentStatusModal = dynamic(
  () => import("./DocumentStatusModal").then((m) => m.DocumentStatusModal),
  { ssr: false }
);
const CompletedFileDetailModal = dynamic(
  () => import("./CompletedFileDetailModal").then((m) => m.CompletedFileDetailModal),
  { ssr: false }
);
const PrintConfigModal = dynamic(
  () => import("./PrintConfigModal").then((m) => m.PrintConfigModal),
  { ssr: false }
);
const CompletedFileInvoiceModal = dynamic(
  () => import("./CompletedFileInvoiceModal").then((m) => m.CompletedFileInvoiceModal),
  { ssr: false }
);
const InAppDocumentViewer = dynamic(
  () => import("@/components/ui/in-app-document-viewer").then((m) => m.InAppDocumentViewer),
  { ssr: false }
);

export interface CompletedFilesDirectoryProps {
  initialDonorType?: "egg" | "sperm" | "all";
  pageTitle?: string;
  badgeLabel?: string;
  description?: string;
}

export function CompletedFilesDirectory({
  initialDonorType = "egg",
  pageTitle,
  badgeLabel,
  description,
}: CompletedFilesDirectoryProps) {
  const d = useCompletedFilesDirectory({ initialDonorType, pageTitle, badgeLabel });

  return (
    <div className="space-y-6 pb-12">
      <CompletedFilesHeader
        resolvedBadgeLabel={d.resolvedBadgeLabel}
        resolvedPageTitle={d.resolvedPageTitle}
        totalCount={d.totalCount}
        description={description}
        loading={d.loading}
        onRefresh={d.loadCompletedFiles}
        onExportExcel={d.handleExportExcel}
      />

      <CompletedFilesKpiCards
        stats={d.stats}
        totalCount={d.totalCount}
        resolvedDonorDealLabel={d.resolvedDonorDealLabel}
      />

      <CompletedFilesFiltersBar
        search={d.search}
        setSearch={d.setSearch}
        selectedHospitalId={d.selectedHospitalId}
        setSelectedHospitalId={d.setSelectedHospitalId}
        hospitalPaymentFilter={d.hospitalPaymentFilter}
        setHospitalPaymentFilter={d.setHospitalPaymentFilter}
        donorPaymentFilter={d.donorPaymentFilter}
        setDonorPaymentFilter={d.setDonorPaymentFilter}
        statusFilter={d.statusFilter}
        setStatusFilter={d.setStatusFilter}
        donorTypeFilter={d.donorTypeFilter}
        hospitals={d.hospitals}
        setCurrentPage={d.setCurrentPage}
        onSearchSubmit={d.handleSearchSubmit}
        onResetFilters={d.handleResetFilters}
        registrationsCount={d.registrations.length}
        totalCount={d.totalCount}
        tableDensity={d.tableDensity}
        setTableDensity={d.setTableDensity}
        visibleColumns={d.visibleColumns}
        setVisibleColumns={d.setVisibleColumns}
        resolvedDonorDealLabel={d.resolvedDonorDealLabel}
      />

      <CompletedFilesTable
        registrations={d.registrations}
        loading={d.loading}
        tableDensity={d.tableDensity}
        visibleColumns={d.visibleColumns}
        resolvedDonorDealLabel={d.resolvedDonorDealLabel}
        currentPage={d.currentPage}
        totalPages={d.totalPages}
        totalCount={d.totalCount}
        itemsPerPage={d.itemsPerPage}
        setCurrentPage={d.setCurrentPage}
        setItemsPerPage={d.setItemsPerPage}
        getRegistrationDocuments={d.getRegistrationDocuments}
        onCopyToClipboard={d.copyToClipboard}
        onResetFilters={d.handleResetFilters}
        onOpenInvoiceModal={d.handleOpenInvoiceModal}
        onOpenDocModal={(reg) => {
          d.setSelectedReg(reg);
          d.setIsDocModalOpen(true);
        }}
        onOpenDetailModal={(reg) => {
          d.setSelectedReg(reg);
          d.setIsDetailModalOpen(true);
        }}
        onPrintRegistration={d.handlePrintRegistration}
      />

      {d.isPaymentModalOpen && (
        <HospitalPaymentModal
          open={d.isPaymentModalOpen}
          onOpenChange={d.setIsPaymentModalOpen}
          selectedReg={d.selectedReg}
          paymentForm={d.paymentForm}
          setPaymentForm={d.setPaymentForm}
          actionLoading={d.actionLoading}
          onSaveHospitalPayment={d.handleSaveHospitalPayment}
        />
      )}

      {d.isDocModalOpen && (
        <DocumentStatusModal
          open={d.isDocModalOpen}
          onOpenChange={d.setIsDocModalOpen}
          selectedReg={d.selectedReg}
          downloadingZipId={d.downloadingZipId}
          getRegistrationDocuments={d.getRegistrationDocuments}
          onPrintRegistration={d.handlePrintRegistration}
          onDownloadAllDocuments={d.handleDownloadAllDocuments}
          onDownloadSingleFile={d.downloadSingleFile}
          setViewerDoc={d.setViewerDoc}
        />
      )}

      {d.isDetailModalOpen && (
        <CompletedFileDetailModal
          open={d.isDetailModalOpen}
          onOpenChange={d.setIsDetailModalOpen}
          selectedReg={d.selectedReg}
          downloadingZipId={d.downloadingZipId}
          getRegistrationDocuments={d.getRegistrationDocuments}
          onOpenInvoiceModal={d.handleOpenInvoiceModal}
          onOpenDocModal={() => d.setIsDocModalOpen(true)}
          onPrintRegistration={d.handlePrintRegistration}
          onDownloadAllDocuments={d.handleDownloadAllDocuments}
        />
      )}

      {d.isPrintModalOpen && (
        <PrintConfigModal
          open={d.isPrintModalOpen}
          onOpenChange={d.setIsPrintModalOpen}
          selectedReg={d.selectedReg}
          donorTypeFilter={d.donorTypeFilter}
          printWithHeader={d.printWithHeader}
          setPrintWithHeader={d.setPrintWithHeader}
          printSections={d.printSections}
          setPrintSections={d.setPrintSections}
          printAttachments={d.printAttachments}
          printExtraDocUrl={d.printExtraDocUrl}
          setPrintExtraDocUrl={d.setPrintExtraDocUrl}
          getRegistrationDocuments={d.getRegistrationDocuments}
          onTogglePrintSection={d.handleTogglePrintSection}
          onTogglePrintAttachment={d.handleTogglePrintAttachment}
          onQuickPrint={d.handleQuickPrint}
          onExecutePrint={d.handleExecutePrint}
        />
      )}

      {d.viewerDoc.isOpen && (
        <InAppDocumentViewer
          isOpen={d.viewerDoc.isOpen}
          onClose={() => d.setViewerDoc((prev) => ({ ...prev, isOpen: false }))}
          title={d.viewerDoc.title}
          fileUrl={d.viewerDoc.fileUrl}
          fileName={d.viewerDoc.fileName}
          donorName={d.viewerDoc.donorName}
          donorId={d.viewerDoc.donorId}
        />
      )}

      {d.selectedReg && d.isInvoiceModalOpen && (
        <CompletedFileInvoiceModal
          isOpen={d.isInvoiceModalOpen}
          onClose={() => {
            d.setIsInvoiceModalOpen(false);
            d.loadCompletedFiles();
          }}
          onInvoiceSaved={d.loadCompletedFiles}
          readOnly={d.invoiceModalReadOnly}
          registration={d.selectedReg}
          donorType={
            d.selectedReg.donorType === "sperm" || d.donorTypeFilter === "sperm"
              ? "sperm"
              : "egg"
          }
        />
      )}
    </div>
  );
}
