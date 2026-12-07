export type EggRegTab =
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

export interface EggRegStats {
  total: number;
  new?: number;
  submitted: number;
  inProcess?: number;
  approved: number;
  underReview: number;
  documentsVerified?: number;
  affidavitUploaded?: number;
  draft: number;
  rejected: number;
  suspended?: number;
  otherUntilApproved?: number;
}

export interface DealFormState {
  assignedHospitalId: string;
  donorCategory: "registry" | "normal" | "profile";
  hospitalDealPrice: number;
  compensationAmount: number;
  paymentTerms: string;
  paymentMethod: "bank_transfer" | "upi" | "cheque" | "cash";
  paymentStatus: "PENDING" | "PARTIALLY_PAID" | "PAID" | "CANCELLED";
  advanceAmount: number;
  balanceAmount: number;
  paymentReference: string;
  notes: string;
  adminNotes: string;
  pickupDate?: string;
  recruitmentDate: string;
  supplyDate: string;
  targetStatus: "APPROVED" | null;
  assignedDoctor: string;
}

export interface CreateEggRegFormState {
  fullName: string;
  aadhaarNumber: string;
  mobileNumber: string;
  dateOfBirth: string;
  gender: string;
  husbandName: string;
  husbandOccupation: string;
  bloodGroup: string;
  adminNotes: string;
}

export interface RecruitmentDateBounds {
  minDate: string;
  maxDate: string;
  lastRecruitmentDate: string | null;
}

export const BLOOD_GROUPS = ["A+", "B+", "O+", "AB+", "A-", "B-", "O-", "AB-"] as const;

export const INITIAL_EGG_STATS: EggRegStats = {
  total: 0,
  new: 0,
  submitted: 0,
  approved: 0,
  underReview: 0,
  documentsVerified: 0,
  affidavitUploaded: 0,
  draft: 0,
  rejected: 0,
  suspended: 0,
  otherUntilApproved: 0,
};

export const INITIAL_DEAL_FORM: DealFormState = {
  assignedHospitalId: "",
  donorCategory: "normal",
  hospitalDealPrice: 0,
  compensationAmount: 0,
  paymentTerms: "Full on Retrieval",
  paymentMethod: "bank_transfer",
  paymentStatus: "PENDING",
  advanceAmount: 0,
  balanceAmount: 0,
  paymentReference: "",
  notes: "",
  adminNotes: "",
  pickupDate: "",
  recruitmentDate: "",
  supplyDate: "",
  targetStatus: null,
  assignedDoctor: "",
};

export const INITIAL_CREATE_FORM: CreateEggRegFormState = {
  fullName: "",
  aadhaarNumber: "",
  mobileNumber: "",
  dateOfBirth: "",
  gender: "Female",
  husbandName: "",
  husbandOccupation: "",
  bloodGroup: "",
  adminNotes: "",
};

export const PORTAL_BASE_URL =
  process.env.NEXT_PUBLIC_PORTAL_URL || "http://localhost:3000";
