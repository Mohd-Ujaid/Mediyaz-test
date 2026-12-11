"use client";

import dynamic from "next/dynamic";
import { Building2, Download, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useHospitalDirectory } from "@/features/hospitals/hooks/useHospitalDirectory";
import { HospitalStatsCards } from "@/features/hospitals/components/HospitalStatsCards";
import { HospitalFiltersBar } from "@/features/hospitals/components/HospitalFiltersBar";
import { HospitalTable } from "@/features/hospitals/components/HospitalTable";

const HospitalFormDialog = dynamic(
  () => import("@/features/hospitals/components/HospitalFormDialog"),
  { ssr: false }
);
const HospitalDetailDialog = dynamic(
  () => import("@/features/hospitals/components/HospitalDetailDialog"),
  { ssr: false }
);
const BranchManagerDialog = dynamic(
  () => import("@/features/hospitals/components/BranchManagerDialog"),
  { ssr: false }
);
const DoctorFormDialog = dynamic(
  () => import("@/features/hospitals/components/DoctorFormDialog"),
  { ssr: false }
);

export default function HospitalManagementPage() {
  const dir = useHospitalDirectory();

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1d3840]/12 pb-5">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#162d34] tracking-[-0.02em] flex items-center gap-2.5">
            <Building2 className="w-6 h-6 text-[#285b63]" aria-hidden="true" />
            <span>ART Clinics &amp; Hospitals</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#536c72] mt-1">
            Manage registered Level 1 &amp; Level 2 ART partner hospitals, branches, doctors, and commercial deals.
          </p>
        </div>
        {dir.isAdmin && (
          <div className="flex flex-wrap items-center gap-2.5">
            <Button onClick={dir.exportCsv} variant="outline">
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Export CSV</span>
            </Button>
            <Button
              id="btn-add-partner-hospital"
              onClick={() => {
                dir.resetForm();
                dir.setSelectedHospital(null);
                dir.setIsFormOpen(true);
              }}
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add Partner Hospital</span>
            </Button>
          </div>
        )}
      </div>

      <HospitalStatsCards
        stats={dir.stats}
        fallbackTotal={dir.hospitals.length}
        statusFilter={dir.statusFilter}
        onSelectStatus={(status) => {
          dir.setStatusFilter(status);
          dir.setCurrentPage(1);
        }}
      />

      <HospitalFiltersBar
        search={dir.search}
        onSearchChange={dir.setSearch}
        statusFilter={dir.statusFilter}
        onStatusFilterChange={dir.setStatusFilter}
        stateFilter={dir.stateFilter}
        onStateFilterChange={dir.setStateFilter}
        cityFilter={dir.cityFilter}
        onCityFilterChange={dir.setCityFilter}
        fromDateFilter={dir.fromDateFilter}
        onFromDateFilterChange={dir.setFromDateFilter}
        toDateFilter={dir.toDateFilter}
        onToDateFilterChange={dir.setToDateFilter}
        onResetAll={dir.resetFilters}
      />

      <HospitalTable
        hospitals={dir.hospitals}
        loading={dir.loading}
        isAdmin={dir.isAdmin}
        currentPage={dir.currentPage}
        totalPages={dir.totalPages}
        onPageChange={(p) => dir.setCurrentPage(p)}
        onOpenBranchManager={dir.openBranchManager}
        onOpenClinicDashboard={dir.openClinicDashboard}
        onToggleStatus={dir.handleToggleHospitalStatus}
        onOpenEdit={dir.handleOpenEdit}
        onSoftDelete={dir.handleSoftDelete}
      />

      {dir.isFormOpen && (
        <HospitalFormDialog
          open={dir.isFormOpen}
          onOpenChange={dir.setIsFormOpen}
          selectedHospital={dir.selectedHospital}
          wizardStep={dir.wizardStep}
          setWizardStep={dir.setWizardStep}
          formFields={dir.formFields}
          setFormFields={dir.setFormFields}
          branchForm={dir.branchForm}
          setBranchForm={dir.setBranchForm}
          newBranchDoctor={dir.newBranchDoctor}
          setNewBranchDoctor={dir.setNewBranchDoctor}
          onAddBranchDoctor={dir.addBranchDoctor}
          onRemoveBranchDoctor={dir.removeBranchDoctor}
          isStep1Valid={dir.isStep1Valid}
          isStep2Valid={dir.isStep2Valid}
          isSubmitting={dir.isSubmitting}
          onSubmit={dir.handleCreateOrUpdate}
        />
      )}

      {dir.isDetailOpen && (
        <HospitalDetailDialog
          open={dir.isDetailOpen}
          onOpenChange={dir.setIsDetailOpen}
          selectedHospital={dir.selectedHospital}
          detailTab={dir.detailTab}
          setDetailTab={dir.setDetailTab}
          isAdmin={dir.isAdmin}
          onOpenAddDoctorModal={dir.openAddDoctorModal}
          onOpenBranchManager={dir.openBranchManager}
        />
      )}

      {dir.isBranchModalOpen && (
        <BranchManagerDialog
          open={dir.isBranchModalOpen}
          onOpenChange={dir.setIsBranchModalOpen}
          branchModalHospital={dir.branchModalHospital}
          isModalAddingBranch={dir.isModalAddingBranch}
          setIsModalAddingBranch={dir.setIsModalAddingBranch}
          modalBranchForm={dir.modalBranchForm}
          setModalBranchForm={dir.setModalBranchForm}
          editingModalBranchId={dir.editingModalBranchId}
          setEditingModalBranchId={dir.setEditingModalBranchId}
          newModalBranchDoctor={dir.newModalBranchDoctor}
          setNewModalBranchDoctor={dir.setNewModalBranchDoctor}
          onAddModalBranchDoctor={dir.addModalBranchDoctor}
          onRemoveModalBranchDoctor={dir.removeModalBranchDoctor}
          isBranchActionLoading={dir.isBranchActionLoading}
          onSaveBranch={dir.handleModalSaveBranch}
          onDeleteBranch={dir.handleModalDeleteBranch}
        />
      )}

      {dir.isDoctorModalOpen && (
        <DoctorFormDialog
          open={dir.isDoctorModalOpen}
          onOpenChange={dir.setIsDoctorModalOpen}
          editingDoctorData={dir.editingDoctorData}
          doctorForm={dir.doctorForm}
          setDoctorForm={dir.setDoctorForm}
          doctorModalHospitalId={dir.doctorModalHospitalId}
          setDoctorModalHospitalId={dir.setDoctorModalHospitalId}
          doctorModalBranchId={dir.doctorModalBranchId}
          setDoctorModalBranchId={dir.setDoctorModalBranchId}
          hospitals={dir.hospitals}
          isDoctorSubmitting={dir.isDoctorSubmitting}
          onSaveDoctor={dir.handleSaveDoctor}
        />
      )}
    </div>
  );
}
