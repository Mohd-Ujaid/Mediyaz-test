import { useEffect, useState } from "react";
import { useSession } from "@/lib/auth";
import { useRouter, usePathname } from "next/navigation";
import { toast } from "sonner";
import { formatDotDate } from "@/lib/invoice-utils";
import { EGG_SECTIONS, SPERM_SECTIONS } from "../constants";
import {
  buildAndDownloadDocumentZip,
  exportCompletedFilesExcel,
  getRegistrationDocuments,
} from "../utils";

interface UseCompletedFilesDirectoryParams {
  initialDonorType: "egg" | "sperm" | "all";
  pageTitle?: string;
  badgeLabel?: string;
}

export function useCompletedFilesDirectory({
  initialDonorType,
  pageTitle,
  badgeLabel,
}: UseCompletedFilesDirectoryParams) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = useSession();

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({
    totalCompletedFiles: 0,
    totalHospitalDeals: 0,
    totalHospitalReceived: 0,
    totalHospitalPending: 0,
    hospitalPaidCount: 0,
    hospitalPendingCount: 0,
    totalDonorDeals: 0,
    totalDonorPaid: 0,
    totalDonorPending: 0,
    donorPaidCount: 0,
    donorPendingCount: 0,
    scheduledPickupsCount: 0,
  });

  const [search, setSearch] = useState("");
  const [selectedHospitalId, setSelectedHospitalId] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("all_completed");
  const [donorPaymentFilter, setDonorPaymentFilter] = useState("ALL");
  const [hospitalPaymentFilter, setHospitalPaymentFilter] = useState("ALL");
  const [donorTypeFilter, setDonorTypeFilter] = useState<string>(initialDonorType);

  const [tableDensity, setTableDensity] = useState<"compact" | "comfortable">("comfortable");
  const [visibleColumns, setVisibleColumns] = useState({
    donorProfile: true,
    hospital: true,
    hospitalDeal: true,
    donorDeal: true,
    docStatus: true,
    scheduleDates: true,
  });

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(25);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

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

  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isDocModalOpen, setIsDocModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [invoiceModalReadOnly, setInvoiceModalReadOnly] = useState(false);
  const [selectedReg, setSelectedReg] = useState<any | null>(null);
  const [downloadingZipId, setDownloadingZipId] = useState<string | null>(null);

  const [printWithHeader, setPrintWithHeader] = useState(true);
  const [printSections, setPrintSections] = useState<string[]>([]);
  const [printAttachments, setPrintAttachments] = useState<string[]>([]);
  const [printExtraDocUrl, setPrintExtraDocUrl] = useState<string>("");

  const [paymentForm, setPaymentForm] = useState<any>({
    registrationId: "",
    hospitalDealPrice: 0,
    serviceCharge: 5000,
    totalAmount: 0,
    tdsPercentage: 2,
    tdsAmount: 0,
    hospitalPaymentStatus: "PENDING",
    isHospitalPaymentReceived: false,
    hospitalReceivedAmount: 0,
    hospitalReceivedAt: "",
    hospitalPaymentRef: "",
    hospitalNotes: "",
  });

  useEffect(() => {
    setDonorTypeFilter(initialDonorType);
  }, [initialDonorType]);

  useEffect(() => {
    async function fetchHospitals() {
      try {
        const res = await fetch("/api/hospitals?limit=200");
        const data = await res.json();
        if (data.success && data.hospitals) {
          setHospitals(data.hospitals);
        }
      } catch (err) {
        console.error("Failed to load hospitals:", err);
      }
    }
    fetchHospitals();
  }, []);

  async function loadCompletedFiles() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append("search", search);
      if (selectedHospitalId && selectedHospitalId !== "ALL") params.append("hospitalId", selectedHospitalId);
      if (statusFilter) params.append("status", statusFilter);
      if (donorPaymentFilter !== "ALL") params.append("donorPaymentStatus", donorPaymentFilter);
      if (hospitalPaymentFilter !== "ALL") params.append("hospitalPaymentStatus", hospitalPaymentFilter);
      if (donorTypeFilter) params.append("donorType", donorTypeFilter);
      params.append("page", currentPage.toString());
      params.append("limit", itemsPerPage.toString());

      const res = await fetch(`/api/hospitals/completed-files?${params.toString()}`);
      const data = await res.json();

      if (data.success) {
        setRegistrations(data.registrations || []);
        setTotalPages(data.totalPages || 1);
        setTotalCount(data.total || 0);
        if (data.stats) {
          setStats(data.stats);
        }
      } else {
        toast.error(data.error || "Failed to load completed files");
      }
    } catch (err: any) {
      console.error("Error loading completed files:", err);
      toast.error("Network error while loading completed files");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCompletedFiles();
  }, [
    currentPage,
    itemsPerPage,
    selectedHospitalId,
    statusFilter,
    donorPaymentFilter,
    hospitalPaymentFilter,
    donorTypeFilter,
  ]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    loadCompletedFiles();
  };

  const handleResetFilters = () => {
    setSearch("");
    setSelectedHospitalId("ALL");
    setStatusFilter("all_completed");
    setDonorPaymentFilter("ALL");
    setHospitalPaymentFilter("ALL");
    setDonorTypeFilter(initialDonorType);
    setCurrentPage(1);
  };

  const handlePrintRegistration = (reg: any, defaultWithHeader = true) => {
    if (!reg?.registrationId) return;
    setSelectedReg(reg);
    setPrintWithHeader(defaultWithHeader);
    setPrintSections([]);
    setPrintAttachments([]);
    setPrintExtraDocUrl("");
    setIsPrintModalOpen(true);
  };

  const handleTogglePrintSection = (key: string, donorType: string) => {
    const allSections = donorType === "sperm" ? SPERM_SECTIONS : EGG_SECTIONS;
    if (printSections.length === 0) {
      setPrintSections(allSections.map((s) => s.key).filter((k) => k !== key));
    } else if (printSections.includes(key)) {
      setPrintSections(printSections.filter((k) => k !== key));
    } else {
      const next = [...printSections, key];
      setPrintSections(next.length === allSections.length ? [] : next);
    }
  };

  const handleTogglePrintAttachment = (id: string) => {
    setPrintAttachments((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleExecutePrint = () => {
    if (!selectedReg?.registrationId) return;
    const attachmentsQuery = printAttachments.length > 0 ? `&attachments=${printAttachments.join(",")}` : "";
    const sectionsQuery = printSections.length > 0 ? `&sections=${printSections.join(",")}` : "";
    const extraDocQuery = printExtraDocUrl ? `&extraDocUrl=${encodeURIComponent(printExtraDocUrl)}` : "";

    const printUrl = `/admin/manage-registrations/${selectedReg.registrationId}/print?withHeader=${printWithHeader}${attachmentsQuery}${sectionsQuery}${extraDocQuery}`;
    window.open(printUrl, "_blank");
    setIsPrintModalOpen(false);
  };

  const handleQuickPrint = (reg: any, withHeader: boolean) => {
    if (!reg?.registrationId) return;
    const printUrl = `/admin/manage-registrations/${reg.registrationId}/print?withHeader=${withHeader}&attachments=stamp,certificate`;
    window.open(printUrl, "_blank");
  };

  const downloadSingleFile = async (url: string, filename: string) => {
    try {
      const downloadProxyUrl = `/api/view-file?url=${encodeURIComponent(url)}&filename=${encodeURIComponent(filename)}&download=1`;
      const link = document.createElement("a");
      link.href = downloadProxyUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success(`Downloaded ${filename}`);
    } catch (err) {
      console.error("Download failed:", err);
      toast.error("Failed to download file.");
    }
  };

  const handleDownloadAllDocuments = async (reg: any) => {
    if (!reg) return;
    setDownloadingZipId(reg.registrationId);
    toast.info(`Preparing document archive for ${reg.registrationId}...`);

    try {
      const fetchedCount = await buildAndDownloadDocumentZip(reg, donorTypeFilter);
      toast.success(`Downloaded all documents (${fetchedCount} files + Summary) for ${reg.registrationId}`);
    } catch (err: any) {
      console.error("Failed to generate zip archive:", err);
      toast.error("Failed to package documents into ZIP. Please try downloading individual files.");
    } finally {
      setDownloadingZipId(null);
    }
  };

  const handleOpenInvoiceModal = async (reg: any, readOnly = false) => {
    if (!readOnly && (reg.assignedHospital?.wantInvoice === false || reg.clinicDeal?.billingMode === "NO_INVOICE")) {
      toast.error("This clinic is configured as 'Without Invoice'. Tax invoices cannot be generated for this clinic.");
      return;
    }
    setSelectedReg(reg);
    setInvoiceModalReadOnly(readOnly);
    setIsInvoiceModalOpen(true);

    const isAlreadyGenerated = Boolean(
      reg.clinicDeal?.isInvoiceGenerated ||
      reg.isInvoiceGenerated ||
      (reg.clinicDeal?.invoiceNumber && String(reg.clinicDeal.invoiceNumber).trim() !== "") ||
      (reg.invoiceNumber && String(reg.invoiceNumber).trim() !== "")
    );

    if (!readOnly && !isAlreadyGenerated) {
      try {
        const isEgg = (reg.donorType || donorTypeFilter) !== "sperm";
        const hosp = typeof reg.assignedHospital === "object" ? reg.assignedHospital : null;
        const defaultServiceCharge = hosp?.serviceCharge || 5000;
        const defaultDealPrice = Number(
          reg.clinicDeal?.totalAmount ||
          reg.clinicDeal?.hospitalDealPrice ||
          (isEgg ? (hosp?.eggDonorDealPrice || 60000) : (hosp?.spermDonorDealPrice || 15000))
        );
        const donorReimbursement = Math.max(0, defaultDealPrice - defaultServiceCharge);
        const numOnly = reg.registrationId?.replace(/\D/g, "");
        const invNum = numOnly ? numOnly.slice(-3) || "54" : "54";
        const invDate = reg.pickupDate ? formatDotDate(reg.pickupDate) : formatDotDate(new Date());

        const res = await fetch("/api/hospitals/completed-files", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            registrationId: reg.registrationId,
            donorType: isEgg ? "egg" : "sperm",
            invoiceNumber: invNum,
            invoiceDate: invDate,
            pickupDate: invDate,
            opuLocation: reg.opuLocation || hosp?.shortName || hosp?.name || "Mediworld Fertility Centre",
            isInvoiceGenerated: true,
            clinicDeal: {
              isInvoiceGenerated: true,
              billingMode: "INVOICED",
              invoiceNumber: invNum,
              invoiceDate: invDate,
              hospitalDealPrice: defaultDealPrice,
              totalAmount: defaultDealPrice,
              serviceCharge: defaultServiceCharge,
              donorReimbursement,
              gstAmount: Math.round(defaultServiceCharge * 0.18),
              gst: {
                taxableValue: defaultServiceCharge,
                cgstRate: 9,
                cgstAmount: Math.round(defaultServiceCharge * 0.09),
                sgstRate: 9,
                sgstAmount: Math.round(defaultServiceCharge * 0.09),
                igstRate: 0,
                igstAmount: 0,
                totalGst: Math.round(defaultServiceCharge * 0.18),
                supplyType: "INTRA",
                placeOfSupply: "Delhi (07)",
                clinicGstin: hosp?.gstNumber || "07AANCM1124F1ZQ",
                gstDate: invDate,
              },
              tdsPercentage: 2,
              tdsAmount: Math.round(defaultDealPrice * 0.02),
              netReceivableAmount: Math.max(
                0,
                defaultDealPrice - Math.round(defaultDealPrice * 0.02) + Math.round(defaultServiceCharge * 0.18)
              ),
            },
            donorDeal: {
              compensationAmount: donorReimbursement,
            },
          }),
        });

        const resData = await res.json();
        if (resData.success && resData.registration) {
          setSelectedReg(resData.registration);
          toast.success(`Invoice #${invNum} generated! Record entered in Invoice Tracker & Ledger.`);
          loadCompletedFiles();
        } else {
          toast.error(resData.error || "Failed to generate invoice");
        }
      } catch (e) {
        console.warn("Auto-save invoice on generation:", e);
        toast.error("Error generating invoice");
      }
    }
  };

  const handleOpenPaymentModal = (reg: any) => {
    setSelectedReg(reg);
    const hosp = typeof reg.assignedHospital === "object" ? reg.assignedHospital : null;
    const isSperm = (reg.donorType || donorTypeFilter) === "sperm";
    const category = reg.clinicDeal?.donorCategory || reg.donorDeal?.donorCategory || "normal";
    const defaultHospPrice = hosp
      ? isSperm
        ? category === "profile"
          ? hosp.spermProfileDonorDealPrice || 25000
          : hosp.spermDonorDealPrice || 15000
        : category === "profile"
        ? hosp.eggProfileDonorDealPrice || hosp.profiledonorDealPrice || 85000
        : hosp.eggDonorDealPrice || hosp.donorDealPrice || 65000
      : isSperm
      ? (category === "profile" ? 25000 : 15000)
      : (category === "profile" ? 85000 : 65000);

    const totalAmount = Number(
      reg.clinicDeal?.totalAmount ||
      reg.clinicDeal?.hospitalDealPrice ||
      defaultHospPrice
    );
    const serviceCharge = Number(
      reg.clinicDeal?.serviceCharge !== undefined && reg.clinicDeal?.serviceCharge !== null
        ? reg.clinicDeal.serviceCharge
        : hosp?.serviceCharge || 5000
    );
    const donorReimbursement = Number(
      reg.clinicDeal?.donorReimbursement !== undefined && reg.clinicDeal?.donorReimbursement !== null
        ? reg.clinicDeal.donorReimbursement
        : Math.max(0, totalAmount - serviceCharge)
    );

    const isHospReceived = reg.clinicDeal?.isPaymentReceived || reg.clinicDeal?.paymentStatus === "RECEIVED";
    const tdsPct = Number(
      reg.clinicDeal?.tdsPercentage !== undefined && reg.clinicDeal?.tdsPercentage !== null
        ? reg.clinicDeal.tdsPercentage
        : hosp?.tdsPercentage !== undefined && hosp?.tdsPercentage !== null
        ? hosp.tdsPercentage
        : 2
    );
    const tdsAmt = Math.round(totalAmount * (tdsPct / 100));
    const gstAmt = Math.round(serviceCharge * 0.18);
    const netReceivable = Math.max(0, totalAmount - tdsAmt + gstAmt);
    const hospReceivedAmount = Number(
      reg.clinicDeal?.receivedAmount !== undefined && reg.clinicDeal?.receivedAmount !== null
        ? reg.clinicDeal.receivedAmount
        : isHospReceived
        ? netReceivable
        : 0
    );

    setPaymentForm({
      registrationId: reg.registrationId,
      hospitalDealPrice: totalAmount,
      serviceCharge: serviceCharge,
      donorReimbursement: donorReimbursement,
      totalAmount: totalAmount,
      tdsPercentage: tdsPct,
      tdsAmount: tdsAmt,
      hospitalPaymentStatus: isHospReceived ? "RECEIVED" : (reg.clinicDeal?.paymentStatus || "PENDING"),
      isHospitalPaymentReceived: isHospReceived,
      hospitalReceivedAmount: hospReceivedAmount,
      hospitalReceivedAt: reg.clinicDeal?.receivedAt
        ? new Date(reg.clinicDeal.receivedAt).toISOString().split("T")[0]
        : isHospReceived
        ? new Date().toISOString().split("T")[0]
        : "",
      hospitalPaymentRef: reg.clinicDeal?.paymentReference || "",
      hospitalNotes: reg.clinicDeal?.notes || "",
    });

    setIsPaymentModalOpen(true);
  };

  const handleSaveHospitalPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReg) return;

    setActionLoading(true);
    try {
      const isReceived = paymentForm.hospitalPaymentStatus === "RECEIVED";
      const totalAmount = Number(paymentForm.totalAmount || paymentForm.hospitalDealPrice) || 0;
      const serviceCharge = Number(paymentForm.serviceCharge) || 0;
      const donorReimb = Math.max(0, totalAmount - serviceCharge);
      const tdsPct = Math.max(0, Math.min(30, Number(paymentForm.tdsPercentage) || 0));
      const tdsAmt = Math.round(totalAmount * (tdsPct / 100));
      const gstAmt = Math.round(serviceCharge * 0.18);
      const netReceivable = Math.max(0, totalAmount - tdsAmt + gstAmt);

      const receivedAmt = isReceived
        ? (Number(paymentForm.hospitalReceivedAmount) > 0 ? Number(paymentForm.hospitalReceivedAmount) : netReceivable)
        : Number(paymentForm.hospitalReceivedAmount) || 0;

      const payload = {
        registrationId: selectedReg.registrationId,
        donorType: selectedReg.donorType || donorTypeFilter || "egg",
        clinicDeal: {
          hospitalDealPrice: totalAmount,
          serviceCharge: serviceCharge,
          donorReimbursement: donorReimb,
          totalAmount: totalAmount,
          tdsPercentage: tdsPct,
          tdsAmount: tdsAmt,
          gstAmount: gstAmt,
          netReceivableAmount: netReceivable,
          paymentStatus: paymentForm.hospitalPaymentStatus,
          isPaymentReceived: isReceived,
          receivedAmount: receivedAmt,
          receivedAt: paymentForm.hospitalReceivedAt ? new Date(paymentForm.hospitalReceivedAt) : null,
          paymentReference: paymentForm.hospitalPaymentRef || "",
          notes: paymentForm.hospitalNotes || "",
        },
        donorDeal: {
          compensationAmount: donorReimb,
        },
      };

      const res = await fetch("/api/hospitals/completed-files", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        toast.success("Hospital payment status updated successfully!");
        setIsPaymentModalOpen(false);
        loadCompletedFiles();
      } else {
        toast.error(data.error || "Failed to update hospital payment");
      }
    } catch (err: any) {
      console.error("Error saving hospital payment:", err);
      toast.error("Network error while saving payment status");
    } finally {
      setActionLoading(false);
    }
  };

  const handleExportExcel = async () => {
    if (!registrations || registrations.length === 0) {
      toast.error("No data available to export");
      return;
    }
    try {
      await exportCompletedFilesExcel(registrations, donorTypeFilter);
      toast.success("Excel report exported successfully!");
    } catch (err) {
      console.error("Excel export failed:", err);
      toast.error("Failed to export Excel report");
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard!`);
  };

  const getDocsForReg = (reg: any) => getRegistrationDocuments(reg, donorTypeFilter);

  const resolvedPageTitle =
    pageTitle ||
    (donorTypeFilter === "sperm"
      ? "Completed Sperm Donor Files"
      : donorTypeFilter === "egg"
      ? "Completed Egg Donor Files"
      : "Completed Files Directory");

  const resolvedBadgeLabel =
    badgeLabel ||
    (donorTypeFilter === "sperm"
      ? "Sperm Donor Files"
      : donorTypeFilter === "egg"
      ? "Egg Donor Files"
      : "Completed Files");

  const resolvedDonorDealLabel =
    donorTypeFilter === "sperm"
      ? "Donor Deal (Sperm Donor)"
      : donorTypeFilter === "egg"
      ? "Donor Deal (Egg Donor)"
      : "Donor Deal";

  return {
    router,
    pathname,
    session,
    loading,
    actionLoading,
    registrations,
    hospitals,
    stats,
    search,
    setSearch,
    selectedHospitalId,
    setSelectedHospitalId,
    statusFilter,
    setStatusFilter,
    donorPaymentFilter,
    setDonorPaymentFilter,
    hospitalPaymentFilter,
    setHospitalPaymentFilter,
    donorTypeFilter,
    setDonorTypeFilter,
    tableDensity,
    setTableDensity,
    visibleColumns,
    setVisibleColumns,
    currentPage,
    setCurrentPage,
    itemsPerPage,
    setItemsPerPage,
    totalPages,
    totalCount,
    viewerDoc,
    setViewerDoc,
    isPaymentModalOpen,
    setIsPaymentModalOpen,
    isDocModalOpen,
    setIsDocModalOpen,
    isDetailModalOpen,
    setIsDetailModalOpen,
    isPrintModalOpen,
    setIsPrintModalOpen,
    isInvoiceModalOpen,
    setIsInvoiceModalOpen,
    invoiceModalReadOnly,
    selectedReg,
    setSelectedReg,
    downloadingZipId,
    printWithHeader,
    setPrintWithHeader,
    printSections,
    setPrintSections,
    printAttachments,
    setPrintAttachments,
    printExtraDocUrl,
    setPrintExtraDocUrl,
    paymentForm,
    setPaymentForm,
    loadCompletedFiles,
    handleSearchSubmit,
    handleResetFilters,
    getRegistrationDocuments: getDocsForReg,
    handlePrintRegistration,
    handleTogglePrintSection,
    handleTogglePrintAttachment,
    handleExecutePrint,
    handleQuickPrint,
    downloadSingleFile,
    handleDownloadAllDocuments,
    handleOpenInvoiceModal,
    handleOpenPaymentModal,
    handleSaveHospitalPayment,
    handleExportExcel,
    copyToClipboard,
    resolvedPageTitle,
    resolvedBadgeLabel,
    resolvedDonorDealLabel,
  };
}
