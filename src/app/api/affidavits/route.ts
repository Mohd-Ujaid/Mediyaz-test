import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { AffidavitTemplate } from "@/models/AffidavitTemplate";
import { uploadToImageKit } from "@/features/file-upload/services/imagekit.service";
import { auth } from "@/server/auth";
import { headers } from "next/headers";
import { execFile } from "child_process";
import { promisify } from "util";
import fs from "fs";
import os from "os";
import path from "path";
import crypto from "crypto";

const execFileAsync = promisify(execFile);
const MAX_DOCX_SIZE = 15 * 1024 * 1024; // 15 MB

function isValidDocxZip(buffer: Buffer): boolean {
  return (
    buffer.length >= 4 &&
    buffer[0] === 0x50 &&
    buffer[1] === 0x4b &&
    buffer[2] === 0x03 &&
    buffer[3] === 0x04
  );
}

// GET — List affidavit templates
export async function GET(req: Request) {
  try {
    const reqHeaders = await headers();
    const session = await auth.api.getSession({ headers: reqHeaders });
    if (!session || !["ADMIN", "SUPER_ADMIN", "STAFF"].includes((session.user as any).role)) {
      return NextResponse.json({ success: false, error: "Unauthorized." }, { status: 401 });
    }

    await connectToDatabase();

    const templates = await AffidavitTemplate.find({}).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, templates });
  } catch (error: any) {
    console.error("Fetch affidavits error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch templates." },
      { status: 500 }
    );
  }
}

// POST — Upload and convert a new DOCX template
export async function POST(req: Request) {
  try {
    const reqHeaders = await headers();
    const session = await auth.api.getSession({ headers: reqHeaders });
    if (!session || !["ADMIN", "SUPER_ADMIN"].includes((session.user as any).role)) {
      return NextResponse.json({ success: false, error: "Unauthorized." }, { status: 401 });
    }

    await connectToDatabase();
    const formData = await req.formData();
    const file = formData.get("file") as File;
    const name = formData.get("name") as string || "Affidavit Template";
    const version = formData.get("version") as string || "1.0";
    const donorType = formData.get("donorType") as "sperm" | "egg" || "sperm";

    if (!file) {
      return NextResponse.json({ success: false, error: "DOCX file is required." }, { status: 400 });
    }

    if (file.size > MAX_DOCX_SIZE) {
      return NextResponse.json(
        { success: false, error: "DOCX file exceeds maximum allowed size (15 MB)." },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    if (buffer.length > MAX_DOCX_SIZE) {
      return NextResponse.json(
        { success: false, error: "DOCX file exceeds maximum allowed size (15 MB)." },
        { status: 400 }
      );
    }

    if (!isValidDocxZip(buffer)) {
      return NextResponse.json(
        { success: false, error: "Invalid file format. Only valid .docx files are allowed." },
        { status: 400 }
      );
    }

    const templatesDir = path.join(os.tmpdir(), "mediyaz-affidavits");
    if (!fs.existsSync(templatesDir)) {
      fs.mkdirSync(templatesDir, { recursive: true });
    }

    // Generate safe filename using crypto UUID to prevent command injection
    const safeFileId = crypto.randomUUID();
    const docxName = `${safeFileId}.docx`;
    const docxPath = path.join(templatesDir, docxName);
    const pdfName = `${safeFileId}.pdf`;
    const pdfPath = path.join(templatesDir, pdfName);

    let docxUpload: any;
    let pdfUpload: any;

    try {
      await fs.promises.writeFile(docxPath, buffer);

      // Call PowerShell Word COM PDF converter asynchronously without shell interpolation
      const scriptPath = path.join(process.cwd(), "src", "scripts", "convert-docx.ps1");
      try {
        await execFileAsync(
          "powershell",
          [
            "-NoProfile",
            "-ExecutionPolicy",
            "Bypass",
            "-File",
            scriptPath,
            "-docxPath",
            docxPath,
            "-pdfPath",
            pdfPath,
          ],
          { timeout: 60000 }
        );
      } catch (convErr: any) {
        console.error("PowerShell DOCX conversion failed:", convErr.message);
        return NextResponse.json(
          { success: false, error: `Document uploaded, but PDF conversion failed: ${convErr.message}` },
          { status: 500 }
        );
      }

      // Upload both to ImageKit
      try {
        const [docxBuffer, pdfBuffer] = await Promise.all([
          fs.promises.readFile(docxPath),
          fs.promises.readFile(pdfPath),
        ]);

        const safeOriginalName = (file.name || "template.docx").replace(/[^a-zA-Z0-9._-]/g, "_");
        const baseName = safeOriginalName.replace(/\.[^.]+$/, "") || "template";
        const docxUploadName = safeOriginalName.toLowerCase().endsWith(".docx")
          ? safeOriginalName
          : `${baseName}.docx`;
        const pdfFileName = `${baseName}.pdf`;

        docxUpload = await uploadToImageKit(docxBuffer, "templates", docxUploadName);
        pdfUpload = await uploadToImageKit(pdfBuffer, "templates", pdfFileName);
      } catch (uploadErr: any) {
        console.error("ImageKit template upload failed:", uploadErr);
        return NextResponse.json(
          { success: false, error: `ImageKit upload failed: ${uploadErr.message}` },
          { status: 500 }
        );
      }
    } finally {
      // Always clean up temporary local files
      await Promise.all([
        fs.promises.unlink(docxPath).catch(() => {}),
        fs.promises.unlink(pdfPath).catch(() => {}),
      ]);
    }

    // Set other templates of this donorType to inactive since this is the new active template
    await AffidavitTemplate.updateMany({ donorType }, { $set: { isActive: false } });

    const template = await AffidavitTemplate.create({
      name,
      fileId: docxUpload.fileId,
      pdfFileId: pdfUpload.fileId,
      url: docxUpload.url,
      pdfUrl: pdfUpload.url,
      version,
      isActive: true,
      donorType,
    });

    return NextResponse.json({ success: true, template });
  } catch (error: any) {
    console.error("Upload affidavit error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to upload template." },
      { status: 500 }
    );
  }
}
