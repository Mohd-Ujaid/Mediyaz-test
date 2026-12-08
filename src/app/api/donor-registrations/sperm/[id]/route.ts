import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { SpermDonorRegistration } from "@/models/SpermDonorRegistration";
import { auth } from "@/server/auth";
import { headers } from "next/headers";
import { Hospital } from "@/models/Hospital";
import {
  computeSpermDonorManagementStatus,
  mergeWithDotNotation,
  hasUploadedViralMarkersReport,
  hasUploadedBloodReport,
} from "@/features/donor-registration/utils/sperm-donor-status";
import { requireSuperAdminForDelete } from "@/lib/rbac/guard";

const SPERM_MUTABLE_TOP_KEYS = new Set<string>([
  "personalInfo",
  "contactInfo",
  "medicalInfo",
  "donorInfo",
  "labReports",
  "documents",
  "emergencyContact",
  "consent",
  "referral",
  "affidavit",
  "recruitmentDate",
  "supplyDate",
  "pickupDate",
  "adminNotes",
  "currentStep",
  "donorId",
  "assignedBranch",
  "assignmentReason",
  "certificateIssued",
  "certificateIssuedAt",
  "certificateIssuedBy",
  "documentVerification",
  "screeningResults",
  "cycleDetails",
  "clinicalNotes",
  "medicalClearance",
  "counselingNotes",
  "form13Status",
  "form13Url",
  "form13Date",
  "artBankCode",
  "icmrId",
  "aadhaarVerified",
  "agentCode",
  "semenAnalysisDetails",
  "storageDetails",
  "investigations",
  "physicalExamination",
  "form13",
  "form14",
  "assignedDoctor",
  "assignedDoctorId",
  "assignedBranchId",
  "pickupLocation",
  "opuLocation",
]);

const SPERM_PRIVILEGED_KEYS = new Set<string>([
  "status",
  "assignedHospital",
  "hospitalDealType",
  "clinicDeal",
  "donorDeal",
  "agentPayout",
  "agentId",
  "isDonorPaid",
  "paidAt",
  "paidBy",
  "paymentReference",
]);

const SPERM_NESTED_PREFIXES = new Set<string>([
  "personalInfo",
  "contactInfo",
  "medicalInfo",
  "donorInfo",
  "labReports",
  "documents",
  "emergencyContact",
  "consent",
  "referral",
  "documentVerification",
  "screeningResults",
  "cycleDetails",
  "semenAnalysisDetails",
  "storageDetails",
  "investigations",
  "physicalExamination",
  "form13",
  "form14",
]);

const SPERM_PRIVILEGED_NESTED_PREFIXES = new Set<string>([
  "clinicDeal",
  "donorDeal",
  "agentPayout",
]);

function pickAllowedSpermUpdate(raw: Record<string, any>, canEditPrivileged: boolean): Record<string, any> {
  const out: Record<string, any> = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;

  for (const [key, value] of Object.entries(raw)) {
    if (!key || key.startsWith("$") || key.includes("__proto__") || key.includes("constructor") || key.includes("prototype")) {
      continue;
    }
    if (SPERM_MUTABLE_TOP_KEYS.has(key)) {
      out[key] = value;
      continue;
    }
    if (canEditPrivileged && SPERM_PRIVILEGED_KEYS.has(key)) {
      out[key] = value;
      continue;
    }
    if (key.includes(".")) {
      const root = key.split(".")[0];
      if (SPERM_NESTED_PREFIXES.has(root) || (canEditPrivileged && SPERM_PRIVILEGED_NESTED_PREFIXES.has(root))) {
        out[key] = value;
      }
    }
  }
  return out;
}

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const reqHeaders = await headers();
    let session = await auth.api.getSession({ headers: reqHeaders }).catch(() => null);
    if (!session) {
      session = await auth.api.getSession({ headers: req.headers }).catch(() => null);
    }

    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized: Please log in." }, { status: 401 });
    }

    const role = (session.user as any)?.role;
    const permissions = (session.user as any)?.permissions || [];
    const isAllowed =
      ["ADMIN", "SUPER_ADMIN", "STAFF", "DOCTOR", "RECEPTIONIST"].includes(role) ||
      permissions.includes("VIEW_REGISTRATIONS") ||
      permissions.includes("VIEW_REG_CHECKS");

    if (!isAllowed) {
      return NextResponse.json({ success: false, error: "Forbidden: Access Denied." }, { status: 403 });
    }

    const { id } = await params;
    await connectToDatabase();
    const _forceRegister = Hospital.modelName;

    let registration = await SpermDonorRegistration.findOne({
      $or: [{ registrationId: id }, { _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }],
    }).populate("assignedHospital");

    if (!registration) {
      return NextResponse.json({ success: false, error: "Registration not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, registration });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const reqHeaders = await headers();
    let session = await auth.api.getSession({ headers: reqHeaders }).catch(() => null);
    if (!session) {
      session = await auth.api.getSession({ headers: req.headers }).catch(() => null);
    }

    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const role = (session.user as any)?.role;
    const permissions = (session.user as any)?.permissions || [];
    const isAllowed =
      ["ADMIN", "SUPER_ADMIN", "MANAGER", "STAFF", "DOCTOR", "RECEPTIONIST"].includes(role) ||
      permissions.includes("EDIT_REGISTRATIONS") ||
      permissions.includes("APPROVE_REGISTRATIONS");

    if (!isAllowed) {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }

    const canEditPrivileged =
      ["ADMIN", "SUPER_ADMIN", "MANAGER"].includes(role) ||
      permissions.includes("APPROVE_REGISTRATIONS") ||
      permissions.includes("MANAGE_LEDGER");

    await connectToDatabase();
    const rawBody = await req.json();
    const body = pickAllowedSpermUpdate(rawBody, canEditPrivileged);

    let existing = await SpermDonorRegistration.findOne({
      $or: [{ registrationId: id }, { _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }],
    });

    if (!existing) {
      return NextResponse.json({ success: false, error: "Registration not found" }, { status: 404 });
    }

    const userName = (session.user as any)?.name || (session.user as any)?.email || "Admin";

    // Audit and review attribution
    if (body.status && body.status !== existing.status) {
      body.reviewedBy = userName;
      body.reviewedAt = new Date();
    }

    // Hospital Assignment History Tracking
    if (body.assignedHospital !== undefined) {
      const oldHospitalId = existing.assignedHospital?.toString();
      const newHospitalId = body.assignedHospital ? body.assignedHospital.toString() : null;

      if (oldHospitalId !== newHospitalId) {
        body.assignmentHistory = existing.assignmentHistory || [];
        body.assignmentHistory.push({
          oldHospital: existing.assignedHospital || null,
          newHospital: body.assignedHospital || null,
          assignedBy: userName,
          assignedAt: new Date(),
          reason: body.assignmentReason || (body.status === "APPROVED" ? "Assigned upon donor approval" : "Updated during clinical review"),
        });
        body.assignedBy = newHospitalId ? userName : null;
        body.assignedAt = newHospitalId ? new Date() : null;
      }
    }

    // Dual deals timestamps and audit attribution
    if (body.clinicDeal) {
      body.clinicDeal.agreedAt = body.clinicDeal.agreedAt || new Date();
      body.clinicDeal.agreedBy = body.clinicDeal.agreedBy || userName;
      body.clinicDeal.currency = body.clinicDeal.currency || "INR";
    }

    if (body.donorDeal) {
      body.donorDeal.agreedAt = body.donorDeal.agreedAt || new Date();
      body.donorDeal.agreedBy = body.donorDeal.agreedBy || userName;
    }

    // Merge updates with base document, correctly resolving dot-notation keys
    const mergedForStatus = mergeWithDotNotation(existing.toObject(), body);
    const autoStatusResult = computeSpermDonorManagementStatus(mergedForStatus);

    // Auto-compute status if not explicitly overridden by admin
    if (!body.status) {
      if (!["REJECTED", "SUSPENDED", "CANCELLED"].includes(existing.status)) {
        body.status = autoStatusResult.status;
      }
    }

    if (body.status && body.status !== existing.status) {
      body.reviewedBy = userName;
      body.reviewedAt = new Date();
    }

    const registration = await SpermDonorRegistration.findOneAndUpdate(
      { _id: existing._id },
      { $set: body },
      { returnDocument: 'after' }
    ).populate("assignedHospital");

    // AUTO-GENERATE DONOR ID ON APPROVAL (IF NOT ALREADY ASSIGNED)
    let donorIdToUse = body.donorId || registration?.donorId || existing.donorId;
    if (
      (body.status === "APPROVED" || ["WAITING_FORM13", "FILE_COMPLETED"].includes(body.status)) &&
      !donorIdToUse
    ) {
      const count = await SpermDonorRegistration.countDocuments({ donorId: { $exists: true, $ne: "" } });
      const currentYear = new Date().getFullYear();
      const formattedDonorId = `MED-SD-${currentYear}-${String(count + 1001).padStart(4, "0")}`;

      await SpermDonorRegistration.collection.updateOne(
        { _id: existing._id },
        { $set: { donorId: formattedDonorId } }
      );
      donorIdToUse = formattedDonorId;
    }

    const directUpdates: any = {};
    if (body.recruitmentDate !== undefined) directUpdates.recruitmentDate = body.recruitmentDate;
    if (body.supplyDate !== undefined) directUpdates.supplyDate = body.supplyDate;
    if (body.pickupDate !== undefined) directUpdates.pickupDate = body.pickupDate;
    if (body.adminNotes !== undefined) directUpdates.adminNotes = body.adminNotes;
    if (body.donorDeal !== undefined) directUpdates.donorDeal = body.donorDeal;
    if (body.clinicDeal !== undefined) directUpdates.clinicDeal = body.clinicDeal;
    if (body.hospitalDealType !== undefined) directUpdates.hospitalDealType = body.hospitalDealType;
    if (body.assignedHospital !== undefined) {
      directUpdates.assignedHospital = body.assignedHospital
        ? (mongoose.Types.ObjectId.isValid(body.assignedHospital) ? new mongoose.Types.ObjectId(body.assignedHospital) : body.assignedHospital)
        : null;
    }
    if (Object.keys(directUpdates).length > 0) {
      await SpermDonorRegistration.collection.updateOne(
        { _id: existing._id },
        { $set: directUpdates }
      ).catch(() => {});
    }

    const freshRegistration = await SpermDonorRegistration.findById(existing._id).populate("assignedHospital") || registration;

    if (body.status && body.status !== existing.status) {
      try {
        const { createAuditLog } = await import("@/features/audit-logs/services/audit-log.service");
        await createAuditLog(
          null,
          body.status === "APPROVED" ? "Sperm Donor Approved with Deals" : "Registration Status Changed",
          "SpermDonorRegistration",
          existing._id.toString(),
          userName,
          existing.status,
          body.status,
          `Status updated to "${body.status}". Assigned hospital: ${freshRegistration?.assignedHospital ? (freshRegistration.assignedHospital as any).name : "None"}. Clinic Deal: ₹${freshRegistration?.clinicDeal?.hospitalDealPrice || 0}. Donor Payout: ₹${freshRegistration?.donorDeal?.compensationAmount || 0}.`
        );
      } catch (auditErr) {
        console.error("Audit log error:", auditErr);
      }
    }

    return NextResponse.json({ success: true, registration: freshRegistration });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const authCheck = await requireSuperAdminForDelete();
    if (authCheck.errorResponse) {
      return authCheck.errorResponse;
    }

    const { id } = await params;
    await connectToDatabase();

    await SpermDonorRegistration.findOneAndDelete({
      $or: [{ registrationId: id }, { _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }],
    });

    return NextResponse.json({ success: true, message: "Registration deleted successfully" });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
