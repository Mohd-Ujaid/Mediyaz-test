export type SpermManagementTab =
  | "all"
  | "APPROVED"
  | "WAITING_FORM13"
  | "FILE_COMPLETED"
  | "CANCELLED"
  | "other";

export interface SpermStatusCounts {
  all: number;
  approved: number;
  waitingForm13: number;
  fileCompleted: number;
  cancelled: number;
  other: number;
}

export interface SpermVisibleColumns {
  hospital: boolean;
  doctor: boolean;
  approvedBy: boolean;
  deal: boolean;
  payout: boolean;
  form13: boolean;
  scheduleDates: boolean;
  status: boolean;
}

export const SPERM_DOCUMENTS_CONFIG = [
  { key: "passportPhoto", label: "Photo", accept: ".png,.jpg,.jpeg,.webp", folder: "profile-images" },
  { key: "aadhaarFront", label: "Aadhaar Card (Front)", accept: ".png,.jpg,.jpeg,.webp", folder: "documents" },
  { key: "aadhaarBack", label: "Aadhaar Card (Back)", accept: ".png,.jpg,.jpeg,.webp", folder: "documents" },
  { key: "signature", label: "Signature", accept: ".png,.jpg,.jpeg,.webp", folder: "documents" },
  { key: "form13", label: "Form 13 (Consent & Fitness PDF)", accept: ".pdf", folder: "form13" },
  { key: "form14", label: "Form 14 (Screening Certificate PDF)", accept: ".pdf", folder: "form14" },
  { key: "affidavit", label: "Affidavit (Form 13 Signed / Notarized)", accept: ".pdf,.png,.jpg,.jpeg,.webp", folder: "affidavit" },
  { key: "otherDocument", label: "Other Document", accept: ".png,.jpg,.jpeg,.webp", folder: "documents" },
];
