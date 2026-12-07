import { useEffect, useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { downloadLedgerInvoicesZipOrSingle, exportLedgerToExcel } from "../utils";

export function useLedgerDirectory() {
  const [activeTab, setActiveTab] = useState<"clinic" | "donor">("clinic");
  const [loading, setLoading] = useState(true);
  const [pdfGenerating, setPdfGenerating] = useState(false);

  const [isPdfViewerOpen, setIsPdfViewerOpen] = useState(false);
  const [pdfViewerData, setPdfViewerData] = useState<{
    title: string;
    fileName: string;
    pdfUrl: string | null;
    pdfBlob: Blob | null;
  }>({
    title: "",
    fileName: "",
    pdfUrl: null,
    pdfBlob: null,
  });
  const [isPdfLoading, setIsPdfLoading] = useState(false);

  const [clinicEntries, setClinicEntries] = useState<any[]>([]);
  const [clinicTotals, setClinicTotals] = useState<any>({
    totalRecords: 0,
    totalDealPrice: 0,
    totalReceived: 0,
    totalPending: 0,
    collectionRate: 0,
  });
  const [clinicAccounts, setClinicAccounts] = useState<any[]>([]);

  const [donorEntries, setDonorEntries] = useState<any[]>([]);
  const [donorTotals, setDonorTotals] = useState<any>({
    totalDonors: 0,
    totalCompensation: 0,
    totalPaid: 0,
    totalPending: 0,
    settlementRate: 0,
  });

  const [search, setSearch] = useState("");
  const [selectedHospitalId, setSelectedHospitalId] = useState("ALL");
  const [selectedBranch, setSelectedBranch] = useState("ALL");
  const [selectedYear, setSelectedYear] = useState("ALL");
  const [selectedMonth, setSelectedMonth] = useState("ALL");
  const [availableYears, setAvailableYears] = useState<number[]>([2027, 2026, 2025, 2024]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [donorTypeFilter, setDonorTypeFilter] = useState("all");
  const [hospitalsList, setHospitalsList] = useState<any[]>([]);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isDownloadingZip, setIsDownloadingZip] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState<{ current: number; total: number } | null>(null);

  const [tableDensity, setTableDensity] = useState<"compact" | "comfortable">("comfortable");
  const [visibleClinicCols, setVisibleClinicCols] = useState({
    clinicName: true,
    location: true,
    opuLocation: true,
    opuDate: true,
    invoiceDate: true,
    invoiceNo: true,
    tdsGst: true,
    creditDate: true,
  });

  const [clinicPage, setClinicPage] = useState(1);
  const [clinicPageSize, setClinicPageSize] = useState(25);
  const [donorPage, setDonorPage] = useState(1);
  const [donorPageSize, setDonorPageSize] = useState(25);

  const totalClinicPages = Math.max(1, Math.ceil(clinicEntries.length / clinicPageSize));
  const paginatedClinicEntries = useMemo(() => {
    const start = (clinicPage - 1) * clinicPageSize;
    return clinicEntries.slice(start, start + clinicPageSize);
  }, [clinicEntries, clinicPage, clinicPageSize]);

  const totalDonorPages = Math.max(1, Math.ceil(donorEntries.length / donorPageSize));
  const paginatedDonorEntries = useMemo(() => {
    const start = (donorPage - 1) * donorPageSize;
    return donorEntries.slice(start, start + donorPageSize);
  }, [donorEntries, donorPage, donorPageSize]);

  const availableBranches = useMemo(() => {
    const branchesSet = new Set<string>();
    if (selectedHospitalId && selectedHospitalId !== "ALL") {
      const selectedHosp = hospitalsList.find((h: any) => h._id === selectedHospitalId);
      if (selectedHosp?.branches && Array.isArray(selectedHosp.branches)) {
        selectedHosp.branches.forEach((b: any) => {
          const name = typeof b === "string" ? b : b.branchName || b.name;
          if (name) branchesSet.add(name);
        });
      }
    } else {
      hospitalsList.forEach((h: any) => {
        if (h?.branches && Array.isArray(h.branches)) {
          h.branches.forEach((b: any) => {
            const name = typeof b === "string" ? b : b.branchName || b.name;
            if (name) branchesSet.add(name);
          });
        }
      });
    }

    clinicEntries.forEach((entry: any) => {
      if (entry.donorOpuLocation && entry.donorOpuLocation !== "-") branchesSet.add(entry.donorOpuLocation);
      if (entry.opuLocation && entry.opuLocation !== "-") branchesSet.add(entry.opuLocation);
    });

    return Array.from(branchesSet).filter(Boolean).sort();
  }, [selectedHospitalId, hospitalsList, clinicEntries]);

  async function loadLedgerData() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append("search", search);
      if (selectedHospitalId && selectedHospitalId !== "ALL") params.append("hospitalId", selectedHospitalId);
      if (selectedBranch && selectedBranch !== "ALL") params.append("branch", selectedBranch);
      if (selectedYear && selectedYear !== "ALL") params.append("year", selectedYear);
      if (selectedMonth && selectedMonth !== "ALL") params.append("month", selectedMonth);
      if (startDate) params.append("startDate", startDate);
      if (endDate) params.append("endDate", endDate);
      if (statusFilter && statusFilter !== "ALL") params.append("status", statusFilter);
      if (donorTypeFilter) params.append("donorType", donorTypeFilter);

      const res = await fetch(`/api/ledger?${params.toString()}`);
      const data = await res.json();

      if (data.success) {
        if (data.hospitals) setHospitalsList(data.hospitals);
        if (data.availableYears && data.availableYears.length > 0) setAvailableYears(data.availableYears);
        if (data.clinicLedger) {
          setClinicEntries(data.clinicLedger.entries || []);
          setClinicTotals(data.clinicLedger.totals || {});
          setClinicAccounts(data.clinicLedger.clinicAccounts || []);
        }
        if (data.donorLedger) {
          setDonorEntries(data.donorLedger.entries || []);
          setDonorTotals(data.donorLedger.totals || {});
        }
      } else {
        toast.error(data.error || "Failed to load ledger records");
      }
    } catch (err: any) {
      console.error("Error loading ledger:", err);
      toast.error("Network error while loading ledger data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setClinicPage(1);
    setDonorPage(1);
    loadLedgerData();
  }, [selectedHospitalId, selectedBranch, selectedYear, selectedMonth, startDate, endDate, statusFilter, donorTypeFilter]);

  useEffect(() => {
    setSelectedIds([]);
  }, [selectedHospitalId, selectedBranch, selectedYear, selectedMonth, startDate, endDate, statusFilter, donorTypeFilter]);

  const handleSelectAll = (checked: boolean) => {
    setSelectedIds(checked ? clinicEntries.map((i) => i._id || i.registrationId) : []);
  };

  const handleToggleRow = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const handleResetFilters = () => {
    setSelectedHospitalId("ALL");
    setSelectedBranch("ALL");
    setSelectedYear("ALL");
    setSelectedMonth("ALL");
    setStartDate("");
    setEndDate("");
    setStatusFilter("ALL");
    setDonorTypeFilter("all");
    setSearch("");
    setClinicPage(1);
    setDonorPage(1);
    setSelectedIds([]);
  };

  const hasActiveFilters = Boolean(
    selectedHospitalId !== "ALL" ||
      selectedBranch !== "ALL" ||
      selectedYear !== "ALL" ||
      selectedMonth !== "ALL" ||
      Boolean(startDate) ||
      Boolean(endDate) ||
      statusFilter !== "ALL" ||
      donorTypeFilter !== "all" ||
      search.trim() !== ""
  );

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    setClinicPage(1);
    setDonorPage(1);
    loadLedgerData();
  };

  const handleDownloadAllPdfs = async (targetEntries?: any[]) => {
    const listToDownload =
      targetEntries && targetEntries.length > 0
        ? targetEntries
        : selectedIds.length > 0
        ? clinicEntries.filter((e) => selectedIds.includes(e._id || e.registrationId))
        : clinicEntries;

    if (listToDownload.length === 0) {
      toast.error("No invoices matching the current ledger filter selection to download.");
      return;
    }

    setIsDownloadingZip(true);
    setDownloadProgress({ current: 0, total: listToDownload.length });

    try {
      const { count, fileName } = await downloadLedgerInvoicesZipOrSingle({
        listToDownload,
        clinicAccounts,
        selectedHospitalId,
        selectedBranch,
        selectedMonth,
        selectedYear,
        onProgress: (current, total) => setDownloadProgress({ current, total }),
      });
      if (count === 1) {
        toast.success(`Downloaded ${fileName}`);
      } else {
        toast.success(`Downloaded all ${count} invoice PDFs in ${fileName}!`);
      }
    } catch (err: any) {
      console.error("Bulk PDF download error:", err);
      toast.error(err.message || "Failed to download invoice PDFs");
    } finally {
      setIsDownloadingZip(false);
      setDownloadProgress(null);
    }
  };

  const buildLedgerPdfUrl = (type: "clinic" | "donor", isPreview: boolean = true) => {
    const params = new URLSearchParams();
    params.append("type", type);
    if (isPreview) params.append("preview", "true");
    if (selectedHospitalId && selectedHospitalId !== "ALL") params.append("hospitalId", selectedHospitalId);
    if (selectedBranch && selectedBranch !== "ALL") params.append("branch", selectedBranch);
    if (selectedYear && selectedYear !== "ALL") params.append("year", selectedYear);
    if (selectedMonth && selectedMonth !== "ALL") params.append("month", selectedMonth);
    if (startDate) params.append("startDate", startDate);
    if (endDate) params.append("endDate", endDate);
    if (statusFilter && statusFilter !== "ALL") params.append("status", statusFilter);
    if (donorTypeFilter) params.append("donorType", donorTypeFilter);
    if (search) params.append("search", search);
    return `/api/ledger/pdf?${params.toString()}`;
  };

  const handleViewPdf = async (type: "clinic" | "donor") => {
    const previewUrl = buildLedgerPdfUrl(type, true);
    const dateStr = new Date().toISOString().split("T")[0];
    const fileName = `Mediyaz_${type === "clinic" ? "Clinic" : "Donor"}_Ledger_${dateStr}.pdf`;
    const selectedHosp = clinicAccounts.find((c) => c.hospitalId === selectedHospitalId);
    const clinicName = selectedHosp?.hospitalName || "";
    const title =
      type === "clinic"
        ? clinicName
          ? `Mediyaz ART Bank Ledger - ${clinicName}`
          : "Mediyaz ART Bank Ledger"
        : "Mediyaz ART Bank Ledger - Donor Disbursements";

    setIsPdfLoading(true);
    setIsPdfViewerOpen(true);
    setPdfViewerData({ title, fileName, pdfUrl: previewUrl, pdfBlob: null });

    try {
      const res = await fetch(previewUrl);
      if (res.ok) {
        const blob = await res.blob();
        const objUrl = URL.createObjectURL(blob);
        setPdfViewerData({ title, fileName, pdfUrl: objUrl, pdfBlob: blob });
      }
    } catch (err) {
      console.warn("Direct blob fetch failed, falling back to direct URL", err);
    } finally {
      setIsPdfLoading(false);
    }
  };

  const handleDownloadPdf = (type: "clinic" | "donor") => {
    setPdfGenerating(true);
    const downloadUrl = buildLedgerPdfUrl(type, false);
    const dateStr = new Date().toISOString().split("T")[0];
    const fileName = `Mediyaz_${type === "clinic" ? "Clinic" : "Donor"}_Ledger_${dateStr}.pdf`;

    toast.info(`Downloading ${type === "clinic" ? "Clinic" : "Donor"} Ledger PDF statement...`);
    try {
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("PDF statement downloaded successfully!");
    } catch {
      toast.error("Failed to download PDF statement");
    } finally {
      setPdfGenerating(false);
    }
  };

  const handleExportExcel = async () => {
    try {
      await exportLedgerToExcel(activeTab, clinicEntries, donorEntries);
      toast.success("Excel exported successfully!");
    } catch {
      toast.error("Failed to export Excel");
    }
  };

  return {
    activeTab,
    setActiveTab,
    loading,
    pdfGenerating,
    isPdfViewerOpen,
    setIsPdfViewerOpen,
    pdfViewerData,
    isPdfLoading,
    clinicEntries,
    clinicTotals,
    clinicAccounts,
    donorEntries,
    donorTotals,
    search,
    setSearch,
    selectedHospitalId,
    setSelectedHospitalId,
    selectedBranch,
    setSelectedBranch,
    selectedYear,
    setSelectedYear,
    selectedMonth,
    setSelectedMonth,
    availableYears,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    statusFilter,
    setStatusFilter,
    donorTypeFilter,
    setDonorTypeFilter,
    hospitalsList,
    selectedIds,
    setSelectedIds,
    isDownloadingZip,
    downloadProgress,
    tableDensity,
    setTableDensity,
    visibleClinicCols,
    setVisibleClinicCols,
    clinicPage,
    setClinicPage,
    clinicPageSize,
    setClinicPageSize,
    donorPage,
    setDonorPage,
    donorPageSize,
    setDonorPageSize,
    totalClinicPages,
    paginatedClinicEntries,
    totalDonorPages,
    paginatedDonorEntries,
    availableBranches,
    loadLedgerData,
    handleSelectAll,
    handleToggleRow,
    handleResetFilters,
    hasActiveFilters,
    handleSearchSubmit,
    handleDownloadAllPdfs,
    handleViewPdf,
    handleDownloadPdf,
    handleExportExcel,
  };
}
