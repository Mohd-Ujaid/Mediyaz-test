import React from "react";
import type { CompletedFileInvoiceData } from "@/features/pdf-generator/invoice/CompletedFileInvoicePdfDocument";
import { formatDotDate, numberToWordsIndian } from "@/lib/invoice-utils";
import { MONTH_OPTIONS } from "./constants";

export function formatInr(amount: number): string {
  return "₹" + (amount || 0).toLocaleString("en-IN");
}

export function getPageNumbers(currentPage: number, totalPages: number): (number | string)[] {
  const pages: (number | string)[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else if (currentPage <= 4) {
    pages.push(1, 2, 3, 4, 5, "...", totalPages);
  } else if (currentPage >= totalPages - 3) {
    pages.push(1, "...", totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
  } else {
    pages.push(1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalPages);
  }
  return pages;
}

export function convertLedgerEntryToInvoicePdfData(entry: any): CompletedFileInvoiceData {
  const isEgg = entry.donorType !== "sperm";
  const hosp = entry.assignedHospital || {};
  const isInterState = hosp?.state && !hosp.state.toLowerCase().includes("delhi");
  const dealPrice = entry.dealPrice || entry.amount || 65000;
  const serviceCharge = entry.serviceCharge || 5000;
  const donorReimbursement = entry.donorReimbursement || Math.max(0, dealPrice - serviceCharge);

  const cgstRate = isInterState ? 0 : 9;
  const cgstAmount = isInterState ? 0 : (serviceCharge * 9) / 100;
  const sgstRate = isInterState ? 0 : 9;
  const sgstAmount = isInterState ? 0 : (serviceCharge * 9) / 100;
  const igstRate = isInterState ? 18 : 0;
  const igstAmount = isInterState ? (serviceCharge * 18) / 100 : 0;

  const totalBeforeTax = serviceCharge + donorReimbursement;
  const totalAmountAfterTax = serviceCharge + cgstAmount + sgstAmount + igstAmount + donorReimbursement;

  const hospitalAddress = hosp
    ? [hosp.addressLine1 || hosp.address, hosp.city, hosp.state ? `${hosp.state}` : ""]
        .filter(Boolean)
        .join(", ")
    : entry.location || entry.hospitalLocation || "";

  return {
    invoiceNumber: entry.invoiceNumber || entry.registrationId?.replace(/^[A-Z]+-/, "") || "INV",
    invoiceDate: entry.invoiceDate || formatDotDate(new Date()),
    sacCode: "999317",
    gstin: "07FJBPS6601G1Z7",
    donorType: isEgg ? "egg" : "sperm",
    donorName: entry.donorName || "Donor",
    huidNo: entry.donorId || entry.registrationId || "N/A",
    hospitalName: entry.clinicName || entry.hospitalName || hosp?.name || "Partner ART Clinic",
    hospitalGstin: hosp?.gstNumber || "07AANCM1124F1ZQ",
    hospitalAddress,
    pickupDate: entry.donorOpuDate || entry.opuDate || entry.pickupDate || entry.invoiceDate || formatDotDate(new Date()),
    pickupLocation: entry.donorOpuLocation || entry.opuLocation || hospitalAddress,
    saleType: isInterState ? "INTER-STATE" : "STATE",
    serviceCharge,
    serviceChargeSac: "999321",
    donorReimbursement,
    reimbursementSac: "999317",
    cgstRate,
    cgstAmount,
    sgstRate,
    sgstAmount,
    igstRate,
    igstAmount,
    totalAmountBeforeTax: totalBeforeTax,
    totalAmountAfterTax,
    amountInWords: numberToWordsIndian(totalAmountAfterTax),
    beforeTaxAmountInWords: numberToWordsIndian(totalBeforeTax),
  };
}

export async function downloadLedgerInvoicesZipOrSingle(params: {
  listToDownload: any[];
  clinicAccounts: any[];
  selectedHospitalId: string;
  selectedBranch: string;
  selectedMonth: string;
  selectedYear: string;
  onProgress: (current: number, total: number) => void;
}): Promise<{ count: number; fileName: string }> {
  const { listToDownload, clinicAccounts, selectedHospitalId, selectedBranch, selectedMonth, selectedYear, onProgress } = params;
  const [{ pdf }, { default: CompletedFileInvoicePdfDocument }] = await Promise.all([
    import("@react-pdf/renderer"),
    import("@/features/pdf-generator/invoice/CompletedFileInvoicePdfDocument"),
  ]);

  if (listToDownload.length === 1) {
    const inv = listToDownload[0];
    const pdfData = convertLedgerEntryToInvoicePdfData(inv);
    const blob = await pdf(React.createElement(CompletedFileInvoicePdfDocument, { invoice: pdfData }) as any).toBlob();
    const safeDonor = (inv.donorName || "Donor").replace(/[^a-zA-Z0-9]/g, "_");
    const fileName = `Invoice_${inv.invoiceNumber || inv.registrationId}_${safeDonor}.pdf`;

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    return { count: 1, fileName };
  }

  const JSZip = (await import("jszip")).default;
  const zip = new JSZip();
  const folder = zip.folder("Ledger_Invoices") || zip;

  for (let i = 0; i < listToDownload.length; i++) {
    const inv = listToDownload[i];
    onProgress(i + 1, listToDownload.length);

    const pdfData = convertLedgerEntryToInvoicePdfData(inv);
    const blob = await pdf(React.createElement(CompletedFileInvoicePdfDocument, { invoice: pdfData }) as any).toBlob();
    const safeDonor = (inv.donorName || "Donor").replace(/[^a-zA-Z0-9]/g, "_");
    const fileName = `Invoice_${inv.invoiceNumber || inv.registrationId}_${safeDonor}.pdf`;
    folder.file(fileName, blob);
  }

  const zipBlob = await zip.generateAsync({ type: "blob" });

  const selectedHosp = clinicAccounts.find((c) => c.hospitalId === selectedHospitalId);
  const clinicName =
    selectedHospitalId !== "ALL"
      ? (selectedHosp?.hospitalName || "Clinic").replace(/[^a-zA-Z0-9]/g, "_")
      : "All_Clinics";
  const branchName = selectedBranch !== "ALL" ? selectedBranch.replace(/[^a-zA-Z0-9]/g, "_") : "";
  const monthName =
    selectedMonth !== "ALL"
      ? MONTH_OPTIONS.find((m) => m.value === selectedMonth)?.label.split(" ")[0] || "Month"
      : "All_Months";
  const yearName = selectedYear !== "ALL" ? selectedYear : "All_Years";

  const zipFileName = `Ledger_Invoices_${clinicName}${branchName ? `_${branchName}` : ""}_${monthName}_${yearName}.zip`;

  const downloadUrl = URL.createObjectURL(zipBlob);
  const link = document.createElement("a");
  link.href = downloadUrl;
  link.download = zipFileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(downloadUrl);

  return { count: listToDownload.length, fileName: zipFileName };
}

export async function exportLedgerToExcel(activeTab: "clinic" | "donor", clinicEntries: any[], donorEntries: any[]): Promise<void> {
  const XLSX = await import("xlsx");
  const isClinic = activeTab === "clinic";
  const dataToExport = isClinic
    ? clinicEntries.map((e) => ({
        "Donor Name": e.donorName,
        "Registration No.": e.registrationId,
        "Clinic Name": e.clinicName || e.hospitalName,
        Loction: e.location || e.hospitalLocation || e.hospitalCity || "",
        "Donor OPU Loction": e.donorOpuLocation || e.opuLocation || "",
        "Donor OPU Date": e.donorOpuDate || e.opuDate || e.pickupDate || "",
        "Invoce Date": e.invoiceDate || "",
        "Invoce NO.": e.invoiceNumber || "",
        Amount: e.amount || e.dealPrice || 0,
        "TDS -": e.tdsAmount ? -e.tdsAmount : 0,
        "GST +": e.gstAmount || 0,
        "Net Amount": e.netAmount || (e.amount || e.dealPrice || 0) - (e.tdsAmount || 0) + (e.gstAmount || 0),
        "Credit date": e.creditDate || e.receivedDate || "",
        "Credit Amount": e.creditAmount !== undefined ? e.creditAmount : e.receivedAmount || 0,
      }))
    : donorEntries.map((e) => ({
        "S.No": e.sNo,
        "Registration No": e.registrationId,
        "Donor Name": e.donorName,
        "Donor ID": e.donorId || "",
        "Donor Type": (e.donorType || "").toUpperCase(),
        "Assigned Clinic": e.hospitalName,
        "Agreed Compensation (INR)": e.compensationAmount,
        "Paid to Donor (INR)": e.paidAmount,
        "Balance Due (INR)": e.balancePending,
        "Payment Method": e.paymentMethod,
        "Payment Status": e.paymentStatus,
        "Pickup Date": e.date || "",
      }));

  const ws = XLSX.utils.json_to_sheet(dataToExport);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, isClinic ? "Clinic_Ledger" : "Donor_Ledger");
  XLSX.writeFile(wb, `Mediyaz_${isClinic ? "Clinic" : "Donor"}_Ledger_${new Date().toISOString().split("T")[0]}.xlsx`);
}
