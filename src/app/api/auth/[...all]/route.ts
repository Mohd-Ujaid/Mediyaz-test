import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/server/auth";
import { toNextJsHandler } from "better-auth/next-js";

const handler = toNextJsHandler(auth);

function isPublicSignUpPath(req: NextRequest): boolean {
  let pathname = req.nextUrl.pathname;
  try {
    pathname = decodeURIComponent(pathname);
  } catch {
    // malformed encoding: treat raw pathname safely
  }
  return pathname.toLowerCase().includes("/sign-up");
}

export async function GET(req: NextRequest) {
  if (isPublicSignUpPath(req)) {
    return NextResponse.json(
      { success: false, error: "Forbidden: Public registration is disabled. Use an invitation link." },
      { status: 403 }
    );
  }
  return handler.GET(req);
}

export async function POST(req: NextRequest) {
  if (isPublicSignUpPath(req)) {
    return NextResponse.json(
      { success: false, error: "Forbidden: Public registration is disabled. Use an invitation link." },
      { status: 403 }
    );
  }
  return handler.POST(req);
}
