"use client";

import { useState, useCallback, useEffect } from "react";
import { toast } from "sonner";
import {
  EggRegTab,
  EggRegStats,
  DealFormState,
  CreateEggRegFormState,
  RecruitmentDateBounds,
  INITIAL_EGG_STATS,
  INITIAL_DEAL_FORM,
  INITIAL_CREATE_FORM,
} from "../constants";
import {
  formatDateForInput,
  formatDisplayDate,
  getEggWorkflowStatus,
} from "../utils";

export function useEggRegistrationsAdmin() {
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter State
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [bloodGroupFilter, setBloodGroupFilter] = useState("");
  const [activeTab, setActiveTab] = useState<EggRegTab>("all");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(25);

  // Stats
  const [stats, setStats] = useState<EggRegStats>(INITIAL_EGG_STATS);

  // Modal / Detail view
  const [selectedReg, setSelectedReg] = useState<any | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [adminNotes, setAdminNotes] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [previewMedia, setPreviewMedia] = useState<{
    url: string;
    title: string;
  } | null>(null);

  // Print Modal
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [printTargetReg, setPrintTargetReg] = useState<any | null>(null);

  // Delete Modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [regToDelete, setRegToDelete] = useState<{
    id: string;
    name?: string;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Edit Modal
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editForm, setEditForm] = useState<any>({});
  const [editTab, setEditTab] = useState<
    "details" | "documents" | "labReports" | "affidavit"
  >("details");

  // Create Walk-in Modal
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createForm, setCreateForm] =
    useState<CreateEggRegFormState>(INITIAL_CREATE_FORM);
  const [createLoading, setCreateLoading] = useState(false);

  // Active ART Clinics & Hospitals
  const [hospitals, setHospitals] = useState<any[]>([]);

  // Dual-Deal Modal
  const [isDealModalOpen, setIsDealModalOpen] = useState(false);
  const [dealForm, setDealForm] = useState<DealFormState>(INITIAL_DEAL_FORM);
  const [recruitmentDateBounds, setRecruitmentDateBounds] =
    useState<RecruitmentDateBounds>({
      minDate: "",
      maxDate: "",
      lastRecruitmentDate: null,
    });

  const fetchHospitals = useCallback(async () => {
    try {
      const res = await fetch("/api/hospitals?status=ACTIVE&limit=200", {
        credentials: "include",
      });
      const data = await res.json();
      if (data.success) {
        setHospitals(data.hospitals || []);
      }
    } catch (err) {
      console.error("Failed to load hospitals", err);
    }
  }, []);

  const fetchEggRegistrations = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: itemsPerPage.toString(),
        tab: activeTab,
      });
      if (search.trim()) params.append("search", search.trim());
      if (statusFilter) params.append("status", statusFilter);
      if (bloodGroupFilter) params.append("bloodGroup", bloodGroupFilter);

      const res = await fetch(
        `/api/donor-registrations/egg?${params.toString()}`,
        {
          credentials: "include",
          cache: "no-store",
        }
      );
      const data = await res.json();
      if (data.success) {
        setRegistrations(data.registrations || []);
        setTotalPages(data.totalPages || 1);
        setTotalCount(data.total || 0);
        if (data.stats) {
          setStats(data.stats);
        }
      } else {
        toast.error(data.error || "Failed to load egg donor registrations");
      }
    } catch {
      toast.error("Error connecting to server.");
    } finally {
      setLoading(false);
    }
  }, [currentPage, itemsPerPage, search, statusFilter, bloodGroupFilter, activeTab]);

  useEffect(() => {
    fetchEggRegistrations();
    fetchHospitals();
  }, [fetchEggRegistrations, fetchHospitals]);

  const handleTabChange = (tab: EggRegTab) => {
    setActiveTab(tab);
    setCurrentPage(1);
    setStatusFilter("");
  };

  const handleOpenPrint = (reg: any) => {
    setPrintTargetReg(reg);
    setIsPrintModalOpen(true);
  };

  const handleOpenDealModal = (
    reg: any,
    targetStatus: "APPROVED" | null = null
  ) => {
    const wf = getEggWorkflowStatus(reg);
    if (targetStatus === "APPROVED") {
      if (!wf.step2Complete) {
        toast.error("Step 2 Incomplete — Please verify documents first.");
        return;
      }
      if (!wf.step3Complete) {
        toast.error("Step 3 Incomplete — Please upload signed affidavit first.");
        return;
      }
    }
    setSelectedReg(reg);
    const assignedHospObj =
      typeof reg.assignedHospital === "object" && reg.assignedHospital !== null
        ? reg.assignedHospital
        : null;
    const assignedId = assignedHospObj?._id
      ? String(assignedHospObj._id)
      : typeof reg.assignedHospital === "string"
        ? reg.assignedHospital
        : "";
    const matchedHosp =
      hospitals.find((h) => String(h._id) === assignedId) || assignedHospObj;

    const initialCategory: "normal" | "profile" =
      reg.clinicDeal?.donorCategory || reg.donorDeal?.donorCategory || "normal";

    const defaultClinicPrice =
      Number(reg.clinicDeal?.hospitalDealPrice) ||
      (matchedHosp
        ? initialCategory === "profile"
          ? matchedHosp.profiledonorDealPrice || matchedHosp.donorDealPrice || 85000
          : matchedHosp.donorDealPrice || 65000
        : 65000);

    const rawComp =
      reg.donorDeal?.compensationAmount !== undefined
        ? Number(reg.donorDeal.compensationAmount)
        : reg.donorDeal?.totalAgreedAmount !== undefined
          ? Number(reg.donorDeal.totalAgreedAmount)
          : 0;
    const donorComp = rawComp > 0 ? rawComp : 0;

    setDealForm({
      assignedHospitalId: assignedId,
      donorCategory: initialCategory,
      hospitalDealPrice: defaultClinicPrice,
      compensationAmount: donorComp,
      paymentTerms: reg.donorDeal?.paymentTerms || "Full on Retrieval",
      paymentMethod: reg.donorDeal?.paymentMethod || "bank_transfer",
      paymentStatus: reg.donorDeal?.paymentStatus || "PENDING",
      advanceAmount: reg.donorDeal?.advanceAmount || 0,
      balanceAmount: reg.donorDeal?.balanceAmount || 0,
      paymentReference: reg.donorDeal?.paymentReference || "",
      notes: reg.donorDeal?.notes || reg.clinicDeal?.notes || "",
      adminNotes: reg.adminNotes || adminNotes || "",
      pickupDate: formatDateForInput(reg.pickupDate || reg.donorInfo?.pickupDate),
      recruitmentDate: formatDateForInput(
        reg.recruitmentDate || reg.donorInfo?.recruitmentDate
      ),
      supplyDate: formatDateForInput(reg.supplyDate || reg.donorInfo?.supplyDate),
      targetStatus,
      assignedDoctor:
        reg.assignedDoctor || reg.assignedHospital?.doctorName || "",
    });

    const regId = reg.registrationId || reg._id || "";
    fetch(
      `/api/donor-registrations/egg/recruitment-date-bounds?excludeId=${regId}`
    )
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setRecruitmentDateBounds({
            minDate: data.minDate || "",
            maxDate: data.maxDate || "",
            lastRecruitmentDate: data.lastRecruitmentDate || null,
          });
          setDealForm((prev) => {
            if (!prev.recruitmentDate && data.today) {
              return { ...prev, recruitmentDate: data.today };
            }
            return prev;
          });
        }
      })
      .catch((err) =>
        console.error("Error fetching recruitment date bounds:", err)
      );

    setIsDealModalOpen(true);
  };

  const handleHospitalChange = (hospitalId: string) => {
    const matchedHosp = hospitals.find((h) => h._id === hospitalId);
    const newPrice = matchedHosp
      ? dealForm.donorCategory === "profile"
        ? matchedHosp.profiledonorDealPrice || matchedHosp.donorDealPrice || 85000
        : matchedHosp.donorDealPrice || 65000
      : 65000;

    const defaultDoc =
      matchedHosp?.doctors?.find((d: any) => d.isPrimary)?.name ||
      matchedHosp?.doctors?.[0]?.name ||
      matchedHosp?.doctorName ||
      "";

    setDealForm((prev) => ({
      ...prev,
      assignedHospitalId: hospitalId,
      hospitalDealPrice: newPrice,
      assignedDoctor: prev.assignedDoctor || defaultDoc,
    }));
  };

  const handleCategoryChange = (
    category: "registry" | "normal" | "profile"
  ) => {
    const matchedHosp = hospitals.find(
      (h) => h._id === dealForm.assignedHospitalId
    );
    const newPrice = matchedHosp
      ? category === "profile"
        ? matchedHosp.profiledonorDealPrice || matchedHosp.donorDealPrice || 85000
        : matchedHosp.donorDealPrice || 65000
      : category === "profile"
        ? 85000
        : 65000;

    setDealForm((prev) => ({
      ...prev,
      donorCategory: category,
      hospitalDealPrice: newPrice,
      compensationAmount: category === "registry" ? 0 : prev.compensationAmount,
    }));
  };

  const handleSubmitDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReg) return;

    if (!dealForm.assignedHospitalId) {
      toast.error("Please assign an ART clinic / hospital.");
      return;
    }

    if (
      dealForm.donorCategory !== "registry" &&
      (!dealForm.compensationAmount || dealForm.compensationAmount <= 0)
    ) {
      toast.error(
        "Deal with donor (compensation amount) must be greater than ₹0."
      );
      return;
    }

    if (dealForm.recruitmentDate) {
      if (
        recruitmentDateBounds.maxDate &&
        dealForm.recruitmentDate > recruitmentDateBounds.maxDate
      ) {
        toast.error(
          `Recruitment date cannot be in the future (not tomorrow or later). Must be on or before Today (${formatDisplayDate(recruitmentDateBounds.maxDate) || "Today"}).`
        );
        return;
      }
      if (
        recruitmentDateBounds.minDate &&
        dealForm.recruitmentDate < recruitmentDateBounds.minDate
      ) {
        toast.error(
          `Recruitment date cannot be earlier than the last recruitment date (${formatDisplayDate(recruitmentDateBounds.minDate)}).`
        );
        return;
      }
    }

    setActionLoading(true);
    try {
      const payload: any = {
        assignedHospital: dealForm.assignedHospitalId,
        assignedDoctor: dealForm.assignedDoctor || "",
        clinicDeal: {
          donorCategory: dealForm.donorCategory,
          hospitalDealPrice:
            Number(dealForm.hospitalDealPrice) ||
            (dealForm.donorCategory === "profile" ? 85000 : 65000),
          currency: "INR",
          notes: dealForm.notes,
        },
        donorDeal: {
          donorCategory: dealForm.donorCategory,
          compensationAmount: Number(dealForm.compensationAmount) || 0,
          totalAgreedAmount: Number(dealForm.compensationAmount) || 0,
          paymentMethod:
            selectedReg.donorDeal?.paymentMethod ||
            dealForm.paymentMethod ||
            "bank_transfer",
          paymentTerms:
            selectedReg.donorDeal?.paymentTerms ||
            dealForm.paymentTerms ||
            "Full on Retrieval",
          paymentStatus:
            selectedReg.donorDeal?.paymentStatus ||
            dealForm.paymentStatus ||
            "PENDING",
          advanceAmount:
            Number(dealForm.advanceAmount) ||
            selectedReg.donorDeal?.advanceAmount ||
            0,
          balanceAmount:
            Number(dealForm.balanceAmount) ||
            selectedReg.donorDeal?.balanceAmount ||
            0,
          paymentReference:
            dealForm.paymentReference ||
            selectedReg.donorDeal?.paymentReference ||
            "",
          notes: dealForm.notes,
        },
        hospitalDealType: dealForm.donorCategory,
        adminNotes: dealForm.adminNotes,
        recruitmentDate: dealForm.recruitmentDate || "",
        supplyDate: dealForm.supplyDate || "",
      };

      if (dealForm.targetStatus) {
        payload.status = dealForm.targetStatus;
      } else if (
        selectedReg.documents?.affidavit?.url ||
        selectedReg.status === "AFFIDAVIT_UPLOADED" ||
        selectedReg.status === "DOCUMENTS_VERIFIED"
      ) {
        payload.status = "APPROVED";
      }

      const res = await fetch(
        `/api/donor-registrations/egg/${selectedReg.registrationId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const data = await res.json();
      if (data.success) {
        const isNowApproved =
          payload.status === "APPROVED" ||
          data.registration?.status === "APPROVED";
        toast.success(
          isNowApproved
            ? "Egg Donor Approved & Moved to Management! Deals and hospital assigned successfully."
            : "Hospital assignment & deal details saved successfully!"
        );
        setIsDealModalOpen(false);
        if (isNowApproved) {
          setIsDetailOpen(false);
        }
        const savedRecruit = dealForm.recruitmentDate || "";
        const savedSupply = dealForm.supplyDate || "";
        const targetId = selectedReg.registrationId;
        const matchedHosp =
          hospitals.find(
            (h) => String(h._id) === String(dealForm.assignedHospitalId)
          ) || selectedReg.assignedHospital;
        const newDonorDeal = payload.donorDeal;
        const newClinicDeal = payload.clinicDeal;

        const updatedDoc = data.registration
          ? {
              ...data.registration,
              assignedHospital:
                matchedHosp || data.registration.assignedHospital,
            }
          : null;

        setRegistrations((prev) =>
          prev.map((r) =>
            r.registrationId === targetId
              ? {
                  ...r,
                  ...(updatedDoc || {
                    assignedHospital: matchedHosp,
                    donorDeal: newDonorDeal,
                    clinicDeal: newClinicDeal,
                    hospitalDealType: dealForm.donorCategory,
                    recruitmentDate: savedRecruit,
                    supplyDate: savedSupply,
                    ...(dealForm.targetStatus
                      ? { status: dealForm.targetStatus }
                      : {}),
                  }),
                }
              : r
          )
        );
        setSelectedReg((prev: any) =>
          prev && prev.registrationId === targetId
            ? {
                ...prev,
                ...(updatedDoc || {
                  assignedHospital: matchedHosp,
                  donorDeal: newDonorDeal,
                  clinicDeal: newClinicDeal,
                  hospitalDealType: dealForm.donorCategory,
                  recruitmentDate: savedRecruit,
                  supplyDate: savedSupply,
                  ...(dealForm.targetStatus
                    ? { status: dealForm.targetStatus }
                    : {}),
                }),
              }
            : prev
        );
        fetchEggRegistrations();
      } else {
        toast.error(data.error || "Failed to save details.");
      }
    } catch {
      toast.error("Error communicating with server.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateStatus = async (regId: string, newStatus: string) => {
    if (newStatus === "APPROVED") {
      const reg =
        registrations.find((r) => r.registrationId === regId) || selectedReg;
      const wf = getEggWorkflowStatus(reg);

      if (!wf.step2Complete) {
        toast.error(
          "Cannot approve — Step 2 incomplete. Please verify documents first."
        );
        return;
      }

      if (!wf.step3Complete) {
        toast.error(
          "Cannot approve — Step 3 incomplete. Please upload the signed & notarized affidavit."
        );
        return;
      }

      if (!wf.step4Complete) {
        handleOpenDealModal(reg, "APPROVED");
        return;
      }
    }

    setActionLoading(true);
    try {
      const reg =
        registrations.find((r) => r.registrationId === regId) || selectedReg;
      const isRegistry =
        reg?.hospitalDealType === "registry" ||
        reg?.clinicDeal?.donorCategory === "registry";
      const category =
        reg?.donorDeal?.donorCategory ||
        reg?.clinicDeal?.donorCategory ||
        reg?.hospitalDealType ||
        "normal";
      const defaultComp = isRegistry ? 0 : category === "profile" ? 60000 : 40000;
      const defaultClinicPrice = category === "profile" ? 85000 : 65000;

      const payload: any = { status: newStatus, adminNotes };
      if (newStatus === "APPROVED") {
        if (!reg?.donorDeal?.compensationAmount && !isRegistry) {
          payload.donorDeal = {
            donorCategory: category,
            compensationAmount: defaultComp,
            paymentTerms: reg?.donorDeal?.paymentTerms || "Full on Retrieval",
            paymentMethod: reg?.donorDeal?.paymentMethod || "bank_transfer",
            paymentStatus: reg?.donorDeal?.paymentStatus || "PENDING",
            notes: reg?.donorDeal?.notes || "Standard donor compensation agreement",
          };
        }
        if (!reg?.clinicDeal?.hospitalDealPrice) {
          payload.clinicDeal = {
            donorCategory: category,
            hospitalDealPrice: defaultClinicPrice,
            currency: "INR",
            notes: reg?.clinicDeal?.notes || "Standard clinic deal agreement",
          };
        }
        if (!reg?.hospitalDealType) {
          payload.hospitalDealType = category;
        }
      }

      const res = await fetch(`/api/donor-registrations/egg/${regId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Registration marked as ${newStatus}`);
        setIsDetailOpen(false);
        fetchEggRegistrations();
      } else {
        toast.error(data.error || "Status update failed.");
        if (
          data.error &&
          (data.error.includes("hospital") ||
            data.error.includes("clinic") ||
            data.error.includes("donor"))
        ) {
          const fallbackReg =
            registrations.find((r) => r.registrationId === regId) || selectedReg;
          handleOpenDealModal(fallbackReg, "APPROVED");
        }
      }
    } catch {
      toast.error("Error updating registration status.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleVerifyDocuments = async (verify: boolean = true) => {
    if (!selectedReg) return;
    const regId = selectedReg.registrationId || selectedReg._id;
    if (!regId) {
      toast.error("Registration ID not found.");
      return;
    }
    setActionLoading(true);
    try {
      const nextStatus = verify
        ? "DOCUMENTS_VERIFIED"
        : selectedReg.status === "DOCUMENTS_VERIFIED"
          ? "SUBMITTED"
          : selectedReg.status || "SUBMITTED";

      const docVerificationPayload = {
        isVerified: verify,
        verifiedAt: verify ? new Date() : null,
        notes: verify ? "Verified by Admin" : "",
      };

      const res = await fetch(
        `/api/donor-registrations/egg/${encodeURIComponent(regId)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            status: nextStatus,
            documentVerification: docVerificationPayload,
          }),
        }
      );
      const data = await res.json();
      if (data.success) {
        toast.success(
          verify
            ? "Identity Documents Verified! (Proceed to Step 3)"
            : "Document verification reset."
        );
        const updatedDoc = data.registration || {
          ...selectedReg,
          status: nextStatus,
          documentVerification: docVerificationPayload,
        };
        setSelectedReg((prev: any) => ({
          ...prev,
          ...updatedDoc,
          status: nextStatus,
          documentVerification: docVerificationPayload,
        }));
        setRegistrations((prev: any[]) =>
          prev.map((r: any) =>
            r.registrationId === regId || r._id === regId
              ? {
                  ...r,
                  ...updatedDoc,
                  status: nextStatus,
                  documentVerification: docVerificationPayload,
                }
              : r
          )
        );
        fetchEggRegistrations();
      } else {
        toast.error(data.error || "Failed to update verification.");
      }
    } catch (err) {
      console.error("Error updating document verification:", err);
      toast.error("Error updating document verification.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleAffidavitUpload = async (fileRef: any) => {
    if (!selectedReg) return;
    const regId = selectedReg.registrationId || selectedReg._id;
    if (!regId) {
      toast.error("Registration ID not found.");
      return;
    }

    if (!fileRef || !fileRef.url) {
      setActionLoading(true);
      try {
        const res = await fetch(
          `/api/donor-registrations/egg/${encodeURIComponent(regId)}`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({
              "documents.affidavit": null,
              status: "DOCUMENTS_VERIFIED",
            }),
          }
        );
        const data = await res.json();
        if (data.success) {
          toast.success(
            "Affidavit removed. You can now upload a new affidavit."
          );
          setSelectedReg((prev: any) => ({
            ...prev,
            status: "DOCUMENTS_VERIFIED",
            documents: {
              ...(prev?.documents || {}),
              affidavit: null,
            },
          }));
          setRegistrations((prev: any[]) =>
            prev.map((r: any) =>
              r.registrationId === regId || r._id === regId
                ? {
                    ...r,
                    status: "DOCUMENTS_VERIFIED",
                    documents: {
                      ...(r.documents || {}),
                      affidavit: null,
                    },
                  }
                : r
            )
          );
          fetchEggRegistrations();
        } else {
          toast.error(data.error || "Failed to remove affidavit.");
        }
      } catch {
        toast.error("Error removing affidavit.");
      } finally {
        setActionLoading(false);
      }
      return;
    }

    setActionLoading(true);
    try {
      const url = fileRef.url;
      const fileName =
        fileRef?.fileName ||
        fileRef?.name ||
        url.split("/").pop() ||
        "affidavit.pdf";
      const res = await fetch(
        `/api/donor-registrations/egg/${encodeURIComponent(regId)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            "documents.affidavit": {
              url,
              fileId: fileRef?.fileId,
              fileName,
              uploadedAt: new Date(),
            },
            status: "AFFIDAVIT_UPLOADED",
          }),
        }
      );
      const data = await res.json();
      if (data.success) {
        toast.success(
          "Affidavit uploaded successfully! Status updated to AFFIDAVIT_UPLOADED."
        );
        setSelectedReg((prev: any) => ({
          ...prev,
          status: "AFFIDAVIT_UPLOADED",
          documents: {
            ...(prev?.documents || {}),
            affidavit: {
              url,
              fileName,
              fileId: fileRef?.fileId,
              uploadedAt: new Date(),
            },
          },
        }));
        setRegistrations((prev: any[]) =>
          prev.map((r: any) =>
            r.registrationId === regId || r._id === regId
              ? {
                  ...r,
                  status: "AFFIDAVIT_UPLOADED",
                  documents: {
                    ...(r.documents || {}),
                    affidavit: {
                      url,
                      fileName,
                      fileId: fileRef?.fileId,
                      uploadedAt: new Date(),
                    },
                  },
                }
              : r
          )
        );
        fetchEggRegistrations();
      } else {
        toast.error(data.error || "Failed to save affidavit.");
      }
    } catch {
      toast.error("Error uploading affidavit.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !createForm.fullName.trim() ||
      !createForm.aadhaarNumber.trim() ||
      !createForm.mobileNumber.trim()
    ) {
      toast.error("Please fill in Full Name, Aadhaar and Mobile Number.");
      return;
    }

    setCreateLoading(true);
    try {
      const payload = {
        adminNotes: createForm.adminNotes,
        personalInfo: {
          fullName: createForm.fullName.trim(),
          gender: "Female",
          husbandName: createForm.husbandName.trim(),
          husbandOccupation: createForm.husbandOccupation.trim(),
          spouseName: createForm.husbandName.trim(),
          spouseOccupation: createForm.husbandOccupation.trim(),
          aadhaarNumber: createForm.aadhaarNumber.replace(/\D/g, ""),
          dateOfBirth: createForm.dateOfBirth,
          bloodGroup: createForm.bloodGroup,
          maritalStatus: "Married",
        },
        contactInfo: {
          mobileNumber: createForm.mobileNumber.trim(),
        },
      };

      const res = await fetch("/api/donor-registrations/egg", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        toast.success(
          `Egg donor registration created! ID: ${data.registration.registrationId}`
        );
        setIsCreateOpen(false);
        setCreateForm(INITIAL_CREATE_FORM);
        fetchEggRegistrations();
      } else {
        toast.error(data.error || "Failed to create registration.");
      }
    } catch {
      toast.error("Error creating registration.");
    } finally {
      setCreateLoading(false);
    }
  };

  const handleOpenEdit = (reg: any) => {
    setSelectedReg(reg);
    setEditForm({
      fullName: reg.personalInfo?.fullName || "",
      phone: reg.contactInfo?.mobileNumber || "",
      email: reg.contactInfo?.emailAddress || "",
      husbandName:
        reg.personalInfo?.husbandName || reg.personalInfo?.spouseName || "",
      husbandOccupation:
        reg.personalInfo?.husbandOccupation ||
        reg.personalInfo?.spouseOccupation ||
        "",
      bloodGroup: reg.personalInfo?.bloodGroup || "",
      currentAddress: reg.contactInfo?.currentAddress || "",
      permanentAddress: reg.contactInfo?.permanentAddress || "",
      state: reg.contactInfo?.state || "",
      city: reg.contactInfo?.city || "",
      pincode: reg.contactInfo?.pincode || "",
      dateOfBirth: formatDateForInput(reg.personalInfo?.dateOfBirth),
      aadhaarNumber: reg.personalInfo?.aadhaarNumber || "",
      education: reg.personalInfo?.education || "",
      occupation: reg.personalInfo?.occupation || "",
      height: reg.personalInfo?.height || "",
      weight: reg.personalInfo?.weight || "",
      religion: reg.personalInfo?.religion || "",
      fatherName: reg.personalInfo?.fatherName || "",
      maritalStatus: reg.personalInfo?.maritalStatus || "Married",
      emergencyContactName:
        reg.emergencyContact?.contactPersonName ||
        reg.personalInfo?.husbandName ||
        reg.personalInfo?.spouseName ||
        "",
      emergencyContactPhone:
        reg.emergencyContact?.contactPersonPhone ||
        reg.contactInfo?.mobileNumber ||
        "",
      emergencyRelationship:
        reg.emergencyContact?.relationship || "Husband",
      documents: reg.documents || {},
      labReports: reg.labReports || {},
    });
    setEditTab("details");
    setIsEditOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReg) return;
    setActionLoading(true);

    try {
      const payload = {
        "personalInfo.fullName": editForm.fullName,
        "personalInfo.husbandName": editForm.husbandName,
        "personalInfo.husbandOccupation": editForm.husbandOccupation,
        "personalInfo.spouseName": editForm.husbandName,
        "personalInfo.spouseOccupation": editForm.husbandOccupation,
        "personalInfo.gender": "Female",
        "personalInfo.bloodGroup": editForm.bloodGroup,
        "personalInfo.dateOfBirth": editForm.dateOfBirth,
        "personalInfo.aadhaarNumber": editForm.aadhaarNumber,
        "personalInfo.education": editForm.education,
        "personalInfo.occupation": editForm.occupation,
        "personalInfo.height": editForm.height,
        "personalInfo.weight": editForm.weight,
        "personalInfo.religion": editForm.religion,
        "personalInfo.fatherName": editForm.fatherName,
        "personalInfo.maritalStatus": editForm.maritalStatus,
        "contactInfo.mobileNumber": editForm.phone,
        "contactInfo.emailAddress": editForm.email,
        "contactInfo.currentAddress": editForm.currentAddress,
        "contactInfo.permanentAddress": editForm.permanentAddress,
        "contactInfo.state": editForm.state,
        "contactInfo.city": editForm.city,
        "contactInfo.pincode": editForm.pincode,
        "emergencyContact.contactPersonName": editForm.emergencyContactName,
        "emergencyContact.contactPersonPhone": editForm.emergencyContactPhone,
        "emergencyContact.relationship": editForm.emergencyRelationship,
        documents: editForm.documents,
        labReports: editForm.labReports,
      } as any;

      if (
        editForm.documents?.affidavit?.url &&
        !["APPROVED", "WAITING_FORM13", "FILE_COMPLETED"].includes(
          selectedReg.status
        )
      ) {
        payload.status = "AFFIDAVIT_UPLOADED";
      }

      const res = await fetch(
        `/api/donor-registrations/egg/${selectedReg.registrationId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const data = await res.json();
      if (data.success) {
        toast.success("Egg donor registration updated successfully!");
        setIsEditOpen(false);
        fetchEggRegistrations();
      } else {
        toast.error(data.error || "Update failed");
      }
    } catch {
      toast.error("Error saving changes.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleOpenDelete = (reg: any) => {
    setRegToDelete({
      id: reg.registrationId,
      name: reg.personalInfo?.fullName || "Egg Donor Applicant",
    });
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!regToDelete?.id) return;
    try {
      setIsDeleting(true);
      const res = await fetch(
        `/api/donor-registrations/egg/${regToDelete.id}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (data.success) {
        toast.success(`Registration ${regToDelete.id} deleted permanently.`);
        setDeleteModalOpen(false);
        setRegToDelete(null);
        fetchEggRegistrations();
      } else {
        toast.error(data.error || "Delete failed");
      }
    } catch {
      toast.error("Error deleting registration");
    } finally {
      setIsDeleting(false);
    }
  };

  return {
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
  };
}
