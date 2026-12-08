import { NextResponse } from "next/server";
import { requireStaffActor } from "@/lib/rbac/guard";

function isAllowedUrl(urlStr: string, reqOrigin: string): boolean {
  try {
    const parsed = new URL(urlStr);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return false;

    const hostname = parsed.hostname.toLowerCase();

    // Whitelist: ImageKit, Unsplash, or own exact origin
    const isImageKit = hostname === "ik.imagekit.io" || hostname.endsWith(".imagekit.io");
    const isUnsplash = hostname === "images.unsplash.com";
    const reqOriginParsed = new URL(reqOrigin);
    const isSameOrigin = parsed.origin.toLowerCase() === reqOriginParsed.origin.toLowerCase();

    if (!isImageKit && !isUnsplash && !isSameOrigin) {
      return false;
    }

    // Disallow link-local cloud metadata (e.g. 169.254.169.254) unconditionally
    if (hostname.startsWith("169.254.") || hostname === "169.254.169.254") {
      return false;
    }

    // If same origin, forbid calling /api routes to prevent recursive requests or SSRF
    if (isSameOrigin && parsed.pathname.startsWith("/api/")) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}

export async function GET(req: Request) {
  try {
    const { errorResponse } = await requireStaffActor();
    if (errorResponse) return errorResponse;

    const { searchParams } = new URL(req.url);
    const fileUrl = searchParams.get("url");
    const rawFilename = searchParams.get("filename") || "document.pdf";
    const customFilename = rawFilename.replace(/[\r\n"\\/]/g, "_").slice(0, 120) || "document.pdf";
    const download = searchParams.get("download") === "1";

    if (!fileUrl) {
      return NextResponse.json({ success: false, error: "Missing file URL" }, { status: 400 });
    }

    let targetUrl = fileUrl.trim();

    // Safely decode URL if encoded
    if (targetUrl.includes("%3A") || targetUrl.includes("%2F") || targetUrl.includes("%20")) {
      try {
        targetUrl = decodeURIComponent(targetUrl);
      } catch {
        // use raw targetUrl if decoding fails
      }
    }

    const origin = new URL(req.url).origin;

    // Support relative local paths
    if (targetUrl.startsWith("/")) {
      targetUrl = `${origin}${targetUrl}`;
    }

    // Validate URL protocol and destination whitelist
    if (!isAllowedUrl(targetUrl, origin)) {
      return NextResponse.json(
        { success: false, error: "Forbidden: URL host is not permitted." },
        { status: 403 }
      );
    }

    // Detect MIME type based on extension
    const cleanUrl = targetUrl.split("?")[0].toLowerCase();
    const cleanName = customFilename.toLowerCase();
    let detectedMime = "";

    if (cleanUrl.endsWith(".pdf") || cleanName.endsWith(".pdf")) {
      detectedMime = "application/pdf";
    } else if (cleanUrl.endsWith(".png") || cleanName.endsWith(".png")) {
      detectedMime = "image/png";
    } else if (cleanUrl.endsWith(".jpg") || cleanUrl.endsWith(".jpeg") || cleanName.endsWith(".jpg") || cleanName.endsWith(".jpeg")) {
      detectedMime = "image/jpeg";
    } else if (cleanUrl.endsWith(".webp") || cleanName.endsWith(".webp")) {
      detectedMime = "image/webp";
    } else if (cleanUrl.endsWith(".svg") || cleanName.endsWith(".svg")) {
      detectedMime = "image/svg+xml";
    }

    const MAX_PROXY_FILE_BYTES = 20 * 1024 * 1024; // 20 MB

    // Fetch upstream file with timeout and redirect disabled to prevent redirect-based SSRF
    const response = await fetch(targetUrl, {
      redirect: "error",
      signal: AbortSignal.timeout(15000),
      headers: {
        "Accept": "*/*",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Mediyaz/1.0",
      },
    });

    if (!response.ok) {
      return NextResponse.json(
        { success: false, error: `Upstream fetch failed with status ${response.status}` },
        { status: response.status }
      );
    }

    const contentLengthHeader = response.headers.get("content-length");
    if (contentLengthHeader) {
      const declaredBytes = parseInt(contentLengthHeader, 10);
      if (!Number.isNaN(declaredBytes) && declaredBytes > MAX_PROXY_FILE_BYTES) {
        return NextResponse.json(
          { success: false, error: "File exceeds maximum allowed size (20 MB)." },
          { status: 413 }
        );
      }
    }

    const upstreamType = response.headers.get("content-type") || "";
    const isGenericType = !upstreamType || upstreamType.includes("octet-stream") || upstreamType.includes("text/plain");
    const finalContentType = (isGenericType && detectedMime) ? detectedMime : (upstreamType || detectedMime || "application/octet-stream");

    // Stream with hard byte-size limit to prevent unbounded memory buffering
    let fileBuffer: Buffer;
    if (response.body) {
      const reader = response.body.getReader();
      const chunks: Uint8Array[] = [];
      let totalBytes = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          totalBytes += value.byteLength;
          if (totalBytes > MAX_PROXY_FILE_BYTES) {
            await reader.cancel().catch(() => {});
            return NextResponse.json(
              { success: false, error: "File exceeds maximum allowed size (20 MB)." },
              { status: 413 }
            );
          }
          chunks.push(value);
        }
      }
      fileBuffer = Buffer.concat(chunks, totalBytes);
    } else {
      const ab = await response.arrayBuffer();
      if (ab.byteLength > MAX_PROXY_FILE_BYTES) {
        return NextResponse.json(
          { success: false, error: "File exceeds maximum allowed size (20 MB)." },
          { status: 413 }
        );
      }
      fileBuffer = Buffer.from(ab);
    }

    const headers = new Headers();
    headers.set("Content-Type", finalContentType);
    headers.set("X-Frame-Options", "SAMEORIGIN");
    headers.set("X-Content-Type-Options", "nosniff");
    if (finalContentType.includes("svg") || finalContentType.includes("html")) {
      headers.set("Content-Security-Policy", "default-src 'none'; sandbox");
    } else {
      headers.set("Content-Security-Policy", "frame-ancestors 'self'");
    }
    headers.set(
      "Content-Disposition",
      `${download ? "attachment" : "inline"}; filename="${encodeURIComponent(customFilename)}"`
    );
    // Prevent public CDN and proxy caching of sensitive medical documents and donor PII
    headers.set("Cache-Control", "private, no-cache, no-store, must-revalidate");
    headers.set("Pragma", "no-cache");
    headers.set("Expires", "0");

    return new NextResponse(new Uint8Array(fileBuffer), {
      status: 200,
      headers,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to load document" },
      { status: 500 }
    );
  }
}
