import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { ArtEggDonor } from "@/models/ArtEggDonor";
import { ArtDonor } from "@/models/ArtDonor";
import { auth } from "@/server/auth";
import { headers } from "next/headers";
import { requireStaffActor, requireSuperAdminForDelete } from "@/lib/rbac/guard";

const ALLOWED_EGG_DONOR_FIELDS = new Set([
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

function sanitizeEggDonorUpdate(raw: unknown): Record<string, any> {
  const sanitized: Record<string, any> = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return sanitized;
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!ALLOWED_EGG_DONOR_FIELDS.has(key)) continue;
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

// GET single egg donor
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { errorResponse } = await requireStaffActor();
    if (errorResponse) return errorResponse;

    await connectToDatabase();
    const { id } = await params;
    const donor = await ArtEggDonor.findById(id);
    if (!donor) {
      return NextResponse.json({ success: false, error: "Egg donor not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, donor });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

// PUT: Update egg donor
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
    const sanitizedUpdate = sanitizeEggDonorUpdate(rawBody);

    if (sanitizedUpdate.heightCm) {
      sanitizedUpdate.heightFormatted = formatHeight(Number(sanitizedUpdate.heightCm));
    }
    if (sanitizedUpdate.heightCm && sanitizedUpdate.weightKg) {
      sanitizedUpdate.bmi = calculateBmi(Number(sanitizedUpdate.heightCm), Number(sanitizedUpdate.weightKg));
    }

    const updated = await ArtEggDonor.findByIdAndUpdate(
      id,
      { $set: sanitizedUpdate },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updated) {
      return NextResponse.json({ success: false, error: "Egg donor not found" }, { status: 404 });
    }

    // Sync to art_donors
    try {
      await ArtDonor.findOneAndUpdate({ donorCode: updated.donorCode }, { $set: sanitizedUpdate });
    } catch (syncErr) {
      console.warn("Sync to art_donors error:", syncErr);
    }

    return NextResponse.json({ success: true, donor: updated });
  } catch (err: any) {
    console.error("PUT /api/art-donors/egg/[id] error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

// DELETE: Delete egg donor
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { errorResponse } = await requireSuperAdminForDelete();
    if (errorResponse) return errorResponse;

    await connectToDatabase();
    const { id } = await params;
    const deleted = await ArtEggDonor.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ success: false, error: "Egg donor not found" }, { status: 404 });
    }

    // Sync deletion to art_donors
    try {
      await ArtDonor.findOneAndDelete({ donorCode: deleted.donorCode });
    } catch (syncErr) {
      console.warn("Sync delete to art_donors error:", syncErr);
    }

    return NextResponse.json({ success: true, message: "Egg donor deleted successfully." });
  } catch (err: any) {
    console.error("DELETE /api/art-donors/egg/[id] error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
