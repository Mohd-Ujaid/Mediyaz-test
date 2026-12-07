"use client";

import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { RefreshCw, FileSpreadsheet } from "lucide-react";
import { useEggRegistrationsAdmin } from "@/features/donor-registrations/egg/hooks/useEggRegistrationsAdmin";
import { exportEggRegistrationsToCsv } from "@/features/donor-registrations/egg/utils";
import { EggRegStatsCards } from "@/features/donor-registrations/egg/components/EggRegStatsCards";
import { EggRegFiltersBar } from "@/features/donor-registrations/egg/components/EggRegFiltersBar";
import { EggRegTable } from "@/features/donor-registrations/egg/components/EggRegTable";

const EggRegDetailDialog = dynamic(
  () =>
    import(
      "@/features/donor-registrations/egg/components/EggRegDetailDialog"
    ).then((m) => m.EggRegDetailDialog),
  { ssr: false }
);
const EggRegDealModal = dynamic(
  () =>
    import("@/features/donor-registrations/egg/components/EggRegDealModal").then(
      (m) => m.EggRegDealModal
    ),
  { ssr: false }
);
const EggRegEditDialog = dynamic(
  () =>
    import(
      "@/features/donor-registrations/egg/components/EggRegEditDialog"
    ).then((m) => m.EggRegEditDialog),
  { ssr: false }
);
const EggRegCreateModal = dynamic(
  () =>
    import(
      "@/features/donor-registrations/egg/components/EggRegCreateModal"
    ).then((m) => m.EggRegCreateModal),
  { ssr: false }
);
const InAppDocumentViewer = dynamic(
  () =>
    import("@/components/ui/in-app-document-viewer").then(
      (m) => m.InAppDocumentViewer
    ),
  { ssr: false }
);
const DonorPrintModal = dynamic(
  () =>
    import("@/features/donor-registration/components/DonorPrintModal").then(
      (m) => m.DonorPrintModal
    ),
  { ssr: false }
);
const GitHubDeleteModal = dynamic(
  () =>
    import("@/components/ui/github-delete-modal").then(
      (m) => m.GitHubDeleteModal
    ),
  { ssr: false }
);

export default function AdminEggDonorRegistrationsPage() {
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
    handleEditSubmit,
    isCreateOpen,
    setIsCreateOpen,
    createForm,
    setCreateForm,
    createLoading,
    handleCreateSubmit,
    hospitals,
    isDealModalOpen,
    setIsDealModalOpen,
    dealForm,
    setDealForm,
    recruitmentDateBounds,
    fetchEggRegistrations,
    handleOpenDealModal,
    handleHospitalChange,
    handleCategoryChange,
    handleSubmitDeal,
    handleUpdateStatus,
    handleVerifyDocuments,
    handleAffidavitUpload,
  } = useEggRegistrationsAdmin();

  return (
    <div className="space-y-6 pb-12 px-1 sm:px-2">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/50 pb-5 pt-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Egg Donor Registrations
          </h1>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Button
            variant="outline"
            onClick={fetchEggRegistrations}
            disabled={loading}
            className="rounded-xl h-10 px-3.5 text-xs gap-1.5"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>

          <Button
            variant="outline"
            onClick={() => exportEggRegistrationsToCsv(registrations)}
            className="rounded-xl h-10 px-3.5 text-xs gap-1.5"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" />
            Export
          </Button>
        </div>
      </div>

      <EggRegStatsCards
        stats={stats}
        totalCount={totalCount}
        activeTab={activeTab}
        onTabChange={handleTabChange}
      />

      <EggRegFiltersBar
        search={search}
        onSearchChange={setSearch}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        bloodGroupFilter={bloodGroupFilter}
        onBloodGroupFilterChange={setBloodGroupFilter}
        activeTab={activeTab}
        onSetActiveTab={setActiveTab}
      />

      <EggRegTable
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
        onOpenDealModal={(reg) => handleOpenDealModal(reg)}
        onOpenDelete={handleOpenDelete}
      />

      <EggRegDetailDialog
        open={isDetailOpen}
        onOpenChange={setIsDetailOpen}
        selectedReg={selectedReg}
        adminNotes={adminNotes}
        setAdminNotes={setAdminNotes}
        actionLoading={actionLoading}
        onOpenPrint={handleOpenPrint}
        onOpenEdit={handleOpenEdit}
        onVerifyDocuments={handleVerifyDocuments}
        onAffidavitUpload={handleAffidavitUpload}
        onOpenDealModal={(reg) => handleOpenDealModal(reg)}
        onUpdateStatus={handleUpdateStatus}
        onPreviewMedia={setPreviewMedia}
      />

      <EggRegDealModal
        open={isDealModalOpen}
        onOpenChange={setIsDealModalOpen}
        selectedReg={selectedReg}
        hospitals={hospitals}
        dealForm={dealForm}
        setDealForm={setDealForm}
        recruitmentDateBounds={recruitmentDateBounds}
        actionLoading={actionLoading}
        onHospitalChange={handleHospitalChange}
        onCategoryChange={handleCategoryChange}
        onSubmit={handleSubmitDeal}
      />

      <EggRegEditDialog
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        selectedReg={selectedReg}
        editForm={editForm}
        setEditForm={setEditForm}
        editTab={editTab}
        setEditTab={setEditTab}
        actionLoading={actionLoading}
        onSubmit={handleEditSubmit}
        onPreviewMedia={setPreviewMedia}
      />

      <EggRegCreateModal
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        createForm={createForm}
        setCreateForm={setCreateForm}
        createLoading={createLoading}
        onSubmit={handleCreateSubmit}
      />

      <InAppDocumentViewer
        isOpen={!!previewMedia}
        onClose={() => setPreviewMedia(null)}
        title={previewMedia?.title || "Document Preview"}
        fileUrl={previewMedia?.url || null}
        donorName={selectedReg?.personalInfo?.fullName}
        donorId={selectedReg?.donorId || selectedReg?.registrationId}
      />

      <DonorPrintModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        registration={printTargetReg}
        hideForm14A={true}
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
        itemType="egg donor registration"
        onConfirm={handleConfirmDelete}
        loading={isDeleting}
      />
    </div>
  );
}
