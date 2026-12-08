import mongoose from "mongoose";

/**
 * Escapes HTML special characters to prevent HTML injection / XSS in emails and templates.
 */
export function escapeHtml(value: unknown): string {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Escapes RegExp metacharacters and caps input length to prevent regex injection and ReDoS.
 */
export function escapeRegex(value: string, maxLength = 100): string {
  const trimmed = String(value ?? "").slice(0, maxLength);
  return trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function decodeHtmlEntities(value: string): string {
  return value
    .replace(/&#x([0-9a-f]+);?/gi, (_m, hex: string) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : "";
    })
    .replace(/&#([0-9]+);?/g, (_m, dec: string) => {
      const code = parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : "";
    })
    .replace(/&colon;/gi, ":")
    .replace(/&tab;/gi, "")
    .replace(/&newline;/gi, "");
}

function isSafeUrl(rawUrl: string): boolean {
  const decoded = decodeHtmlEntities(rawUrl)
    .replace(/[\u0000-\u0020]+/g, "")
    .toLowerCase();
  if (!decoded || decoded.startsWith("#")) return true;
  if (decoded.startsWith("/") && !decoded.startsWith("//")) return true;
  return (
    decoded.startsWith("https://") ||
    decoded.startsWith("http://") ||
    decoded.startsWith("mailto:")
  );
}

/**
 * Strict server-side HTML sanitizer for rich-text CMS content (e.g. TipTap blog posts).
 * Iteratively strips dangerous tags, event handler attributes (including slash-delimited),
 * unsafe URL schemes (including HTML-entity encoded), and dangerous inline styles.
 */
export function sanitizeRichHtml(html: string): string {
  if (!html || typeof html !== "string") return "";

  let clean = html;
  const dangerousPairedTags = [
    "script",
    "style",
    "iframe",
    "object",
    "embed",
    "applet",
    "form",
    "svg",
    "math",
    "template",
    "noscript",
  ];
  const dangerousSingleTags = [
    ...dangerousPairedTags,
    "input",
    "button",
    "textarea",
    "select",
    "meta",
    "link",
    "base",
  ];

  // Iteratively strip dangerous tags and comments until stable (prevents nested tag reconstruction)
  let previous = "";
  let iterations = 0;
  while (clean !== previous && iterations < 10) {
    previous = clean;
    iterations++;
    clean = clean.replace(/<!--[\s\S]*?-->/g, "");
    for (const tag of dangerousPairedTags) {
      const pairedRe = new RegExp(`<${tag}(?:[\\s/][^>]*)?>[\\s\\S]*?<\\/${tag}\\s*>`, "gi");
      clean = clean.replace(pairedRe, "");
    }
    for (const tag of dangerousSingleTags) {
      const singleRe = new RegExp(`<\\/?${tag}(?:[\\s/][^>]*)?>`, "gi");
      clean = clean.replace(singleRe, "");
    }
    // Strip inline event handlers including HTML5 slash-delimited attributes (<img/onerror=...>)
    clean = clean.replace(/[\s/]+on[a-z0-9_-]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s/>]+)/gi, "");
    clean = clean.replace(/[\s/]+on[a-z0-9_-]+(?=[\s/>])/gi, "");
  }

  // Neutralize unsafe URLs in href/src/xlink:href/action/formaction/srcdoc (allowlist safe schemes)
  clean = clean.replace(
    /([\s/])(href|src|xlink:href|action|formaction)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s/>]+))/gi,
    (_match, sep: string, attr: string, dQuoted?: string, sQuoted?: string, unquoted?: string) => {
      const rawUrl = (dQuoted ?? sQuoted ?? unquoted ?? "").trim();
      if (!isSafeUrl(rawUrl)) {
        return `${sep}${attr}="#"`;
      }
      return `${sep}${attr}="${rawUrl.replace(/"/g, "&quot;")}"`;
    }
  );
  clean = clean.replace(/[\s/]+srcdoc\s*=\s*(?:"[^"]*"|'[^']*'|[^\s/>]+)/gi, "");

  // Strip style attributes containing expression(), url(), javascript:, behavior:, or @import
  clean = clean.replace(
    /[\s/]+style\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s/>]+))/gi,
    (match, dVal?: string, sVal?: string, uVal?: string) => {
      const val = decodeHtmlEntities(dVal ?? sVal ?? uVal ?? "").toLowerCase();
      if (
        val.includes("expression(") ||
        val.includes("url(") ||
        val.includes("javascript:") ||
        val.includes("vbscript:") ||
        val.includes("behavior:") ||
        val.includes("@import")
      ) {
        return "";
      }
      return match;
    }
  );

  return clean;
}

/**
 * Revokes all active Better-Auth sessions (and optionally accounts) for a user in MongoDB.
 */
export async function revokeUserSessions(userId: string, includeAccounts = false): Promise<void> {
  const db = mongoose.connection.db;
  if (!db || !userId) return;

  const idCandidates: Array<string | mongoose.Types.ObjectId> = [userId];
  if (mongoose.Types.ObjectId.isValid(userId)) {
    idCandidates.push(new mongoose.Types.ObjectId(userId));
  }

  const filter = { userId: { $in: idCandidates } };

  // Better-Auth in this project uses modelName: "sessions" and "accounts"
  await Promise.all([
    db.collection("sessions").deleteMany(filter).catch(() => {}),
    db.collection("session").deleteMany(filter).catch(() => {}),
    ...(includeAccounts
      ? [
          db.collection("accounts").deleteMany(filter).catch(() => {}),
          db.collection("account").deleteMany(filter).catch(() => {}),
        ]
      : []),
  ]);
}
