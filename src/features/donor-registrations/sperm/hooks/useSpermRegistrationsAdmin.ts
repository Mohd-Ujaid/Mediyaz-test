"use client";

import { useState, useCallback, useEffect } from "react";
import { toast } from "sonner";
import {
  SpermRegTab,
  SpermRegStats,
  SpermDealFormState,
  SpermLabFormState,
  SemenCryoFormState,
  INITIAL_SPERM_STATS,
  INITIAL_SPERM_DEAL_FORM,
  INITIAL_LAB_FORM,
  createInitialSemenForm,
} from "../constants";
import { formatDateForInput, getSpermWorkflowStatus } from "../utils";

export function useSpermRegistrationsAdmin() {
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [bloodGroupFilter, setBloodGroupFilter] = useState("");
  const [activeTab, setActiveTab] = useState<SpermRegTab>("all");

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(25);

  const [selectedReg, setSelectedReg] = useState<any | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [adminNotes, setAdminNotes] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [previewMedia, setPreviewMedia] = useState<{
    url: string;
    title: string;
  } | null>(null);

  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [printTargetReg, setPrintTargetReg] = useState<any | null>(null);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [regToDelete, setRegToDelete] = useState<{
    id: string;
    name?: string;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editForm, setEditForm] = useState<any>({});
  const [editTab, setEditTab] = useState<
    "details" | "documents" | "labReports" | "affidavit"
  >("details");

  const [stats, setStats] = useState<SpermRegStats>(INITIAL_SPERM_STATS);
  const [hospitals, setHospitals] = useState<any[]>([]);

  const [isDealModalOpen, setIsDealModalOpen] = useState(false);
  const [dealForm, setDealForm] = useState<SpermDealFormState>(
    INITIAL_SPERM_DEAL_FORM
  );

  const [labForm, setLabForm] = useState<SpermLabFormState>(INITIAL_LAB_FORM);
  const [semenForm, setSemenForm] = useState<SemenCryoFormState>(
    createInitialSemenForm
  );

  useEffect(() => {
    if (selectedReg) {
      setLabForm({
        viralMarkersReport:
          selectedReg.labReports?.viralMarkersReport ||
          selectedReg.labReports?.viralMarkers ||
          null,
        bloodReport: selectedReg.labReports?.bloodReport || null,
        hivStatus: selectedReg.investigations?.hivStatus || "Non-Reactive",
        hbsagStatus:
          selectedReg.investigations?.hbsagStatus || "Non-Reactive",
        hepatitisCStatus:
          selectedReg.investigations?.hepatitisCStatus || "Non-Reactive",
        vdrl: selectedReg.investigations?.vdrl || "Non-Reactive",
      });

      setSemenForm({
        motility: selectedReg.semenAnalysisDetails?.motility || "70%-90%",
        eachVialContains:
          selectedReg.semenAnalysisDetails?.eachVialContains ||
          "55-60 million Sperm",
        volume: selectedReg.semenAnalysisDetails?.volume || "2.5 ml",
        totalVials: String(selectedReg.semenAnalysisDetails?.totalVials || "4"),
        morphology:
          selectedReg.semenAnalysisDetails?.morphology || ">4% normal forms",
        liquefactionTime:
          selectedReg.semenAnalysisDetails?.liquefactionTime || "25 mins",
        containerNo: selectedReg.storageDetails?.containerNo || "Tank 01",
        canisterNo: selectedReg.storageDetails?.canisterNo || "Canister 03",
        gobletNo:
          selectedReg.storageDetails?.gobletNo || "Cane B2 / Goblet 1",
        storageLocation:
          selectedReg.storageDetails?.storageLocation ||
          "ART Lab Cryo Room - Rack A",
        freezingDate:
          selectedReg.storageDetails?.freezingDate ||
          new Date().toISOString().split("T")[0],
        nitrogenLevelOk: selectedReg.storageDetails?.nitrogenLevelOk !== false,
      });
    }
  }, [selectedReg]);

  const fetchSpermRegistrations = useCallback(async () => {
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
        `/api/donor-registrations/sperm?${params.toString()}`,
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
        toast.error(data.error || "Failed to load sperm registrations");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load registrations");
    } finally {
      setLoading(false);
    }
  }, [currentPage, itemsPerPage, search, statusFilter, bloodGroupFilter, activeTab]);

  useEffect(() => {
    fetchSpermRegistrations();
  }, [fetchSpermRegistrations]);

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

  useEffect(() => {
    fetchHospitals();
  }, [fetchHospitals]);

  const handleTabChange = (newTab: SpermRegTab) => {
    setActiveTab(newTab);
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
    setSelectedReg(reg);
    const assignedId =
      typeof reg.assignedHospital === "object"
        ? reg.assignedHospital?._id || ""
        : reg.assignedHospital || "";

    const initialCategory: "registry" | "normal" | "profile" =
      reg.donorDeal?.donorCategory ||
      reg.clinicDeal?.donorCategory ||
      reg.hospitalDealType ||
      "normal";

    const matchedHosp = hospitals.find((h) => h._id === assignedId);
    const defaultClinicPrice =
      reg.clinicDeal?.hospitalDealPrice ||
      (matchedHosp
        ? initialCategory === "profile"
          ? matchedHosp.profiledonorDealPrice || matchedHosp.donorDealPrice || 25000
          : initialCategory === "registry"
            ? 12000
            : matchedHosp.donorDealPrice || 15000
        : 15000);

    const donorComp =
      reg.donorDeal?.compensationAmount &&
      Number(reg.donorDeal.compensationAmount) > 0
        ? Number(reg.donorDeal.compensationAmount)
        : 0;

    setDealForm({
      assignedHospitalId: assignedId,
      donorCategory: initialCategory,
      hospitalDealPrice: defaultClinicPrice,
      compensationAmount: donorComp,
      paymentTerms: reg.donorDeal?.paymentTerms || "Full upon sample delivery",
      paymentMethod: reg.donorDeal?.paymentMethod || "bank_transfer",
      paymentStatus: reg.donorDeal?.paymentStatus || "PENDING",
      advanceAmount: reg.donorDeal?.advanceAmount || 0,
      balanceAmount: reg.donorDeal?.balanceAmount || 0,
      paymentReference: reg.donorDeal?.paymentReference || "",
      notes: reg.donorDeal?.notes || reg.clinicDeal?.notes || "",
      adminNotes: reg.adminNotes || adminNotes || "",
      recruitmentDate: formatDateForInput(reg.recruitmentDate),
      supplyDate: formatDateForInput(reg.supplyDate || reg.pickupDate),
      targetStatus,
      assignedDoctor:
        reg.assignedDoctor || reg.assignedHospital?.doctorName || "",
    });
    setIsDealModalOpen(true);
  };

  const handleHospitalChange = (hospitalId: string) => {
    const matchedHosp = hospitals.find((h) => h._id === hospitalId);
    const newPrice = matchedHosp
      ? dealForm.donorCategory === "profile"
        ? matchedHosp.profiledonorDealPrice || 25000
        : dealForm.donorCategory === "registry"
          ? 12000
          : matchedHosp.donorDealPrice || 15000
      : 15000;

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
        ? matchedHosp.profiledonorDealPrice || 25000
        : category === "registry"
          ? 12000
          : matchedHosp.donorDealPrice || 15000
      : category === "profile"
        ? 25000
        : category === "registry"
          ? 12000
          : 15000;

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
      (!dealForm.compensationAmount || Number(dealForm.compensationAmount) <= 0)
    ) {
      toast.error(
        "Deal with donor (compensation amount) must be greater than ₹0 for normal/profile donors."
      );
      return;
    }

    setActionLoading(true);
    try {
      const regId = selectedReg.registrationId || selectedReg._id;
      const isRegTier = dealForm.donorCategory === "registry";

      const payload: any = {
        assignedHospital: dealForm.assignedHospitalId,
        assignedDoctor: dealForm.assignedDoctor || "",
        hospitalDealType: dealForm.donorCategory,
        recruitmentDate: dealForm.recruitmentDate || "",
        supplyDate: dealForm.supplyDate || "",
        pickupDate: dealForm.supplyDate || "",
        clinicDeal: {
          donorCategory: dealForm.donorCategory,
          hospitalDealPrice:
            Number(dealForm.hospitalDealPrice) ||
            (dealForm.donorCategory === "profile"
              ? 25000
              : dealForm.donorCategory === "registry"
                ? 12000
                : 15000),
          currency: "INR",
          notes: dealForm.notes,
        },
        donorDeal: {
          donorCategory: dealForm.donorCategory,
          compensationAmount: isRegTier
            ? 0
            : Number(dealForm.compensationAmount),
          paymentMethod:
            selectedReg.donorDeal?.paymentMethod ||
            dealForm.paymentMethod ||
            "bank_transfer",
          paymentTerms:
            selectedReg.donorDeal?.paymentTerms ||
            dealForm.paymentTerms ||
            "Full upon sample delivery",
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
        adminNotes: dealForm.adminNotes,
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
        `/api/donor-registrations/sperm/${encodeURIComponent(regId)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to update hospital & deal");
      }

      const isNowApproved =
        payload.status === "APPROVED" ||
        data.registration?.status === "APPROVED";
      toast.success(
        isNowApproved
          ? "Sperm donor approved and deal saved successfully!"
          : "Hospital assignment and financial deal saved!"
      );
      setIsDealModalOpen(false);
      fetchSpermRegistrations();
      if (selectedReg) {
        setSelectedReg((prev: any) => ({
          ...prev,
          ...(data.registration || {}),
          ...payload,
        }));
      }
    } catch (err: any) {
      console.error("Deal submission failed:", err);
      toast.error(err.message || "Failed to update hospital deal");
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateStatus = async (regId: string, newStatus: string) => {
    if (newStatus === "APPROVED") {
      const reg =
        registrations.find((r) => r.registrationId === regId) || selectedReg;
      const wf = getSpermWorkflowStatus(reg);

      if (!wf.step1Complete) {
        toast.error(
          "Cannot approve — Step 1 incomplete. Please verify identity documents first."
        );
        return;
      }

      if (!wf.step2Complete) {
        toast.error(
          "Cannot approve — Step 2 incomplete. Please upload viral marker and blood reports."
        );
        return;
      }

      if (!wf.step3Complete) {
        toast.error(
          "Cannot approve — Step 3 incomplete. Please issue Rule 10 certificate and enter semen analysis details."
        );
        return;
      }
    }

    setActionLoading(true);
    try {
      const res = await fetch(
        `/api/donor-registrations/sperm/${encodeURIComponent(regId)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: newStatus, adminNotes }),
        }
      );
      const data = await res.json();
      if (data.success) {
        toast.success(`Registration marked as ${newStatus}`);
        setIsDetailOpen(false);
        fetchSpermRegistrations();
      } else {
        toast.error(data.error || "Status update failed.");
        if (data.error && data.error.includes("hospital")) {
          const reg =
            registrations.find((r) => r.registrationId === regId) || selectedReg;
          handleOpenDealModal(reg, "APPROVED");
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
        notes: verify ? "Verified by Clinical Reviewer" : "",
        checklist: {
          photoMatched: verify,
          aadhaarMatched: verify,
          ageEligible: verify,
          signatureMatched: verify,
          identityConfirmed: verify,
        },
      };

      const res = await fetch(
        `/api/donor-registrations/sperm/${encodeURIComponent(regId)}`,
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
            ? "Identity Documents Verified! (Proceed to Step 2)"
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
      } else {
        toast.error(data.error || "Verification failed");
      }
    } catch {
      toast.error("Failed to update document verification");
    } finally {
      setActionLoading(false);
    }
  };

  const handleUploadViralMarkers = async (fileRef: any) => {
    if (!selectedReg) return;
    const regId = selectedReg.registrationId || selectedReg._id;
    setActionLoading(true);
    try {
      const res = await fetch(
        `/api/donor-registrations/sperm/${encodeURIComponent(regId)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            "labReports.viralMarkersReport": fileRef,
            "labReports.viralMarkers": fileRef,
          }),
        }
      );
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(
          fileRef
            ? "Viral markers report uploaded!"
            : "Viral markers report removed."
        );
        setLabForm((prev) => ({ ...prev, viralMarkersReport: fileRef }));
        setSelectedReg((prev: any) => ({
          ...prev,
          labReports: {
            ...(prev?.labReports || {}),
            viralMarkersReport: fileRef,
            viralMarkers: fileRef,
          },
        }));
      } else {
        toast.error(data.error || "Failed to update viral markers report");
      }
    } catch {
      toast.error("Error saving viral markers report");
    } finally {
      setActionLoading(false);
    }
  };

  const handleUploadBloodReport = async (fileRef: any) => {
    if (!selectedReg) return;
    const regId = selectedReg.registrationId || selectedReg._id;
    setActionLoading(true);
    try {
      const res = await fetch(
        `/api/donor-registrations/sperm/${encodeURIComponent(regId)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            "labReports.bloodReport": fileRef,
          }),
        }
      );
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(
          fileRef ? "Blood test report uploaded!" : "Blood test report removed."
        );
        setLabForm((prev) => ({ ...prev, bloodReport: fileRef }));
        setSelectedReg((prev: any) => ({
          ...prev,
          labReports: {
            ...(prev?.labReports || {}),
            bloodReport: fileRef,
          },
        }));
      } else {
        toast.error(data.error || "Failed to update blood report");
      }
    } catch {
      toast.error("Error saving blood report");
    } finally {
      setActionLoading(false);
    }
  };

  const handleSaveLabReports = async () => {
    if (!selectedReg) return;
    const regId = selectedReg.registrationId || selectedReg._id;
    setActionLoading(true);
    try {
      const nextStatus =
        selectedReg.status === "DOCUMENTS_VERIFIED" ||
        selectedReg.status === "SUBMITTED" ||
        selectedReg.status === "NEW"
          ? "UNDER_REVIEW"
          : selectedReg.status;

      const payload = {
        status: nextStatus,
        "labReports.viralMarkersReport": labForm.viralMarkersReport,
        "labReports.viralMarkers": labForm.viralMarkersReport,
        "labReports.bloodReport": labForm.bloodReport,
        "investigations.hivStatus": labForm.hivStatus,
        "investigations.hbsagStatus": labForm.hbsagStatus,
        "investigations.hepatitisCStatus": labForm.hepatitisCStatus,
        "investigations.vdrl": labForm.vdrl,
      };

      const res = await fetch(
        `/api/donor-registrations/sperm/${encodeURIComponent(regId)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(
          "Step 2 Complete: Viral Markers and Blood reports saved! Status updated to Under Review."
        );
        const updated = {
          ...selectedReg,
          ...(data.registration || {}),
          status: nextStatus,
          labReports: {
            ...(selectedReg.labReports || {}),
            viralMarkersReport: labForm.viralMarkersReport,
            bloodReport: labForm.bloodReport,
          },
          investigations: {
            ...(selectedReg.investigations || {}),
            hivStatus: labForm.hivStatus,
            hbsagStatus: labForm.hbsagStatus,
            hepatitisCStatus: labForm.hepatitisCStatus,
            vdrl: labForm.vdrl,
          },
        };
        setSelectedReg(updated);
        setRegistrations((prev) =>
          prev.map((r) =>
            r.registrationId === regId || r._id === regId
              ? { ...r, ...updated }
              : r
          )
        );
      } else {
        toast.error(data.error || "Failed to save lab reports");
      }
    } catch {
      toast.error("Error saving lab reports");
    } finally {
      setActionLoading(false);
    }
  };

  const handleIssueRule10Certificate = async () => {
    if (!selectedReg) return;
    const regId = selectedReg.registrationId || selectedReg._id;
    setActionLoading(true);
    try {
      const now = new Date();
      const payload = {
        certificateIssued: true,
        certificateIssuedAt: now,
        certificateIssuedBy: "Admin",
      };

      const res = await fetch(
        `/api/donor-registrations/sperm/${encodeURIComponent(regId)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success("Certificate in terms of Rule 10 issued successfully!");
        setSelectedReg((prev: any) => ({
          ...prev,
          certificateIssued: true,
          certificateIssuedAt: now,
          certificateIssuedBy: "Admin",
        }));
        setRegistrations((prev) =>
          prev.map((r) =>
            r.registrationId === regId || r._id === regId
              ? {
                  ...r,
                  certificateIssued: true,
                  certificateIssuedAt: now,
                  certificateIssuedBy: "Admin",
                }
              : r
          )
        );
      } else {
        toast.error(data.error || "Failed to issue certificate");
      }
    } catch {
      toast.error("Error issuing certificate");
    } finally {
      setActionLoading(false);
    }
  };

  const handleSaveSemenAndStorage = async () => {
    if (!selectedReg) return;
    const regId = selectedReg.registrationId || selectedReg._id;
    setActionLoading(true);
    try {
      const semenSummary = `${semenForm.motility} Motility • ${semenForm.eachVialContains} • Tank: ${semenForm.containerNo || "Cryo"}`;

      const payload = {
        semenAnalysisDetails: {
          volume: semenForm.volume,
          motility: semenForm.motility,
          eachVialContains: semenForm.eachVialContains,
          totalVials: semenForm.totalVials,
          morphology: semenForm.morphology,
          liquefactionTime: semenForm.liquefactionTime,
        },
        storageDetails: {
          containerNo: semenForm.containerNo,
          canisterNo: semenForm.canisterNo,
          gobletNo: semenForm.gobletNo,
          storageLocation: semenForm.storageLocation,
          freezingDate: semenForm.freezingDate,
          nitrogenLevelOk: semenForm.nitrogenLevelOk,
        },
        "donorInfo.semenAnalysis": semenSummary,
      };

      const res = await fetch(
        `/api/donor-registrations/sperm/${encodeURIComponent(regId)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(
          "Step 3 Complete: Semen analysis values and cryo storage details saved!"
        );
        const updated = {
          ...selectedReg,
          ...(data.registration || {}),
          semenAnalysisDetails: payload.semenAnalysisDetails,
          storageDetails: payload.storageDetails,
          donorInfo: {
            ...(selectedReg.donorInfo || {}),
            semenAnalysis: semenSummary,
          },
        };
        setSelectedReg(updated);
        setRegistrations((prev) =>
          prev.map((r) =>
            r.registrationId === regId || r._id === regId
              ? { ...r, ...updated }
              : r
          )
        );
      } else {
        toast.error(data.error || "Failed to save semen and storage details");
      }
    } catch {
      toast.error("Error saving semen details");
    } finally {
      setActionLoading(false);
    }
  };

  const handleApproveAndMoveToManagement = async () => {
    if (!selectedReg) return;
    const regId = selectedReg.registrationId || selectedReg._id;

    setActionLoading(true);
    try {
      const payload: any = {
        status: "APPROVED",
        reviewedBy: "Admin",
        reviewedAt: new Date(),
      };

      const res = await fetch(
        `/api/donor-registrations/sperm/${encodeURIComponent(regId)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(
          "🎉 Registration Approved! Officially moved to Sperm Donor Management."
        );
        const updated = {
          ...selectedReg,
          ...(data.registration || {}),
          status: "APPROVED",
          donorId: data.registration?.donorId || selectedReg.donorId,
        };
        setSelectedReg(updated);
        setRegistrations((prev) =>
          prev.map((r) =>
            r.registrationId === regId || r._id === regId
              ? { ...r, ...updated }
              : r
          )
        );
        fetchSpermRegistrations();
      } else {
        toast.error(data.error || "Failed to approve registration");
      }
    } catch {
      toast.error("Error approving registration into management");
    } finally {
      setActionLoading(false);
    }
  };

  const handleOpenEdit = (reg: any) => {
    setSelectedReg(reg);
    const existingInvestigations = reg.investigations || {};
    const existingMedical = reg.medicalInfo || {};

    setEditForm({
      personalInfo: {
        fullName: reg.personalInfo?.fullName || "",
        fatherName: reg.personalInfo?.fatherName || "",
        motherName: reg.personalInfo?.motherName || "",
        gender: "Male",
        dateOfBirth: formatDateForInput(reg.personalInfo?.dateOfBirth),
        age: reg.personalInfo?.age || "",
        bloodGroup: reg.personalInfo?.bloodGroup || "",
        maritalStatus: reg.personalInfo?.maritalStatus || "Single",
        education: reg.personalInfo?.education || "",
        occupation: reg.personalInfo?.occupation || "",
        height: reg.personalInfo?.height || "",
        weight: reg.personalInfo?.weight || "",
        eyeColor: reg.personalInfo?.eyeColor || "",
        hairColor: reg.personalInfo?.hairColor || "",
        complexion: reg.personalInfo?.complexion || "",
        aadhaarNumber: reg.personalInfo?.aadhaarNumber || "",
        panNumber: reg.personalInfo?.panNumber || "",
        religion: reg.personalInfo?.religion || "",
        monthlyIncome: reg.personalInfo?.monthlyIncome || "",
      },
      contactInfo: {
        mobileNumber: reg.contactInfo?.mobileNumber || "",
        alternateMobile: reg.contactInfo?.alternateMobile || "",
        emailAddress: reg.contactInfo?.emailAddress || "",
        currentAddress: reg.contactInfo?.currentAddress || "",
        permanentAddress: reg.contactInfo?.permanentAddress || "",
        city: reg.contactInfo?.city || "",
        district: reg.contactInfo?.district || "",
        state: reg.contactInfo?.state || "",
        pincode: reg.contactInfo?.pincode || "",
      },
      donorInfo: {
        semenAnalysis: reg.donorInfo?.semenAnalysis || "",
        previousDonationHistory: reg.donorInfo?.previousDonationHistory || "",
        numberOfDonations: reg.donorInfo?.numberOfDonations || "",
        lastDonationDate: formatDateForInput(reg.donorInfo?.lastDonationDate),
        abstinencePeriod: reg.donorInfo?.abstinencePeriod || "",
      },
      bankDetails: {
        accountHolderName: reg.bankDetails?.accountHolderName || "",
        bankName: reg.bankDetails?.bankName || "",
        branch: reg.bankDetails?.branch || "",
        ifscCode: reg.bankDetails?.ifscCode || "",
        accountNumber: reg.bankDetails?.accountNumber || "",
        upiId: reg.bankDetails?.upiId || "",
      },
      investigations: {
        hivStatus:
          existingInvestigations.hivStatus || existingMedical.hivStatus || "",
        hbsagStatus:
          existingInvestigations.hbsagStatus ||
          existingMedical.hbsagStatus ||
          "",
        hepatitisCStatus:
          existingInvestigations.hepatitisCStatus ||
          existingMedical.hepatitisCStatus ||
          "",
        vdrl: existingInvestigations.vdrl || existingMedical.vdrl || "",
      },
      documents: {
        passportPhoto: reg.documents?.passportPhoto || null,
        aadhaarFront: reg.documents?.aadhaarFront || null,
        aadhaarBack: reg.documents?.aadhaarBack || null,
        signature: reg.documents?.signature || null,
        otherDocument: reg.documents?.otherDocument || null,
        affidavit: reg.documents?.affidavit || reg.affidavit || null,
      },
      labReports: {
        viralMarkersReport: reg.labReports?.viralMarkersReport || null,
        bloodReport: reg.labReports?.bloodReport || null,
        semenAnalysisReport: reg.labReports?.semenAnalysisReport || null,
        insurance: reg.labReports?.insurance || null,
      },
      status: reg.status || "NEW",
      hospitalDealType: reg.hospitalDealType || "normal",
      adminNotes: reg.adminNotes || "",
    });
    setEditTab("details");
    setIsEditOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!selectedReg) return;
    setActionLoading(true);
    try {
      const regId = selectedReg.registrationId || selectedReg._id;
      const res = await fetch(
        `/api/donor-registrations/sperm/${encodeURIComponent(regId)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(editForm),
        }
      );
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to save registration edits");
      }

      toast.success("Sperm donor details updated successfully!");
      setIsEditOpen(false);
      fetchSpermRegistrations();
      if (selectedReg) {
        setSelectedReg((prev: any) => ({
          ...prev,
          ...(data.registration || {}),
          ...editForm,
        }));
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to update details");
    } finally {
      setActionLoading(false);
    }
  };

  const handleOpenDelete = (reg: any) => {
    setRegToDelete({
      id: reg.registrationId || reg._id,
      name: reg.personalInfo?.fullName || reg.registrationId,
    });
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!regToDelete) return;
    setIsDeleting(true);
    try {
      const res = await fetch(
        `/api/donor-registrations/sperm/${encodeURIComponent(regToDelete.id)}`,
        {
          method: "DELETE",
        }
      );
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to delete sperm registration");
      }

      toast.success(`Registration ${regToDelete.id} permanently deleted.`);
      setRegistrations((prev) =>
        prev.filter(
          (r) =>
            r.registrationId !== regToDelete.id && r._id !== regToDelete.id
        )
      );
      setDeleteModalOpen(false);
      setRegToDelete(null);
      if (
        selectedReg?.registrationId === regToDelete.id ||
        selectedReg?._id === regToDelete.id
      ) {
        setIsDetailOpen(false);
        setSelectedReg(null);
      }
      fetchSpermRegistrations();
    } catch (err: any) {
      toast.error(err.message || "Delete failed");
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
    handleOpenDealModal,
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
  };
}
