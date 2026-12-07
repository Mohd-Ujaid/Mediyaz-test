"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth";
import { getCitiesForState } from "@/config/indiaLocations";
import {
  ArtDonorItem,
  DonorDirectoryMode,
  DonorFormData,
  getEmptyDonorForm,
} from "../constants";

export type FormTabKey =
  | "basic"
  | "phenotype"
  | "education"
  | "viral"
  | "pedigree"
  | "compliance";

export type DossierTabKey = "basic" | "viral" | "pedigree" | "compliance";

export function useArtDonorsDirectory(mode: DonorDirectoryMode) {
  const { data: session } = useSession();
  const isSuperAdmin = (session?.user as any)?.role === "SUPER_ADMIN";

  const [donors, setDonors] = useState<ArtDonorItem[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    egg: 0,
    sperm: 0,
    available: 0,
    quarantine: 0,
    allocated: 0,
  });
  const [loading, setLoading] = useState(true);

  // Pagination (for "all" directory)
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  // Filters
  const [search, setSearch] = useState("");
  const [gameteFilter, setGameteFilter] = useState<"all" | "egg" | "sperm">(
    "all"
  );
  const [stateFilter, setStateFilter] = useState("all");
  const [cityFilter, setCityFilter] = useState("all");
  const [skinFilter, setSkinFilter] = useState("all");
  const [bloodFilter, setBloodFilter] = useState("all");
  const [heightFilter, setHeightFilter] = useState("all");
  const [ageFilter, setAgeFilter] = useState("all");
  const [educationFilter, setEducationFilter] = useState("all");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");

  // Filter Drawer & Modals
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDossierOpen, setIsDossierOpen] = useState(false);

  const [activeDonor, setActiveDonor] = useState<ArtDonorItem | null>(null);
  const [formData, setFormData] = useState<DonorFormData>(() =>
    getEmptyDonorForm(mode)
  );
  const [submitting, setSubmitting] = useState(false);
  const [formTab, setFormTab] = useState<FormTabKey>("basic");
  const [dossierTab, setDossierTab] = useState<DossierTabKey>("basic");

  const activeFilterCount = [
    stateFilter !== "all",
    cityFilter !== "all",
    skinFilter !== "all",
    bloodFilter !== "all",
    heightFilter !== "all",
    ageFilter !== "all",
    educationFilter !== "all",
    availabilityFilter !== "all",
    Boolean(search.trim()),
  ].filter(Boolean).length;

  const baseEndpoint =
    mode === "egg"
      ? "/api/art-donors/egg"
      : mode === "sperm"
        ? "/api/art-donors/sperm"
        : "/api/art-donors";

  const fetchDonors = useCallback(async () => {
    setLoading(true);
    try {
      let url = `${baseEndpoint}?`;
      if (mode === "all" && gameteFilter !== "all") {
        url += `gameteType=${gameteFilter}&`;
      }
      if (search.trim()) url += `search=${encodeURIComponent(search.trim())}&`;
      if (mode !== "all") {
        if (stateFilter !== "all")
          url += `state=${encodeURIComponent(stateFilter)}&`;
        if (cityFilter !== "all")
          url += `city=${encodeURIComponent(cityFilter)}&`;
        if (skinFilter !== "all")
          url += `skinTone=${encodeURIComponent(skinFilter)}&`;
        if (heightFilter !== "all")
          url += `heightRange=${encodeURIComponent(heightFilter)}&`;
        if (ageFilter !== "all")
          url += `ageRange=${encodeURIComponent(ageFilter)}&`;
        if (educationFilter !== "all")
          url += `educationLevel=${encodeURIComponent(educationFilter)}&`;
      }
      if (bloodFilter !== "all")
        url += `bloodType=${encodeURIComponent(bloodFilter)}&`;
      if (availabilityFilter !== "all")
        url += `availability=${encodeURIComponent(availabilityFilter)}&`;

      const res = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setDonors(data.donors || []);
        if (data.stats) {
          setStats((prev) => ({ ...prev, ...data.stats }));
        }
      } else {
        toast.error(
          data.error ||
            `Failed to load ${mode === "all" ? "" : `${mode} `}donors`
        );
      }
    } catch (err) {
      console.error(err);
      toast.error(
        `Network error while loading ${mode === "all" ? "" : `${mode} `}donors`
      );
    } finally {
      setLoading(false);
    }
  }, [
    baseEndpoint,
    mode,
    gameteFilter,
    search,
    stateFilter,
    cityFilter,
    skinFilter,
    bloodFilter,
    heightFilter,
    ageFilter,
    educationFilter,
    availabilityFilter,
  ]);

  useEffect(() => {
    fetchDonors();
  }, [
    gameteFilter,
    stateFilter,
    cityFilter,
    skinFilter,
    bloodFilter,
    heightFilter,
    ageFilter,
    educationFilter,
    availabilityFilter,
    // Keep same trigger cadence as before; search submits via handleSearchSubmit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchDonors();
  };

  const handleStateFilterChange = (newState: string) => {
    setStateFilter(newState);
    if (newState !== "all") {
      const cities = getCitiesForState(newState);
      if (!cities.includes(cityFilter)) {
        setCityFilter("all");
      }
    }
  };

  const handleResetFilters = () => {
    setSearch("");
    setGameteFilter("all");
    setStateFilter("all");
    setCityFilter("all");
    setSkinFilter("all");
    setBloodFilter("all");
    setHeightFilter("all");
    setAgeFilter("all");
    setEducationFilter("all");
    setAvailabilityFilter("all");
  };

  const handleOpenAdd = (type?: "egg" | "sperm") => {
    const targetType =
      mode === "egg" ? "egg" : mode === "sperm" ? "sperm" : type || "egg";
    setFormData(getEmptyDonorForm(mode, targetType));
    setFormTab("basic");
    setIsAddOpen(true);
  };

  const handleOpenEdit = (donor: ArtDonorItem) => {
    setActiveDonor(donor);
    const effectiveType =
      mode === "all" ? donor.gameteType : mode;
    setFormData({
      gameteType: effectiveType,
      donorCode: donor.donorCode || "",
      availability: donor.availability || "available",
      availabilityLabel:
        donor.availabilityLabel ||
        (effectiveType === "egg"
          ? "Available Immediately (Vitrified)"
          : "Available Immediately (Cryopreserved)"),
      age: donor.age ?? "",
      bloodType: donor.bloodType || "",
      rhFactor: donor.rhFactor || "Positive",
      heightCm: donor.heightCm ?? "",
      weightKg: donor.weightKg ?? "",
      eyeColor: donor.eyeColor || "",
      hairColor: donor.hairColor || "",
      hairTexture: donor.hairTexture || "",
      skinTone: donor.skinTone || "",
      bodyBuild: donor.bodyBuild || "",
      ethnicity: donor.ethnicity || "",
      ancestryRegion: donor.ancestryRegion || "",
      state: donor.state || "",
      city: donor.city || "",
      religion: donor.religion || "",
      motherTongue: donor.motherTongue || "",
      languagesStr: (donor.languages || []).join(", "),
      educationLevel: donor.educationLevel || "",
      degree: donor.degree || "",
      profession: donor.profession || "",
      provenFertility:
        donor.provenFertility ||
        (effectiveType === "egg"
          ? "Mother of 1 healthy child (3 years old)"
          : "Proven sperm motility / Father of healthy child"),
      livingChildren:
        donor.livingChildren ?? (mode === "egg" ? 1 : mode === "sperm" ? 0 : ""),
      abortion:
        mode === "sperm" ? 0 : (donor.abortion ?? (mode === "egg" ? 0 : "")),
      husbandName: donor.husbandName || "",
      husbandOccupation: donor.husbandOccupation || "",
      talentsStr: (donor.talents || []).join(", "),
      hobbiesStr: (donor.hobbies || []).join(", "),
      donorStatement: donor.donorStatement || "",
      hiv: donor.viralMarkers?.hiv || "Non-Reactive",
      hbsAg: donor.viralMarkers?.hbsAg || "Non-Reactive",
      hcv: donor.viralMarkers?.hcv || "Non-Reactive",
      vdrl: donor.viralMarkers?.vdrl || "Non-Reactive",
      thalassemiaStatus:
        donor.geneticScreenings?.thalassemia?.status ||
        "Negative (Normal HbA2 <3.5%)",
      karyotypeResult:
        donor.geneticScreenings?.karyotype?.result ||
        (effectiveType === "egg"
          ? "46,XX (Normal Female)"
          : "46,XY (Normal Male)"),
      maternalGrandparents: donor.familyPedigree?.maternalGrandparents || "",
      paternalGrandparents: donor.familyPedigree?.paternalGrandparents || "",
      parents: donor.familyPedigree?.parents || "",
      siblings: donor.familyPedigree?.siblings || "",
      artActRegistered: donor.statutoryCompliance?.artActRegistered ?? true,
      rule13InsuranceActive:
        donor.statutoryCompliance?.rule13InsuranceActive ?? true,
      lifetimeDonationLimitCompliant:
        donor.statutoryCompliance?.lifetimeDonationLimitCompliant ?? true,
      registryToken: donor.statutoryCompliance?.registryToken || "",
    });
    setFormTab("basic");
    setIsEditOpen(true);
  };

  const handleOpenDelete = (donor: ArtDonorItem) => {
    setActiveDonor(donor);
    setIsDeleteOpen(true);
  };

  const handleOpenDossier = (donor: ArtDonorItem) => {
    setActiveDonor(donor);
    setDossierTab("basic");
    setIsDossierOpen(true);
  };

  const handleCreateDonor = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.bloodType) {
      toast.error("Please select a blood group");
      setFormTab("basic");
      return;
    }

    if (mode === "egg") {
      if (!formData.age || Number(formData.age) < 21 || Number(formData.age) > 35) {
        toast.error(
          "Under ART Act 2021, oocyte donors must be between 21 and 35 years old"
        );
        setFormTab("basic");
        return;
      }
    } else if (mode === "sperm") {
      if (!formData.age || Number(formData.age) < 21 || Number(formData.age) > 55) {
        toast.error(
          "Under ART Act 2021, semen donors must be between 21 and 55 years old"
        );
        setFormTab("basic");
        return;
      }
    } else if (!formData.age || Number(formData.age) <= 0) {
      toast.error("Please enter a valid donor age");
      setFormTab("basic");
      return;
    }

    if (!formData.heightCm || Number(formData.heightCm) <= 0) {
      toast.error("Please enter height in cm");
      setFormTab("basic");
      return;
    }
    if (!formData.weightKg || Number(formData.weightKg) <= 0) {
      toast.error("Please enter weight in kg");
      setFormTab("basic");
      return;
    }
    if (mode !== "all" && !formData.skinTone) {
      toast.error("Please select skin complexion in Phenotype tab");
      setFormTab("phenotype");
      return;
    }
    if (!formData.ethnicity.trim()) {
      toast.error("Please enter ethnicity in Phenotype tab");
      setFormTab("phenotype");
      return;
    }
    if (!formData.degree.trim() || !formData.profession.trim()) {
      toast.error("Please enter degree and profession in Career tab");
      setFormTab("education");
      return;
    }

    setSubmitting(true);
    try {
      const targetGamete =
        mode === "egg" ? "egg" : mode === "sperm" ? "sperm" : formData.gameteType;

      const payload: Record<string, any> = {
        donorCode: formData.donorCode.trim() || undefined,
        gameteType: targetGamete,
        availability: formData.availability,
        availabilityLabel: formData.availabilityLabel.trim() || undefined,
        age: Number(formData.age),
        bloodType: formData.bloodType,
        rhFactor: formData.rhFactor,
        heightCm: Number(formData.heightCm),
        weightKg: Number(formData.weightKg),
        eyeColor: formData.eyeColor.trim() || "Dark Brown",
        hairColor: formData.hairColor.trim() || "Black",
        hairTexture: formData.hairTexture.trim() || "Straight",
        skinTone: formData.skinTone.trim() || "Wheatish",
        bodyBuild:
          formData.bodyBuild.trim() ||
          (mode === "egg"
            ? "Average"
            : mode === "sperm"
              ? "Athletic"
              : "Medium / Average"),
        ethnicity: formData.ethnicity.trim(),
        ancestryRegion:
          formData.ancestryRegion.trim() ||
          (mode === "all" ? "Not Specified" : "North Indian"),
        religion: formData.religion.trim() || "Hindu",
        motherTongue: formData.motherTongue.trim() || "Hindi",
        languages: formData.languagesStr
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        educationLevel: formData.educationLevel || "Bachelor's Degree",
        degree: formData.degree.trim(),
        profession: formData.profession.trim(),
        provenFertility:
          formData.provenFertility.trim() ||
          (targetGamete === "egg"
            ? "Mother of 1 healthy child (3 years old)"
            : "Proven sperm motility / Father of healthy child"),
        livingChildren:
          Number(formData.livingChildren) || (targetGamete === "egg" ? 1 : 0),
        talents: formData.talentsStr
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        hobbies: formData.hobbiesStr
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        donorStatement: formData.donorStatement.trim(),
        viralMarkers: {
          hiv: formData.hiv,
          hbsAg: formData.hbsAg,
          hcv: formData.hcv,
          vdrl: formData.vdrl,
        },
        familyPedigree: {
          maternalGrandparents: formData.maternalGrandparents.trim(),
          paternalGrandparents: formData.paternalGrandparents.trim(),
          parents: formData.parents.trim(),
          siblings: formData.siblings.trim(),
        },
        statutoryCompliance: {
          artActRegistered: formData.artActRegistered,
          rule13InsuranceActive: formData.rule13InsuranceActive,
          lifetimeDonationLimitCompliant:
            formData.lifetimeDonationLimitCompliant,
          registryToken: formData.registryToken.trim() || undefined,
        },
      };

      if (targetGamete === "egg") {
        payload.abortion = Number(formData.abortion) || 0;
      }

      if (mode !== "all") {
        payload.state = formData.state?.trim() || "";
        payload.city = formData.city?.trim() || "";
      }

      if (mode === "egg") {
        payload.husbandName = formData.husbandName.trim();
        payload.husbandOccupation = formData.husbandOccupation.trim();
      }

      const res = await fetch(baseEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        toast.success(
          mode === "egg"
            ? "Egg Donor profile registered successfully!"
            : mode === "sperm"
              ? "Sperm Donor profile registered successfully!"
              : `${targetGamete === "egg" ? "Egg" : "Sperm"} donor registered successfully!`
        );
        setIsAddOpen(false);
        fetchDonors();
      } else {
        toast.error(data.error || "Failed to create donor");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error creating donor profile");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateDonor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDonor) return;

    setSubmitting(true);
    try {
      const targetGamete =
        mode === "egg" ? "egg" : mode === "sperm" ? "sperm" : formData.gameteType;

      const payload: Record<string, any> = {
        donorCode: formData.donorCode.trim(),
        gameteType: targetGamete,
        availability: formData.availability,
        availabilityLabel: formData.availabilityLabel.trim(),
        age: Number(formData.age),
        bloodType: formData.bloodType,
        rhFactor: formData.rhFactor,
        heightCm: Number(formData.heightCm),
        weightKg: Number(formData.weightKg),
        eyeColor: formData.eyeColor.trim(),
        hairColor: formData.hairColor.trim(),
        hairTexture: formData.hairTexture.trim(),
        skinTone: formData.skinTone.trim(),
        bodyBuild: formData.bodyBuild.trim(),
        ethnicity: formData.ethnicity.trim(),
        ancestryRegion: formData.ancestryRegion.trim(),
        religion: formData.religion.trim(),
        motherTongue: formData.motherTongue.trim(),
        languages: formData.languagesStr
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        educationLevel: formData.educationLevel,
        degree: formData.degree.trim(),
        profession: formData.profession.trim(),
        provenFertility: formData.provenFertility.trim(),
        livingChildren:
          Number(formData.livingChildren) || (mode === "egg" ? 1 : 0),
        talents: formData.talentsStr
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        hobbies: formData.hobbiesStr
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        donorStatement: formData.donorStatement.trim(),
        viralMarkers: {
          hiv: formData.hiv,
          hbsAg: formData.hbsAg,
          hcv: formData.hcv,
          vdrl: formData.vdrl,
        },
        familyPedigree: {
          maternalGrandparents: formData.maternalGrandparents.trim(),
          paternalGrandparents: formData.paternalGrandparents.trim(),
          parents: formData.parents.trim(),
          siblings: formData.siblings.trim(),
        },
        statutoryCompliance: {
          artActRegistered: formData.artActRegistered,
          rule13InsuranceActive: formData.rule13InsuranceActive,
          lifetimeDonationLimitCompliant:
            formData.lifetimeDonationLimitCompliant,
          registryToken: formData.registryToken.trim(),
        },
      };

      if (mode !== "sperm") {
        payload.abortion =
          targetGamete === "egg" ? Number(formData.abortion) || 0 : 0;
      }

      if (mode !== "all") {
        payload.state = formData.state?.trim() || "";
        payload.city = formData.city?.trim() || "";
      }

      if (mode === "egg") {
        payload.husbandName = formData.husbandName.trim();
        payload.husbandOccupation = formData.husbandOccupation.trim();
      }

      const res = await fetch(`${baseEndpoint}/${activeDonor._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        toast.success(
          mode === "egg"
            ? "Egg donor profile updated successfully!"
            : mode === "sperm"
              ? "Sperm donor profile updated successfully!"
              : "Donor profile updated successfully!"
        );
        setIsEditOpen(false);
        fetchDonors();
      } else {
        toast.error(data.error || "Failed to update donor");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error updating donor profile");
    } finally {
      setSubmitting(false);
    }
  };

  return {
    mode,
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
  };
}
