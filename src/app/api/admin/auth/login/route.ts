import { NextResponse } from "next/server";
import { recordAuditLog } from "@/lib/db";
import {
  assertSameOrigin,
  checkRateLimit,
  createSessionToken,
  getClientIp,
  hashIp,
  readJsonBody,
  SESSION_COOKIE_NAME,
  verifyAdminCredentials,
} from "@/lib/security";

interface LoginPayload {
  username?: string;
  password?: string;
  pin?: string;
}

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json(
      { ok: false, error: "Forbidden origin." },
      { status: 403 }
    );
  }

  const ip = getClientIp(request);
  const ipHash = hashIp(ip);

  // Strict brute-force protection: 5 attempts per 15 minutes
  const limit = checkRateLimit(`admin-login:${ip}`, 5, 15 * 60 * 1000);
  if (!limit.allowed) {
    await recordAuditLog("admin_login_rate_limited", ipHash, {
      retryAfterSeconds: limit.retryAfterSeconds,
    });
    return NextResponse.json(
      {
        ok: false,
        error: `Too many login attempts. Try again in ${Math.ceil(
          limit.retryAfterSeconds / 60
        )} minute(s).`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      }
    );
  }

  try {
    const body = await readJsonBody<LoginPayload>(request, 8 * 1024);
    const username = (body.username ?? "").trim();
    const password = body.password ?? "";
    const pin = body.pin ?? "";

    if (!username || !password) {
      return NextResponse.json(
        { ok: false, error: "Username and password are required." },
        { status: 400 }
      );
    }

    const valid = verifyAdminCredentials(username, password, pin);
    if (!valid) {
      await recordAuditLog("admin_login_failed", ipHash, {
        usernameAttempt: username.slice(0, 32),
      });
      return NextResponse.json(
        { ok: false, error: "Invalid credentials." },
        { status: 401 }
      );
    }

    const token = createSessionToken(username);
    await recordAuditLog("admin_login_success", ipHash, { username });

    const isHttps =
      request.headers.get("x-forwarded-proto") === "https" ||
      request.url.startsWith("https://");

    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production" || isHttps,
      path: "/",
      maxAge: 60 * 60 * 12,
    });
    return response;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid login payload." },
      { status: 400 }
    );
  }
}
