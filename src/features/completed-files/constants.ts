export interface DocItem {
  key: string;
  name: string;
  category: "identity" | "legal" | "medical" | "dossier";
  isUploaded: boolean;
  url?: string;
  fileName?: string;
  isSystemPdf?: boolean;
}

export const EGG_SECTIONS = [
  { key: "registration", label: "Registration Form", desc: "Demographics, contact & personal information" },
  { key: "contract", label: "Contract Agreement", desc: "Legal agreement with ART Clinic & Bank" },
  { key: "certificate", label: "Certificate (Rule 10)", desc: "Statutory ART Regulation certificate" },
  { key: "consent", label: "Consent Form", desc: "Voluntary donor informed consent" },
  { key: "profile", label: "Egg Profile & Lab Summary", desc: "Clinical profiling and routine blood report" },
  { key: "affidavit", label: "ART Donor Affidavit", desc: "Form 13 statutory sworn declaration" },
];

export const SPERM_SECTIONS = [
  { key: "registration", label: "Registration Form", desc: "Demographics, contact & donor identification" },
  { key: "medical", label: "Medical History", desc: "General health, genetic & lifestyle record" },
  { key: "physical", label: "Physical Examination", desc: "Clinical observations & biometrics" },
  { key: "investigation", label: "Lab Investigations", desc: "Viral screening, blood typing, semen analysis" },
  { key: "consent", label: "Consent & Declaration", desc: "Statutory gamete donation declaration" },
  { key: "affidavit", label: "Sperm Donor Affidavit", desc: "Sworn legal compliance document" },
];

export const COMMON_ANNEXURES = [
  { id: "terms", label: "Terms & Conditions", desc: "Detailed statutory rules & ART guidelines" },
  { id: "notes", label: "Additional Clinical Notes", desc: "Supplementary physician notes and remarks" },
];
