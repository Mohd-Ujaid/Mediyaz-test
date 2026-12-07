"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth";
import type { ITreatingDoctor } from "@/models/Hospital";
import { confirmAction } from "@/components/ui/custom-confirm-modal";
import { INITIAL_BRANCH_FORM, INITIAL_HOSPITAL_FORM } from "../constants";

export function useHospitalDirectory() {
  const { data: session } = useSession();
  const isAdmin = Boolean(
    session?.user && ["ADMIN", "SUPER_ADMIN"].includes((session.user as { role?: string }).role || "")
  );

  const [hospitals, setHospitals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [cityFilter, setCityFilter] = useState("");
  const [stateFilter, setStateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [fromDateFilter, setFromDateFilter] = useState("");
  const [toDateFilter, setToDateFilter] = useState("");
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    archived: 0,
  });

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [totalPages, setTotalPages] = useState(1);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedHospital, setSelectedHospital] = useState<any | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [wizardStep, setWizardStep] = useState<1 | 2>(1);
  const [detailTab, setDetailTab] = useState<"info" | "branches" | "financial" | "history">("info");

  const [isDoctorModalOpen, setIsDoctorModalOpen] = useState(false);
  const [doctorModalHospitalId, setDoctorModalHospitalId] = useState("");
  const [doctorModalBranchId, setDoctorModalBranchId] = useState("main");
  const [doctorForm, setDoctorForm] = useState<{
    name: string;
    specialization: string;
    regNumber: string;
    phone: string;
    email: string;
    isPrimary: boolean;
    status: "ACTIVE" | "INACTIVE";
  }>({
    name: "",
    specialization: "Infertility & IVF Specialist",
    regNumber: "",
    phone: "",
    email: "",
    isPrimary: false,
    status: "ACTIVE",
  });
  const [editingDoctorData, setEditingDoctorData] = useState<{
    hospitalId: string;
    branchId: string;
    rawName: string;
    docIndex: number;
    isHospitalLevel: boolean;
  } | null>(null);
  const [isDoctorSubmitting, setIsDoctorSubmitting] = useState(false);

  const [newBranchDoctor, setNewBranchDoctor] = useState("");
  const [newModalBranchDoctor, setNewModalBranchDoctor] = useState("");

  const [branchForm, setBranchForm] = useState<any>(INITIAL_BRANCH_FORM);

  const [isBranchModalOpen, setIsBranchModalOpen] = useState(false);
  const [branchModalHospital, setBranchModalHospital] = useState<any | null>(null);
  const [isModalAddingBranch, setIsModalAddingBranch] = useState(false);
  const [modalBranchForm, setModalBranchForm] = useState<any>(INITIAL_BRANCH_FORM);
  const [editingModalBranchId, setEditingModalBranchId] = useState<string | null>(null);
  const [isBranchActionLoading, setIsBranchActionLoading] = useState(false);

  const [formFields, setFormFields] = useState<any>(INITIAL_HOSPITAL_FORM);

  const resetForm = () => {
    setFormFields(INITIAL_HOSPITAL_FORM);
    setNewBranchDoctor("");
    setWizardStep(1);
    setBranchForm(INITIAL_BRANCH_FORM);
  };

  const openBranchManager = (hosp: any, startAdding: boolean = false) => {
    setBranchModalHospital(hosp);
    setEditingModalBranchId(null);
    setNewModalBranchDoctor("");

    if (startAdding) {
      const hospDoctors = Array.isArray(hosp.doctors)
        ? hosp.doctors.map((d: any) => (typeof d === "string" ? d : d.name)).filter(Boolean)
        : hosp.doctorName
        ? hosp.doctorName
            .split(",")
            .map((s: string) => s.trim())
            .filter(Boolean)
        : [];

      setModalBranchForm({
        ...INITIAL_BRANCH_FORM,
        registrationNumber: hosp.registrationNumber || "",
        gstNumber: hosp.gstNumber || "",
        contactPerson: hosp.contactPerson || "",
        mobileNumber: hosp.mobileNumber || "",
        email: hosp.email || "",
        addressLine1: hosp.addressLine1 || "",
        addressLine2: hosp.addressLine2 || "",
        city: hosp.city || "",
        state: hosp.state || "",
        pincode: hosp.pincode || "",
        country: hosp.country || "India",
        pickupLocation: hosp.pickupLocation || "",
        doctorName: hosp.doctorName || "",
        doctors: hospDoctors,
        isMainBranch: !hosp.branches || hosp.branches.length === 0,
      });
      setIsModalAddingBranch(true);
    } else {
      setModalBranchForm(INITIAL_BRANCH_FORM);
      setIsModalAddingBranch(false);
    }
    setIsBranchModalOpen(true);
  };

  const handleModalSaveBranch = async () => {
    if (!modalBranchForm.branchName?.trim()) {
      toast.error("Branch name is required.");
      return;
    }
    if (
      modalBranchForm.email?.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(modalBranchForm.email.trim())
    ) {
      toast.error("Please enter a valid branch email address.");
      return;
    }
    if (!branchModalHospital) return;

    setIsBranchActionLoading(true);
    try {
      const isEdit = Boolean(editingModalBranchId);
      const method = isEdit ? "PUT" : "POST";
      const modalDoctors = Array.isArray(modalBranchForm.doctors) ? modalBranchForm.doctors : [];
      const effectiveDoctorName =
        modalDoctors.join(", ") || modalBranchForm.doctorName?.trim() || "";
      const payloadData = {
        ...modalBranchForm,
        doctorName: effectiveDoctorName,
        doctors: modalDoctors,
      };
      const body = isEdit ? { ...payloadData, branchId: editingModalBranchId } : payloadData;

      const res = await fetch(`/api/hospitals/${branchModalHospital._id}/branches`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(
          data.message || (isEdit ? "Branch updated successfully." : "Branch added successfully.")
        );
        const updatedBranches = data.branches;
        setBranchModalHospital({
          ...branchModalHospital,
          branches: updatedBranches,
        });
        setHospitals((prev) =>
          prev.map((h) =>
            h._id === branchModalHospital._id ? { ...h, branches: updatedBranches } : h
          )
        );
        if (selectedHospital && selectedHospital._id === branchModalHospital._id) {
          setSelectedHospital({ ...selectedHospital, branches: updatedBranches });
        }
        setIsModalAddingBranch(false);
        setEditingModalBranchId(null);
        setModalBranchForm(INITIAL_BRANCH_FORM);
        setNewModalBranchDoctor("");
      } else {
        toast.error(data.error || "Failed to save branch.");
      }
    } catch {
      toast.error("Network error saving branch.");
    } finally {
      setIsBranchActionLoading(false);
    }
  };

  const handleModalDeleteBranch = async (branchId: string) => {
    const confirmed = await confirmAction({
      title: "Delete Branch",
      message: "Are you sure you want to delete this branch?",
      confirmText: "Yes, Delete Branch",
      variant: "destructive",
    });
    if (!confirmed || !branchModalHospital) return;

    setIsBranchActionLoading(true);
    try {
      const res = await fetch(
        `/api/hospitals/${branchModalHospital._id}/branches?branchId=${branchId}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (data.success) {
        toast.success("Branch removed successfully.");
        const updatedBranches = data.branches;
        setBranchModalHospital({
          ...branchModalHospital,
          branches: updatedBranches,
        });
        setHospitals((prev) =>
          prev.map((h) =>
            h._id === branchModalHospital._id ? { ...h, branches: updatedBranches } : h
          )
        );
        if (selectedHospital && selectedHospital._id === branchModalHospital._id) {
          setSelectedHospital({ ...selectedHospital, branches: updatedBranches });
        }
      } else {
        toast.error(data.error || "Failed to delete branch.");
      }
    } catch {
      toast.error("Network error deleting branch.");
    } finally {
      setIsBranchActionLoading(false);
    }
  };

  const isStep1Valid = Boolean(formFields.name?.trim() && formFields.hospitalType?.trim());
  const isStep2Valid = Boolean(
    selectedHospital ||
      branchForm.branchName?.trim() ||
      (formFields.branches && formFields.branches.length > 0)
  );

  async function loadHospitals() {
    setLoading(true);
    try {
      let query = `/api/hospitals?search=${encodeURIComponent(
        search
      )}&page=${currentPage}&limit=${itemsPerPage}`;
      if (cityFilter) query += `&city=${encodeURIComponent(cityFilter)}`;
      if (stateFilter) query += `&state=${encodeURIComponent(stateFilter)}`;
      if (statusFilter) query += `&status=${statusFilter}`;
      if (fromDateFilter) query += `&startDate=${encodeURIComponent(fromDateFilter)}`;
      if (toDateFilter) query += `&endDate=${encodeURIComponent(toDateFilter)}`;

      const res = await fetch(query);
      const data = await res.json();

      if (data.success) {
        setHospitals(data.hospitals || []);
        if (data.stats) setStats(data.stats);
        if (data.pagination) setTotalPages(data.pagination.pages);
      } else {
        toast.error(data.error || "Failed to load hospitals.");
      }
    } catch {
      toast.error("Failed to fetch hospitals.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHospitals();
  }, [currentPage, search, cityFilter, stateFilter, statusFilter, fromDateFilter, toDateFilter]);

  const handleCreateOrUpdate = async (e?: React.FormEvent, skipBranch: boolean = false) => {
    if (e) e.preventDefault();
    if (isSubmitting) return;

    if (!formFields.name?.trim() || !formFields.hospitalType?.trim()) {
      toast.error("Please enter Hospital / Clinic Name and Hospital Type.");
      setWizardStep(1);
      return;
    }

    if (!selectedHospital) {
      if (
        !branchForm.branchName?.trim() &&
        (!formFields.branches || formFields.branches.length === 0)
      ) {
        toast.error("At least 1 branch is required to register the hospital / clinic.");
        setWizardStep(2);
        return;
      }
    }

    if (!skipBranch && wizardStep === 2 && !branchForm.branchName?.trim()) {
      toast.error("Please enter Branch Name (e.g. Main Center).");
      return;
    }

    setIsSubmitting(true);
    try {
      const hospitalDoctorList = Array.isArray(formFields.doctors)
        ? formFields.doctors
            .map((d: any) => (typeof d === "string" ? { name: d.trim() } : d))
            .filter((d: any) => d.name)
        : [];
      const hospitalDoctorString = hospitalDoctorList.map((d: any) => d.name).join(", ");

      const normalizedBranches = (formFields.branches || []).map((b: any) => {
        const bDocs = Array.isArray(b.doctors)
          ? b.doctors
              .map((d: any) => (typeof d === "string" ? { name: d.trim() } : d))
              .filter((d: any) => d.name)
          : [];
        return {
          ...b,
          doctors: bDocs,
          doctorName: bDocs.map((d: any) => d.name).join(", ") || b.doctorName || "",
        };
      });

      const parsedEggNormal =
        formFields.eggDonorDealPrice !== "" && formFields.eggDonorDealPrice !== undefined
          ? Number(formFields.eggDonorDealPrice)
          : 0;
      const parsedEggProfile =
        formFields.eggProfileDonorDealPrice !== "" &&
        formFields.eggProfileDonorDealPrice !== undefined
          ? Number(formFields.eggProfileDonorDealPrice)
          : 0;
      const parsedSpermNormal =
        formFields.spermDonorDealPrice !== "" && formFields.spermDonorDealPrice !== undefined
          ? Number(formFields.spermDonorDealPrice)
          : 0;
      const parsedSpermProfile =
        formFields.spermProfileDonorDealPrice !== "" &&
        formFields.spermProfileDonorDealPrice !== undefined
          ? Number(formFields.spermProfileDonorDealPrice)
          : 0;

      if (!skipBranch && branchForm.branchName?.trim()) {
        const branchDoctors = Array.isArray(branchForm.doctors)
          ? branchForm.doctors
              .map((d: any) => (typeof d === "string" ? { name: d.trim() } : d))
              .filter((d: any) => d.name)
          : [];
        const effectiveDoctorName =
          branchDoctors.map((d: any) => d.name).join(", ") ||
          branchForm.doctorName?.trim() ||
          "";

        const { _id: branchRawId, ...cleanBranchForm } = branchForm;
        const newBranch = {
          ...cleanBranchForm,
          branchName: branchForm.branchName.trim(),
          branchCode: branchForm.branchCode?.trim() || "",
          registrationNumber: branchForm.registrationNumber?.trim() || "",
          gstNumber: branchForm.gstNumber?.trim() || "",
          doctorName: effectiveDoctorName,
          doctors: branchDoctors,
          contactPerson: branchForm.contactPerson?.trim() || "",
          email: branchForm.email?.trim() || "",
          mobileNumber: branchForm.mobileNumber?.trim() || "",
          telephone: branchForm.telephone?.trim() || "",
          pickupLocation: branchForm.pickupLocation?.trim() || "",
          addressLine1: branchForm.addressLine1?.trim() || "",
          addressLine2: branchForm.addressLine2?.trim() || "",
          city: branchForm.city?.trim() || "",
          state: branchForm.state?.trim() || "",
          country: branchForm.country?.trim() || "India",
          pincode: branchForm.pincode?.trim() || "",
          isMainBranch: normalizedBranches.length === 0 ? true : Boolean(branchForm.isMainBranch),
          status: branchForm.status || "ACTIVE",
          eggDonorDealPrice: parsedEggNormal,
          eggProfileDonorDealPrice: parsedEggProfile,
          spermDonorDealPrice: parsedSpermNormal,
          spermProfileDonorDealPrice: parsedSpermProfile,
          serviceCharge: Number(formFields.serviceCharge || 5000),
          tdsPercentage: Number(formFields.tdsPercentage || 2),
          wantInvoice: Boolean(formFields.wantInvoice !== false),
          ...(branchRawId && branchRawId.length === 24 ? { _id: branchRawId } : {}),
        };

        if (newBranch.isMainBranch) {
          normalizedBranches.forEach((b: any) => {
            b.isMainBranch = false;
          });
        }
        normalizedBranches.push(newBranch);
      }

      if (normalizedBranches.length > 0 && !normalizedBranches.some((b: any) => b.isMainBranch)) {
        normalizedBranches[0].isMainBranch = true;
      }

      const payload = {
        ...formFields,
        eggDonorDealPrice: parsedEggNormal,
        donorDealPrice: parsedEggNormal,
        eggProfileDonorDealPrice: parsedEggProfile,
        profiledonorDealPrice: parsedEggProfile,
        spermDonorDealPrice: parsedSpermNormal,
        spermProfileDonorDealPrice: parsedSpermProfile,
        branches: normalizedBranches,
        doctors: hospitalDoctorList,
        doctorName: hospitalDoctorString || formFields.doctorName || "",
      };

      const url = selectedHospital ? `/api/hospitals/${selectedHospital._id}` : "/api/hospitals";
      const method = selectedHospital ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (data.success) {
        const isNewHospital = !selectedHospital;
        const createdOrUpdatedHosp = data.hospital;
        toast.success(
          isNewHospital
            ? "Hospital registered successfully!"
            : "Hospital details updated successfully."
        );
        setIsFormOpen(false);
        resetForm();
        setSelectedHospital(null);
        await loadHospitals();

        if (
          isNewHospital &&
          createdOrUpdatedHosp &&
          (!createdOrUpdatedHosp.branches || createdOrUpdatedHosp.branches.length === 0)
        ) {
          openBranchManager(createdOrUpdatedHosp, true);
        }
      } else {
        toast.error(data.error || "Operation failed.");
      }
    } catch {
      toast.error("Network error during operation.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenEdit = (hosp: any) => {
    setSelectedHospital(hosp);
    const loadedHospitalDoctors =
      Array.isArray(hosp.doctors) && hosp.doctors.length > 0
        ? hosp.doctors.map((d: any) => (typeof d === "string" ? d : d.name)).filter(Boolean)
        : hosp.doctorName
        ? hosp.doctorName
            .split(",")
            .map((s: string) => s.trim())
            .filter(Boolean)
        : [];

    const initialBranches =
      Array.isArray(hosp.branches) && hosp.branches.length > 0
        ? hosp.branches.map((b: any) => ({
            ...b,
            doctors:
              Array.isArray(b.doctors) && b.doctors.length > 0
                ? b.doctors.map((d: any) => (typeof d === "string" ? d : d.name)).filter(Boolean)
                : b.doctorName
                ? b.doctorName
                    .split(",")
                    .map((s: string) => s.trim())
                    .filter(Boolean)
                : [],
          }))
        : [];

    setFormFields({
      name: hosp.name || "",
      shortName: hosp.shortName || "",
      registrationNumber: hosp.registrationNumber || "",
      gstNumber: hosp.gstNumber || "",
      doctorName: hosp.doctorName || "",
      doctors: loadedHospitalDoctors,
      pickupLocation: hosp.pickupLocation || "",
      wantInvoice: hosp.wantInvoice !== undefined ? hosp.wantInvoice : true,
      tdsPercentage: hosp.tdsPercentage !== undefined ? hosp.tdsPercentage : 2,
      contactPerson: hosp.contactPerson || "",
      email: hosp.email || "",
      mobileNumber: hosp.mobileNumber || "",
      telephone: hosp.telephone || "",
      emergencyNumber: hosp.emergencyNumber || "",
      addressLine1: hosp.addressLine1 || "",
      addressLine2: hosp.addressLine2 || "",
      city: hosp.city || "",
      state: hosp.state || "",
      country: hosp.country || "India",
      pincode: hosp.pincode || "",
      hospitalType: hosp.hospitalType || "Proprietor",
      specializations: hosp.specializations || [],
      branches: initialBranches,
      eggDonorDealPrice: hosp.eggDonorDealPrice ?? hosp.donorDealPrice ?? "",
      eggProfileDonorDealPrice:
        hosp.eggProfileDonorDealPrice ?? hosp.profiledonorDealPrice ?? "",
      spermDonorDealPrice: hosp.spermDonorDealPrice ?? "",
      spermProfileDonorDealPrice: hosp.spermProfileDonorDealPrice ?? "",
      serviceCharge: hosp.serviceCharge || 5000,
      donorDealPrice: hosp.eggDonorDealPrice ?? hosp.donorDealPrice ?? "",
      profiledonorDealPrice: hosp.eggProfileDonorDealPrice ?? hosp.profiledonorDealPrice ?? "",
      currency: hosp.currency || "INR",
      status: hosp.status || "ACTIVE",
    });
    setNewBranchDoctor("");
    setWizardStep(1);
    setBranchForm(INITIAL_BRANCH_FORM);
    setIsFormOpen(true);
  };

  const handleSoftDelete = async (id: string) => {
    const confirmed = await confirmAction({
      title: "Archive Hospital",
      message:
        "Are you sure you want to soft delete this hospital profile? It will be archived and hidden from general assignments.",
      confirmText: "Yes, Archive Hospital",
      variant: "destructive",
    });
    if (!confirmed) return;
    try {
      const res = await fetch(`/api/hospitals/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        toast.success("Hospital archived successfully.");
        loadHospitals();
      } else {
        toast.error(data.error || "Failed to delete hospital.");
      }
    } catch {
      toast.error("Network error deleting hospital.");
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/hospitals/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Hospital status updated to ${newStatus}.`);
        loadHospitals();
      } else {
        toast.error(data.error || "Failed to update status.");
      }
    } catch {
      toast.error("Failed to communicate status update.");
    }
  };

  const handleToggleHospitalStatus = (h: any) => {
    const nextStatus = h.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    handleUpdateStatus(h._id, nextStatus);
  };

  const openClinicDashboard = (
    h: any,
    tab: "info" | "branches" | "financial" | "history" = "info"
  ) => {
    setSelectedHospital(h);
    setDetailTab(tab);
    setIsDetailOpen(true);
  };

  const addBranchDoctor = () => {
    const trimmed = newBranchDoctor.trim();
    if (!trimmed) return;
    const current = branchForm.doctors || [];
    if (!current.includes(trimmed)) {
      setBranchForm({ ...branchForm, doctors: [...current, trimmed] });
    }
    setNewBranchDoctor("");
  };

  const removeBranchDoctor = (idx: number) => {
    const current = (branchForm.doctors || []).filter((_: any, i: number) => i !== idx);
    setBranchForm({ ...branchForm, doctors: current });
  };

  const addModalBranchDoctor = () => {
    const trimmed = newModalBranchDoctor.trim();
    if (!trimmed) return;
    const current = modalBranchForm.doctors || [];
    if (!current.includes(trimmed)) {
      setModalBranchForm({ ...modalBranchForm, doctors: [...current, trimmed] });
    }
    setNewModalBranchDoctor("");
  };

  const removeModalBranchDoctor = (idx: number) => {
    const current = (modalBranchForm.doctors || []).filter((_: any, i: number) => i !== idx);
    setModalBranchForm({ ...modalBranchForm, doctors: current });
  };

  const exportCsv = () => {
    if (hospitals.length === 0) {
      toast.error("No hospitals data available to export.");
      return;
    }
    const headers = [
      "Hospital Name",
      "Type",
      "Status",
      "Contact Person",
      "Email",
      "Phone",
      "City",
      "State",
    ];
    const rows = hospitals.map((h) => [
      h.name,
      h.hospitalType,
      h.status,
      h.contactPerson,
      h.email,
      h.mobileNumber,
      h.city,
      h.state,
    ]);
    const csvContent = [
      headers.join(","),
      ...rows.map((r) => r.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `hospitals_export_${new Date().toISOString().slice(0, 10)}.csv`);
    link.click();
    toast.success("Hospitals exported to CSV.");
  };

  const openAddDoctorModal = (prefillHospitalId?: string, prefillBranchId?: string) => {
    setEditingDoctorData(null);
    setDoctorModalHospitalId(prefillHospitalId || (hospitals[0]?._id ?? ""));
    setDoctorModalBranchId(prefillBranchId || "main");
    setDoctorForm({
      name: "",
      specialization: "Infertility & IVF Specialist",
      regNumber: "",
      phone: "",
      email: "",
      isPrimary: false,
      status: "ACTIVE",
    });
    setIsDoctorModalOpen(true);
  };

  const handleSaveDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!doctorForm.name.trim()) {
      toast.error("Doctor's full name is required.");
      return;
    }
    if (!doctorModalHospitalId) {
      toast.error("Please select an ART partner clinic.");
      return;
    }

    const targetHosp = hospitals.find((h) => h._id === doctorModalHospitalId);
    if (!targetHosp) {
      toast.error("Selected clinic not found.");
      return;
    }

    setIsDoctorSubmitting(true);
    try {
      const cleanName = `Dr. ${doctorForm.name.trim().replace(/^Dr\.?\s*/i, "")}`;
      const doctorPayload: ITreatingDoctor = {
        name: cleanName,
        specialization: doctorForm.specialization.trim() || "Infertility & IVF Specialist",
        regNumber: doctorForm.regNumber.trim() || undefined,
        phone: doctorForm.phone.trim() || undefined,
        email: doctorForm.email.trim() || undefined,
        isPrimary: doctorForm.isPrimary,
        status: doctorForm.status || "ACTIVE",
      };

      let updatedHospDocs = Array.isArray(targetHosp.doctors)
        ? [...targetHosp.doctors.map((d: any) => (typeof d === "string" ? { name: d } : { ...d }))]
        : [];
      let updatedBranches = Array.isArray(targetHosp.branches)
        ? targetHosp.branches.map((b: any) => ({
            ...b,
            doctors: Array.isArray(b.doctors)
              ? [...b.doctors.map((d: any) => (typeof d === "string" ? { name: d } : { ...d }))]
              : [],
          }))
        : [];

      if (editingDoctorData) {
        if (editingDoctorData.hospitalId !== doctorModalHospitalId) {
          const oldHosp = hospitals.find((h) => h._id === editingDoctorData.hospitalId);
          if (oldHosp) {
            const oldDocs = Array.isArray(oldHosp.doctors)
              ? oldHosp.doctors.filter(
                  (d: any) =>
                    (typeof d === "string" ? d : d.name).toLowerCase() !==
                    editingDoctorData.rawName.toLowerCase()
                )
              : [];
            const oldBranches = (oldHosp.branches || []).map((b: any) => ({
              ...b,
              doctors: Array.isArray(b.doctors)
                ? b.doctors.filter(
                    (d: any) =>
                      (typeof d === "string" ? d : d.name).toLowerCase() !==
                      editingDoctorData.rawName.toLowerCase()
                  )
                : [],
            }));
            await fetch(`/api/hospitals/${oldHosp._id}`, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ doctors: oldDocs, branches: oldBranches }),
            });
          }
        } else if (editingDoctorData.isHospitalLevel) {
          updatedHospDocs = updatedHospDocs.filter(
            (d: any, idx: number) =>
              idx !== editingDoctorData.docIndex &&
              (typeof d === "string" ? d : d.name).toLowerCase() !==
                editingDoctorData.rawName.toLowerCase()
          );
        } else {
          updatedBranches = updatedBranches.map((b: any) => {
            if (b._id === editingDoctorData.branchId || b.branchName === editingDoctorData.branchId) {
              return {
                ...b,
                doctors: (b.doctors || []).filter(
                  (d: any, idx: number) =>
                    idx !== editingDoctorData.docIndex &&
                    (typeof d === "string" ? d : d.name).toLowerCase() !==
                      editingDoctorData.rawName.toLowerCase()
                ),
              };
            }
            return b;
          });
        }
      }

      if (doctorModalBranchId === "main") {
        updatedHospDocs.push(doctorPayload);
      } else {
        updatedBranches = updatedBranches.map((b: any) => {
          if (b._id === doctorModalBranchId || b.branchName === doctorModalBranchId) {
            return {
              ...b,
              doctors: [...(b.doctors || []), doctorPayload],
            };
          }
          return b;
        });
      }

      const res = await fetch(`/api/hospitals/${doctorModalHospitalId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doctors: updatedHospDocs,
          branches: updatedBranches,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(
          editingDoctorData
            ? "Doctor details updated successfully!"
            : "Doctor registered successfully!"
        );
        setIsDoctorModalOpen(false);
        setEditingDoctorData(null);
        await loadHospitals();
      } else {
        toast.error(data.error || "Failed to save doctor.");
      }
    } catch {
      toast.error("Error saving doctor details.");
    } finally {
      setIsDoctorSubmitting(false);
    }
  };

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("");
    setStateFilter("");
    setCityFilter("");
    setFromDateFilter("");
    setToDateFilter("");
    setCurrentPage(1);
  };

  return {
    isAdmin,
    hospitals,
    loading,
    search,
    setSearch,
    cityFilter,
    setCityFilter,
    stateFilter,
    setStateFilter,
    statusFilter,
    setStatusFilter,
    fromDateFilter,
    setFromDateFilter,
    toDateFilter,
    setToDateFilter,
    stats,
    currentPage,
    setCurrentPage,
    totalPages,
    isFormOpen,
    setIsFormOpen,
    isDetailOpen,
    setIsDetailOpen,
    selectedHospital,
    setSelectedHospital,
    isSubmitting,
    wizardStep,
    setWizardStep,
    detailTab,
    setDetailTab,
    isDoctorModalOpen,
    setIsDoctorModalOpen,
    doctorModalHospitalId,
    setDoctorModalHospitalId,
    doctorModalBranchId,
    setDoctorModalBranchId,
    doctorForm,
    setDoctorForm,
    editingDoctorData,
    isDoctorSubmitting,
    newBranchDoctor,
    setNewBranchDoctor,
    newModalBranchDoctor,
    setNewModalBranchDoctor,
    branchForm,
    setBranchForm,
    isBranchModalOpen,
    setIsBranchModalOpen,
    branchModalHospital,
    isModalAddingBranch,
    setIsModalAddingBranch,
    modalBranchForm,
    setModalBranchForm,
    editingModalBranchId,
    setEditingModalBranchId,
    isBranchActionLoading,
    formFields,
    setFormFields,
    isStep1Valid,
    isStep2Valid,
    resetForm,
    resetFilters,
    openBranchManager,
    handleModalSaveBranch,
    handleModalDeleteBranch,
    handleCreateOrUpdate,
    handleOpenEdit,
    handleSoftDelete,
    handleToggleHospitalStatus,
    openClinicDashboard,
    addBranchDoctor,
    removeBranchDoctor,
    addModalBranchDoctor,
    removeModalBranchDoctor,
    exportCsv,
    openAddDoctorModal,
    handleSaveDoctor,
  };
}
