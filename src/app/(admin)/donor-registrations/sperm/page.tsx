"use client";

import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { RefreshCw, FileSpreadsheet } from "lucide-react";
import { useSpermRegistrationsAdmin } from "@/features/donor-registrations/sperm/hooks/useSpermRegistrationsAdmin";
import { exportSpermRegistrationsToCsv } from "@/features/donor-registrations/sperm/utils";
import { SpermRegStatsCards } from "@/features/donor-registrations/sperm/components/SpermRegStatsCards";
import { SpermRegFiltersBar } from "@/features/donor-registrations/sperm/components/SpermRegFiltersBar";
import { SpermRegTable } from "@/features/donor-registrations/sperm/components/SpermRegTable";

const SpermRegDetailDialog = dynamic(
  () =>
    import(
      "@/features/donor-registrations/sperm/components/SpermRegDetailDialog"
    ).then((m) => m.SpermRegDetailDialog),
  { ssr: false }
);
const SpermRegDealModal = dynamic(
  () =>
    import(
      "@/features/donor-registrations/sperm/components/SpermRegDealModal"
    ).then((m) => m.SpermRegDealModal),
  { ssr: false }
);
const SpermRegEditDialog = dynamic(
  () =>
    import(
      "@/features/donor-registrations/sperm/components/SpermRegEditDialog"
    ).then((m) => m.SpermRegEditDialog),
  { ssr: false }
);
const SpermDonorPrintModal = dynamic(
  () =>
    import(
      "@/features/donor-registration/components/SpermDonorPrintModal"
    ).then((m) => m.SpermDonorPrintModal),
  { ssr: false }
);
const GitHubDeleteModal = dynamic(
  () =>
    import("@/components/ui/github-delete-modal").then(
      (m) => m.GitHubDeleteModal
    ),
  { ssr: false }
);
const InAppDocumentViewer = dynamic(
  () =>
    import("@/components/ui/in-app-document-viewer").then(
      (m) => m.InAppDocumentViewer
    ),
  { ssr: false }
);

export default function AdminSpermDonorRegistrationsPage() {
  const {
    registrations,
    setRegistrations,
    loading,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    bloodGroupFilter,
    setBloodGroupFilter,
    activeTab,
    setActiveTab,
    handleTabChange,
    currentPage,
    setCurrentPage,
    totalPages,
    totalCount,
    itemsPerPage,
    setItemsPerPage,
    stats,
    selectedReg,
    setSelectedReg,
    isDetailOpen,
    setIsDetailOpen,
    adminNotes,
    setAdminNotes,
    actionLoading,
    previewMedia,
    setPreviewMedia,
    isPrintModalOpen,
    setIsPrintModalOpen,
    printTargetReg,
    setPrintTargetReg,
    handleOpenPrint,
    deleteModalOpen,
    setDeleteModalOpen,
    regToDelete,
    isDeleting,
    handleOpenDelete,
    handleConfirmDelete,
    isEditOpen,
    setIsEditOpen,
    editForm,
    setEditForm,
    editTab,
    setEditTab,
    handleOpenEdit,
    handleSaveEdit,
    hospitals,
    isDealModalOpen,
    setIsDealModalOpen,
    dealForm,
    setDealForm,
    labForm,
    setLabForm,
    semenForm,
    setSemenForm,
    fetchSpermRegistrations,
    handleHospitalChange,
    handleCategoryChange,
    handleSubmitDeal,
    handleUpdateStatus,
    handleVerifyDocuments,
    handleUploadViralMarkers,
    handleUploadBloodReport,
    handleSaveLabReports,
    handleIssueRule10Certificate,
    handleSaveSemenAndStorage,
    handleApproveAndMoveToManagement,
  } = useSpermRegistrationsAdmin();

  return (
    <div className="space-y-6 pb-12 px-1 sm:px-2">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#1d3840]/12 pb-5">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#162d34]">
            Sperm Donor Registrations
          </h1>
          <p className="text-xs sm:text-sm text-[#536c72] mt-1">
            Review incoming sperm donor applications, lab reports, Rule 10 certificates, and cryopreservation storage.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Button
            variant="outline"
            onClick={fetchSpermRegistrations}
            disabled={loading}
          >
            <RefreshCw
              className={`h-4 w-4 ${loading ? "animate-spin text-[#285b63]" : "text-[#536c72]"}`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </Button>

          <Button
            variant="outline"
            onClick={() => exportSpermRegistrationsToCsv(registrations)}
          >
            <FileSpreadsheet className="h-4 w-4 text-[#285b63]" aria-hidden="true" />
            <span>Export</span>
          </Button>
        </div>
      </div>

      <SpermRegStatsCards
        stats={stats}
        totalCount={totalCount}
        activeTab={activeTab}
        onTabChange={handleTabChange}
      />

      <SpermRegFiltersBar
        search={search}
        onSearchChange={setSearch}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        bloodGroupFilter={bloodGroupFilter}
        onBloodGroupFilterChange={setBloodGroupFilter}
        activeTab={activeTab}
        onSetActiveTab={setActiveTab}
      />

      <SpermRegTable
        registrations={registrations}
        loading={loading}
        activeTab={activeTab}
        currentPage={currentPage}
        totalPages={totalPages}
        totalCount={totalCount}
        itemsPerPage={itemsPerPage}
        onPageChange={setCurrentPage}
        onPageSizeChange={(newSize) => {
          setItemsPerPage(newSize);
          setCurrentPage(1);
        }}
        onViewDetail={(reg, withNotes) => {
          setSelectedReg(reg);
          if (withNotes) {
            setAdminNotes(reg.adminNotes || "");
          }
          setIsDetailOpen(true);
        }}
        onOpenEdit={handleOpenEdit}
        onOpenPrint={handleOpenPrint}
        onOpenDelete={handleOpenDelete}
      />

      <SpermRegDetailDialog
        open={isDetailOpen}
        onOpenChange={setIsDetailOpen}
        selectedReg={selectedReg}
        adminNotes={adminNotes}
        setAdminNotes={setAdminNotes}
        labForm={labForm}
        setLabForm={setLabForm}
        semenForm={semenForm}
        setSemenForm={setSemenForm}
        actionLoading={actionLoading}
        onOpenPrint={handleOpenPrint}
        onOpenEdit={handleOpenEdit}
        onVerifyDocuments={handleVerifyDocuments}
        onUploadViralMarkers={handleUploadViralMarkers}
        onUploadBloodReport={handleUploadBloodReport}
        onSaveLabReports={handleSaveLabReports}
        onIssueRule10Certificate={handleIssueRule10Certificate}
        onSaveSemenAndStorage={handleSaveSemenAndStorage}
        onApproveAndMoveToManagement={handleApproveAndMoveToManagement}
        onUpdateStatus={handleUpdateStatus}
        onPreviewMedia={setPreviewMedia}
      />

      <SpermRegDealModal
        open={isDealModalOpen}
        onOpenChange={setIsDealModalOpen}
        selectedReg={selectedReg}
        hospitals={hospitals}
        dealForm={dealForm}
        setDealForm={setDealForm}
        actionLoading={actionLoading}
        onHospitalChange={handleHospitalChange}
        onCategoryChange={handleCategoryChange}
        onSubmit={handleSubmitDeal}
      />

      <SpermRegEditDialog
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        selectedReg={selectedReg}
        editForm={editForm}
        setEditForm={setEditForm}
        editTab={editTab}
        setEditTab={setEditTab}
        actionLoading={actionLoading}
        onSaveEdit={handleSaveEdit}
      />

      <SpermDonorPrintModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        registration={printTargetReg}
        onRegistrationUpdated={(updated) => {
          setPrintTargetReg(updated);
          setSelectedReg((prev: any) =>
            prev?.registrationId === updated?.registrationId
              ? { ...prev, ...updated }
              : prev
          );
          setRegistrations((prev) =>
            prev.map((r) =>
              r.registrationId === updated.registrationId
                ? { ...r, ...updated }
                : r
            )
          );
        }}
      />

      <GitHubDeleteModal
        open={deleteModalOpen}
        onOpenChange={setDeleteModalOpen}
        expectedId={regToDelete?.id || ""}
        itemName={regToDelete?.name}
        itemType="sperm donor registration"
        onConfirm={handleConfirmDelete}
        loading={isDeleting}
      />

      <InAppDocumentViewer
        isOpen={!!previewMedia}
        onClose={() => setPreviewMedia(null)}
        title={previewMedia?.title || "Document Preview"}
        fileUrl={previewMedia?.url || null}
        donorName={selectedReg?.personalInfo?.fullName}
        donorId={selectedReg?.donorId || selectedReg?.registrationId}
      />
    </div>
  );
}
