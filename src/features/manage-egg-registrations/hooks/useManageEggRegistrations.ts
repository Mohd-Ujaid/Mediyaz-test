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
import { computeEggDonorManagementStatus } from "@/features/donor-registration/utils/egg-donor-status";
import type { EggManagementTab, EggStatusCounts, EggVisibleColumns } from "../constants";
import {
  checkCanUploadForm13,
  formatDateForInput,
  getDonorDealInfo,
  getForm13Info,
  getForm14Info,
} from "../utils";

export function useManageEggRegistrations() {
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
  const [sortField, setSortField] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const [activeTab, setActiveTab] = useState<EggManagementTab>("APPROVED");
  const [statusCounts, setStatusCounts] = useState<EggStatusCounts>({
    all: 0,
    approved: 0,
    waitingForm13: 0,
    fileCompleted: 0,
    completed: 0,
    cancelled: 0,
    underReview: 0,
    suspended: 0,
    rejected: 0,
    other: 0,
  });

  const [tableDensity, setTableDensity] = useState<"compact" | "comfortable">("comfortable");
  const [visibleColumns, setVisibleColumns] = useState<EggVisibleColumns>({
    hospital: true,
    doctor: true,
    approvedBy: true,
    deal: true,
    payout: true,
    form13: true,
    pickup: true,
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

  const [isPickupModalOpen, setIsPickupModalOpen] = useState(false);
  const [pickupReg, setPickupReg] = useState<any | null>(null);
  const [pickupDateValue, setPickupDateValue] = useState("");
  const [pickupLocationValue, setPickupLocationValue] = useState("");
  const [savingPickupDate, setSavingPickupDate] = useState(false);

  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentReg, setPaymentReg] = useState<any | null>(null);
  const [paymentForm, setPaymentForm] = useState<{
    status: "PAID" | "PENDING";
    paidDate: string;
    paidBy: string;
    paymentReference: string;
  }>({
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

  const handleTabChange = (tab: EggManagementTab) => {
    setActiveTab(tab);
    setCurrentPage(1);
    setSelectedIds([]);
    if (tab === "all") {
      setStatusFilter("");
    } else if (tab === "other") {
      setStatusFilter("other");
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
        donorType: "egg",
        status: statusFilter || undefined,
        hospital: hospitalFilter || undefined,
        branch: branchFilter || undefined,
        startDate: fromDateFilter || undefined,
        endDate: toDateFilter || undefined,
      })) as any;

      if (data.success && data.registrations) {
        const eggOnly = (data.registrations || [])
          .filter((r: any) => {
            if (
              r.donorType === "sperm" ||
              r.registrationId?.startsWith("MED-SD") ||
              r.registrationId?.startsWith("SPM")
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
            const computed = computeEggDonorManagementStatus(r).status;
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

        setRegistrations(eggOnly);
        if (data.pagination) {
          setTotalPages(data.pagination.pages || 1);
          setTotalCount(data.pagination.total || eggOnly.length);
        } else {
          setTotalCount(eggOnly.length);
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
      const fetchSingleReg = async () => {
        try {
          const res = await fetch(`/api/donor-registration/${registrationIdParam}`);
          const data = await res.json();
          if (data.success && data.registration) {
            setSelectedReg(data.registration);
            setIsDetailOpen(true);
          }
        } catch (err) {
          console.error("Failed to load registration from query parameter:", err);
        }
      };
      fetchSingleReg();
    }
  }, [registrationIdParam]);

  useEffect(() => {
    if (selectedReg && detailTab === "audits") {
      loadAudits(selectedReg._id);
    }
  }, [selectedReg, detailTab]);

  useEffect(() => {
    setCurrentPage(1);
    setSelectedIds([]);
  }, [search, hospitalFilter, branchFilter, fromDateFilter, toDateFilter, statusFilter]);

  const handleOpenPickupModal = (reg: any) => {
    setPickupReg(reg);
    setPickupDateValue(formatDateForInput(reg.pickupDate));
    const hospName = typeof reg.assignedHospital === "object" ? reg.assignedHospital?.name : "";
    const hospCity = typeof reg.assignedHospital === "object" ? reg.assignedHospital?.city : "";
    const fallbackLoc = hospName ? (hospCity ? `${hospName}, ${hospCity}` : hospName) : "";
    setPickupLocationValue(reg.opuLocation || reg.pickupLocation || fallbackLoc || "");
    setIsPickupModalOpen(true);
  };

  const handleSavePickupDate = async () => {
    if (!pickupReg) return;
    setSavingPickupDate(true);
    try {
      const targetId = pickupReg.registrationId || pickupReg._id;
      const cleanPickup = (pickupDateValue || "").trim();
      const cleanLocation = (pickupLocationValue || "").trim();
      const updatedSim = {
        ...pickupReg,
        pickupDate: cleanPickup,
        pickupLocation: cleanLocation,
        opuLocation: cleanLocation,
      };
      const autoStatus = computeEggDonorManagementStatus(updatedSim).status;

      const patchRes = await patchAdminRegistrationFieldsAction(targetId, {
        pickupDate: cleanPickup,
        pickupLocation: cleanLocation,
        opuLocation: cleanLocation,
        status: autoStatus,
      });

      const statusRes = await updateAdminRegistrationStatusAction({
        registrationId: targetId,
        pickupDate: cleanPickup,
        pickupLocation: cleanLocation,
        opuLocation: cleanLocation,
        status: autoStatus,
      }).catch((e: any) => ({ success: false, error: e?.message }));

      if (patchRes.success || statusRes.success) {
        if (autoStatus === "WAITING_FORM13") {
          toast.success(
            "Oocyte pickup date & OPU location saved! Status automatically advanced to WAITING FORM 13."
          );
        } else if (autoStatus === "FILE_COMPLETED") {
          toast.success("Oocyte pickup date & OPU location saved! Status is FILE COMPLETED.");
        } else {
          toast.success("Oocyte pickup date & OPU location saved successfully!");
        }
        setIsPickupModalOpen(false);
        setPickupReg(null);

        setRegistrations((prev) =>
          prev.map((r) =>
            r.registrationId === targetId || r._id === targetId
              ? {
                  ...r,
                  pickupDate: cleanPickup,
                  pickupLocation: cleanLocation,
                  opuLocation: cleanLocation,
                  status: autoStatus,
                }
              : r
          )
        );
        if (
          selectedReg &&
          (selectedReg.registrationId === targetId || selectedReg._id === targetId)
        ) {
          setSelectedReg((prev: any) =>
            prev
              ? {
                  ...prev,
                  pickupDate: cleanPickup,
                  pickupLocation: cleanLocation,
                  opuLocation: cleanLocation,
                  status: autoStatus,
                }
              : null
          );
        }
        loadRegistrations();
      } else {
        toast.error(patchRes.error || (statusRes as any).error || "Failed to update pickup date.");
      }
    } catch (err: any) {
      toast.error(err?.message || "Error updating pickup date.");
    } finally {
      setSavingPickupDate(false);
    }
  };

  const handleOpenPaymentModal = (reg: any) => {
    setPaymentReg(reg);
    const deal = getDonorDealInfo(reg);
    const todayStr = new Date().toISOString().slice(0, 10);
    setPaymentForm({
      status: "PAID",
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
      const updatedSim = {
        ...paymentReg,
        isDonorPaid: paymentForm.status === "PAID",
        donorDeal: {
          ...(paymentReg.donorDeal || {}),
          paymentStatus: paymentForm.status,
        },
      };
      const autoStatus = computeEggDonorManagementStatus(updatedSim).status;

      const data = await updateAdminRegistrationStatusAction({
        registrationId: paymentReg.registrationId,
        paymentStatus: paymentForm.status,
        paidAt: paymentForm.status === "PAID" ? paymentForm.paidDate : null,
        paidBy: paymentForm.status === "PAID" ? paymentForm.paidBy : null,
        paymentReference: paymentForm.paymentReference,
        status: autoStatus,
      });

      if (data.success) {
        if (autoStatus === "WAITING_FORM13") {
          toast.success("Donor marked as PAID! Status automatically advanced to WAITING FORM 13.");
        } else if (autoStatus === "FILE_COMPLETED") {
          toast.success("Donor marked as PAID! Status is FILE COMPLETED.");
        } else {
          toast.success(
            paymentForm.status === "PAID"
              ? "Donor marked as PAID successfully!"
              : "Donor payment status updated to PENDING."
          );
        }
        setIsPaymentModalOpen(false);
        const targetId = paymentReg.registrationId;
        const newStatus = paymentForm.status;
        const newPaidAt = paymentForm.status === "PAID" ? paymentForm.paidDate : null;
        const newPaidBy = paymentForm.status === "PAID" ? paymentForm.paidBy : null;
        const newRef = paymentForm.paymentReference;

        setRegistrations((prev) =>
          prev.map((r) =>
            r.registrationId === targetId
              ? {
                  ...r,
                  status: autoStatus,
                  isDonorPaid: newStatus === "PAID",
                  paidAt: newPaidAt,
                  paidBy: newPaidBy,
                  donorDeal: {
                    ...(r.donorDeal || {}),
                    paymentStatus: newStatus,
                    paidAt: newPaidAt,
                    paidBy: newPaidBy,
                    paymentReference: newRef,
                  },
                }
              : r
          )
        );
        if (selectedReg && selectedReg.registrationId === targetId) {
          setSelectedReg((prev: any) =>
            prev
              ? {
                  ...prev,
                  status: autoStatus,
                  isDonorPaid: newStatus === "PAID",
                  paidAt: newPaidAt,
                  paidBy: newPaidBy,
                  donorDeal: {
                    ...(prev.donorDeal || {}),
                    paymentStatus: newStatus,
                    paidAt: newPaidAt,
                    paidBy: newPaidBy,
                    paymentReference: newRef,
                  },
                }
              : null
          );
        }
        setPaymentReg(null);
        loadRegistrations();
      } else {
        toast.error(data.error || "Failed to update payment status.");
      }
    } catch {
      toast.error("Error updating payment status.");
    } finally {
      setSavingPayment(false);
    }
  };

  const handleOpenForm13Modal = (reg: any) => {
    const info = getForm13Info(reg);
    if (!info.isUploaded) {
      const { canUpload, missing } = checkCanUploadForm13(reg);
      if (!canUpload) {
        toast.error(`Form 13 upload is locked. Upload/set first: ${missing.join(", ")}`);
        return;
      }
    }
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
        entityType: "DonorRegistration",
        entityId: reg._id,
        details: `Form 13 PDF opened in viewer for ${reg.personalInfo?.fullName || reg.registrationId}`,
      }),
    }).catch(() => {});
  };

  const handleUploadForm13 = async (file: File) => {
    if (!form13Reg) return;
    const isAlreadyUploaded = !!getForm13Info(form13Reg).isUploaded;
    if (!isAlreadyUploaded) {
      const { canUpload, missing } = checkCanUploadForm13(form13Reg);
      if (!canUpload) {
        toast.error(`Cannot upload Form 13. Please upload/set: ${missing.join(", ")}`);
        return;
      }
    }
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
        const autoStatus = computeEggDonorManagementStatus(updatedSim).status;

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
      const autoStatus = computeEggDonorManagementStatus(updatedSim).status;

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
    const info = getForm14Info(reg);
    if (!info.isUploaded) {
      const { canUpload, missing } = checkCanUploadForm13(reg);
      if (!canUpload) {
        toast.error(`Form 14 upload is locked. Upload/set first: ${missing.join(", ")}`);
        return;
      }
    }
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
        entityType: "DonorRegistration",
        entityId: reg._id,
        details: `Form 14 PDF opened in viewer for ${reg.personalInfo?.fullName || reg.registrationId}`,
      }),
    }).catch(() => {});
  };

  const handleUploadForm14 = async (file: File) => {
    if (!form14Reg) return;
    const isAlreadyUploaded = !!getForm14Info(form14Reg).isUploaded;
    if (!isAlreadyUploaded) {
      const { canUpload, missing } = checkCanUploadForm13(form14Reg);
      if (!canUpload) {
        toast.error(`Cannot upload Form 14. Please upload/set: ${missing.join(", ")}`);
        return;
      }
    }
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

  const handleManagementDocUpload = async (
    docKey: "viralMarkersReport" | "bloodReport" | "insurance" | "healthInsurance",
    fileRef: any
  ) => {
    const url = fileRef?.url;
    if (!selectedReg || !url) return;
    setActionLoading(true);
    try {
      const fileName =
        fileRef?.fileName || fileRef?.name || url.split("/").pop() || `${docKey}.pdf`;
      const docData = {
        url,
        fileId: fileRef?.fileId,
        fileName,
        uploadedAt: new Date(),
        verified: true,
      };

      const fieldPath = `labReports.${docKey}`;
      const updates: any = { [fieldPath]: docData };
      if (docKey === "viralMarkersReport") {
        updates["labReports.viralMarkers"] = [docData];
      }

      const updatedSim = {
        ...selectedReg,
        labReports: {
          ...(selectedReg.labReports || {}),
          ...(docKey === "viralMarkersReport"
            ? { viralMarkersReport: docData, viralMarkers: [docData] }
            : { [docKey]: docData }),
        },
      };
      const autoStatus = computeEggDonorManagementStatus(updatedSim).status;
      updates.status = autoStatus;

      const res = await fetch(`/api/donor-registrations/egg/${selectedReg.registrationId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      if (data.success) {
        if (autoStatus === "WAITING_FORM13") {
          toast.success(
            "Document uploaded! All 4 tests complete. Status automatically advanced to WAITING FORM 13."
          );
        } else if (autoStatus === "FILE_COMPLETED") {
          toast.success("Document uploaded! Status automatically set to FILE COMPLETED.");
        } else {
          toast.success("Document uploaded successfully!");
        }
        setSelectedReg((prev: any) => {
          if (!prev) return prev;
          const updated = { ...prev, labReports: { ...(prev.labReports || {}) }, status: autoStatus };
          if (docKey === "viralMarkersReport") {
            updated.labReports.viralMarkersReport = docData;
            updated.labReports.viralMarkers = [docData];
          } else {
            updated.labReports[docKey] = docData;
          }
          return updated;
        });
        setRegistrations((prev: any[]) =>
          prev.map((r: any) => {
            if (r.registrationId !== selectedReg.registrationId) return r;
            const updated = { ...r, labReports: { ...(r.labReports || {}) }, status: autoStatus };
            if (docKey === "viralMarkersReport") {
              updated.labReports.viralMarkersReport = docData;
              updated.labReports.viralMarkers = [docData];
            } else {
              updated.labReports[docKey] = docData;
            }
            return updated;
          })
        );
      } else {
        toast.error(data.error || "Failed to update document.");
      }
    } catch {
      toast.error("Error uploading document.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleBulkAssign = async (
    hospitalId: string,
    branchInfo?: { branchName: string; branchId: string; doctorName?: string } | null
  ) => {
    if (selectedIds.length === 0) return;

    setActionLoading(true);
    let successCount = 0;
    try {
      for (const regId of selectedIds) {
        const reg = registrations.find((r) => r.registrationId === regId);
        if (!reg) continue;

        const data = await updateAdminRegistrationStatusAction({
          registrationId: reg.registrationId,
          assignedHospitalId: hospitalId,
          assignedBranch: branchInfo?.branchName || "",
          assignedBranchId: branchInfo?.branchId || "",
          assignedDoctor: branchInfo?.doctorName || "",
        });
        if (data.success) successCount++;
      }

      toast.success(`Bulk assignment complete! Mapped ${successCount} registrations.`);
      setIsBulkAssignOpen(false);
      setSelectedIds([]);
      setBulkSelectedHospitalId(null);
      setBulkSelectedBranch(null);
      loadRegistrations();
    } catch {
      toast.error("Network error during bulk assignment.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleBulkStatusChange = async (newStatus: string) => {
    if (selectedIds.length === 0) return;
    const confirmed = await confirmAction({
      title: "Update Status",
      message: `Are you sure you want to change the status of ${selectedIds.length} selected applications to ${newStatus}?`,
      confirmText: `Yes, Set to ${newStatus}`,
      variant: newStatus === "CANCELLED" ? "destructive" : "default",
    });
    if (!confirmed) return;

    setActionLoading(true);
    let successCount = 0;
    try {
      for (const regId of selectedIds) {
        const reg = registrations.find((r) => r.registrationId === regId);
        if (!reg) continue;

        const data = await updateAdminRegistrationStatusAction({
          registrationId: reg.registrationId,
          status: newStatus,
        });
        if (data.success) successCount++;
      }
      toast.success(`Status updated for ${successCount} registrations.`);
      setSelectedIds([]);
      loadRegistrations();
    } catch {
      toast.error("Failed to update status bulk.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleSingleStatusChange = async (registrationId: string, newStatus: string) => {
    setActionLoading(true);
    try {
      const data = await updateAdminRegistrationStatusAction({
        registrationId,
        status: newStatus,
      });
      if (data.success) {
        toast.success(`Status updated to ${newStatus.replace(/_/g, " ")}`);
        setRegistrations((prev) =>
          prev.map((r) =>
            r.registrationId === registrationId ? { ...r, status: newStatus } : r
          )
        );
        if (selectedReg && selectedReg.registrationId === registrationId) {
          setSelectedReg((prev: any) => (prev ? { ...prev, status: newStatus } : null));
        }
        loadRegistrations();
      } else {
        toast.error(data.error || "Failed to update status.");
      }
    } catch {
      toast.error("Network error during status update.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleBulkPrint = async () => {
    if (selectedIds.length === 0) return;
    toast.info(`Opening printable PDF tabs for ${selectedIds.length} registries...`);

    for (const regId of selectedIds) {
      const reg = registrations.find((r) => r.registrationId === regId);
      if (!reg) continue;

      await fetch("/api/audit-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "PDF Printed",
          entityType: "DonorRegistration",
          entityId: reg._id,
          details: `Bulk PDF file printed (Branded header: true)`,
        }),
      });

      window.open(
        `/admin/manage-registrations/${regId}/print?withHeader=true&attachments=stamp,certificate`,
        "_blank"
      );
    }
    setSelectedIds([]);
  };

  const exportSelectedCsv = () => {
    const activeList =
      selectedIds.length > 0
        ? registrations.filter((r) => selectedIds.includes(r.registrationId))
        : registrations;

    if (activeList.length === 0) {
      toast.error("No data matching selection to export.");
      return;
    }

    const headers = [
      "Donor ID",
      "Donor Type",
      "Full Name",
      "Age",
      "Gender",
      "Blood Group",
      "Contact Number",
      "Email",
      "Assigned Hospital",
      "Payout Status",
      "Form 13 Status",
      "Date Approved",
    ];
    const rows = activeList.map((reg: any) => [
      reg.donorId || "—",
      reg.donorType,
      reg.personalInfo?.fullName || "",
      reg.personalInfo?.age || "",
      reg.personalInfo?.gender || "",
      reg.personalInfo?.bloodGroup || "",
      reg.contactInfo?.mobileNumber || "",
      reg.contactInfo?.emailAddress || "",
      reg.assignedHospital ? reg.assignedHospital.name : "Unassigned",
      getDonorDealInfo(reg).isPaid ? "PAID" : "NOT PAID",
      getForm13Info(reg).isUploaded ? "UPLOADED" : "NOT UPLOADED",
      new Date(reg.createdAt).toLocaleDateString(),
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((r: any[]) => r.map((val: any) => `"${String(val).replace(/"/g, '""')}"`).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `registrations_export_${selectedIds.length > 0 ? "selected" : "filtered"}_${new Date()
        .toISOString()
        .slice(0, 10)}.csv`
    );
    link.click();

    fetch("/api/audit-logs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "Export Downloaded",
        entityType: "DonorRegistration",
        entityId: "Bulk",
        details: `Exported CSV table data (Rows count: ${activeList.length})`,
      }),
    });

    toast.success("Registrations CSV downloaded.");
    setSelectedIds([]);
  };

  const handleOpenEdit = (reg: any, initialTab: "details" | "documents" | "labReports" = "details") => {
    setEditTab(initialTab);
    setEditForm({
      registrationId: reg.registrationId,
      donorId: reg.donorId || "",
      status: reg.status || "APPROVED",
      fullName: reg.personalInfo?.fullName || "",
      fatherName: reg.personalInfo?.fatherName || "",
      motherName: reg.personalInfo?.motherName || "",
      email: reg.contactInfo?.emailAddress || "",
      phone: reg.contactInfo?.mobileNumber || "",
      bloodGroup: reg.personalInfo?.bloodGroup || "O+",
      maritalStatus: reg.personalInfo?.maritalStatus || "Single",
      education: reg.personalInfo?.education || "",
      occupation: reg.personalInfo?.occupation || "",
      currentAddress: reg.contactInfo?.currentAddress || "",
      permanentAddress: reg.contactInfo?.permanentAddress || "",
      city: reg.contactInfo?.city || "",
      state: reg.contactInfo?.state || "",
      pincode: reg.contactInfo?.pincode || "",
      documents: reg.documents || {},
      labReports: reg.labReports || {},
    });
    setIsEditOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const res = await fetch(`/api/donor-registration/${editForm.registrationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: editForm.status,
          personalInfo: {
            fullName: editForm.fullName,
            fatherName: editForm.fatherName,
            motherName: editForm.motherName,
            bloodGroup: editForm.bloodGroup,
            maritalStatus: editForm.maritalStatus,
            education: editForm.education,
            occupation: editForm.occupation,
          },
          contactInfo: {
            emailAddress: editForm.email,
            mobileNumber: editForm.phone,
            currentAddress: editForm.currentAddress,
            permanentAddress: editForm.permanentAddress,
            city: editForm.city,
            state: editForm.state,
            pincode: editForm.pincode,
          },
          documents: editForm.documents,
          labReports: editForm.labReports,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Donor details saved successfully.");
        setIsEditOpen(false);
        loadRegistrations();
      } else {
        toast.error(data.error || "Failed to save details.");
      }
    } catch {
      toast.error("Network error saving donor details.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(registrations.map((r) => r.registrationId));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectRow = (checked: boolean, regId: string) => {
    if (checked) {
      setSelectedIds([...selectedIds, regId]);
    } else {
      setSelectedIds(selectedIds.filter((id) => id !== regId));
    }
  };

  const resetAllFilters = () => {
    setSearch("");
    setHospitalFilter("");
    setBranchFilter("");
    setFromDateFilter("");
    setToDateFilter("");
    handleTabChange("all");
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
    sortField,
    setSortField,
    sortOrder,
    setSortOrder,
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
    isPickupModalOpen,
    setIsPickupModalOpen,
    pickupReg,
    pickupDateValue,
    setPickupDateValue,
    pickupLocationValue,
    setPickupLocationValue,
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
    handleManagementDocUpload,
    handleBulkAssign,
    handleBulkStatusChange,
    handleSingleStatusChange,
    handleBulkPrint,
    exportSelectedCsv,
    handleOpenEdit,
    handleEditSubmit,
    handleSelectAll,
    handleSelectRow,
    resetAllFilters,
  };
}
