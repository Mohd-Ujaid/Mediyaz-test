"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { confirmAction } from "@/components/ui/custom-confirm-modal";
import {
  getAdminRegistrationsAction,
  patchAdminRegistrationFieldsAction,
  updateAdminRegistrationStatusAction,
} from "@/features/donor-registration/actions/donor-registration.actions";
import { computeSpermDonorManagementStatus } from "@/features/donor-registration/utils/sperm-donor-status";
import type {
  SpermManagementTab,
  SpermStatusCounts,
  SpermVisibleColumns,
} from "../constants";
import type { SpermPaymentFormState } from "../components/SpermPaymentModal";
import {
  formatDateForInput,
  getForm13Info,
  getForm14Info,
  getSpermDonorDealInfo,
} from "../utils";

export function useManageSpermRegistrations() {
  const searchParams = useSearchParams();
  const registrationIdParam = searchParams.get("registrationId");

  const [registrations, setRegistrations] = useState<any[]>([]);
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [hospitalFilter, setHospitalFilter] = useState("");
  const [branchFilter, setBranchFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("APPROVED");
  const [fromDateFilter, setFromDateFilter] = useState("");
  const [toDateFilter, setToDateFilter] = useState("");

  const [activeTab, setActiveTab] = useState<SpermManagementTab>("APPROVED");
  const [statusCounts, setStatusCounts] = useState<SpermStatusCounts>({
    all: 0,
    approved: 0,
    waitingForm13: 0,
    fileCompleted: 0,
    cancelled: 0,
    other: 0,
  });

  const [tableDensity, setTableDensity] = useState<"compact" | "comfortable">("comfortable");
  const [visibleColumns, setVisibleColumns] = useState<SpermVisibleColumns>({
    hospital: true,
    doctor: true,
    approvedBy: true,
    deal: true,
    payout: true,
    form13: true,
    scheduleDates: true,
    status: true,
  });

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(25);

  const [selectedReg, setSelectedReg] = useState<any | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [detailTab, setDetailTab] = useState<
    "management" | "info" | "medical" | "history" | "audits"
  >("management");

  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [auditsLoading, setAuditsLoading] = useState(false);

  const [isAssignDoctorOpen, setIsAssignDoctorOpen] = useState(false);
  const [doctorAssignReg, setDoctorAssignReg] = useState<any | null>(null);
  const [selectedDoctorName, setSelectedDoctorName] = useState("");
  const [customDoctorInput, setCustomDoctorInput] = useState("");
  const [doctorModalBranchId, setDoctorModalBranchId] = useState("");

  const [isBulkAssignDoctorOpen, setIsBulkAssignDoctorOpen] = useState(false);
  const [bulkDoctorName, setBulkDoctorName] = useState("");
  const [bulkCustomDoctorInput, setBulkCustomDoctorInput] = useState("");
  const [bulkDoctorHospitalId, setBulkDoctorHospitalId] = useState("");
  const [bulkDoctorBranchId, setBulkDoctorBranchId] = useState("");

  const [isPickupModalOpen, setIsPickupModalOpen] = useState(false);
  const [pickupReg, setPickupReg] = useState<any | null>(null);
  const [pickupDateValue, setPickupDateValue] = useState("");
  const [recruitmentDateValue, setRecruitmentDateValue] = useState("");
  const [supplyDateValue, setSupplyDateValue] = useState("");
  const [savingPickupDate, setSavingPickupDate] = useState(false);

  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentReg, setPaymentReg] = useState<any | null>(null);
  const [paymentForm, setPaymentForm] = useState<SpermPaymentFormState>({
    donorCategory: "normal",
    compensationAmount: 5000,
    paymentTerms: "Full on Sample Collection & Cryopreservation",
    paymentMethod: "bank_transfer",
    status: "PENDING",
    paidDate: "",
    paidBy: "Admin",
    paymentReference: "",
  });
  const [savingPayment, setSavingPayment] = useState(false);

  const [isForm13ModalOpen, setIsForm13ModalOpen] = useState(false);
  const [form13Reg, setForm13Reg] = useState<any | null>(null);
  const [uploadingForm13, setUploadingForm13] = useState(false);

  const [isForm14ModalOpen, setIsForm14ModalOpen] = useState(false);
  const [form14Reg, setForm14Reg] = useState<any | null>(null);
  const [uploadingForm14, setUploadingForm14] = useState(false);

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editForm, setEditForm] = useState<any>({});
  const [editTab, setEditTab] = useState<"details" | "documents" | "labReports">("details");

  const [isPrintOpen, setIsPrintOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [historyTargetName, setHistoryTargetName] = useState("");

  const [isBulkAssignOpen, setIsBulkAssignOpen] = useState(false);
  const [bulkSelectedHospitalId, setBulkSelectedHospitalId] = useState<string | null>(null);
  const [bulkSelectedBranch, setBulkSelectedBranch] = useState<{
    branchId: string;
    branchName: string;
    doctorName?: string;
  } | null>(null);

  const [viewerDoc, setViewerDoc] = useState<{
    isOpen: boolean;
    title: string;
    fileUrl: string | null;
    fileName?: string;
    donorName?: string;
    donorId?: string;
  }>({
    isOpen: false,
    title: "",
    fileUrl: null,
  });

  const handleTabChange = (tab: SpermManagementTab) => {
    setActiveTab(tab);
    setCurrentPage(1);
    setSelectedIds([]);
    if (tab === "all") {
      setStatusFilter("");
    } else if (tab === "other") {
      setStatusFilter("other");
    } else if (tab === "CANCELLED") {
      setStatusFilter("CANCELLED");
    } else {
      setStatusFilter(tab);
    }
  };

  const openInAppViewer = (
    title: string,
    fileUrl: string | null,
    fileName?: string,
    reg?: any
  ) => {
    if (!fileUrl) {
      toast.error("Document file is not available.");
      return;
    }
    const donor = reg || selectedReg;
    setViewerDoc({
      isOpen: true,
      title,
      fileUrl,
      fileName: fileName || title.toLowerCase().replace(/[^a-z0-9]/g, "-") + ".pdf",
      donorName: donor?.personalInfo?.fullName,
      donorId: donor?.donorId || donor?.registrationId,
    });
  };

  async function loadRegistrations() {
    setLoading(true);
    try {
      const data = (await getAdminRegistrationsAction({
        page: currentPage,
        limit: itemsPerPage,
        search,
        donorType: "sperm",
        status: statusFilter || undefined,
        hospital: hospitalFilter || undefined,
        branch: branchFilter || undefined,
        startDate: fromDateFilter || undefined,
        endDate: toDateFilter || undefined,
      })) as any;

      if (data.success && data.registrations) {
        const spermOnly = (data.registrations || [])
          .filter((r: any) => {
            if (
              r.donorType !== "sperm" &&
              !r.registrationId?.startsWith("MED-SD") &&
              !r.registrationId?.startsWith("SPM")
            ) {
              return false;
            }
            if (hospitalFilter) {
              const hId =
                typeof r.assignedHospital === "object"
                  ? r.assignedHospital?._id
                  : r.assignedHospital;
              if (hId && hId !== hospitalFilter) return false;
            }
            if (branchFilter && r.assignedBranch !== branchFilter) {
              return false;
            }
            return true;
          })
          .map((r: any) => {
            const computed = computeSpermDonorManagementStatus(r).status;
            if (
              ["APPROVED", "WAITING_FORM13", "FILE_COMPLETED"].includes(r.status) &&
              computed !== r.status
            ) {
              if (computed === "FILE_COMPLETED" && r.status !== "FILE_COMPLETED") {
                patchAdminRegistrationFieldsAction(r.registrationId, {
                  status: "FILE_COMPLETED",
                }).catch(() => {});
              }
              return { ...r, status: computed };
            }
            return r;
          });

        setRegistrations(spermOnly);
        if (data.pagination) {
          setTotalPages(data.pagination.pages || 1);
          setTotalCount(data.pagination.total || spermOnly.length);
        } else {
          setTotalCount(spermOnly.length);
        }
        if (data.statusCounts) setStatusCounts(data.statusCounts);
      } else {
        toast.error(data.error || "Failed to load registrations.");
      }
    } catch {
      toast.error("Failed to fetch registrations.");
    } finally {
      setLoading(false);
    }
  }

  async function loadHospitals() {
    try {
      const res = await fetch("/api/hospitals?status=ACTIVE");
      const data = await res.json();
      if (data.success) {
        setHospitals(data.hospitals || []);
      }
    } catch {
      console.error("Failed to load hospitals list");
    }
  }

  async function loadAudits(entityId: string) {
    setAuditsLoading(true);
    try {
      const res = await fetch(`/api/audit-logs?entityId=${entityId}`);
      const data = await res.json();
      if (data.success) {
        setAuditLogs(data.logs || []);
      }
    } catch {
      console.error("Failed to load audit logs");
    } finally {
      setAuditsLoading(false);
    }
  }

  useEffect(() => {
    loadRegistrations();
  }, [search, hospitalFilter, branchFilter, statusFilter, fromDateFilter, toDateFilter, currentPage, itemsPerPage]);

  useEffect(() => {
    loadHospitals();
  }, []);

  useEffect(() => {
    if (registrationIdParam) {
      fetch(`/api/donor-registrations/sperm/${registrationIdParam}`)
        .then((res) => res.json())
        .then((d) => {
          if (d.success && d.registration) {
            setSelectedReg(d.registration);
            setDetailTab("management");
            setIsDetailOpen(true);
          }
        })
        .catch(() => {});
    }
  }, [registrationIdParam]);

  useEffect(() => {
    setCurrentPage(1);
    setSelectedIds([]);
  }, [search, hospitalFilter, branchFilter, fromDateFilter, toDateFilter, statusFilter]);

  const handleOpenPickupModal = (reg: any) => {
    setPickupReg(reg);
    setPickupDateValue(formatDateForInput(reg.pickupDate));
    setRecruitmentDateValue(formatDateForInput(reg.recruitmentDate));
    setSupplyDateValue(formatDateForInput(reg.supplyDate));
    setIsPickupModalOpen(true);
  };

  const handleSavePickupDate = async () => {
    if (!pickupReg) return;
    setSavingPickupDate(true);
    try {
      const updatedSim = {
        ...pickupReg,
        pickupDate: pickupDateValue,
        recruitmentDate: recruitmentDateValue,
        supplyDate: supplyDateValue,
      };
      const autoStatus = computeSpermDonorManagementStatus(updatedSim).status;

      const data = await updateAdminRegistrationStatusAction({
        registrationId: pickupReg.registrationId,
        pickupDate: pickupDateValue,
        recruitmentDate: recruitmentDateValue,
        supplyDate: supplyDateValue,
        status: autoStatus,
      });
      if (data.success) {
        if (autoStatus === "WAITING_FORM13") {
          toast.success("Dates saved! Status automatically advanced to WAITING FORM 13.");
        } else if (autoStatus === "FILE_COMPLETED") {
          toast.success("Dates saved! Status is FILE COMPLETED.");
        } else {
          toast.success("Schedule dates updated successfully!");
        }
        setIsPickupModalOpen(false);
        const targetId = pickupReg.registrationId;
        setPickupReg(null);
        setRegistrations((prev) =>
          prev.map((r) =>
            r.registrationId === targetId
              ? {
                  ...r,
                  pickupDate: pickupDateValue,
                  recruitmentDate: recruitmentDateValue,
                  supplyDate: supplyDateValue,
                  status: autoStatus,
                }
              : r
          )
        );
        if (selectedReg && selectedReg.registrationId === targetId) {
          setSelectedReg((prev: any) =>
            prev
              ? {
                  ...prev,
                  pickupDate: pickupDateValue,
                  recruitmentDate: recruitmentDateValue,
                  supplyDate: supplyDateValue,
                  status: autoStatus,
                }
              : null
          );
        }
        loadRegistrations();
      } else {
        toast.error(data.error || "Failed to update dates.");
      }
    } catch {
      toast.error("Error updating dates.");
    } finally {
      setSavingPickupDate(false);
    }
  };

  const handleOpenPaymentModal = (reg: any) => {
    setPaymentReg(reg);
    const deal = getSpermDonorDealInfo(reg);
    const todayStr = new Date().toISOString().slice(0, 10);
    const cat = (reg.donorDeal?.donorCategory ||
      reg.hospitalDealType ||
      deal.category ||
      "normal") as "normal" | "profile" | "registry";
    const compAmount =
      reg.donorDeal?.compensationAmount !== undefined
        ? reg.donorDeal.compensationAmount
        : cat === "registry"
        ? 0
        : deal.amount || (cat === "profile" ? 10000 : 5000);

    setPaymentForm({
      donorCategory: cat,
      compensationAmount: compAmount,
      paymentTerms:
        reg.donorDeal?.paymentTerms ||
        deal.terms ||
        "Full on Sample Collection & Cryopreservation",
      paymentMethod: (reg.donorDeal?.paymentMethod || "bank_transfer") as any,
      status: deal.isPaid ? "PAID" : "PENDING",
      paidDate: formatDateForInput(deal.paidAt) || todayStr,
      paidBy: deal.paidBy || "Admin",
      paymentReference: deal.paymentReference || "",
    });
    setIsPaymentModalOpen(true);
  };

  const handleSavePayment = async () => {
    if (!paymentReg) return;
    setSavingPayment(true);
    try {
      const isPaid = paymentForm.status === "PAID";
      const resolvedPaidDate = isPaid
        ? paymentForm.paidDate
          ? new Date(paymentForm.paidDate)
          : new Date()
        : null;
      const resolvedPaidBy = isPaid ? paymentForm.paidBy || "Admin" : null;
      const compAmount =
        paymentForm.donorCategory === "registry" ? 0 : Number(paymentForm.compensationAmount || 0);

      const updatedDonorDeal = {
        ...(paymentReg.donorDeal || {}),
        donorCategory: paymentForm.donorCategory,
        compensationAmount: compAmount,
        paymentTerms: paymentForm.paymentTerms,
        paymentMethod: paymentForm.paymentMethod,
        paymentStatus: paymentForm.status,
        agreedAt: paymentReg.donorDeal?.agreedAt || new Date(),
        agreedBy: paymentReg.donorDeal?.agreedBy || "Admin",
        paidAt: resolvedPaidDate,
        paidBy: resolvedPaidBy,
        paymentReference: paymentForm.paymentReference || "",
      };

      const updatedSim = {
        ...paymentReg,
        isDonorPaid: isPaid,
        hospitalDealType: paymentForm.donorCategory,
        donorDeal: updatedDonorDeal,
      };
      const autoStatus = computeSpermDonorManagementStatus(updatedSim).status;

      const regId = paymentReg.registrationId || paymentReg._id;
      const res = await fetch(`/api/donor-registrations/sperm/${encodeURIComponent(regId)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hospitalDealType: paymentForm.donorCategory,
          donorDeal: updatedDonorDeal,
          clinicDeal: {
            donorCategory: paymentForm.donorCategory,
            hospitalDealPrice: paymentForm.donorCategory === "profile" ? 25000 : 15000,
            currency: "INR",
            paymentStatus: "PENDING",
          },
          isDonorPaid: isPaid,
          paidAt: resolvedPaidDate,
          paidBy: resolvedPaidBy,
          paymentReference: paymentForm.paymentReference || "",
          status: autoStatus,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(
          isPaid
            ? "Donor payment marked as PAID and compensation details saved!"
            : "Donor compensation & payment details updated successfully!"
        );
        setIsPaymentModalOpen(false);
        const updated = {
          ...paymentReg,
          ...(data.registration || {}),
          status: autoStatus,
          isDonorPaid: isPaid,
          paidAt: resolvedPaidDate,
          paidBy: resolvedPaidBy,
          paymentReference: paymentForm.paymentReference || "",
          donorDeal: updatedDonorDeal,
          hospitalDealType: paymentForm.donorCategory,
        };

        setRegistrations((prev) =>
          prev.map((r) =>
            r.registrationId === regId || r._id === regId ? { ...r, ...updated } : r
          )
        );
        if (selectedReg && (selectedReg.registrationId === regId || selectedReg._id === regId)) {
          setSelectedReg((prev: any) => ({ ...prev, ...updated }));
        }
        setPaymentReg(null);
        loadRegistrations();
      } else {
        toast.error(data.error || "Failed to update donor payment details.");
      }
    } catch {
      toast.error("Error saving donor payment.");
    } finally {
      setSavingPayment(false);
    }
  };

  const handleOpenForm13Modal = (reg: any) => {
    setForm13Reg(reg);
    setIsForm13ModalOpen(true);
  };

  const handlePrintForm13 = (reg: any) => {
    const info = getForm13Info(reg);
    if (!info.url) {
      toast.error("Form 13 has not been uploaded for this donor yet.");
      return;
    }
    openInAppViewer(
      `Form 13 Statutory Consent PDF - ${reg.personalInfo?.fullName || reg.registrationId}`,
      info.url,
      info.name || "Form-13.pdf",
      reg
    );

    fetch("/api/audit-logs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "Form 13 Printed",
        entityType: "SpermDonorRegistration",
        entityId: reg._id,
        details: `Form 13 PDF opened in viewer for ${reg.personalInfo?.fullName || reg.registrationId}`,
      }),
    }).catch(() => {});
  };

  const handleUploadForm13 = async (file: File) => {
    if (!form13Reg) return;
    if (!file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf") {
      toast.error("Only PDF files are accepted for Form 13.");
      return;
    }

    setUploadingForm13(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "form13");

      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      const fileUrl = data.url || data.media?.url;

      if (data.success && fileUrl) {
        const form13Data = {
          name: file.name,
          url: fileUrl,
          fileId: data.fileId || data.media?.fileId || "",
          uploadedAt: new Date().toISOString(),
        };

        const updatedSim = {
          ...form13Reg,
          documents: { ...(form13Reg.documents || {}), form13: form13Data },
          form13: form13Data,
        };
        const autoStatus = computeSpermDonorManagementStatus(updatedSim).status;

        const patchRes = await patchAdminRegistrationFieldsAction(form13Reg.registrationId, {
          "documents.form13": form13Data,
          form13: form13Data,
          status: autoStatus,
        });

        if (patchRes.success) {
          setRegistrations((prev) =>
            prev.map((r) =>
              r.registrationId === form13Reg.registrationId
                ? {
                    ...r,
                    documents: { ...(r.documents || {}), form13: form13Data },
                    form13: form13Data,
                    status: autoStatus,
                  }
                : r
            )
          );
          setForm13Reg((prev: any) =>
            prev
              ? {
                  ...prev,
                  documents: { ...(prev.documents || {}), form13: form13Data },
                  form13: form13Data,
                  status: autoStatus,
                }
              : null
          );
          if (selectedReg && selectedReg.registrationId === form13Reg.registrationId) {
            setSelectedReg((prev: any) =>
              prev
                ? {
                    ...prev,
                    documents: { ...(prev.documents || {}), form13: form13Data },
                    form13: form13Data,
                    status: autoStatus,
                  }
                : null
            );
          }

          toast.success(
            autoStatus === "FILE_COMPLETED"
              ? "Form 13 uploaded! Status automatically set to FILE COMPLETED."
              : "Form 13 uploaded successfully! Ready to print."
          );
        } else {
          toast.error(patchRes.error || "Failed to update record with Form 13.");
        }
      } else {
        toast.error(data.error || "Upload failed.");
      }
    } catch (e: any) {
      toast.error("Failed to upload Form 13: " + (e.message || "Upload error"));
    } finally {
      setUploadingForm13(false);
    }
  };

  const handleRemoveForm13 = async () => {
    if (!form13Reg) return;
    const confirmed = await confirmAction({
      title: "Remove Form 13",
      message: "Are you sure you want to remove Form 13? The registration will be marked incomplete.",
      confirmText: "Yes, Remove Form 13",
      variant: "destructive",
    });
    if (!confirmed) return;

    setUploadingForm13(true);
    try {
      const updatedSim = {
        ...form13Reg,
        documents: { ...(form13Reg.documents || {}), form13: null },
        form13: null,
      };
      const autoStatus = computeSpermDonorManagementStatus(updatedSim).status;

      const patchRes = await patchAdminRegistrationFieldsAction(form13Reg.registrationId, {
        "documents.form13": null,
        form13: null,
        status: autoStatus,
      });

      if (patchRes.success) {
        setRegistrations((prev) =>
          prev.map((r) =>
            r.registrationId === form13Reg.registrationId
              ? {
                  ...r,
                  documents: { ...(r.documents || {}), form13: null },
                  form13: null,
                  status: autoStatus,
                }
              : r
          )
        );
        setForm13Reg((prev: any) =>
          prev
            ? {
                ...prev,
                documents: { ...(prev.documents || {}), form13: null },
                form13: null,
                status: autoStatus,
              }
            : null
        );
        if (selectedReg && selectedReg.registrationId === form13Reg.registrationId) {
          setSelectedReg((prev: any) =>
            prev
              ? {
                  ...prev,
                  documents: { ...(prev.documents || {}), form13: null },
                  form13: null,
                  status: autoStatus,
                }
              : null
          );
        }
        toast.info(
          `Form 13 removed. Status automatically reverted to ${autoStatus.replace(/_/g, " ")}.`
        );
      } else {
        toast.error("Failed to remove Form 13.");
      }
    } catch {
      toast.error("Failed to remove Form 13.");
    } finally {
      setUploadingForm13(false);
    }
  };

  const handleOpenForm14Modal = (reg: any) => {
    setForm14Reg(reg);
    setIsForm14ModalOpen(true);
  };

  const handlePrintForm14 = (reg: any) => {
    const info = getForm14Info(reg);
    if (!info.url) {
      toast.error("Form 14 has not been uploaded for this donor yet.");
      return;
    }
    openInAppViewer(
      `Form 14 Statutory Certificate & Screening PDF - ${
        reg.personalInfo?.fullName || reg.registrationId
      }`,
      info.url,
      info.name || "Form-14.pdf",
      reg
    );

    fetch("/api/audit-logs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "Form 14 Printed",
        entityType: "SpermDonorRegistration",
        entityId: reg._id,
        details: `Form 14 PDF opened in viewer for ${reg.personalInfo?.fullName || reg.registrationId}`,
      }),
    }).catch(() => {});
  };

  const handleUploadForm14 = async (file: File) => {
    if (!form14Reg) return;
    if (!file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf") {
      toast.error("Only PDF files are accepted for Form 14.");
      return;
    }

    setUploadingForm14(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "form14");

      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      const fileUrl = data.url || data.media?.url;

      if (data.success && fileUrl) {
        const form14Data = {
          name: file.name,
          url: fileUrl,
          fileId: data.fileId || data.media?.fileId || "",
          uploadedAt: new Date().toISOString(),
        };

        const patchRes = await patchAdminRegistrationFieldsAction(form14Reg.registrationId, {
          "documents.form14": form14Data,
          form14: form14Data,
        });

        if (patchRes.success) {
          setRegistrations((prev) =>
            prev.map((r) =>
              r.registrationId === form14Reg.registrationId
                ? {
                    ...r,
                    documents: { ...(r.documents || {}), form14: form14Data },
                    form14: form14Data,
                  }
                : r
            )
          );
          setForm14Reg((prev: any) =>
            prev
              ? {
                  ...prev,
                  documents: { ...(prev.documents || {}), form14: form14Data },
                  form14: form14Data,
                }
              : null
          );
          if (selectedReg && selectedReg.registrationId === form14Reg.registrationId) {
            setSelectedReg((prev: any) =>
              prev
                ? {
                    ...prev,
                    documents: { ...(prev.documents || {}), form14: form14Data },
                    form14: form14Data,
                  }
                : null
            );
          }

          toast.success("Form 14 uploaded successfully! Ready to print.");
        } else {
          toast.error(patchRes.error || "Failed to update record with Form 14.");
        }
      } else {
        toast.error(data.error || "Upload failed.");
      }
    } catch (e: any) {
      toast.error("Failed to upload Form 14: " + (e.message || "Upload error"));
    } finally {
      setUploadingForm14(false);
    }
  };

  const handleRemoveForm14 = async () => {
    if (!form14Reg) return;
    const confirmed = await confirmAction({
      title: "Remove Form 14",
      message: "Are you sure you want to remove Form 14?",
      confirmText: "Yes, Remove Form 14",
      variant: "destructive",
    });
    if (!confirmed) return;

    setUploadingForm14(true);
    try {
      const patchRes = await patchAdminRegistrationFieldsAction(form14Reg.registrationId, {
        "documents.form14": null,
        form14: null,
      });

      if (patchRes.success) {
        setRegistrations((prev) =>
          prev.map((r) =>
            r.registrationId === form14Reg.registrationId
              ? {
                  ...r,
                  documents: { ...(r.documents || {}), form14: null },
                  form14: null,
                }
              : r
          )
        );
        setForm14Reg((prev: any) =>
          prev
            ? {
                ...prev,
                documents: { ...(prev.documents || {}), form14: null },
                form14: null,
              }
            : null
        );
        if (selectedReg && selectedReg.registrationId === form14Reg.registrationId) {
          setSelectedReg((prev: any) =>
            prev
              ? {
                  ...prev,
                  documents: { ...(prev.documents || {}), form14: null },
                  form14: null,
                }
              : null
          );
        }
        toast.info("Form 14 removed.");
      } else {
        toast.error("Failed to remove Form 14.");
      }
    } catch {
      toast.error("Failed to remove Form 14.");
    } finally {
      setUploadingForm14(false);
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(registrations.map((r) => r.registrationId));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectRow = (checked: boolean, id: string) => {
    if (checked) {
      setSelectedIds((prev) => [...prev, id]);
    } else {
      setSelectedIds((prev) => prev.filter((item) => item !== id));
    }
  };

  const handleBulkStatusChange = async (newStatus: string) => {
    if (selectedIds.length === 0) return;
    const confirmed = await confirmAction({
      title: "Update Status",
      message: `Are you sure you want to change status to "${newStatus}" for ${selectedIds.length} donors?`,
      confirmText: `Yes, Set to ${newStatus}`,
      variant: newStatus === "CANCELLED" ? "destructive" : "default",
    });
    if (!confirmed) return;

    setActionLoading(true);
    try {
      let successCount = 0;
      for (const id of selectedIds) {
        const res = await updateAdminRegistrationStatusAction({
          registrationId: id,
          status: newStatus,
          adminNotes: `Bulk status update to ${newStatus}`,
        });
        if (res.success) successCount++;
      }
      toast.success(`Updated ${successCount} of ${selectedIds.length} donor records.`);
      setSelectedIds([]);
      loadRegistrations();
    } catch {
      toast.error("Bulk status update encountered errors.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleBulkAssign = async (
    hospitalId: string,
    branchInfo?: { branchName: string; branchId: string; doctorName?: string } | null
  ) => {
    if (selectedIds.length === 0 || !hospitalId) return;
    setActionLoading(true);
    try {
      let successCount = 0;
      for (const id of selectedIds) {
        const res = await updateAdminRegistrationStatusAction({
          registrationId: id,
          assignedHospitalId: hospitalId,
          assignedBranch: branchInfo?.branchName || "",
          assignedBranchId: branchInfo?.branchId || "",
          assignedDoctor: branchInfo?.doctorName || "",
          reason: "Bulk assignment via Sperm Donor Management dashboard",
        });
        if (res.success) successCount++;
      }
      toast.success(`Assigned ${successCount} of ${selectedIds.length} donors to clinic.`);
      setIsBulkAssignOpen(false);
      setSelectedIds([]);
      loadRegistrations();
    } catch {
      toast.error("Bulk clinic assignment encountered errors.");
    } finally {
      setActionLoading(false);
    }
  };

  const openAssignDoctorModal = (reg: any) => {
    setDoctorAssignReg(reg);
    setSelectedDoctorName(
      reg.assignedDoctor ? `Dr. ${reg.assignedDoctor.replace(/^Dr\.?\s*/i, "")}` : ""
    );
    setCustomDoctorInput("");
    setDoctorModalBranchId(reg.assignedBranchId || reg.assignedBranch || "");
    setIsAssignDoctorOpen(true);
  };

  const handleAssignDoctor = async (
    docName: string,
    branchInfo?: { branchName: string; branchId: string }
  ) => {
    if (!doctorAssignReg) return;
    const finalDoc = docName.trim();
    setActionLoading(true);
    try {
      const payload: any = {
        registrationId: doctorAssignReg.registrationId,
        assignedDoctor: finalDoc,
        reason: "Doctor assignment via Sperm Donor Management dashboard",
      };
      if (branchInfo?.branchName) {
        payload.assignedBranch = branchInfo.branchName;
        payload.assignedBranchId = branchInfo.branchId;
      }
      const data = await updateAdminRegistrationStatusAction(payload);
      if (data.success) {
        toast.success(
          finalDoc
            ? `Doctor updated to Dr. ${finalDoc.replace(/^Dr\.?\s*/i, "")}`
            : "Doctor unassigned."
        );
        setIsAssignDoctorOpen(false);
        setRegistrations((prev) =>
          prev.map((r) =>
            r.registrationId === doctorAssignReg.registrationId
              ? {
                  ...r,
                  assignedDoctor: finalDoc,
                  ...(branchInfo?.branchName
                    ? { assignedBranch: branchInfo.branchName, assignedBranchId: branchInfo.branchId }
                    : {}),
                }
              : r
          )
        );
        if (selectedReg && selectedReg.registrationId === doctorAssignReg.registrationId) {
          setSelectedReg((prev: any) =>
            prev
              ? {
                  ...prev,
                  assignedDoctor: finalDoc,
                  ...(branchInfo?.branchName
                    ? { assignedBranch: branchInfo.branchName, assignedBranchId: branchInfo.branchId }
                    : {}),
                }
              : null
          );
        }
        setDoctorAssignReg(null);
        await loadRegistrations();
      } else {
        toast.error(data.error || "Failed to update doctor assignment.");
      }
    } catch {
      toast.error("Network error during doctor update.");
    } finally {
      setActionLoading(false);
    }
  };

  const openBulkAssignDoctorModal = () => {
    setBulkDoctorName("");
    setBulkCustomDoctorInput("");
    const selectedRegs = registrations.filter((r) => selectedIds.includes(r.registrationId));
    const firstHospId =
      selectedRegs[0]?.assignedHospital?._id || selectedRegs[0]?.assignedHospitalId;
    const allSameHosp =
      selectedRegs.length > 0 &&
      selectedRegs.every(
        (r) => (r.assignedHospital?._id || r.assignedHospitalId) === firstHospId
      );
    if (allSameHosp && firstHospId) {
      setBulkDoctorHospitalId(firstHospId);
      const firstBranchId =
        selectedRegs[0]?.assignedBranchId || selectedRegs[0]?.assignedBranch;
      const allSameBranch = selectedRegs.every(
        (r) => (r.assignedBranchId || r.assignedBranch) === firstBranchId
      );
      setBulkDoctorBranchId(allSameBranch && firstBranchId ? firstBranchId : "");
    } else {
      setBulkDoctorHospitalId("");
      setBulkDoctorBranchId("");
    }
    setIsBulkAssignDoctorOpen(true);
  };

  const handleBulkAssignDoctor = async (docName: string) => {
    const finalDoc = docName.trim();
    if (selectedIds.length === 0 || !finalDoc) return;
    setActionLoading(true);
    let successCount = 0;
    try {
      for (const regId of selectedIds) {
        const data = await updateAdminRegistrationStatusAction({
          registrationId: regId,
          assignedDoctor: finalDoc,
          reason: "Bulk doctor assignment via Sperm Donor Management dashboard",
        });
        if (data.success) successCount++;
      }
      toast.success(
        `Assigned Dr. ${finalDoc.replace(/^Dr\.?\s*/i, "")} to ${successCount} registrations.`
      );
      setIsBulkAssignDoctorOpen(false);
      setSelectedIds([]);
      setBulkDoctorName("");
      setBulkCustomDoctorInput("");
      await loadRegistrations();
    } catch {
      toast.error("Network error during bulk doctor assignment.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleSingleStatusChange = async (regId: string, newStatus: string) => {
    setActionLoading(true);
    try {
      const res = await updateAdminRegistrationStatusAction({
        registrationId: regId,
        status: newStatus,
        adminNotes: `Status changed to ${newStatus}`,
      });
      if (res.success) {
        toast.success(`Status updated to ${newStatus}`);
        loadRegistrations();
        if (selectedReg && selectedReg.registrationId === regId) {
          setSelectedReg((prev: any) => ({ ...prev, status: newStatus }));
        }
      } else {
        toast.error(res.error || "Failed to update status.");
      }
    } catch {
      toast.error("Error updating status.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleBulkExportCSV = () => {
    if (selectedIds.length === 0) return;
    const selectedRegs = registrations.filter((r) => selectedIds.includes(r.registrationId));
    const headers = [
      "Donor ID",
      "Registration ID",
      "Full Name",
      "Age",
      "Blood Group",
      "Hospital",
      "Status",
      "Payout Status",
      "Form 13",
      "Form 14",
      "Sample Collection Date",
      "Phone",
      "Email",
    ];
    const rows = selectedRegs.map((r) => {
      const deal = getSpermDonorDealInfo(r);
      const f13 = getForm13Info(r);
      const f14 = getForm14Info(r);
      return [
        r.donorId || "",
        r.registrationId,
        r.personalInfo?.fullName || "",
        r.personalInfo?.age || "",
        r.personalInfo?.bloodGroup || "",
        r.assignedHospital?.name || "Unassigned",
        r.status,
        deal.isPaid ? "PAID" : "NOT PAID",
        f13.isUploaded ? "UPLOADED" : "MISSING",
        f14.isUploaded ? "UPLOADED" : "MISSING",
        r.pickupDate || "",
        r.contactInfo?.mobileNumber || "",
        r.contactInfo?.emailAddress || "",
      ];
    });

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((row) => row.map((val) => `"${val}"`).join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `sperm_donors_export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`Exported ${selectedRegs.length} sperm donor records to CSV.`);
  };

  const handleBulkPrint = () => {
    if (selectedIds.length === 0) return;
    selectedIds.forEach((id) => {
      window.open(`/admin/manage-registrations/${id}/print?withHeader=true`, "_blank");
    });
    toast.info(`Opening printable dossiers for ${selectedIds.length} donors in new tabs...`);
  };

  const handleOpenEdit = (reg: any) => {
    setSelectedReg(reg);
    setEditTab("details");
    setEditForm({
      fullName: reg.personalInfo?.fullName || "",
      fatherName: reg.personalInfo?.fatherName || "",
      motherName: reg.personalInfo?.motherName || "",
      bloodGroup: reg.personalInfo?.bloodGroup || "",
      phone: reg.contactInfo?.mobileNumber || "",
      email: reg.contactInfo?.emailAddress || "",
      currentAddress: reg.contactInfo?.currentAddress || "",
      status: reg.status || "APPROVED",
      donorId: reg.donorId || "",
      documents: reg.documents || {},
      labReports: reg.labReports || {},
    });
    setIsEditOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReg) return;
    setActionLoading(true);
    try {
      const updates = {
        "personalInfo.fullName": editForm.fullName,
        "personalInfo.fatherName": editForm.fatherName,
        "personalInfo.motherName": editForm.motherName,
        "personalInfo.bloodGroup": editForm.bloodGroup,
        "contactInfo.mobileNumber": editForm.phone,
        "contactInfo.emailAddress": editForm.email,
        "contactInfo.currentAddress": editForm.currentAddress,
        status: editForm.status,
        documents: editForm.documents,
        labReports: editForm.labReports,
      };

      const res = await patchAdminRegistrationFieldsAction(selectedReg.registrationId, updates);
      if (res.success) {
        toast.success("Profile updated successfully!");
        setIsEditOpen(false);
        loadRegistrations();
      } else {
        toast.error(res.error || "Failed to update profile.");
      }
    } catch {
      toast.error("Error saving profile edits.");
    } finally {
      setActionLoading(false);
    }
  };

  const resetAllFilters = () => {
    setSearch("");
    setHospitalFilter("");
    setBranchFilter("");
    setStatusFilter("");
    setActiveTab("all");
    setFromDateFilter("");
    setToDateFilter("");
  };

  const selectedHospitalObj = hospitals.find((h) => h._id === hospitalFilter);
  const availableBranches = selectedHospitalObj
    ? selectedHospitalObj.branches || []
    : hospitals.flatMap((h) =>
        (h.branches || []).map((b: any) => ({ ...b, hospitalName: h.name }))
      );

  return {
    registrations,
    setRegistrations,
    hospitals,
    loading,
    actionLoading,
    search,
    setSearch,
    hospitalFilter,
    setHospitalFilter,
    branchFilter,
    setBranchFilter,
    statusFilter,
    setStatusFilter,
    fromDateFilter,
    setFromDateFilter,
    toDateFilter,
    setToDateFilter,
    activeTab,
    setActiveTab,
    statusCounts,
    tableDensity,
    setTableDensity,
    visibleColumns,
    setVisibleColumns,
    selectedIds,
    setSelectedIds,
    currentPage,
    setCurrentPage,
    totalPages,
    totalCount,
    itemsPerPage,
    setItemsPerPage,
    selectedReg,
    setSelectedReg,
    isDetailOpen,
    setIsDetailOpen,
    detailTab,
    setDetailTab,
    auditLogs,
    auditsLoading,
    isAssignDoctorOpen,
    setIsAssignDoctorOpen,
    doctorAssignReg,
    selectedDoctorName,
    setSelectedDoctorName,
    customDoctorInput,
    setCustomDoctorInput,
    doctorModalBranchId,
    setDoctorModalBranchId,
    isBulkAssignDoctorOpen,
    setIsBulkAssignDoctorOpen,
    bulkDoctorName,
    setBulkDoctorName,
    bulkCustomDoctorInput,
    setBulkCustomDoctorInput,
    bulkDoctorHospitalId,
    setBulkDoctorHospitalId,
    bulkDoctorBranchId,
    setBulkDoctorBranchId,
    isPickupModalOpen,
    setIsPickupModalOpen,
    pickupReg,
    pickupDateValue,
    setPickupDateValue,
    recruitmentDateValue,
    setRecruitmentDateValue,
    supplyDateValue,
    setSupplyDateValue,
    savingPickupDate,
    isPaymentModalOpen,
    setIsPaymentModalOpen,
    paymentReg,
    paymentForm,
    setPaymentForm,
    savingPayment,
    isForm13ModalOpen,
    setIsForm13ModalOpen,
    form13Reg,
    uploadingForm13,
    isForm14ModalOpen,
    setIsForm14ModalOpen,
    form14Reg,
    uploadingForm14,
    isEditOpen,
    setIsEditOpen,
    editForm,
    setEditForm,
    editTab,
    setEditTab,
    isPrintOpen,
    setIsPrintOpen,
    isHistoryOpen,
    setIsHistoryOpen,
    historyTargetName,
    setHistoryTargetName,
    isBulkAssignOpen,
    setIsBulkAssignOpen,
    bulkSelectedHospitalId,
    setBulkSelectedHospitalId,
    bulkSelectedBranch,
    setBulkSelectedBranch,
    viewerDoc,
    setViewerDoc,
    selectedHospitalObj,
    availableBranches,
    handleTabChange,
    openInAppViewer,
    loadRegistrations,
    loadAudits,
    handleOpenPickupModal,
    handleSavePickupDate,
    handleOpenPaymentModal,
    handleSavePayment,
    handleOpenForm13Modal,
    handlePrintForm13,
    handleUploadForm13,
    handleRemoveForm13,
    handleOpenForm14Modal,
    handlePrintForm14,
    handleUploadForm14,
    handleRemoveForm14,
    handleSelectAll,
    handleSelectRow,
    handleBulkStatusChange,
    handleBulkAssign,
    openAssignDoctorModal,
    handleAssignDoctor,
    openBulkAssignDoctorModal,
    handleBulkAssignDoctor,
    handleSingleStatusChange,
    handleBulkExportCSV,
    handleBulkPrint,
    handleOpenEdit,
    handleEditSubmit,
    resetAllFilters,
  };
}
