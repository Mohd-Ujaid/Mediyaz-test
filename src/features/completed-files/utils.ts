import type { DocItem } from "./constants";

export function formatDisplayDate(str?: string): string {
  if (!str) return "Not Scheduled";
  try {
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
      const [y, m, day] = str.split("-").map(Number);
      const dt = new Date(y, m - 1, day);
      return dt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
    }
    const dt = new Date(str);
    if (isNaN(dt.getTime())) return str;
    return dt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  } catch {
    return str;
  }
}

export function getRegistrationDocuments(reg: any, donorTypeFilter?: string): DocItem[] {
  const docs = reg?.documents || {};
  const labs = reg?.labReports || {};

  const isRefUploaded = (ref: any): { uploaded: boolean; url?: string; fileName?: string } => {
    if (!ref) return { uploaded: false };
    if (typeof ref === "string" && ref.trim().length > 0) {
      return { uploaded: true, url: ref, fileName: ref.split("/").pop() };
    }
    if (typeof ref === "object") {
      if (Array.isArray(ref)) {
        if (ref.length > 0 && (ref[0]?.url || ref[0]?.fileId)) {
          return { uploaded: true, url: ref[0].url, fileName: ref[0].fileName || ref[0].name };
        }
        return { uploaded: false };
      }
      if (ref.url || ref.fileId || ref.fileName || ref.name) {
        return { uploaded: true, url: ref.url, fileName: ref.fileName || ref.name };
      }
    }
    return { uploaded: false };
  };

  const check = (name: string, category: "identity" | "legal" | "medical", ref: any, altRef?: any): DocItem => {
    let res = isRefUploaded(ref);
    if (!res.uploaded && altRef) {
      res = isRefUploaded(altRef);
    }
    return {
      key: name.toLowerCase().replace(/[^a-z0-9]/g, "_"),
      name,
      category,
      isUploaded: res.uploaded,
      url: res.url,
      fileName: res.fileName,
    };
  };

  const printDossierUrl = reg?.registrationId
    ? `/admin/manage-registrations/${reg.registrationId}/print?withHeader=true&attachments=stamp,certificate`
    : "";

  const docList: DocItem[] = [
    {
      key: "official_dossier_pdf",
      name: "Official Registration & Clinical Documents (PDF)",
      category: "dossier",
      isUploaded: !!reg?.registrationId,
      url: printDossierUrl,
      fileName: `${reg?.registrationId || "Donor"}_Clinical_File.pdf`,
      isSystemPdf: true,
    },
    check("Aadhaar Card (Front)", "identity", docs.aadhaarFront),
    check("Aadhaar Card (Back)", "identity", docs.aadhaarBack),
    check("Passport Size Photo", "identity", docs.passportPhoto),
    check("Donor Signature", "identity", docs.signature),
    check("PAN Card", "identity", docs.panCard || docs.pan),
    check("Form 13 / ART Donor Affidavit", "legal", docs.form13, reg?.form13),
    check("Form 14 / Screening Certificate", "legal", docs.form14, reg?.form14),
    check("Insurance Policy", "legal", docs.insurance, labs.insurance),
    check("Blood Group & Routine Report", "medical", labs.bloodReport),
    check("Viral Markers (HIV, HBsAg, HCV, VDRL)", "medical", labs.viralMarkersReport, labs.viralMarkers),
    check("Other Medical Reports", "medical", labs.otherReports, docs.extraAttachment || docs.otherDocument),
  ];

  if (reg?.donorType === "sperm" || donorTypeFilter === "sperm") {
    docList.push(check("Semen Analysis Report", "medical", labs.semenAnalysisReport, labs.semenAnalysis));
  }

  return docList;
}

export async function buildAndDownloadDocumentZip(reg: any, donorTypeFilter?: string): Promise<number> {
  const JSZip = (await import("jszip")).default;
  const zip = new JSZip();
  const folderName = `${reg.registrationId}_${reg.personalInfo?.fullName || "Donor"}_Documents`.replace(/[^a-zA-Z0-9_-]/g, "_");
  const folder = zip.folder(folderName) || zip;

  const hosp = typeof reg.assignedHospital === "object" ? reg.assignedHospital : null;
  const donorStreet = reg.contactInfo?.currentAddress || reg.contactInfo?.permanentAddress || "";
  const donorCity = reg.contactInfo?.city || "";
  const donorDistrict = reg.contactInfo?.district && reg.contactInfo.district !== donorCity ? reg.contactInfo.district : "";
  const donorState = reg.contactInfo?.state || "";
  const donorPin = reg.contactInfo?.pincode ? `PIN: ${reg.contactInfo.pincode}` : "";
  const donorAddressFull = [donorStreet, donorCity, donorDistrict, donorState, donorPin].filter(Boolean).join(", ") || "N/A";

  const hospStreet = hosp?.address?.street || hosp?.address?.city || hosp?.addressLine1 || "";
  const hospCity = hosp?.address?.city || hosp?.city || "";
  const hospState = hosp?.address?.state || hosp?.state || "";
  const hospPin = hosp?.address?.pincode || hosp?.pincode ? `PIN: ${hosp.address?.pincode || hosp?.pincode}` : "";
  const hospAddressFull = hosp ? [hospStreet, hospCity, hospState, hospPin].filter(Boolean).join(", ") || "N/A" : "N/A";

  const summaryText = `=====================================================
MEDIYAZ ART BANK - COMPLETED FILE SUMMARY
=====================================================

REGISTRATION DETAILS
--------------------
Registration ID   : ${reg.registrationId || "N/A"}
Donor ID          : ${reg.donorId || "Pending"}
Donor Type        : ${reg.donorType === "sperm" ? "Sperm Donor" : "Egg Donor (Oocyte Donor)"}
File Status       : ${reg.status || "COMPLETED"}
Registration Date : ${reg.createdAt ? new Date(reg.createdAt).toLocaleDateString("en-IN") : "N/A"}

PERSONAL & IDENTIFICATION DETAILS
---------------------------------
Full Name         : ${reg.personalInfo?.fullName || "N/A"}
Age / DOB         : ${reg.personalInfo?.age ? `${reg.personalInfo.age} yrs` : "N/A"} (${reg.personalInfo?.dateOfBirth ? new Date(reg.personalInfo.dateOfBirth).toLocaleDateString("en-IN") : "N/A"})
Gender            : ${reg.personalInfo?.gender || (reg.donorType === "sperm" ? "Male" : "Female")}
Blood Group       : ${reg.personalInfo?.bloodGroup || "N/A"}
Marital Status    : ${reg.personalInfo?.maritalStatus || "N/A"}
Aadhaar Number    : ${reg.personalInfo?.aadhaarNumber || "N/A"}
PAN Number        : ${reg.personalInfo?.panNumber || "N/A"}

CONTACT INFORMATION
-------------------
Primary Phone     : ${reg.contactInfo?.mobileNumber || reg.contactInfo?.primaryPhone || "N/A"}
Email Address     : ${reg.contactInfo?.emailAddress || reg.contactInfo?.email || "N/A"}
Donor Address     : ${donorAddressFull}

ASSIGNED ART CLINIC / HOSPITAL
------------------------------
Hospital Name     : ${hosp?.name || "Not Assigned"}
Hospital Code     : ${hosp?.code || "N/A"}
Contact Person    : ${hosp?.contactPerson || "N/A"}
Hospital Phone    : ${hosp?.mobileNumber || hosp?.phone || "N/A"}
Hospital Email    : ${hosp?.email || "N/A"}
Hospital Address  : ${hospAddressFull}

SCHEDULE INFORMATION
--------------------
Recruitment Date  : ${reg.recruitmentDate ? new Date(reg.recruitmentDate).toLocaleDateString("en-IN") : "Not Set"}
Supply Date       : ${reg.supplyDate ? new Date(reg.supplyDate).toLocaleDateString("en-IN") : "Not Set"}
Pickup Date       : ${reg.pickupDate ? new Date(reg.pickupDate).toLocaleDateString("en-IN") : "Not Set"}

PRINT DOSSIER LINK
------------------
Admin Direct Print URL: /admin/manage-registrations/${reg.registrationId}/print

Exported from Mediyaz ART Bank Portal on ${new Date().toLocaleString("en-IN")}
`;
  folder.file("Registration_Summary.txt", summaryText);

  const docs = getRegistrationDocuments(reg, donorTypeFilter).filter((d) => d.isUploaded && d.url && !d.isSystemPdf);
  let fetchedCount = 0;

  for (const doc of docs) {
    try {
      if (!doc.url) continue;
      const res = await fetch(doc.url);
      if (!res.ok) continue;
      const blob = await res.blob();
      const ext = doc.fileName?.includes(".") ? doc.fileName.split(".").pop() : (doc.url.split(".").pop()?.split("?")[0] || "pdf");
      const safeName = `${doc.name.replace(/[^a-zA-Z0-9_-]/g, "_")}.${ext}`;
      folder.file(safeName, blob);
      fetchedCount++;
    } catch (fileErr) {
      console.error(`Failed to bundle document ${doc.name}:`, fileErr);
    }
  }

  const content = await zip.generateAsync({ type: "blob" });
  const zipUrl = window.URL.createObjectURL(content);
  const link = document.createElement("a");
  link.href = zipUrl;
  link.download = `${folderName}.zip`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(zipUrl);

  return fetchedCount;
}

export async function exportCompletedFilesExcel(registrations: any[], donorTypeFilter: string): Promise<void> {
  const XLSX = await import("xlsx");
  const exportRows = registrations.map((r) => {
    const hosp = typeof r.assignedHospital === "object" ? r.assignedHospital : null;

    const donorStreet = r.contactInfo?.currentAddress || r.contactInfo?.permanentAddress || "";
    const donorCity = r.contactInfo?.city || "";
    const donorDistrict = r.contactInfo?.district && r.contactInfo.district !== donorCity ? r.contactInfo.district : "";
    const donorState = r.contactInfo?.state || "";
    const donorPin = r.contactInfo?.pincode ? `PIN: ${r.contactInfo.pincode}` : "";
    const donorFullAddress = [donorStreet, donorCity, donorDistrict, donorState, donorPin].filter(Boolean).join(", ") || "N/A";

    const hospitalStreet = [hosp?.addressLine1, hosp?.addressLine2].filter(Boolean).join(", ");
    const hospitalCity = hosp?.city || "";
    const hospitalState = hosp?.state || "";
    const hospitalPin = hosp?.pincode ? `PIN: ${hosp.pincode}` : "";
    const hospitalFullAddress = hosp
      ? [hospitalStreet, hospitalCity, hospitalState, hospitalPin].filter(Boolean).join(", ") || hosp.address || "N/A"
      : "N/A";

    return {
      "Registration ID": r.registrationId,
      "Donor ID": r.donorId || "N/A",
      "Donor Name": r.personalInfo?.fullName || "N/A",
      "Aadhaar No.": r.personalInfo?.aadhaarNumber || r.personalInfo?.aadharNumber || "N/A",
      "Donor Type": (r.donorType || donorTypeFilter || "egg").toUpperCase(),
      "Blood Group": r.personalInfo?.bloodGroup || "N/A",
      "Age": r.personalInfo?.age || "N/A",
      "Mobile": r.contactInfo?.mobileNumber || "N/A",
      "Email": r.contactInfo?.emailAddress || "N/A",
      "Donor Address": donorFullAddress,
      "File Status": r.status,
      "Assigned Hospital": hosp?.name || "Unassigned",
      "Hospital Address": hospitalFullAddress,
      "Hospital City": hosp?.city || "N/A",
      "Hospital Contact Person": hosp?.contactPerson || "N/A",
      "Hospital Contact Phone": hosp?.mobileNumber || hosp?.contactInfo || "N/A",
      "Pickup Date": r.pickupDate || "N/A",
      "Recruitment Date": r.recruitmentDate || "N/A",
      "Supply Date": r.supplyDate || "N/A",
    };
  });

  const worksheet = XLSX.utils.json_to_sheet(exportRows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Completed Files");
  XLSX.writeFile(workbook, `ART_Completed_Files_${donorTypeFilter.toUpperCase()}_${new Date().toISOString().split("T")[0]}.xlsx`);
}
