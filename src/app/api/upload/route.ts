import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Media } from "@/models/Media";
import { uploadToImageKit, deleteFromImageKit } from "@/features/file-upload/services/imagekit.service";
import { auth } from "@/server/auth";
import { headers } from "next/headers";
import { requireSuperAdminForDelete } from "@/lib/rbac/guard";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_MIME_TYPES = ["image/png", "image/jpeg", "image/jpg", "image/webp", "application/pdf"];
const MIME_TO_EXT: Record<string, string> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
const SAFE_FOLDER_REGEX = /^[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*$/;

function detectMimeFromBuffer(buffer: Buffer): string | null {
  if (buffer.length < 4) return null;
  // PDF: %PDF-
  if (buffer.length >= 5 && buffer.slice(0, 5).toString("ascii") === "%PDF-") {
    return "application/pdf";
  }
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }
  // PNG: 89 50 4E 47
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
    return "image/png";
  }
  // WEBP: RIFF....WEBP
  if (
    buffer.length >= 12 &&
    buffer.slice(0, 4).toString("ascii") === "RIFF" &&
    buffer.slice(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}

// POST: Upload file directly to ImageKit (no local file fallback)
export async function POST(req: Request) {
  try {
    await connectToDatabase();

    // 1. Authenticate user or fetch session
    const reqHeaders = await headers();
    const session = await auth.api.getSession({ headers: reqHeaders });
    let userId = session?.user?.id;

    if (!userId) {
      return NextResponse.json({ success: false, error: "Unauthorized: You must be logged in to upload files." }, { status: 401 });
    }

    const contentType = req.headers.get("content-type") || "";
    let fileMetadata = { name: "", type: "", size: 0, folder: "documents", buffer: Buffer.alloc(0) };

    if (contentType.includes("application/json")) {
      const body = await req.json();
      if (typeof body?.fileData !== "string" || !body.fileData.trim()) {
        return NextResponse.json({ success: false, error: "Invalid or missing fileData." }, { status: 400 });
      }
      fileMetadata.name = typeof body.fileName === "string" ? body.fileName : "document";
      fileMetadata.type = typeof body.mimeType === "string" ? body.mimeType : "";
      fileMetadata.folder = typeof body.folder === "string" && body.folder.trim() ? body.folder.trim() : "documents";
      fileMetadata.buffer = Buffer.from(body.fileData, "base64");
      fileMetadata.size = fileMetadata.buffer.length;
    } else {
      const formData = await req.formData();
      const file = formData.get("file") as File;
      
      if (!file) {
        return NextResponse.json({ success: false, error: "No file provided." }, { status: 400 });
      }
      
      fileMetadata.name = file.name;
      fileMetadata.type = file.type;
      fileMetadata.size = file.size;
      const rawFolder = formData.get("folder");
      fileMetadata.folder = typeof rawFolder === "string" && rawFolder.trim() ? rawFolder.trim() : "documents";
      const bytes = await file.arrayBuffer();
      fileMetadata.buffer = Buffer.from(bytes);
    }

    if (!fileMetadata.buffer.length) {
      return NextResponse.json({ success: false, error: "No file provided." }, { status: 400 });
    }

    // Security Validation: File Size Check
    if (fileMetadata.size > MAX_FILE_SIZE) {
      return NextResponse.json({ success: false, error: "File size exceeds 10MB limit." }, { status: 400 });
    }

    // Strict magic-byte MIME detection — never trust caller-supplied MIME type
    const detectedMime = detectMimeFromBuffer(fileMetadata.buffer);
    if (!detectedMime || !ALLOWED_MIME_TYPES.includes(detectedMime)) {
      return NextResponse.json(
        { success: false, error: "Forbidden file type. Only valid PDF, JPG, PNG, and WEBP files are allowed." },
        { status: 400 }
      );
    }
    fileMetadata.type = detectedMime;

    // Validate folder strictly to prevent path traversal
    const rawFolderTrimmed = fileMetadata.folder.replace(/^\/+|\/+$/g, "");
    if (rawFolderTrimmed.includes("..") || !SAFE_FOLDER_REGEX.test(rawFolderTrimmed)) {
      return NextResponse.json({ success: false, error: "Invalid upload folder path." }, { status: 400 });
    }
    const sanitizedFolder = rawFolderTrimmed;

    // Derive extension strictly from detected MIME type
    const baseName = (fileMetadata.name || "document")
      .replace(/\.[^.]+$/, "")
      .replace(/[^a-zA-Z0-9_-]/g, "_")
      .slice(0, 80) || "document";
    const safeExt = MIME_TO_EXT[detectedMime] || "bin";
    const uniqueFilename = `${Date.now()}-${baseName}.${safeExt}`;

    // Upload directly to ImageKit Cloud
    let uploadResponse;
    try {
      uploadResponse = await uploadToImageKit(fileMetadata.buffer, sanitizedFolder, uniqueFilename);
    } catch (err: any) {
      console.error("ImageKit upload error:", err);
      return NextResponse.json({ success: false, error: `ImageKit upload failed: ${err.message}` }, { status: 500 });
    }

    const mediaRecord = await Media.create({
      fileId: uploadResponse.fileId,
      url: uploadResponse.url,
      path: uploadResponse.filePath,
      fileName: fileMetadata.name,
      folder: uploadResponse.filePath.substring(0, uploadResponse.filePath.lastIndexOf('/')),
      type: fileMetadata.type,
      size: fileMetadata.size,
      uploadedBy: userId,
    });

    return NextResponse.json({
      success: true,
      message: "File uploaded to ImageKit Cloud!",
      url: uploadResponse.url,
      fileId: uploadResponse.fileId,
      media: mediaRecord,
    });

  } catch (error: any) {
    console.error("File upload error:", error);
    return NextResponse.json({ success: false, error: error.message || "File upload failed." }, { status: 500 });
  }
}

// DELETE: Remove file from ImageKit and MongoDB
export async function DELETE(req: Request) {
  try {
    const { errorResponse } = await requireSuperAdminForDelete();
    if (errorResponse) return errorResponse;

    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const fileId = searchParams.get("fileId");

    if (!fileId) {
      return NextResponse.json({ success: false, error: "Missing fileId parameter." }, { status: 400 });
    }

    const media = await Media.findOne({ fileId });
    if (!media) {
      return NextResponse.json({ success: false, error: "Media record not found." }, { status: 404 });
    }

    // 1. Delete file from ImageKit
    try {
      await deleteFromImageKit(fileId);
    } catch (err: any) {
      console.warn("Failed to delete from ImageKit, might already be deleted:", err.message);
    }

    // 2. Delete database record
    await Media.deleteOne({ fileId });

    return NextResponse.json({
      success: true,
      message: "File and database metadata deleted successfully!"
    });

  } catch (error: any) {
    console.error("File deletion error:", error);
    return NextResponse.json({ success: false, error: error.message || "File deletion failed." }, { status: 500 });
  }
}
