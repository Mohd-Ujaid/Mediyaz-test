import { toast } from "sonner";
export {
  formatDateForInput,
  formatDisplayDate,
} from "@/features/manage-egg-registrations/utils";

export function getSpermWorkflowStatus(reg: any) {
  if (!reg) {
    return {
      step1Complete: false,
      step2Complete: false,
      step3Complete: false,
      allComplete: false,
      details: {
        hasAadhaarDoc: false,
        hasPhoto: false,
        hasSig: false,
        isDocVerified: false,
        hasViralReport: false,
        hasBloodReport: false,
        isCertIssued: false,
        hasSemenAnalysis: false,
        hasStorage: false,
        isApproved: false,
      },
    };
  }

  const hasAadhaarDoc = !!(
    reg.documents?.aadhaarFront?.url || reg.documents?.aadhaarBack?.url
  );
  const hasPhoto = !!reg.documents?.passportPhoto?.url;
  const hasSig = !!reg.documents?.signature?.url;

  const isDocVerified =
    reg.documentVerification?.isVerified === true ||
    [
      "DOCUMENTS_VERIFIED",
      "UNDER_REVIEW",
      "APPROVED",
      "WAITING_FORM13",
      "FILE_COMPLETED",
    ].includes(reg.status);
  const step1Complete = isDocVerified;

  const hasViralReport = Boolean(
    reg.labReports?.viralMarkersReport?.url ||
      reg.labReports?.viralMarkers?.url ||
      (Array.isArray(reg.labReports?.viralMarkers) &&
        reg.labReports?.viralMarkers[0]?.url) ||
      reg.viralMarkersReport?.url
  );
  const hasBloodReport = Boolean(
    reg.labReports?.bloodReport?.url || reg.bloodReport?.url
  );
  const step2Complete =
    (hasViralReport && hasBloodReport) ||
    ["APPROVED", "WAITING_FORM13", "FILE_COMPLETED"].includes(reg.status);

  const isCertIssued = Boolean(reg.certificateIssued);
  const hasSemenAnalysis = Boolean(
    reg.semenAnalysisDetails?.motility ||
      reg.semenAnalysisDetails?.eachVialContains ||
      reg.donorInfo?.semenAnalysis
  );
  const hasStorage = Boolean(
    reg.storageDetails?.containerNo || reg.storageDetails?.storageLocation
  );
  const step3Complete =
    (isCertIssued && (hasSemenAnalysis || hasStorage)) ||
    ["APPROVED", "WAITING_FORM13", "FILE_COMPLETED"].includes(reg.status);

  const isApproved = ["APPROVED", "WAITING_FORM13", "FILE_COMPLETED"].includes(
    reg.status
  );

  return {
    step1Complete,
    step2Complete,
    step3Complete,
    allComplete:
      isApproved || (step1Complete && step2Complete && step3Complete),
    details: {
      hasAadhaarDoc,
      hasPhoto,
      hasSig,
      isDocVerified,
      hasViralReport,
      hasBloodReport,
      isCertIssued,
      hasSemenAnalysis,
      hasStorage,
      isApproved,
    },
  };
}

export function downloadSpermAffidavitTemplate(reg: any) {
  if (!reg) return;
  const regId = reg.registrationId || reg._id;
  if (!regId) {
    toast.error("Registration ID not found.");
    return;
  }
  const printUrl = `/admin/manage-registrations/${regId}/print?withHeader=false&sections=affidavit&affidavitType=template`;
  window.open(printUrl, "_blank");
}

export function exportSpermRegistrationsToCsv(registrations: any[]) {
  if (registrations.length === 0) {
    toast.error("No sperm donor data to export.");
    return;
  }
  const headers = [
    "Registration ID",
    "Full Name",
    "Father Name",
    "Mother Name",
    "Gender",
    "Blood Group",
    "Age",
    "Marital Status",
    "Mobile",
    "Email",
    "Aadhaar Number",
    "City",
    "State",
    "Education",
    "Occupation",
    "Semen Analysis",
    "Assigned Hospital",
    "Clinic Deal Price",
    "Donor Compensation",
    "Status",
    "Registration Date",
  ];

  const rows = registrations.map((r) => [
    `"${r.registrationId || ""}"`,
    `"${r.personalInfo?.fullName || ""}"`,
    `"${r.personalInfo?.fatherName || ""}"`,
    `"${r.personalInfo?.motherName || ""}"`,
    `"${r.personalInfo?.gender || "Male"}"`,
    `"${r.personalInfo?.bloodGroup || ""}"`,
    `"${r.personalInfo?.age || ""}"`,
    `"${r.personalInfo?.maritalStatus || ""}"`,
    `"${r.contactInfo?.mobileNumber || ""}"`,
    `"${r.contactInfo?.emailAddress || ""}"`,
    `"${r.personalInfo?.aadhaarNumber || ""}"`,
    `"${r.contactInfo?.city || ""}"`,
    `"${r.contactInfo?.state || ""}"`,
    `"${r.personalInfo?.education || ""}"`,
    `"${r.personalInfo?.occupation || ""}"`,
    `"${r.donorInfo?.semenAnalysis || ""}"`,
    `"${r.assignedHospital?.shortName || r.assignedHospital?.name || ""}"`,
    `"${r.clinicDeal?.hospitalDealPrice || ""}"`,
    `"${r.donorDeal?.compensationAmount || ""}"`,
    `"${r.status || ""}"`,
    `"${r.createdAt ? new Date(r.createdAt).toISOString().slice(0, 10) : ""}"`,
  ]);

  const csvContent =
    "data:text/csv;charset=utf-8," +
    [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute(
    "download",
    `sperm_donor_registrations_${new Date().toISOString().slice(0, 10)}.csv`
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  toast.success("CSV export downloaded successfully.");
}
