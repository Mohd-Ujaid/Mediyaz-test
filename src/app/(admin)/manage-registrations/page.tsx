"use client";

import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { FloatingBulkBar } from "@/components/ui/floating-bulk-bar";
import {
  AlertCircle,
  Building2,
  Check,
  CheckCircle2,
  FileCheck,
  FileSpreadsheet,
  Printer,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { useManageEggRegistrations } from "@/features/manage-egg-registrations/hooks/useManageEggRegistrations";
import { EggManagementStats } from "@/features/manage-egg-registrations/components/EggManagementStats";
import { EggManagementFilters } from "@/features/manage-egg-registrations/components/EggManagementFilters";
import { EggRegistrationsTable } from "@/features/manage-egg-registrations/components/EggRegistrationsTable";

const EggPickupModal = dynamic(
  () => import("@/features/manage-egg-registrations/components/EggPickupModal"),
  { ssr: false }
);
const EggPaymentModal = dynamic(
  () => import("@/features/manage-egg-registrations/components/EggPaymentModal"),
  { ssr: false }
);
const EggStatutoryFormModal = dynamic(
  () => import("@/features/manage-egg-registrations/components/EggStatutoryFormModal"),
  { ssr: false }
);
const EggDetailDialog = dynamic(
  () => import("@/features/manage-egg-registrations/components/EggDetailDialog"),
  { ssr: false }
);
const EggBulkAssignModal = dynamic(
  () => import("@/features/manage-egg-registrations/components/EggBulkAssignModal"),
  { ssr: false }
);
const EggEditDialog = dynamic(
  () => import("@/features/manage-egg-registrations/components/EggEditDialog"),
  { ssr: false }
);
const EggHistoryDialog = dynamic(
  () => import("@/features/manage-egg-registrations/components/EggHistoryDialog"),
  { ssr: false }
);
const DonorPrintModal = dynamic(
  () =>
    import("@/features/donor-registration/components/DonorPrintModal").then(
      (m) => m.DonorPrintModal
    ),
  { ssr: false }
);
const InAppDocumentViewer = dynamic(
  () =>
    import("@/components/ui/in-app-document-viewer").then((m) => m.InAppDocumentViewer),
  { ssr: false }
);

export default function ManageRegistrationsPage() {
  const mgr = useManageEggRegistrations();

  return (
    <div className="space-y-6 pb-12 text-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1d3840]/12 pb-5">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#162d34] tracking-[-0.02em]">
            Egg Donor Management
          </h1>
          <p className="text-xs sm:text-sm text-[#536c72] mt-1">
            Track approved egg donors, Form 13 &amp; 14 compliance, hospital assignments, and donor payouts.
          </p>
        </div>
        <div className="flex gap-2.5">
          <Button
            onClick={mgr.loadRegistrations}
            variant="outline"
            disabled={mgr.loading}
          >
            <RefreshCw className={`w-4 h-4 ${mgr.loading ? "animate-spin text-[#285b63]" : "text-[#536c72]"}`} aria-hidden="true" />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      <EggManagementStats
        activeTab={mgr.activeTab}
        statusCounts={mgr.statusCounts}
        onTabChange={mgr.handleTabChange}
      />

      <EggManagementFilters
        search={mgr.search}
        onSearchChange={mgr.setSearch}
        hospitalFilter={mgr.hospitalFilter}
        onHospitalFilterChange={mgr.setHospitalFilter}
        branchFilter={mgr.branchFilter}
        onBranchFilterChange={mgr.setBranchFilter}
        statusFilter={mgr.statusFilter}
        onStatusFilterChange={mgr.setStatusFilter}
        activeTab={mgr.activeTab}
        onSetActiveTab={mgr.setActiveTab}
        fromDateFilter={mgr.fromDateFilter}
        onFromDateFilterChange={mgr.setFromDateFilter}
        toDateFilter={mgr.toDateFilter}
        onToDateFilterChange={mgr.setToDateFilter}
        sortField={mgr.sortField}
        onSortFieldChange={mgr.setSortField}
        sortOrder={mgr.sortOrder}
        onSortOrderChange={mgr.setSortOrder}
        hospitals={mgr.hospitals}
        availableBranches={mgr.availableBranches}
        selectedHospitalObj={mgr.selectedHospitalObj}
        onResetAll={mgr.resetAllFilters}
      />

      <EggRegistrationsTable
        paginatedRegs={mgr.registrations}
        loading={mgr.loading}
        actionLoading={mgr.actionLoading}
        selectedIds={mgr.selectedIds}
        setSelectedIds={mgr.setSelectedIds}
        tableDensity={mgr.tableDensity}
        setTableDensity={mgr.setTableDensity}
        visibleColumns={mgr.visibleColumns}
        setVisibleColumns={mgr.setVisibleColumns}
        currentPage={mgr.currentPage}
        totalPages={mgr.totalPages}
        totalCount={mgr.totalCount}
        itemsPerPage={mgr.itemsPerPage}
        onPageChange={(p) => mgr.setCurrentPage(p)}
        onPageSizeChange={(newSize) => {
          mgr.setItemsPerPage(newSize);
          mgr.setCurrentPage(1);
        }}
        onSelectAll={mgr.handleSelectAll}
        onSelectRow={mgr.handleSelectRow}
        onOpenBulkAssign={() => mgr.setIsBulkAssignOpen(true)}
        onBulkPrint={mgr.handleBulkPrint}
        onExportCsv={mgr.exportSelectedCsv}
        onBulkStatusChange={mgr.handleBulkStatusChange}
        onOpenPaymentModal={mgr.handleOpenPaymentModal}
        onOpenForm13Modal={mgr.handleOpenForm13Modal}
        onOpenForm14Modal={mgr.handleOpenForm14Modal}
        onOpenPickupModal={mgr.handleOpenPickupModal}
        onOpenHistory={(reg) => {
          mgr.setHistoryTargetName(reg.personalInfo?.fullName || reg.registrationId);
          mgr.loadAudits(reg._id);
          mgr.setIsHistoryOpen(true);
        }}
        onOpenDetail={(reg) => {
          mgr.setSelectedReg(reg);
          mgr.setDetailTab("info");
          mgr.setIsDetailOpen(true);
        }}
        onOpenEdit={(reg) => mgr.handleOpenEdit(reg, "details")}
        onOpenPrintModal={(reg) => {
          mgr.setSelectedReg(reg);
          mgr.setIsPrintOpen(true);
        }}
        onSingleStatusChange={mgr.handleSingleStatusChange}
        onViewDoc={mgr.openInAppViewer}
      />

      {mgr.isPickupModalOpen && (
        <EggPickupModal
          open={mgr.isPickupModalOpen}
          onOpenChange={mgr.setIsPickupModalOpen}
          pickupReg={mgr.pickupReg}
          pickupDateValue={mgr.pickupDateValue}
          setPickupDateValue={mgr.setPickupDateValue}
          pickupLocationValue={mgr.pickupLocationValue}
          setPickupLocationValue={mgr.setPickupLocationValue}
          savingPickupDate={mgr.savingPickupDate}
          onSave={mgr.handleSavePickupDate}
        />
      )}

      {mgr.isPaymentModalOpen && (
        <EggPaymentModal
          open={mgr.isPaymentModalOpen}
          onOpenChange={mgr.setIsPaymentModalOpen}
          paymentReg={mgr.paymentReg}
          paymentForm={mgr.paymentForm}
          setPaymentForm={mgr.setPaymentForm}
          savingPayment={mgr.savingPayment}
          onSave={mgr.handleSavePayment}
        />
      )}

      {mgr.isForm13ModalOpen && (
        <EggStatutoryFormModal
          formType="form13"
          open={mgr.isForm13ModalOpen}
          onOpenChange={mgr.setIsForm13ModalOpen}
          reg={mgr.form13Reg}
          uploading={mgr.uploadingForm13}
          onUpload={mgr.handleUploadForm13}
          onRemove={mgr.handleRemoveForm13}
          onPrint={mgr.handlePrintForm13}
          onView={mgr.openInAppViewer}
        />
      )}

      {mgr.isForm14ModalOpen && (
        <EggStatutoryFormModal
          formType="form14"
          open={mgr.isForm14ModalOpen}
          onOpenChange={mgr.setIsForm14ModalOpen}
          reg={mgr.form14Reg}
          uploading={mgr.uploadingForm14}
          onUpload={mgr.handleUploadForm14}
          onRemove={mgr.handleRemoveForm14}
          onPrint={mgr.handlePrintForm14}
          onView={mgr.openInAppViewer}
        />
      )}

      {mgr.isDetailOpen && (
        <EggDetailDialog
          open={mgr.isDetailOpen}
          onOpenChange={mgr.setIsDetailOpen}
          selectedReg={mgr.selectedReg}
          setSelectedReg={mgr.setSelectedReg}
          setRegistrations={mgr.setRegistrations}
          detailTab={mgr.detailTab}
          setDetailTab={mgr.setDetailTab}
          hospitals={mgr.hospitals}
          auditsLoading={mgr.auditsLoading}
          auditLogs={mgr.auditLogs}
          onOpenPrintModal={() => mgr.setIsPrintOpen(true)}
          onOpenEdit={(reg) => mgr.handleOpenEdit(reg, "details")}
          onOpenEditLabReports={(reg) => mgr.handleOpenEdit(reg, "labReports")}
          onSingleStatusChange={mgr.handleSingleStatusChange}
          onManagementDocUpload={mgr.handleManagementDocUpload}
          onOpenPaymentModal={mgr.handleOpenPaymentModal}
          onOpenPickupModal={mgr.handleOpenPickupModal}
          onOpenForm13Modal={mgr.handleOpenForm13Modal}
          onPrintForm13={mgr.handlePrintForm13}
          onOpenForm14Modal={mgr.handleOpenForm14Modal}
          onPrintForm14={mgr.handlePrintForm14}
          onViewDoc={mgr.openInAppViewer}
        />
      )}

      {mgr.isPrintOpen && (
        <DonorPrintModal
          isOpen={mgr.isPrintOpen}
          onClose={() => mgr.setIsPrintOpen(false)}
          registration={mgr.selectedReg}
          onRegistrationUpdated={(updated) => {
            mgr.setSelectedReg((prev: any) =>
              prev?.registrationId === updated?.registrationId ? { ...prev, ...updated } : prev
            );
            mgr.setRegistrations((prev) =>
              prev.map((r) =>
                r.registrationId === updated.registrationId ? { ...r, ...updated } : r
              )
            );
          }}
        />
      )}

      {mgr.isBulkAssignOpen && (
        <EggBulkAssignModal
          open={mgr.isBulkAssignOpen}
          onOpenChange={mgr.setIsBulkAssignOpen}
          selectedCount={mgr.selectedIds.length}
          hospitals={mgr.hospitals}
          bulkSelectedHospitalId={mgr.bulkSelectedHospitalId}
          setBulkSelectedHospitalId={mgr.setBulkSelectedHospitalId}
          bulkSelectedBranch={mgr.bulkSelectedBranch}
          setBulkSelectedBranch={mgr.setBulkSelectedBranch}
          actionLoading={mgr.actionLoading}
          onConfirm={mgr.handleBulkAssign}
        />
      )}

      {mgr.isEditOpen && (
        <EggEditDialog
          open={mgr.isEditOpen}
          onOpenChange={mgr.setIsEditOpen}
          editTab={mgr.editTab}
          setEditTab={mgr.setEditTab}
          editForm={mgr.editForm}
          setEditForm={mgr.setEditForm}
          actionLoading={mgr.actionLoading}
          onSubmit={mgr.handleEditSubmit}
        />
      )}

      {mgr.isHistoryOpen && (
        <EggHistoryDialog
          open={mgr.isHistoryOpen}
          onOpenChange={mgr.setIsHistoryOpen}
          historyTargetName={mgr.historyTargetName}
          auditsLoading={mgr.auditsLoading}
          auditLogs={mgr.auditLogs}
        />
      )}

      {mgr.viewerDoc.isOpen && (
        <InAppDocumentViewer
          isOpen={mgr.viewerDoc.isOpen}
          onClose={() => mgr.setViewerDoc((prev) => ({ ...prev, isOpen: false }))}
          title={mgr.viewerDoc.title}
          fileUrl={mgr.viewerDoc.fileUrl}
          fileName={mgr.viewerDoc.fileName}
          donorName={mgr.viewerDoc.donorName}
          donorId={mgr.viewerDoc.donorId}
        />
      )}

      <FloatingBulkBar
        selectedCount={mgr.selectedIds.length}
        onClear={() => mgr.setSelectedIds([])}
        itemLabel="egg donors"
      >
        <Button
          size="sm"
          onClick={() => mgr.setIsBulkAssignOpen(true)}
          disabled={mgr.actionLoading}
          className="bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs gap-1.5 h-8 font-medium shadow-xs cursor-pointer"
        >
          <Building2 className="w-3.5 h-3.5" /> Assign Hospital
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={mgr.handleBulkPrint}
          disabled={mgr.actionLoading}
          className="border-slate-700 bg-slate-800/80 hover:bg-slate-700 text-slate-200 rounded-xl text-xs gap-1.5 h-8 font-medium cursor-pointer"
        >
          <Printer className="w-3.5 h-3.5" /> Print PDFs
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={mgr.exportSelectedCsv}
          disabled={mgr.actionLoading}
          className="border-slate-700 bg-slate-800/80 hover:bg-slate-700 text-slate-200 rounded-xl text-xs gap-1.5 h-8 font-medium cursor-pointer"
        >
          <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" /> Export CSV
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => mgr.handleBulkStatusChange("FILE_COMPLETED")}
          disabled={mgr.actionLoading}
          className="border-blue-700/80 bg-blue-950/40 hover:bg-blue-900/60 text-blue-300 rounded-xl text-xs gap-1 h-8 font-medium cursor-pointer"
        >
          <FileCheck className="w-3.5 h-3.5" /> File Completed
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => mgr.handleBulkStatusChange("COMPLETED")}
          disabled={mgr.actionLoading}
          className="border-purple-700/80 bg-purple-950/40 hover:bg-purple-900/60 text-purple-300 rounded-xl text-xs gap-1 h-8 font-medium cursor-pointer"
        >
          <CheckCircle2 className="w-3.5 h-3.5" /> Completed
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => mgr.handleBulkStatusChange("APPROVED")}
          disabled={mgr.actionLoading}
          className="border-emerald-700/80 bg-emerald-950/40 hover:bg-emerald-900/60 text-emerald-300 rounded-xl text-xs gap-1 h-8 font-medium cursor-pointer"
        >
          <Check className="w-3.5 h-3.5" /> Approve
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => mgr.handleBulkStatusChange("SUSPENDED")}
          disabled={mgr.actionLoading}
          className="border-amber-700/80 bg-amber-950/40 hover:bg-amber-900/60 text-amber-300 rounded-xl text-xs gap-1 h-8 font-medium cursor-pointer"
        >
          <AlertCircle className="w-3.5 h-3.5" /> Suspend
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => mgr.handleBulkStatusChange("CANCELLED")}
          disabled={mgr.actionLoading}
          className="border-rose-700/80 bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 rounded-xl text-xs gap-1 h-8 font-medium cursor-pointer"
        >
          <XCircle className="w-3.5 h-3.5" /> Cancel
        </Button>
      </FloatingBulkBar>
    </div>
  );
}
