import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE_NAME = "zyad_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours
const MAX_JSON_BODY_BYTES = 256 * 1024;

interface SessionPayload {
  sub: string;
  iat: number;
  exp: number;
}

function getSessionSecret(): string {
  const configured = process.env.ADMIN_SESSION_SECRET;
  if (configured && configured.length >= 32) {
    return configured;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("ADMIN_SESSION_SECRET must be at least 32 characters in production");
  }
  // Development-only fallback. Production must always use an independent secret.
  const base = process.env.ADMIN_PASSWORD || "zyad-portfolio-local-dev-secret-change-in-prod";
  return createHmac("sha256", "zyad-session-key-derivation").update(base).digest("hex");
}

export function isAdminAuthConfigured(): boolean {
  return Boolean(
    process.env.ADMIN_PASSWORD_HASH?.trim() ||
      (process.env.NODE_ENV !== "production" && process.env.ADMIN_PASSWORD?.trim())
  );
}

export function safeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) {
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}

export function verifyPasswordAgainstHash(password: string, storedHash: string): boolean {
  // Format: salt:hexDerivedKey
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const keyBuf = Buffer.from(keyHex, "hex");
  const derived = scryptSync(password, salt, 64);
  if (keyBuf.length !== derived.length) return false;
  return timingSafeEqual(keyBuf, derived);
}

export function verifyAdminCredentials(
  username: string,
  password: string,
  pin?: string
): boolean {
  const expectedUser = (process.env.ADMIN_USERNAME || "zyad").trim().toLowerCase();
  if (!safeEqualString(username.trim().toLowerCase(), expectedUser)) {
    return false;
  }

  const expectedPin = process.env.ADMIN_ACCESS_PIN?.trim();
  if (expectedPin && !safeEqualString((pin ?? "").trim(), expectedPin)) {
    return false;
  }

  const passwordHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  if (passwordHash) {
    return verifyPasswordAgainstHash(password, passwordHash);
  }

  const expectedPassword = process.env.ADMIN_PASSWORD;
  if (expectedPassword && process.env.NODE_ENV !== "production") {
    return safeEqualString(password, expectedPassword);
  }

  // Local development fallback when ADMIN_PASSWORD is not yet set in .env.local
  if (process.env.NODE_ENV !== "production") {
    return safeEqualString(password, "zyad-admin-dev");
  }

  return false;
}

export function createSessionToken(username: string): string {
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    sub: username,
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = createHmac("sha256", getSessionSecret())
    .update(encodedPayload)
    .digest("base64url");
  return `${encodedPayload}.${signature}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encodedPayload, signature] = parts;

  const expectedSig = createHmac("sha256", getSessionSecret())
    .update(encodedPayload)
    .digest("base64url");

  if (!safeEqualString(signature, expectedSig)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8")
    ) as SessionPayload;
    const now = Math.floor(Date.now() / 1000);
    if (!parsed.exp || parsed.exp < now || !parsed.sub) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function getSessionFromRequest(request: Request): SessionPayload | null {
  const cookieHeader = request.headers.get("cookie") || "";
  const token = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${SESSION_COOKIE_NAME}=`))
    ?.slice(SESSION_COOKIE_NAME.length + 1);
  return verifySessionToken(token);
}

export async function readJsonBody<T>(request: Request, maxBytes = MAX_JSON_BODY_BYTES): Promise<T> {
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > maxBytes) throw new Error("Request body too large");
  const raw = await request.text();
  if (Buffer.byteLength(raw, "utf8") > maxBytes) throw new Error("Request body too large");
  return JSON.parse(raw) as T;
}

// ============================================================================
// Rate Limiting (In-memory sliding window per IP + bucket)
// ============================================================================

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
  const now = Date.now();
  const existing = rateLimitStore.get(key);

  if (!existing || existing.resetAt <= now) {
    rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
    return {
      allowed: true,
      remaining: maxRequests - 1,
      retryAfterSeconds: Math.ceil(windowMs / 1000),
    };
  }

  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - existing.count),
    retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
  };
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return request.headers.get("x-real-ip") || "127.0.0.1";
}

export function hashIp(ip: string): string {
  return createHmac("sha256", getSessionSecret()).update(ip).digest("hex").slice(0, 16);
}

// ============================================================================
// CSRF & URL Sanitization
// ============================================================================

export function assertSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return true; // non-browser or same-origin server call
  try {
    const parsedOrigin = new URL(origin);
    return parsedOrigin.host === host;
  } catch {
    return false;
  }
}

export function isSafeUrl(url: string | null | undefined): boolean {
  if (!url || url.trim() === "") return true;
  const trimmed = url.trim();
  if (trimmed.startsWith("/") || trimmed.startsWith("#")) {
    return !trimmed.startsWith("//");
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}
