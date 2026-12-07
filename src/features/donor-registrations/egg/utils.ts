import { toast } from "sonner";
export {
  formatDateForInput,
  formatDisplayDate,
} from "@/features/manage-egg-registrations/utils";

export function getEggWorkflowStatus(reg: any) {
  // Step 1: Form Filled / Details Present (starts as NEW)
  const hasAadhaarDoc = !!(
    reg.documents?.aadhaarFront?.url || reg.documents?.aadhaarBack?.url
  );
  const hasPhoto = !!reg.documents?.passportPhoto?.url;
  const hasSig = !!reg.documents?.signature?.url;
  const step1Complete = !!(
    reg.personalInfo?.fullName && reg.personalInfo?.aadhaarNumber
  );

  // Step 2: Documents Verified (Aadhaar, photo, signature checked)
  const isDocVerified =
    reg.documentVerification?.isVerified === true ||
    reg.status === "DOCUMENTS_VERIFIED" ||
    reg.status === "AFFIDAVIT_UPLOADED" ||
    reg.status === "APPROVED" ||
    reg.status === "WAITING_FORM13" ||
    reg.status === "FILE_COMPLETED";

  // Step 3: Affidavit Uploaded
  const hasAffidavit = !!reg.documents?.affidavit?.url;
  const step3Complete =
    hasAffidavit ||
    reg.status === "AFFIDAVIT_UPLOADED" ||
    reg.status === "APPROVED" ||
    reg.status === "WAITING_FORM13" ||
    reg.status === "FILE_COMPLETED";

  // Step 4: Hospital & Deal (Registry / Normal / Profile)
  const isRegistry =
    reg.hospitalDealType === "registry" ||
    reg.clinicDeal?.donorCategory === "registry";
  const hasHospital = !!reg.assignedHospital;
  const hasClinicPrice = !!(
    reg.clinicDeal?.hospitalDealPrice && reg.clinicDeal.hospitalDealPrice > 0
  );
  const hasDonorDeal = isRegistry
    ? true
    : !!(
        reg.donorDeal?.compensationAmount &&
        Number(reg.donorDeal.compensationAmount) > 0
      );
  const hasDates = !!(reg.recruitmentDate || reg.supplyDate);
  const step4Complete = hasHospital && hasDonorDeal;

  return {
    step1Complete,
    step2Complete: isDocVerified,
    step3Complete,
    step4Complete,
    allComplete: isDocVerified && step3Complete && step4Complete,
    details: {
      hasAadhaarDoc,
      hasPhoto,
      hasSig,
      isDocVerified,
      hasAffidavit,
      hasHospital,
      hasClinicPrice,
      hasDonorDeal,
      isRegistry,
      hasDates,
    },
  };
}

export function downloadEggAffidavitTemplate(reg: any) {
  if (!reg) return;
  const regId = reg.registrationId || reg._id;
  if (!regId) {
    toast.error("Registration ID not found.");
    return;
  }
  const printUrl = `/admin/manage-registrations/${regId}/print?withHeader=false&sections=affidavit&affidavitType=template`;
  window.open(printUrl, "_blank");
}

export function exportEggRegistrationsToCsv(registrations: any[]) {
  if (registrations.length === 0) {
    toast.error("No registrations data available to export.");
    return;
  }

  const headers = [
    "Registration ID",
    "Full Name",
    "Gender",
    "Husband Name",
    "Husband Occupation",
    "Blood Group",
    "Mobile",
    "Email",
    "Status",
    "Date",
  ];

  const rows = registrations.map((r) => [
    r.registrationId,
    r.personalInfo?.fullName || "",
    "Female",
    r.personalInfo?.husbandName || r.personalInfo?.spouseName || "",
    r.personalInfo?.husbandOccupation || r.personalInfo?.spouseOccupation || "",
    r.personalInfo?.bloodGroup || "",
    r.contactInfo?.mobileNumber || "",
    r.contactInfo?.emailAddress || "",
    r.status,
    new Date(r.createdAt).toLocaleDateString(),
  ]);

  const csvContent =
    "data:text/csv;charset=utf-8," +
    [headers, ...rows].map((e) => e.join(",")).join("\n");
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute(
    "download",
    `egg_donor_registrations_${new Date().toISOString().slice(0, 10)}.csv`
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  toast.success("Exported CSV successfully!");
}
