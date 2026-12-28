import { NextResponse } from "next/server";
import { recordAnalyticsEvent } from "@/lib/db";
import { checkRateLimit, getClientIp, hashIp, readJsonBody } from "@/lib/security";
import { AnalyticsEventRecord } from "@/lib/site-types";

interface CollectPayload {
  eventType?: "pageview" | "click" | "scroll" | "conversion";
  sessionId?: string;
  path?: string;
  referrer?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  utmContent?: string | null;
  utmTerm?: string | null;
  fbclid?: string | null;
  gclid?: string | null;
  ttclid?: string | null;
  deviceType?: "mobile" | "tablet" | "desktop";
  viewportW?: number | null;
  viewportH?: number | null;
  elementTag?: string | null;
  elementText?: string | null;
  elementHref?: string | null;
  clickXPct?: number | null;
  clickYPct?: number | null;
  scrollDepth?: number | null;
}

function detectPlatform(body: CollectPayload): string {
  const utmSource = (body.utmSource || "").toLowerCase();
  const ref = (body.referrer || "").toLowerCase();

  if (body.fbclid || utmSource === "fb" || utmSource === "facebook" || utmSource === "meta") {
    return "Meta / Facebook";
  }
  if (utmSource === "ig" || utmSource === "instagram" || ref.includes("instagram.com") || ref.includes("l.instagram.com")) {
    return "Instagram";
  }
  if (ref.includes("facebook.com") || ref.includes("fb.com") || ref.includes("l.facebook.com") || ref.includes("m.facebook.com")) {
    return "Meta / Facebook";
  }
  if (body.gclid || utmSource === "google" || ref.includes("google.")) {
    return "Google";
  }
  if (body.ttclid || utmSource === "tiktok" || ref.includes("tiktok.com")) {
    return "TikTok";
  }
  if (utmSource === "linkedin" || ref.includes("linkedin.com") || ref.includes("lnkd.in")) {
    return "LinkedIn";
  }
  if (utmSource === "github" || ref.includes("github.com")) {
    return "GitHub";
  }
  if (utmSource === "x" || utmSource === "twitter" || ref.includes("t.co") || ref.includes("x.com")) {
    return "X / Twitter";
  }
  if (utmSource) {
    return body.utmSource!.slice(0, 40);
  }
  if (ref) {
    try {
      return new URL(ref).hostname.replace(/^www\./, "");
    } catch {
      return "Referral";
    }
  }
  return "Direct";
}

export async function POST(request: Request) {
  const host = (request.headers.get("x-forwarded-host") || request.headers.get("host") || "").split(":")[0].toLowerCase();
  const ip = getClientIp(request);
  const limit = checkRateLimit(`analytics:${ip}`, 120, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many events" },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  try {
    const body = await readJsonBody<CollectPayload>(request, 32 * 1024);
    const eventType = body.eventType;
    if (
      !eventType ||
      !["pageview", "click", "scroll", "conversion"].includes(eventType)
    ) {
      return NextResponse.json({ ok: false, error: "Invalid eventType" }, { status: 400 });
    }

    const sessionId = (body.sessionId || "").trim().slice(0, 64);
    if (!sessionId) {
      return NextResponse.json({ ok: false, error: "Missing sessionId" }, { status: 400 });
    }

    if (["localhost", "127.0.0.1", "::1"].includes(host) || (body.path || "").startsWith("/admin")) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    const record: AnalyticsEventRecord = {
      eventType,
      sessionId,
      path: (body.path || "/").slice(0, 200),
      platform: detectPlatform(body),
      referrer: body.referrer ? body.referrer.slice(0, 400) : null,
      utmSource: body.utmSource ? body.utmSource.slice(0, 100) : null,
      utmMedium: body.utmMedium ? body.utmMedium.slice(0, 100) : null,
      utmCampaign: body.utmCampaign ? body.utmCampaign.slice(0, 150) : null,
      utmContent: body.utmContent ? body.utmContent.slice(0, 150) : null,
      utmTerm: body.utmTerm ? body.utmTerm.slice(0, 150) : null,
      fbclid: body.fbclid ? body.fbclid.slice(0, 150) : null,
      gclid: body.gclid ? body.gclid.slice(0, 150) : null,
      ttclid: body.ttclid ? body.ttclid.slice(0, 150) : null,
      deviceType: body.deviceType || "desktop",
      viewportW: typeof body.viewportW === "number" ? Math.round(body.viewportW) : null,
      viewportH: typeof body.viewportH === "number" ? Math.round(body.viewportH) : null,
      elementTag: body.elementTag ? body.elementTag.slice(0, 32) : null,
      elementText: body.elementText ? body.elementText.slice(0, 120) : null,
      elementHref: body.elementHref ? body.elementHref.slice(0, 300) : null,
      clickXPct:
        typeof body.clickXPct === "number"
          ? Math.max(0, Math.min(100, Number(body.clickXPct.toFixed(2))))
          : null,
      clickYPct:
        typeof body.clickYPct === "number"
          ? Math.max(0, Math.min(100, Number(body.clickYPct.toFixed(2))))
          : null,
      scrollDepth:
        typeof body.scrollDepth === "number"
          ? Math.max(0, Math.min(100, Math.round(body.scrollDepth)))
          : null,
      userAgent: (request.headers.get("user-agent") || "").slice(0, 250) || null,
      ipHash: hashIp(ip),
      createdAt: new Date().toISOString(),
    };

    await recordAnalyticsEvent(record);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid payload" }, { status: 400 });
  }
}
