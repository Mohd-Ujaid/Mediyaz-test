"use client";

import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { FloatingBulkBar } from "@/components/ui/floating-bulk-bar";
import {
  Building2,
  Check,
  FileSpreadsheet,
  Printer,
  RefreshCw,
  Stethoscope,
  XCircle,
} from "lucide-react";
import { useManageSpermRegistrations } from "@/features/manage-sperm-registrations/hooks/useManageSpermRegistrations";
import { SpermManagementStats } from "@/features/manage-sperm-registrations/components/SpermManagementStats";
import { SpermManagementFilters } from "@/features/manage-sperm-registrations/components/SpermManagementFilters";
import { SpermRegistrationsTable } from "@/features/manage-sperm-registrations/components/SpermRegistrationsTable";

const SpermScheduleDatesModal = dynamic(
  () => import("@/features/manage-sperm-registrations/components/SpermScheduleDatesModal"),
  { ssr: false }
);
const SpermPaymentModal = dynamic(
  () => import("@/features/manage-sperm-registrations/components/SpermPaymentModal"),
  { ssr: false }
);
const SpermStatutoryFormModal = dynamic(
  () => import("@/features/manage-sperm-registrations/components/SpermStatutoryFormModal"),
  { ssr: false }
);
const SpermDetailDialog = dynamic(
  () => import("@/features/manage-sperm-registrations/components/SpermDetailDialog"),
  { ssr: false }
);
const SpermAssignDoctorModal = dynamic(
  () => import("@/features/manage-sperm-registrations/components/SpermAssignDoctorModal"),
  { ssr: false }
);
const SpermBulkAssignDoctorModal = dynamic(
  () => import("@/features/manage-sperm-registrations/components/SpermBulkAssignDoctorModal"),
  { ssr: false }
);
const SpermEditDialog = dynamic(
  () => import("@/features/manage-sperm-registrations/components/SpermEditDialog"),
  { ssr: false }
);
const EggBulkAssignModal = dynamic(
  () => import("@/features/manage-egg-registrations/components/EggBulkAssignModal"),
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

export default function ManageSpermRegistrationsPage() {
  const mgr = useManageSpermRegistrations();

  return (
    <div className="space-y-6 pb-12 text-xs">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#1d3840]/12 pb-5">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#162d34] tracking-[-0.02em]">
            Sperm Donor Management
          </h1>
          <p className="text-xs sm:text-sm text-[#536c72] mt-1">
            Track approved sperm donors, Form 13 &amp; 14 compliance, clinic assignments, and donor payouts.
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

      <SpermManagementStats
        activeTab={mgr.activeTab}
        statusCounts={mgr.statusCounts}
        onTabChange={mgr.handleTabChange}
      />

      <SpermManagementFilters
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
        hospitals={mgr.hospitals}
        availableBranches={mgr.availableBranches}
        selectedHospitalObj={mgr.selectedHospitalObj}
        onResetAll={mgr.resetAllFilters}
      />

      <SpermRegistrationsTable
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
        onOpenBulkAssign={() => {
          mgr.setBulkSelectedHospitalId(null);
          mgr.setBulkSelectedBranch(null);
          mgr.setIsBulkAssignOpen(true);
        }}
        onOpenBulkAssignDoctor={mgr.openBulkAssignDoctorModal}
        onBulkPrint={mgr.handleBulkPrint}
        onExportCsv={mgr.handleBulkExportCSV}
        onBulkStatusChange={mgr.handleBulkStatusChange}
        onOpenAssignDoctor={mgr.openAssignDoctorModal}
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
        onOpenEdit={mgr.handleOpenEdit}
        onSingleStatusChange={mgr.handleSingleStatusChange}
        onViewDoc={mgr.openInAppViewer}
      />

      {mgr.isPickupModalOpen && (
        <SpermScheduleDatesModal
          open={mgr.isPickupModalOpen}
          onOpenChange={mgr.setIsPickupModalOpen}
          pickupReg={mgr.pickupReg}
          pickupDateValue={mgr.pickupDateValue}
          setPickupDateValue={mgr.setPickupDateValue}
          recruitmentDateValue={mgr.recruitmentDateValue}
          setRecruitmentDateValue={mgr.setRecruitmentDateValue}
          supplyDateValue={mgr.supplyDateValue}
          setSupplyDateValue={mgr.setSupplyDateValue}
          savingPickupDate={mgr.savingPickupDate}
          onSave={mgr.handleSavePickupDate}
        />
      )}

      {mgr.isPaymentModalOpen && (
        <SpermPaymentModal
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
        <SpermStatutoryFormModal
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
        <SpermStatutoryFormModal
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
        <SpermDetailDialog
          open={mgr.isDetailOpen}
          onOpenChange={mgr.setIsDetailOpen}
          selectedReg={mgr.selectedReg}
          detailTab={mgr.detailTab}
          setDetailTab={mgr.setDetailTab}
          hospitals={mgr.hospitals}
          auditsLoading={mgr.auditsLoading}
          auditLogs={mgr.auditLogs}
          onOpenPrintModal={() => mgr.setIsPrintOpen(true)}
          onOpenEdit={mgr.handleOpenEdit}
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

      {mgr.isAssignDoctorOpen && (
        <SpermAssignDoctorModal
          open={mgr.isAssignDoctorOpen}
          onOpenChange={mgr.setIsAssignDoctorOpen}
          doctorAssignReg={mgr.doctorAssignReg}
          hospitals={mgr.hospitals}
          doctorModalBranchId={mgr.doctorModalBranchId}
          setDoctorModalBranchId={mgr.setDoctorModalBranchId}
          selectedDoctorName={mgr.selectedDoctorName}
          setSelectedDoctorName={mgr.setSelectedDoctorName}
          customDoctorInput={mgr.customDoctorInput}
          setCustomDoctorInput={mgr.setCustomDoctorInput}
          actionLoading={mgr.actionLoading}
          onAssignDoctor={mgr.handleAssignDoctor}
        />
      )}

      {mgr.isBulkAssignDoctorOpen && (
        <SpermBulkAssignDoctorModal
          open={mgr.isBulkAssignDoctorOpen}
          onOpenChange={mgr.setIsBulkAssignDoctorOpen}
          selectedCount={mgr.selectedIds.length}
          hospitals={mgr.hospitals}
          bulkDoctorHospitalId={mgr.bulkDoctorHospitalId}
          setBulkDoctorHospitalId={mgr.setBulkDoctorHospitalId}
          bulkDoctorBranchId={mgr.bulkDoctorBranchId}
          setBulkDoctorBranchId={mgr.setBulkDoctorBranchId}
          bulkDoctorName={mgr.bulkDoctorName}
          setBulkDoctorName={mgr.setBulkDoctorName}
          bulkCustomDoctorInput={mgr.bulkCustomDoctorInput}
          setBulkCustomDoctorInput={mgr.setBulkCustomDoctorInput}
          actionLoading={mgr.actionLoading}
          onConfirm={mgr.handleBulkAssignDoctor}
        />
      )}

      {mgr.isEditOpen && (
        <SpermEditDialog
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
        itemLabel="sperm donors"
      >
        <Button
          size="sm"
          onClick={() => {
            mgr.setBulkSelectedHospitalId(null);
            mgr.setBulkSelectedBranch(null);
            mgr.setIsBulkAssignOpen(true);
          }}
          disabled={mgr.actionLoading}
          className="bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs gap-1.5 h-8 font-medium shadow-xs cursor-pointer"
        >
          <Building2 className="w-3.5 h-3.5" /> Assign Clinic
        </Button>
        <Button
          size="sm"
          onClick={mgr.openBulkAssignDoctorModal}
          disabled={mgr.actionLoading}
          className="bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs gap-1.5 h-8 font-medium shadow-xs cursor-pointer"
        >
          <Stethoscope className="w-3.5 h-3.5" /> Assign Doctor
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
          onClick={mgr.handleBulkExportCSV}
          disabled={mgr.actionLoading}
          className="border-slate-700 bg-slate-800/80 hover:bg-slate-700 text-slate-200 rounded-xl text-xs gap-1.5 h-8 font-medium cursor-pointer"
        >
          <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" /> Export CSV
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
