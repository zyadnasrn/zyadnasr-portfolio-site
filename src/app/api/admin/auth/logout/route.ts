import { NextResponse } from "next/server";
import { recordAuditLog } from "@/lib/db";
import {
  assertSameOrigin,
  getClientIp,
  hashIp,
  SESSION_COOKIE_NAME,
} from "@/lib/security";

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Forbidden origin" }, { status: 403 });
  }

  const ipHash = hashIp(getClientIp(request));
  await recordAuditLog("admin_logout", ipHash, {});

  const isHttps =
    request.headers.get("x-forwarded-proto") === "https" ||
    request.url.startsWith("https://");

  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "strict",
    secure: isHttps,
    path: "/",
    maxAge: 0,
  });
  return response;
}
