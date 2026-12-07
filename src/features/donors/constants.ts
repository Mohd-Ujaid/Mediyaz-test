export type DonorDirectoryMode = "all" | "egg" | "sperm";

export interface ArtDonorItem {
  _id: string;
  donorCode: string;
  gameteType: "egg" | "sperm";
  availability: "available" | "quarantine" | "allocated";
  availabilityLabel: string;
  age: number;
  bloodType: string;
  rhFactor: "Positive" | "Negative";
  heightCm: number;
  heightFormatted: string;
  weightKg: number;
  bmi: number;
  eyeColor: string;
  hairColor: string;
  hairTexture: string;
  skinTone: string;
  bodyBuild?: string;
  ethnicity: string;
  ancestryRegion: string;
  state?: string;
  city?: string;
  religion: string;
  motherTongue: string;
  languages: string[];
  educationLevel: string;
  degree: string;
  profession: string;
  provenFertility: string;
  livingChildren: number;
  abortion: number;
  husbandName?: string;
  husbandOccupation?: string;
  talents?: string[];
  hobbies?: string[];
  donorStatement?: string;
  avatarColor?: string;
  viralMarkers: {
    hiv: string;
    hbsAg: string;
    hcv: string;
    vdrl: string;
  };
  geneticScreenings?: {
    thalassemia?: {
      status: string;
      method?: string;
      hba2Fraction?: string;
    };
    karyotype?: {
      result: string;
      bands?: string;
      resolution?: string;
    };
    sma?: string;
    cysticFibrosis?: string;
    g6pd?: string;
  };
  familyPedigree: {
    maternalGrandparents: string;
    paternalGrandparents: string;
    parents: string;
    siblings: string;
  };
  statutoryCompliance: {
    artActRegistered: boolean;
    rule13InsuranceActive: boolean;
    lifetimeDonationLimitCompliant: boolean;
    registryToken: string;
  };
  createdAt: string;
}

export interface DonorFormData {
  gameteType: "egg" | "sperm";
  donorCode: string;
  availability: "available" | "quarantine" | "allocated";
  availabilityLabel: string;
  age: string | number;
  bloodType: string;
  rhFactor: "Positive" | "Negative";
  heightCm: string | number;
  weightKg: string | number;
  eyeColor: string;
  hairColor: string;
  hairTexture: string;
  skinTone: string;
  bodyBuild: string;
  ethnicity: string;
  ancestryRegion: string;
  state: string;
  city: string;
  religion: string;
  motherTongue: string;
  languagesStr: string;
  educationLevel: string;
  degree: string;
  profession: string;
  provenFertility: string;
  livingChildren: string | number;
  abortion: string | number;
  husbandName: string;
  husbandOccupation: string;
  talentsStr: string;
  hobbiesStr: string;
  donorStatement: string;
  hiv: string;
  hbsAg: string;
  hcv: string;
  vdrl: string;
  thalassemiaStatus: string;
  karyotypeResult: string;
  maternalGrandparents: string;
  paternalGrandparents: string;
  parents: string;
  siblings: string;
  artActRegistered: boolean;
  rule13InsuranceActive: boolean;
  lifetimeDonationLimitCompliant: boolean;
  registryToken: string;
}

export const EYE_COLORS = [
  "Dark Brown",
  "Brown",
  "Black",
  "Hazel",
  "Amber",
  "Green",
  "Blue",
  "Grey",
];

export const HAIR_COLORS = [
  "Black",
  "Dark Brown",
  "Brown",
  "Blonde",
  "Auburn",
  "Salt & Pepper",
];

export const HAIR_TEXTURES = ["Straight", "Wavy", "Curly", "Coily"];

export const SKIN_TONES = [
  "Fair",
  "Wheatish",
  "Medium",
  "Olive",
  "Dusky",
  "Deep / Dark",
];

export const BODY_BUILDS = [
  "Slender / Lean",
  "Athletic",
  "Medium / Average",
  "Heavy / Broad",
];

export const BLOOD_GROUPS = ["A+", "B+", "O+", "AB+", "A-", "B-", "O-", "AB-"];

export const EDUCATION_LEVELS = [
  { value: "Doctorate", label: "Doctorate (Ph.D)" },
  {
    value: "Master's Degree",
    label: "Master's Degree (M.Tech, M.Sc, MBA, M.A)",
  },
  {
    value: "Bachelor's Degree",
    label: "Bachelor's Degree (B.Tech, B.Sc, B.Com, B.A)",
  },
  { value: "Professional Diploma", label: "Professional Diploma" },
  { value: "Higher Secondary", label: "Higher Secondary (10+2)" },
];

export const HEIGHT_OPTIONS_FEMALE = [
  { value: "all", label: "All Heights" },
  { value: "<155", label: "< 155 cm (Under 5'1\")" },
  { value: "155-160", label: "155 - 160 cm (5'1\" - 5'3\")" },
  { value: "160-165", label: "160 - 165 cm (5'3\" - 5'5\")" },
  { value: "165-170", label: "165 - 170 cm (5'5\" - 5'7\")" },
  { value: ">170", label: "> 170 cm (Above 5'7\")" },
];

export const HEIGHT_OPTIONS_MALE = [
  { value: "all", label: "All Heights" },
  { value: "<168", label: "< 168 cm (Under 5'6\")" },
  { value: "168-173", label: "168 - 173 cm (5'6\" - 5'8\")" },
  { value: "173-178", label: "173 - 178 cm (5'8\" - 5'10\")" },
  { value: "178-183", label: "178 - 183 cm (5'10\" - 6'0\")" },
  { value: ">183", label: "> 183 cm (Above 6'0\")" },
];

export const AGE_OPTIONS_EGG = [
  { value: "all", label: "All Ages" },
  { value: "21-25", label: "21 - 25 Years" },
  { value: "26-30", label: "26 - 30 Years" },
  { value: "31-35", label: "31 - 35 Years" },
];

export const AGE_OPTIONS_SPERM = [
  { value: "all", label: "All Ages" },
  { value: "21-25", label: "21 - 25 Years" },
  { value: "26-30", label: "26 - 30 Years" },
  { value: "31-40", label: "31 - 40 Years" },
  { value: "41-55", label: "41 - 55 Years" },
];

export const THALASSEMIA_OPTIONS = [
  "Negative (Normal HbA2 <3.5%)",
  "Negative / Non-Carrier (Verified HPLC)",
  "Carrier / Trait",
  "Screened / Normal",
];

export const KARYOTYPE_FEMALE_OPTIONS = [
  "46,XX (Normal Female)",
  "46,XX (High-Resolution G-Banding 550 Bands)",
  "Normal Female Karyotype",
];

export const KARYOTYPE_MALE_OPTIONS = [
  "46,XY (Normal Male)",
  "46,XY (High-Resolution G-Banding 550 Bands)",
  "Normal Male Karyotype",
];

export function getEmptyDonorForm(
  mode: DonorDirectoryMode,
  type?: "egg" | "sperm"
): DonorFormData {
  const effectiveType: "egg" | "sperm" =
    mode === "sperm" ? "sperm" : mode === "egg" ? "egg" : type || "egg";
  return {
    gameteType: effectiveType,
    donorCode: "",
    availability: "available",
    availabilityLabel:
      effectiveType === "egg"
        ? "Available Immediately (Vitrified)"
        : "Available Immediately (Cryopreserved)",
    age: "",
    bloodType: "",
    rhFactor: "Positive",
    heightCm: "",
    weightKg: "",
    eyeColor: "",
    hairColor: "",
    hairTexture: "",
    skinTone: "",
    bodyBuild: "",
    ethnicity: "",
    ancestryRegion: "",
    state: "",
    city: "",
    religion: "",
    motherTongue: "",
    languagesStr: "",
    educationLevel: "",
    degree: "",
    profession: "",
    provenFertility:
      effectiveType === "egg"
        ? "Mother of 1 healthy child (3 years old)"
        : "Proven sperm motility / Father of healthy child",
    livingChildren: effectiveType === "egg" ? 1 : "",
    abortion: effectiveType === "egg" ? 0 : "",
    husbandName: "",
    husbandOccupation: "",
    talentsStr: "",
    hobbiesStr: "",
    donorStatement: "",
    hiv: "Non-Reactive",
    hbsAg: "Non-Reactive",
    hcv: "Non-Reactive",
    vdrl: "Non-Reactive",
    thalassemiaStatus: "Negative (Normal HbA2 <3.5%)",
    karyotypeResult:
      effectiveType === "egg"
        ? "46,XX (Normal Female)"
        : "46,XY (Normal Male)",
    maternalGrandparents: "",
    paternalGrandparents: "",
    parents: "",
    siblings: "",
    artActRegistered: true,
    rule13InsuranceActive: true,
    lifetimeDonationLimitCompliant: true,
    registryToken: "",
  };
}
