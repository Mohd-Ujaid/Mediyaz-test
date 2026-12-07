"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Activity,
  Award,
  CheckCircle2,
  Dna,
  Edit,
  Heart,
  ShieldCheck,
  User,
} from "lucide-react";
import { INDIAN_STATES, getCitiesForState } from "@/config/indiaLocations";
import {
  ArtDonorItem,
  BLOOD_GROUPS,
  BODY_BUILDS,
  DonorDirectoryMode,
  DonorFormData,
  EDUCATION_LEVELS,
  EYE_COLORS,
  HAIR_COLORS,
  HAIR_TEXTURES,
  KARYOTYPE_FEMALE_OPTIONS,
  KARYOTYPE_MALE_OPTIONS,
  SKIN_TONES,
  THALASSEMIA_OPTIONS,
} from "../constants";
import { FormTabKey } from "../hooks/useArtDonorsDirectory";

interface DonorFormDialogProps {
  mode: DonorDirectoryMode;
  variant: "add" | "edit";
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeDonor: ArtDonorItem | null;
  formData: DonorFormData;
  setFormData: React.Dispatch<React.SetStateAction<DonorFormData>>;
  formTab: FormTabKey;
  setFormTab: (tab: FormTabKey) => void;
  submitting: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export function DonorFormDialog({
  mode,
  variant,
  open,
  onOpenChange,
  activeDonor,
  formData,
  setFormData,
  formTab,
  setFormTab,
  submitting,
  onSubmit,
}: DonorFormDialogProps) {
  const isEdit = variant === "edit";
  const isCompactSpecializedEdit = isEdit && mode !== "all";
  const effectiveType =
    mode === "egg" ? "egg" : mode === "sperm" ? "sperm" : formData.gameteType;
  const isEgg = effectiveType === "egg";

  const headerGradient =
    isEdit && mode === "all"
      ? "bg-gradient-to-r from-[#173037] via-[#214b53] to-[#285b63]"
      : isEgg
        ? "bg-gradient-to-r from-[#5a1428] via-[#831843] to-[#9d174d]"
        : "bg-gradient-to-r from-[#173037] via-[#214b53] to-[#285b63]";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[92vh] flex flex-col p-0 overflow-hidden rounded-3xl border-0 shadow-2xl">
        <DialogHeader className={`p-6 sm:p-7 text-white shrink-0 ${headerGradient}`}>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl sm:text-2xl font-bold flex items-center gap-2.5">
              {isEdit ? (
                <>
                  <Edit
                    className={`h-6 w-6 ${
                      mode === "egg" ? "text-rose-300" : "text-[#95e0b9]"
                    }`}
                  />
                  {mode === "egg"
                    ? `Edit Egg Donor (${activeDonor?.donorCode})`
                    : mode === "sperm"
                      ? `Edit Sperm Donor (${activeDonor?.donorCode})`
                      : `Edit Donor Profile (${activeDonor?.donorCode})`}
                </>
              ) : isEgg ? (
                "Register New Egg Donor (Oocyte)"
              ) : (
                <>
                  <Dna className="h-6 w-6 text-teal-300" />
                  Register New Sperm Donor (Semen)
                </>
              )}
            </DialogTitle>
            <span
              className={`text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider ${
                isEdit
                  ? "bg-white/20 text-white"
                  : isEgg
                    ? "bg-rose-950/50 text-rose-200 border border-rose-300/30"
                    : "bg-teal-950/50 text-teal-200 border border-teal-300/30"
              }`}
            >
              {isEdit
                ? isEgg
                  ? "Egg Donor"
                  : "Sperm Donor"
                : mode === "egg"
                  ? "Egg Donor DB"
                  : mode === "sperm"
                    ? "Sperm Donor DB"
                    : isEgg
                      ? "Female Donor Workflow"
                      : "Male Donor Workflow"}
            </span>
          </div>
          <DialogDescription className="text-xs sm:text-sm text-gray-200 mt-1">
            {isEdit
              ? mode === "egg"
                ? "Modify clinical, phenotypic, or compliance parameters in the Egg Donor database."
                : mode === "sperm"
                  ? "Modify clinical, phenotypic, or compliance parameters in the Sperm Donor database."
                  : "Modify clinical, phenotypic, or compliance parameters in MongoDB."
              : mode === "egg"
                ? "Registered female oocyte donors comply with Section 27 of the Indian ART Act 2021."
                : mode === "sperm"
                  ? "Registered male semen donors comply with mandatory cryopreservation protocols and ART Act 2021 regulations."
                  : isEgg
                    ? "Register a verified female oocyte donor with required ART Act 2021 reproductive and genetic screening compliance."
                    : "Register a verified male cryopreserved semen donor with complete pedigree and viral serology certification."}
          </DialogDescription>

          {!isCompactSpecializedEdit && (
            <div className="flex items-center gap-2 mt-5 pt-3 border-t border-white/15 overflow-x-auto scrollbar-hide">
              {[
                { id: "basic", label: "1. Basic & Gamete", icon: User },
                { id: "phenotype", label: "2. Phenotype & Traits", icon: mode === "sperm" ? Activity : User },
                {
                  id: "education",
                  label: isEgg ? "3. Career & Fertility" : "3. Career & Cryo",
                  icon: Award,
                },
                {
                  id: "viral",
                  label: "4. Viral Markers & Genetics",
                  icon: Activity,
                },
                { id: "pedigree", label: "5. Pedigree", icon: Heart },
                {
                  id: "compliance",
                  label: "6. Compliance",
                  icon: ShieldCheck,
                },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFormTab(tab.id as FormTabKey)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-1.5 ${
                      formTab === tab.id
                        ? isEdit && mode === "all"
                          ? "bg-white text-[#285b63] shadow-md"
                          : "bg-white text-gray-900 shadow-md"
                        : "text-gray-200 hover:bg-white/10"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          )}
        </DialogHeader>

        <form onSubmit={onSubmit} className="flex flex-col flex-1 overflow-hidden">
          {isCompactSpecializedEdit ? (
            <div className="p-6 sm:p-8 overflow-y-auto flex-1 space-y-6 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                    Donor Code
                  </label>
                  <Input
                    value={formData.donorCode}
                    onChange={(e) =>
                      setFormData({ ...formData, donorCode: e.target.value })
                    }
                    className="h-11 rounded-xl font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                    Availability Status
                  </label>
                  <select
                    value={formData.availability}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        availability: e.target.value as any,
                      })
                    }
                    className="w-full h-11 px-3.5 rounded-xl border border-input bg-background font-medium text-foreground cursor-pointer"
                  >
                    <option value="available">Available Immediately</option>
                    <option value="quarantine">Cryo Quarantine</option>
                    <option value="allocated">Allocated / Sold</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                    Age
                  </label>
                  <Input
                    type="number"
                    min={21}
                    max={isEgg ? 35 : 55}
                    value={formData.age}
                    onChange={(e) =>
                      setFormData({ ...formData, age: e.target.value })
                    }
                    className="h-11 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                    Blood Group
                  </label>
                  <select
                    value={formData.bloodType}
                    onChange={(e) =>
                      setFormData({ ...formData, bloodType: e.target.value })
                    }
                    className="w-full h-11 px-3.5 rounded-xl border border-input bg-background font-medium text-foreground cursor-pointer"
                  >
                    <option value="">Select Blood Group...</option>
                    {BLOOD_GROUPS.map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                    Skin Complexion
                  </label>
                  <select
                    value={formData.skinTone}
                    onChange={(e) =>
                      setFormData({ ...formData, skinTone: e.target.value })
                    }
                    className="w-full h-11 px-3.5 rounded-xl border border-input bg-background font-medium text-foreground cursor-pointer"
                  >
                    <option value="">Select Complexion...</option>
                    {SKIN_TONES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                    Height (cm)
                  </label>
                  <Input
                    type="number"
                    value={formData.heightCm}
                    onChange={(e) =>
                      setFormData({ ...formData, heightCm: e.target.value })
                    }
                    className="h-11 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                    Weight (kg)
                  </label>
                  <Input
                    type="number"
                    value={formData.weightKg}
                    onChange={(e) =>
                      setFormData({ ...formData, weightKg: e.target.value })
                    }
                    className="h-11 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                    Degree
                  </label>
                  <Input
                    value={formData.degree}
                    onChange={(e) =>
                      setFormData({ ...formData, degree: e.target.value })
                    }
                    className="h-11 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                    Profession
                  </label>
                  <Input
                    value={formData.profession}
                    onChange={(e) =>
                      setFormData({ ...formData, profession: e.target.value })
                    }
                    className="h-11 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                    Living Children
                  </label>
                  <Input
                    type="number"
                    value={formData.livingChildren}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        livingChildren: e.target.value,
                      })
                    }
                    className="h-11 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                    State
                  </label>
                  <select
                    value={formData.state || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        state: e.target.value,
                        city: "",
                      })
                    }
                    className="w-full h-11 px-3.5 rounded-xl border border-input bg-background font-medium text-foreground cursor-pointer text-xs"
                  >
                    <option value="">Select State...</option>
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                    City
                  </label>
                  <select
                    value={formData.city || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, city: e.target.value })
                    }
                    className="w-full h-11 px-3.5 rounded-xl border border-input bg-background font-medium text-foreground cursor-pointer text-xs"
                  >
                    <option value="">Select City...</option>
                    {getCitiesForState(formData.state || "").map((ct) => (
                      <option key={ct} value={ct}>
                        {ct}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {mode === "egg" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                      Husband&apos;s Full Name
                    </label>
                    <Input
                      value={formData.husbandName}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          husbandName: e.target.value,
                        })
                      }
                      placeholder="Husband Name"
                      className="h-11 rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                      Husband&apos;s Occupation
                    </label>
                    <Input
                      value={formData.husbandOccupation}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          husbandOccupation: e.target.value,
                        })
                      }
                      placeholder="e.g. Engineer"
                      className="h-11 rounded-xl text-xs"
                    />
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-6 sm:p-8 overflow-y-auto flex-1 space-y-6 text-xs sm:text-sm">
              {/* TAB 1: BASIC */}
              {formTab === "basic" && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                        {mode === "all" ? (
                          <>
                            Gamete Type <span className="text-rose-500">*</span>
                          </>
                        ) : (
                          "Gamete Category"
                        )}
                      </label>
                      {mode === "all" ? (
                        <select
                          value={formData.gameteType}
                          onChange={(e) => {
                            const val = e.target.value as "egg" | "sperm";
                            setFormData({
                              ...formData,
                              gameteType: val,
                              karyotypeResult:
                                val === "egg"
                                  ? "46,XX (Normal Female)"
                                  : "46,XY (Normal Male)",
                              availabilityLabel:
                                val === "egg"
                                  ? "Available Immediately (Vitrified)"
                                  : "Available Immediately (Cryopreserved)",
                            });
                          }}
                          className="w-full h-11 px-3.5 rounded-xl border border-input bg-background font-semibold text-foreground focus:outline-hidden focus:border-brand-600 cursor-pointer"
                        >
                          <option value="egg">
                            Egg Donor (Oocyte / Female)
                          </option>
                          <option value="sperm">
                            Sperm Donor (Semen / Male)
                          </option>
                        </select>
                      ) : (
                        <input
                          disabled
                          value={
                            isEgg
                              ? "Egg Donor (Oocyte / Female)"
                              : "Sperm Donor (Semen / Male)"
                          }
                          className="w-full h-11 px-3.5 rounded-xl border bg-muted/40 font-semibold text-foreground cursor-not-allowed"
                        />
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                        {isEdit
                          ? "Donor Code"
                          : "Donor Code (Auto if empty)"}
                      </label>
                      <Input
                        value={formData.donorCode}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            donorCode: e.target.value,
                          })
                        }
                        placeholder={
                          isEgg ? "e.g. MED-ED-2104" : "e.g. MED-SD-1093"
                        }
                        className="h-11 rounded-xl font-mono text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                        Availability Status{" "}
                        {!isEdit && <span className="text-rose-500">*</span>}
                      </label>
                      <select
                        value={formData.availability}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            availability: e.target.value as any,
                          })
                        }
                        className="w-full h-11 px-3.5 rounded-xl border border-input bg-background font-medium text-foreground cursor-pointer"
                      >
                        <option value="available">Available Immediately</option>
                        <option value="quarantine">
                          Cryo Quarantine Phase
                        </option>
                        <option value="allocated">
                          {mode === "all" ? "Allocated" : "Allocated / Sold"}
                        </option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                        {mode === "egg"
                          ? "Age (21-35 Yrs)"
                          : mode === "sperm"
                            ? "Age (21-55 Yrs)"
                            : "Age (Years)"}{" "}
                        {!isEdit && <span className="text-rose-500">*</span>}
                      </label>
                      <Input
                        type="number"
                        min={isEdit && mode === "all" ? 18 : 21}
                        max={isEgg ? 35 : 55}
                        value={formData.age}
                        onChange={(e) =>
                          setFormData({ ...formData, age: e.target.value })
                        }
                        placeholder={isEgg ? "e.g. 26" : "e.g. 28"}
                        className="h-11 rounded-xl text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                        Blood Group{" "}
                        {!isEdit && <span className="text-rose-500">*</span>}
                      </label>
                      <select
                        value={formData.bloodType}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            bloodType: e.target.value,
                          })
                        }
                        className="w-full h-11 px-3.5 rounded-xl border border-input bg-background font-medium text-foreground cursor-pointer"
                      >
                        <option value="">Select Blood Group...</option>
                        {BLOOD_GROUPS.map((bg) => (
                          <option key={bg} value={bg}>
                            {bg}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                        Rh Factor
                      </label>
                      <select
                        value={formData.rhFactor}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            rhFactor: e.target.value as any,
                          })
                        }
                        className="w-full h-11 px-3.5 rounded-xl border border-input bg-background font-medium text-foreground cursor-pointer"
                      >
                        <option value="Positive">Positive (+)</option>
                        <option value="Negative">Negative (-)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                        Height (cm){" "}
                        {!isEdit && <span className="text-rose-500">*</span>}
                      </label>
                      <Input
                        type="number"
                        value={formData.heightCm}
                        onChange={(e) =>
                          setFormData({ ...formData, heightCm: e.target.value })
                        }
                        placeholder={isEgg ? "e.g. 165" : "e.g. 178"}
                        className="h-11 rounded-xl text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                        Weight (kg){" "}
                        {!isEdit && <span className="text-rose-500">*</span>}
                      </label>
                      <Input
                        type="number"
                        value={formData.weightKg}
                        onChange={(e) =>
                          setFormData({ ...formData, weightKg: e.target.value })
                        }
                        placeholder={isEgg ? "e.g. 56" : "e.g. 72"}
                        className="h-11 rounded-xl text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                        Availability Badge Label
                      </label>
                      <Input
                        value={formData.availabilityLabel}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            availabilityLabel: e.target.value,
                          })
                        }
                        placeholder={
                          isEgg
                            ? "e.g. Available Immediately (Vitrified)"
                            : "e.g. Available Immediately (Cryopreserved)"
                        }
                        className="h-11 rounded-xl text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: PHENOTYPE */}
              {formTab === "phenotype" && (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                        Skin Complexion{" "}
                        {!isEdit && <span className="text-rose-500">*</span>}
                      </label>
                      <select
                        value={formData.skinTone}
                        onChange={(e) =>
                          setFormData({ ...formData, skinTone: e.target.value })
                        }
                        className="w-full h-11 px-3.5 rounded-xl border border-input bg-background font-medium text-foreground cursor-pointer"
                      >
                        <option value="">Select Complexion...</option>
                        {SKIN_TONES.map((tone) => (
                          <option key={tone} value={tone}>
                            {tone}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                        Eye Color{" "}
                        {!isEdit && <span className="text-rose-500">*</span>}
                      </label>
                      <select
                        value={formData.eyeColor}
                        onChange={(e) =>
                          setFormData({ ...formData, eyeColor: e.target.value })
                        }
                        className="w-full h-11 px-3.5 rounded-xl border border-input bg-background font-medium text-foreground cursor-pointer"
                      >
                        <option value="">Select Eye Color...</option>
                        {EYE_COLORS.map((color) => (
                          <option key={color} value={color}>
                            {color}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                        Hair Color{" "}
                        {!isEdit && <span className="text-rose-500">*</span>}
                      </label>
                      <select
                        value={formData.hairColor}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            hairColor: e.target.value,
                          })
                        }
                        className="w-full h-11 px-3.5 rounded-xl border border-input bg-background font-medium text-foreground cursor-pointer"
                      >
                        <option value="">Select Hair Color...</option>
                        {HAIR_COLORS.map((color) => (
                          <option key={color} value={color}>
                            {color}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                        Hair Texture
                      </label>
                      <select
                        value={formData.hairTexture}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            hairTexture: e.target.value,
                          })
                        }
                        className="w-full h-11 px-3.5 rounded-xl border border-input bg-background font-medium text-foreground cursor-pointer"
                      >
                        <option value="">Select Hair Texture...</option>
                        {HAIR_TEXTURES.map((tex) => (
                          <option key={tex} value={tex}>
                            {tex}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                        Body Build
                      </label>
                      <select
                        value={formData.bodyBuild}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            bodyBuild: e.target.value,
                          })
                        }
                        className="w-full h-11 px-3.5 rounded-xl border border-input bg-background font-medium text-foreground cursor-pointer"
                      >
                        <option value="">Select Body Build...</option>
                        {BODY_BUILDS.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                        Ethnicity{" "}
                        {!isEdit && <span className="text-rose-500">*</span>}
                      </label>
                      <Input
                        value={formData.ethnicity}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            ethnicity: e.target.value,
                          })
                        }
                        placeholder="e.g. North Indian, South Indian"
                        className="h-11 rounded-xl text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                        Ancestry Region
                      </label>
                      <Input
                        value={formData.ancestryRegion}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            ancestryRegion: e.target.value,
                          })
                        }
                        placeholder="e.g. Delhi / Punjab"
                        className="h-11 rounded-xl text-xs"
                      />
                    </div>
                  </div>

                  {mode !== "all" && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                          State
                        </label>
                        <select
                          value={formData.state || ""}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              state: e.target.value,
                              city: "",
                            })
                          }
                          className="w-full h-11 px-3.5 rounded-xl border border-input bg-background font-medium text-foreground cursor-pointer text-xs"
                        >
                          <option value="">Select State...</option>
                          {INDIAN_STATES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                          City
                        </label>
                        <select
                          value={formData.city || ""}
                          onChange={(e) =>
                            setFormData({ ...formData, city: e.target.value })
                          }
                          className="w-full h-11 px-3.5 rounded-xl border border-input bg-background font-medium text-foreground cursor-pointer text-xs"
                        >
                          <option value="">Select City...</option>
                          {getCitiesForState(formData.state || "").map((ct) => (
                            <option key={ct} value={ct}>
                              {ct}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                        Religion
                      </label>
                      <Input
                        value={formData.religion}
                        onChange={(e) =>
                          setFormData({ ...formData, religion: e.target.value })
                        }
                        placeholder="e.g. Hindu, Sikh"
                        className="h-11 rounded-xl text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                        Mother Tongue
                      </label>
                      <Input
                        value={formData.motherTongue}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            motherTongue: e.target.value,
                          })
                        }
                        placeholder="e.g. Hindi, Punjabi"
                        className="h-11 rounded-xl text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                        Languages (comma-separated)
                      </label>
                      <Input
                        value={formData.languagesStr}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            languagesStr: e.target.value,
                          })
                        }
                        placeholder="e.g. Hindi, English"
                        className="h-11 rounded-xl text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: EDUCATION & FERTILITY / CRYO */}
              {formTab === "education" && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                        Education Level
                      </label>
                      <select
                        value={formData.educationLevel}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            educationLevel: e.target.value,
                          })
                        }
                        className="w-full h-11 px-3.5 rounded-xl border border-input bg-background font-medium text-foreground cursor-pointer"
                      >
                        <option value="">Select Education Level...</option>
                        {EDUCATION_LEVELS.map((ed) => (
                          <option key={ed.value} value={ed.value}>
                            {ed.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                        Degree / Qualification{" "}
                        {!isEdit && <span className="text-rose-500">*</span>}
                      </label>
                      <Input
                        value={formData.degree}
                        onChange={(e) =>
                          setFormData({ ...formData, degree: e.target.value })
                        }
                        placeholder="e.g. M.Tech in Data Science"
                        className="h-11 rounded-xl text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                        Current Profession{" "}
                        {!isEdit && <span className="text-rose-500">*</span>}
                      </label>
                      <Input
                        value={formData.profession}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            profession: e.target.value,
                          })
                        }
                        placeholder="e.g. Senior Software Architect"
                        className="h-11 rounded-xl text-xs"
                      />
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl border bg-muted/20 space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold text-xs text-foreground uppercase tracking-wider">
                        {isEgg
                          ? "Oocyte Donor Reproductive History (ART Act 2021)"
                          : "Semen Analysis & Cryo Quality Records"}
                      </h4>
                      <span
                        className={`text-[11px] font-semibold ${
                          isEgg ? "text-rose-600" : "text-teal-700"
                        }`}
                      >
                        {isEgg
                          ? "Must have at least 1 living child (age ≥ 3)"
                          : "WHO 6th Edition Verified"}
                      </span>
                    </div>

                    <div
                      className={`grid grid-cols-1 ${
                        isEgg ? "sm:grid-cols-3" : "sm:grid-cols-2"
                      } gap-5`}
                    >
                      <div>
                        <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                          Proven Fertility Details
                        </label>
                        <Input
                          value={formData.provenFertility}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              provenFertility: e.target.value,
                            })
                          }
                          placeholder={
                            isEgg
                              ? "e.g. Mother of 1 healthy daughter (4 years old)"
                              : "e.g. Post-thaw motility 55%, count > 45M/ml"
                          }
                          className="h-11 rounded-xl text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                          Living Children{" "}
                          {isEgg && <span className="text-rose-500">*</span>}
                        </label>
                        <Input
                          type="number"
                          min={isEgg ? 1 : 0}
                          value={formData.livingChildren}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              livingChildren: e.target.value,
                            })
                          }
                          className="h-11 rounded-xl text-xs"
                        />
                      </div>
                      {isEgg && (
                        <div>
                          <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                            Previous Abortions
                          </label>
                          <Input
                            type="number"
                            min={0}
                            value={formData.abortion}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                abortion: e.target.value,
                              })
                            }
                            className="h-11 rounded-xl text-xs"
                          />
                        </div>
                      )}
                    </div>

                    {!isEgg && (
                      <div className="text-[11px] text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/40 p-3 rounded-xl border border-teal-200/50 flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#285b63]" />
                        <span>
                          Cryopreservation requires 6-month serological
                          quarantine re-test under ICMR and ART Act 2021
                          guidelines.
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                        Talents &amp; Skills
                      </label>
                      <Input
                        value={formData.talentsStr}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            talentsStr: e.target.value,
                          })
                        }
                        placeholder="e.g. Classical Music, Chess"
                        className="h-11 rounded-xl text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                        Hobbies &amp; Interests
                      </label>
                      <Input
                        value={formData.hobbiesStr}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            hobbiesStr: e.target.value,
                          })
                        }
                        placeholder="e.g. Photography, Hiking, Reading"
                        className="h-11 rounded-xl text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                      Altruistic Motivation &amp; Donor Statement
                    </label>
                    <textarea
                      rows={3}
                      value={formData.donorStatement}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          donorStatement: e.target.value,
                        })
                      }
                      placeholder="Enter the donor's altruistic personal quote or motivation..."
                      className="w-full p-3.5 rounded-xl border border-input bg-background text-xs sm:text-sm"
                    />
                  </div>
                </div>
              )}

              {/* TAB 4: VIRAL */}
              {formTab === "viral" && (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
                    {[
                      { key: "hiv", label: "HIV 1 & 2" },
                      { key: "hbsAg", label: "HBsAg (Hep B)" },
                      { key: "hcv", label: "HCV (Hep C)" },
                      { key: "vdrl", label: "Syphilis (VDRL)" },
                    ].map((field) => (
                      <div key={field.key}>
                        <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                          {field.label}
                        </label>
                        <select
                          value={(formData as any)[field.key]}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              [field.key]: e.target.value,
                            })
                          }
                          className="w-full h-11 px-3.5 rounded-xl border border-input bg-background font-bold text-emerald-600 cursor-pointer"
                        >
                          <option value="Non-Reactive">Non-Reactive</option>
                          <option value="Reactive">Reactive</option>
                        </select>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                        Thalassemia Screening (HPLC)
                      </label>
                      <select
                        value={formData.thalassemiaStatus}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            thalassemiaStatus: e.target.value,
                          })
                        }
                        className="w-full h-11 px-3.5 rounded-xl border border-input bg-background font-medium text-foreground cursor-pointer"
                      >
                        {THALASSEMIA_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                        Cytogenetic Karyotype
                      </label>
                      <select
                        value={formData.karyotypeResult}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            karyotypeResult: e.target.value,
                          })
                        }
                        className="w-full h-11 px-3.5 rounded-xl border border-input bg-background font-medium text-foreground cursor-pointer"
                      >
                        {(isEgg
                          ? KARYOTYPE_FEMALE_OPTIONS
                          : KARYOTYPE_MALE_OPTIONS
                        ).map((k) => (
                          <option key={k} value={k}>
                            {k}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 5: PEDIGREE */}
              {formTab === "pedigree" && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                        Maternal Grandparents Medical History
                      </label>
                      <textarea
                        rows={3}
                        value={formData.maternalGrandparents}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            maternalGrandparents: e.target.value,
                          })
                        }
                        placeholder="Healthy longevity, no hereditary disorders..."
                        className="w-full p-3.5 rounded-xl border border-input bg-background text-xs sm:text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                        Paternal Grandparents Medical History
                      </label>
                      <textarea
                        rows={3}
                        value={formData.paternalGrandparents}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            paternalGrandparents: e.target.value,
                          })
                        }
                        placeholder="Active longevity, good cardiovascular health..."
                        className="w-full p-3.5 rounded-xl border border-input bg-background text-xs sm:text-sm"
                      />
                    </div>

                    {mode === "egg" ? (
                      <>
                        <div>
                          <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                            Husband&apos;s Full Name
                          </label>
                          <Input
                            value={formData.husbandName}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                husbandName: e.target.value,
                              })
                            }
                            placeholder="e.g. Rajesh Kumar"
                            className="h-11 rounded-xl text-xs"
                          />
                          <p className="text-[10px] text-muted-foreground mt-1">
                            Under ART Act 2021, oocyte donor is registered with
                            husband consent.
                          </p>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                            Husband&apos;s Occupation
                          </label>
                          <Input
                            value={formData.husbandOccupation}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                husbandOccupation: e.target.value,
                              })
                            }
                            placeholder="e.g. Software Engineer / Business"
                            className="h-11 rounded-xl text-xs"
                          />
                        </div>
                      </>
                    ) : (
                      <div>
                        <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                          Parents History
                        </label>
                        <textarea
                          rows={3}
                          value={formData.parents}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              parents: e.target.value,
                            })
                          }
                          placeholder="Both parents healthy and active..."
                          className="w-full p-3.5 rounded-xl border border-input bg-background text-xs sm:text-sm"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                        Siblings History
                      </label>
                      <textarea
                        rows={3}
                        value={formData.siblings}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            siblings: e.target.value,
                          })
                        }
                        placeholder="All siblings in excellent health..."
                        className="w-full p-3.5 rounded-xl border border-input bg-background text-xs sm:text-sm"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 6: COMPLIANCE */}
              {formTab === "compliance" && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                        National Registry Compliance Token
                      </label>
                      <Input
                        value={formData.registryToken}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            registryToken: e.target.value,
                          })
                        }
                        placeholder="e.g. REG-2026-IND-DEL-00412"
                        className="h-11 rounded-xl font-mono text-xs"
                      />
                    </div>

                    <div className="space-y-3 pt-2">
                      <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl border border-input bg-muted/20">
                        <input
                          type="checkbox"
                          checked={formData.artActRegistered}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              artActRegistered: e.target.checked,
                            })
                          }
                          className={`rounded h-4 w-4 ${
                            mode === "egg" ? "text-rose-600" : "text-[#285b63]"
                          }`}
                        />
                        <div>
                          <div className="font-semibold text-xs text-foreground">
                            ART Act 2021 Registered
                          </div>
                          <div className="text-[11px] text-muted-foreground">
                            Logged with National ART Registry
                          </div>
                        </div>
                      </label>

                      <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl border border-input bg-muted/20">
                        <input
                          type="checkbox"
                          checked={formData.rule13InsuranceActive}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              rule13InsuranceActive: e.target.checked,
                            })
                          }
                          className={`rounded h-4 w-4 ${
                            mode === "egg" ? "text-rose-600" : "text-[#285b63]"
                          }`}
                        />
                        <div>
                          <div className="font-semibold text-xs text-foreground">
                            Rule 13 Medical Insurance Active
                          </div>
                          <div className="text-[11px] text-muted-foreground">
                            Mandatory 12-month clinical underwriting
                          </div>
                        </div>
                      </label>

                      <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl border border-input bg-muted/20">
                        <input
                          type="checkbox"
                          checked={formData.lifetimeDonationLimitCompliant}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              lifetimeDonationLimitCompliant: e.target.checked,
                            })
                          }
                          className={`rounded h-4 w-4 ${
                            mode === "egg" ? "text-rose-600" : "text-[#285b63]"
                          }`}
                        />
                        <div>
                          <div className="font-semibold text-xs text-foreground">
                            Lifetime Donation Limit Compliant
                          </div>
                          <div className="text-[11px] text-muted-foreground">
                            Single cycle compliant under Section 27(2)
                          </div>
                        </div>
                      </label>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="p-5 bg-muted/20 border-t flex items-center justify-between shrink-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="rounded-xl h-11 px-5 text-xs font-semibold"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className={`rounded-xl h-11 px-7 text-white text-xs font-bold shadow-md ${
                isEdit && mode === "all"
                  ? "bg-[#285b63] hover:bg-[#1d444a]"
                  : isEgg
                    ? "bg-rose-600 hover:bg-rose-700"
                    : "bg-[#285b63] hover:bg-[#1d444a]"
              }`}
            >
              {submitting
                ? isEdit
                  ? "Updating..."
                  : mode === "egg"
                    ? "Saving to Egg DB..."
                    : mode === "sperm"
                      ? "Saving to Sperm DB..."
                      : "Saving to Database..."
                : isEdit
                  ? mode === "egg"
                    ? "Update Egg Donor Profile"
                    : mode === "sperm"
                      ? "Update Sperm Donor Profile"
                      : "Update ART Donor Profile"
                  : isEgg
                    ? "Create Egg Donor Profile"
                    : "Create Sperm Donor Profile"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
