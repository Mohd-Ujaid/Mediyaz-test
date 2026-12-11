"use client";

import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { Dna, RefreshCw, ShieldCheck } from "lucide-react";
import { DonorDirectoryMode } from "../constants";
import { useArtDonorsDirectory } from "../hooks/useArtDonorsDirectory";
import { DonorStatsCards } from "./DonorStatsCards";
import { DonorFiltersBar } from "./DonorFiltersBar";
import { DonorDirectoryTable } from "./DonorDirectoryTable";

const DonorFormDialog = dynamic(
  () => import("./DonorFormDialog").then((m) => m.DonorFormDialog),
  { ssr: false }
);
const DonorDossierDialog = dynamic(
  () => import("./DonorDossierDialog").then((m) => m.DonorDossierDialog),
  { ssr: false }
);
const DonorFilterDrawer = dynamic(
  () => import("./DonorFilterDrawer").then((m) => m.DonorFilterDrawer),
  { ssr: false }
);
const UnifiedDeleteModal = dynamic(
  () =>
    import("@/components/ui/unified-delete-modal").then(
      (m) => m.UnifiedDeleteModal
    ),
  { ssr: false }
);

interface DonorDirectoryViewProps {
  mode: DonorDirectoryMode;
}

export function DonorDirectoryView({ mode }: DonorDirectoryViewProps) {
  const {
    isSuperAdmin,
    baseEndpoint,
    donors,
    stats,
    loading,
    page,
    setPage,
    pageSize,
    setPageSize,
    search,
    setSearch,
    gameteFilter,
    setGameteFilter,
    stateFilter,
    setStateFilter,
    cityFilter,
    setCityFilter,
    skinFilter,
    setSkinFilter,
    bloodFilter,
    setBloodFilter,
    heightFilter,
    setHeightFilter,
    ageFilter,
    setAgeFilter,
    educationFilter,
    setEducationFilter,
    availabilityFilter,
    setAvailabilityFilter,
    activeFilterCount,
    isFilterDrawerOpen,
    setIsFilterDrawerOpen,
    isAddOpen,
    setIsAddOpen,
    isEditOpen,
    setIsEditOpen,
    isDeleteOpen,
    setIsDeleteOpen,
    isDossierOpen,
    setIsDossierOpen,
    activeDonor,
    formData,
    setFormData,
    submitting,
    formTab,
    setFormTab,
    dossierTab,
    setDossierTab,
    fetchDonors,
    handleSearchSubmit,
    handleStateFilterChange,
    handleResetFilters,
    handleOpenAdd,
    handleOpenEdit,
    handleOpenDelete,
    handleOpenDossier,
    handleCreateDonor,
    handleUpdateDonor,
  } = useArtDonorsDirectory(mode);

  const headerConfig =
    mode === "egg"
      ? {
          badge: "ART Act 2021 Clinical Oocyte Bank",
          badgeClass:
            "bg-[#edf5f2] text-[#285b63] border border-[#285b63]/20",
          title: "Egg Donors Directory (Oocytes)",
          subtitle:
            "Register and manage verified female oocyte donors stored in the dedicated Egg Donor database.",
        }
      : mode === "sperm"
        ? {
            badge: "ART Act 2021 Clinical Semen Bank",
            badgeClass:
              "bg-[#edf5f2] text-[#285b63] border border-[#285b63]/20",
            title: "Sperm Donors Directory (Semen)",
            subtitle:
              "Register and manage verified male cryopreserved semen donors stored in the dedicated Sperm Donor database.",
          }
        : {
            badge: "ART Act 2021 Clinical Donors Management",
            badgeClass:
              "bg-[#edf5f2] text-[#285b63] border border-[#285b63]/20",
            title: "Donors Directory",
            subtitle:
              "Register and manage verified oocyte (egg) and semen (sperm) donor profiles.",
          };

  return (
    <div className="space-y-7 pb-16 px-1 sm:px-2">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 border-b border-[#1d3840]/12 pb-6 pt-2">
        <div className="space-y-1.5">
          <div
            className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold ${headerConfig.badgeClass}`}
          >
            {mode === "all" && <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />}
            {mode === "sperm" && <Dna className="h-3.5 w-3.5" aria-hidden="true" />}
            {headerConfig.badge}
          </div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#162d34]">
            {headerConfig.title}
          </h1>
          <p className="text-xs sm:text-sm text-[#536c72] leading-relaxed max-w-2xl">
            {headerConfig.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button
            variant="outline"
            onClick={fetchDonors}
            disabled={loading}
            title="Refresh donor database"
          >
            <RefreshCw
              className={`h-4 w-4 ${loading ? "animate-spin text-[#285b63]" : "text-[#536c72]"}`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </Button>

          {(mode === "all" || mode === "egg") && (
            <Button
              onClick={() => handleOpenAdd("egg")}
              className="bg-[#1d3840] hover:bg-[#142a30] text-white"
            >
              Add Egg Donor
            </Button>
          )}

          {(mode === "all" || mode === "sperm") && (
            <Button
              onClick={() => handleOpenAdd("sperm")}
              variant={mode === "all" ? "outline" : "default"}
              className={mode === "all" ? "border-[#285b63]/30 text-[#1d3840] hover:bg-[#edf5f2]" : "bg-[#1d3840] hover:bg-[#142a30] text-white"}
            >
              <Dna className="h-4 w-4" aria-hidden="true" />
              <span>Add Sperm Donor</span>
            </Button>
          )}
        </div>
      </div>

      <DonorStatsCards mode={mode} stats={stats} />

      <DonorFiltersBar
        mode={mode}
        loading={loading}
        search={search}
        setSearch={setSearch}
        gameteFilter={gameteFilter}
        setGameteFilter={setGameteFilter}
        stateFilter={stateFilter}
        setStateFilter={setStateFilter}
        cityFilter={cityFilter}
        setCityFilter={setCityFilter}
        skinFilter={skinFilter}
        setSkinFilter={setSkinFilter}
        bloodFilter={bloodFilter}
        setBloodFilter={setBloodFilter}
        heightFilter={heightFilter}
        setHeightFilter={setHeightFilter}
        ageFilter={ageFilter}
        setAgeFilter={setAgeFilter}
        availabilityFilter={availabilityFilter}
        setAvailabilityFilter={setAvailabilityFilter}
        activeFilterCount={activeFilterCount}
        onRefresh={fetchDonors}
        onOpenFilterDrawer={() => setIsFilterDrawerOpen(true)}
        onResetFilters={handleResetFilters}
        onSearchSubmit={handleSearchSubmit}
      />

      <DonorDirectoryTable
        mode={mode}
        donors={donors}
        loading={loading}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        onOpenDossier={handleOpenDossier}
        onOpenEdit={handleOpenEdit}
        onOpenDelete={handleOpenDelete}
      />

      {isAddOpen && (
        <DonorFormDialog
          mode={mode}
          variant="add"
          open={isAddOpen}
          onOpenChange={setIsAddOpen}
          activeDonor={activeDonor}
          formData={formData}
          setFormData={setFormData}
          formTab={formTab}
          setFormTab={setFormTab}
          submitting={submitting}
          onSubmit={handleCreateDonor}
        />
      )}

      {isEditOpen && (
        <DonorFormDialog
          mode={mode}
          variant="edit"
          open={isEditOpen}
          onOpenChange={setIsEditOpen}
          activeDonor={activeDonor}
          formData={formData}
          setFormData={setFormData}
          formTab={formTab}
          setFormTab={setFormTab}
          submitting={submitting}
          onSubmit={handleUpdateDonor}
        />
      )}

      {activeDonor && isDeleteOpen && (
        <UnifiedDeleteModal
          open={isDeleteOpen}
          onOpenChange={setIsDeleteOpen}
          resourceType="DONOR"
          resourceTitle={
            mode === "egg"
              ? `Egg Donor ${activeDonor.donorCode} (Blood Group ${activeDonor.bloodType || "N/A"})`
              : mode === "sperm"
                ? `Sperm Donor ${activeDonor.donorCode} (Blood Group ${activeDonor.bloodType || "N/A"})`
                : `Donor ${activeDonor.donorCode} (${activeDonor.gameteType === "egg" ? "Egg Donor" : "Sperm Donor"} - Blood Group ${activeDonor.bloodType || "N/A"})`
          }
          resourceId={activeDonor._id}
          deleteEndpoint={`${baseEndpoint}/${activeDonor._id}`}
          onSuccess={fetchDonors}
          requireIdConfirmation={isSuperAdmin}
        />
      )}

      {activeDonor && isDossierOpen && (
        <DonorDossierDialog
          mode={mode}
          open={isDossierOpen}
          onOpenChange={setIsDossierOpen}
          donor={activeDonor}
          dossierTab={dossierTab}
          setDossierTab={setDossierTab}
        />
      )}

      {mode !== "all" && isFilterDrawerOpen && (
        <DonorFilterDrawer
          mode={mode}
          open={isFilterDrawerOpen}
          onOpenChange={setIsFilterDrawerOpen}
          activeFilterCount={activeFilterCount}
          donorsCount={donors.length}
          stateFilter={stateFilter}
          onStateChange={handleStateFilterChange}
          cityFilter={cityFilter}
          onCityChange={setCityFilter}
          skinFilter={skinFilter}
          onSkinChange={setSkinFilter}
          heightFilter={heightFilter}
          onHeightChange={setHeightFilter}
          bloodFilter={bloodFilter}
          onBloodChange={setBloodFilter}
          ageFilter={ageFilter}
          onAgeChange={setAgeFilter}
          availabilityFilter={availabilityFilter}
          onAvailabilityChange={setAvailabilityFilter}
          educationFilter={educationFilter}
          onEducationChange={setEducationFilter}
          onResetFilters={handleResetFilters}
        />
      )}
    </div>
  );
}
