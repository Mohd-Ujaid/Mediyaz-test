import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { ArtDonor } from "@/models/ArtDonor";
import { auth } from "@/server/auth";
import { headers } from "next/headers";
import { requireStaffActor, requireSuperAdminForDelete } from "@/lib/rbac/guard";

const ALLOWED_DONOR_FIELDS = new Set([
  "gameteType",
  "availability",
  "availabilityLabel",
  "age",
  "bloodType",
  "rhFactor",
  "heightCm",
  "heightFormatted",
  "weightKg",
  "bmi",
  "eyeColor",
  "hairColor",
  "hairTexture",
  "skinTone",
  "bodyBuild",
  "ethnicity",
  "ancestryRegion",
  "husbandName",
  "husbandOccupation",
  "state",
  "city",
  "religion",
  "motherTongue",
  "languages",
  "educationLevel",
  "degree",
  "profession",
  "provenFertility",
  "livingChildren",
  "abortion",
  "talents",
  "hobbies",
  "donorStatement",
  "avatarColor",
  "viralMarkers",
  "geneticScreenings",
  "familyPedigree",
  "statutoryCompliance",
]);

function stripDangerousKeys(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(stripDangerousKeys);
  }
  if (value && typeof value === "object") {
    const clean: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (
        k.startsWith("$") ||
        k === "__proto__" ||
        k === "constructor" ||
        k === "prototype" ||
        k === "_id" ||
        k === "donorCode"
      ) {
        continue;
      }
      clean[k] = stripDangerousKeys(v);
    }
    return clean;
  }
  return value;
}

function sanitizeDonorUpdate(raw: unknown): Record<string, any> {
  const sanitized: Record<string, any> = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return sanitized;
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!ALLOWED_DONOR_FIELDS.has(key)) continue;
    sanitized[key] = stripDangerousKeys(value);
  }
  return sanitized;
}

function formatHeight(heightCm: number): string {
  const totalInches = Math.round(heightCm / 2.54);
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  return `${feet}'${inches}" (${heightCm} cm)`;
}

function calculateBmi(heightCm: number, weightKg: number): number {
  if (!heightCm || !weightKg) return 21;
  const meters = heightCm / 100;
  return +(weightKg / (meters * meters)).toFixed(1);
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { errorResponse } = await requireStaffActor();
    if (errorResponse) return errorResponse;

    await connectToDatabase();
    const { id } = await params;

    const donor = await ArtDonor.findById(id);
    if (!donor) {
      return NextResponse.json(
        { success: false, error: "Donor profile not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, donor });
  } catch (error: any) {
    console.error("GET /api/art-donors/[id] error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch donor" },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const reqHeaders = await headers();
    const session = await auth.api.getSession({ headers: reqHeaders });
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized: Please log in." }, { status: 401 });
    }

    const role = (session.user as any)?.role;
    const permissions = (session.user as any)?.permissions || [];
    const isAllowed = ["ADMIN", "SUPER_ADMIN", "STAFF"].includes(role) || permissions.includes("VIEW_REGISTRATIONS");
    if (!isAllowed) {
      return NextResponse.json({ success: false, error: "Forbidden: Access Denied." }, { status: 403 });
    }

    await connectToDatabase();
    const { id } = await params;
    const rawBody = await req.json();
    const sanitizedUpdate = sanitizeDonorUpdate(rawBody);

    const donor = await ArtDonor.findById(id);
    if (!donor) {
      return NextResponse.json(
        { success: false, error: "Donor profile not found" },
        { status: 404 }
      );
    }

    // Recompute height formatted and BMI if height/weight changed
    if (sanitizedUpdate.heightCm || sanitizedUpdate.weightKg) {
      const heightCm = Number(sanitizedUpdate.heightCm || donor.heightCm);
      const weightKg = Number(sanitizedUpdate.weightKg || donor.weightKg);
      sanitizedUpdate.heightCm = heightCm;
      sanitizedUpdate.weightKg = weightKg;
      sanitizedUpdate.bmi = calculateBmi(heightCm, weightKg);
      if (!sanitizedUpdate.heightFormatted) {
        sanitizedUpdate.heightFormatted = formatHeight(heightCm);
      }
    }

    // Sync viral markers with infectious serology if updated
    if (sanitizedUpdate.viralMarkers && typeof sanitizedUpdate.viralMarkers === "object") {
      sanitizedUpdate.viralMarkers = {
        ...donor.viralMarkers,
        ...sanitizedUpdate.viralMarkers,
      };
      if (sanitizedUpdate.geneticScreenings?.infectiousSerology) {
        sanitizedUpdate.geneticScreenings.infectiousSerology.hiv = sanitizedUpdate.viralMarkers.hiv;
        sanitizedUpdate.geneticScreenings.infectiousSerology.hbsAg = sanitizedUpdate.viralMarkers.hbsAg;
        sanitizedUpdate.geneticScreenings.infectiousSerology.hcv = sanitizedUpdate.viralMarkers.hcv;
        sanitizedUpdate.geneticScreenings.infectiousSerology.vdrl = sanitizedUpdate.viralMarkers.vdrl;
      }
    }

    // Update availability label if availability changed
    if (sanitizedUpdate.availability && !sanitizedUpdate.availabilityLabel) {
      sanitizedUpdate.availabilityLabel =
        sanitizedUpdate.availability === "available"
          ? "Available Immediately (Vitrified)"
          : sanitizedUpdate.availability === "quarantine"
          ? "Cryo-Quarantine Phase"
          : "Allocated";
    }

    const updatedDonor = await ArtDonor.findByIdAndUpdate(
      id,
      { $set: sanitizedUpdate },
      { new: true, runValidators: true }
    );

    return NextResponse.json({
      success: true,
      message: "Donor profile updated successfully!",
      donor: updatedDonor,
    });
  } catch (error: any) {
    console.error("PUT /api/art-donors/[id] error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update donor" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { errorResponse } = await requireSuperAdminForDelete();
    if (errorResponse) return errorResponse;

    await connectToDatabase();
    const { id } = await params;

    const donor = await ArtDonor.findById(id);
    if (!donor) {
      return NextResponse.json(
        { success: false, error: "Donor profile not found" },
        { status: 404 }
      );
    }

    await ArtDonor.findByIdAndDelete(id);

    return NextResponse.json({
      success: true,
      message: `Donor profile ${donor.donorCode} deleted successfully!`,
    });
  } catch (error: any) {
    console.error("DELETE /api/art-donors/[id] error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete donor" },
      { status: 500 }
    );
  }
}
