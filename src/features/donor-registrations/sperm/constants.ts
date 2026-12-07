export type SpermRegTab =
  | "all"
  | "new"
  | "in_process"
  | "approved"
  | "draft"
  | "under_review"
  | "documents_verified"
  | "affidavit_uploaded"
  | "rejected"
  | "suspended"
  | "other";

export interface SpermRegStats {
  total?: number;
  new?: number;
  submitted?: number;
  inProcess?: number;
  underReview?: number;
  documentsVerified?: number;
  affidavitUploaded?: number;
  approved?: number;
  waitingForm13?: number;
  fileCompleted?: number;
  rejected?: number;
  draft?: number;
  suspended?: number;
  otherUntilApproved?: number;
}

export interface SpermDealFormState {
  assignedHospitalId: string;
  donorCategory: "registry" | "normal" | "profile";
  hospitalDealPrice: number | string;
  compensationAmount: number | string;
  paymentTerms: string;
  paymentMethod: "bank_transfer" | "upi" | "cheque" | "cash";
  paymentStatus: "PENDING" | "PARTIALLY_PAID" | "PAID" | "CANCELLED";
  advanceAmount: number | string;
  balanceAmount: number | string;
  paymentReference: string;
  notes: string;
  adminNotes: string;
  recruitmentDate: string;
  supplyDate: string;
  targetStatus: "APPROVED" | null;
  assignedDoctor: string;
}

export interface SpermLabFormState {
  viralMarkersReport: any;
  bloodReport: any;
  hivStatus: string;
  hbsagStatus: string;
  hepatitisCStatus: string;
  vdrl: string;
}

export interface SemenCryoFormState {
  motility: string;
  eachVialContains: string;
  volume: string;
  totalVials: string;
  morphology: string;
  liquefactionTime: string;
  containerNo: string;
  canisterNo: string;
  gobletNo: string;
  storageLocation: string;
  freezingDate: string;
  nitrogenLevelOk: boolean;
}

export const SPERM_DOCUMENTS_CONFIG = [
  {
    key: "passportPhoto",
    label: "Photo",
    accept: ".png,.jpg,.jpeg,.webp",
    folder: "profile-images",
  },
  {
    key: "aadhaarFront",
    label: "Aadhaar Card (Front)",
    accept: ".png,.jpg,.jpeg,.webp",
    folder: "documents",
  },
  {
    key: "aadhaarBack",
    label: "Aadhaar Card (Back)",
    accept: ".png,.jpg,.jpeg,.webp",
    folder: "documents",
  },
  {
    key: "signature",
    label: "Signature",
    accept: ".png,.jpg,.jpeg,.webp",
    folder: "documents",
  },
  {
    key: "otherDocument",
    label: "Other Document",
    accept: ".png,.jpg,.jpeg,.webp",
    folder: "documents",
  },
] as const;

export const BLOOD_GROUPS = [
  "A+",
  "B+",
  "O+",
  "AB+",
  "A-",
  "B-",
  "O-",
  "AB-",
] as const;

export const INITIAL_SPERM_STATS: SpermRegStats = {
  total: 0,
  new: 0,
  submitted: 0,
  underReview: 0,
  documentsVerified: 0,
  affidavitUploaded: 0,
  approved: 0,
  waitingForm13: 0,
  fileCompleted: 0,
  rejected: 0,
  draft: 0,
  suspended: 0,
  otherUntilApproved: 0,
};

export const INITIAL_SPERM_DEAL_FORM: SpermDealFormState = {
  assignedHospitalId: "",
  donorCategory: "normal",
  hospitalDealPrice: 15000,
  compensationAmount: 5000,
  paymentTerms: "On Sample Collection",
  paymentMethod: "bank_transfer",
  paymentStatus: "PENDING",
  advanceAmount: 0,
  balanceAmount: 0,
  paymentReference: "",
  notes: "",
  adminNotes: "",
  recruitmentDate: "",
  supplyDate: "",
  targetStatus: null,
  assignedDoctor: "",
};

export const INITIAL_LAB_FORM: SpermLabFormState = {
  viralMarkersReport: null,
  bloodReport: null,
  hivStatus: "Non-Reactive",
  hbsagStatus: "Non-Reactive",
  hepatitisCStatus: "Non-Reactive",
  vdrl: "Non-Reactive",
};

export function createInitialSemenForm(): SemenCryoFormState {
  return {
    motility: "70%-90%",
    eachVialContains: "55-60 million Sperm",
    volume: "2.5 ml",
    totalVials: "4",
    morphology: ">4% normal forms",
    liquefactionTime: "25 mins",
    containerNo: "Tank 01",
    canisterNo: "Canister 03",
    gobletNo: "Cane B2 / Goblet 1",
    storageLocation: "ART Lab Cryo Room - Rack A",
    freezingDate: new Date().toISOString().split("T")[0],
    nitrogenLevelOk: true,
  };
}
