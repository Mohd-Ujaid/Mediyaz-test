import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { connectToDatabase } from "@/lib/mongodb";
import { Invitation } from "@/models/Invitation";
import { getRoleDisplayName } from "@/lib/rbac/roles";
import { checkRateLimit, getClientIp } from "@/lib/rate-limiter";

export async function GET(req: Request) {
  try {
    const reqHeaders = await headers();
    const ip = getClientIp(reqHeaders);
    const rateCheck = await checkRateLimit(`invite-validate:${ip}`, 20, 10 * 60 * 1000);
    if (!rateCheck.success) {
      return NextResponse.json(
        { success: false, error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    const { searchParams } = new URL(req.url);
    const token = searchParams.get("token");

    if (typeof token !== "string" || !token.trim() || !/^[a-f0-9]{32,128}$/i.test(token.trim())) {
      return NextResponse.json(
        { success: false, error: "Valid invitation token is required." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const invitation = await Invitation.findOne({ token: token.trim() }).populate("invitedBy", "name email");

    if (!invitation) {
      return NextResponse.json(
        { success: false, error: "Invalid or nonexistent invitation link." },
        { status: 404 }
      );
    }

    if (invitation.status === "ACCEPTED") {
      return NextResponse.json(
        { success: false, error: "This invitation has already been accepted. Please sign in." },
        { status: 400 }
      );
    }

    if (invitation.status === "REVOKED") {
      return NextResponse.json(
        { success: false, error: "This invitation has been revoked by an administrator." },
        { status: 400 }
      );
    }

    if (new Date() > invitation.expiresAt) {
      return NextResponse.json(
        { success: false, error: "This invitation link has expired. Please request a new one." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      invitation: {
        email: invitation.email,
        role: invitation.role,
        roleDisplayName: getRoleDisplayName(invitation.role),
        designation: invitation.designation,
        department: invitation.department,
        invitedByName: (invitation.invitedBy as any)?.name || "Administrator",
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
