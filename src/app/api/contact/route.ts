import { NextResponse } from "next/server";
import { getSiteConfig, recordInquiry } from "@/lib/db";
import { assertSameOrigin, checkRateLimit, getClientIp, readJsonBody } from "@/lib/security";

interface ContactPayload {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
  company?: string; // honeypot
  platform?: string | null;
  utmCampaign?: string | null;
  fbclid?: string | null;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Forbidden origin." }, { status: 403 });
  }
  const ip = getClientIp(request);
  const limit = checkRateLimit(`contact:${ip}`, 5, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many messages sent. Please wait a few minutes." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  try {
    const body = await readJsonBody<ContactPayload>(request, 16 * 1024);

    // Honeypot check: silently accept bot submissions without processing
    if (body.company && body.company.trim().length > 0) {
      return NextResponse.json({ ok: true, delivery: "filtered" });
    }

    const name = (body.name ?? "").trim().slice(0, 100);
    const email = (body.email ?? "").trim().slice(0, 254);
    const subject = (body.subject ?? "").trim().slice(0, 200);
    const message = (body.message ?? "").trim().slice(0, 5000);

    const errors: Record<string, string> = {};
    if (name.length < 2) {
      errors.name = "Please enter your name (at least 2 characters).";
    }
    if (!EMAIL_RE.test(email)) {
      errors.email = "Please enter a valid email address.";
    }
    if (message.length < 12) {
      errors.message = "Please include a brief note (at least 12 characters).";
    }

    if (Object.keys(errors).length > 0) {
      return NextResponse.json(
        { ok: false, error: "Validation failed.", fieldErrors: errors },
        { status: 400 }
      );
    }

    await recordInquiry({
      name,
      email,
      subject: subject || null,
      message,
      platform: typeof body.platform === "string" ? body.platform.trim().slice(0, 50) : null,
      utmCampaign: typeof body.utmCampaign === "string" ? body.utmCampaign.trim().slice(0, 150) : null,
      fbclid: typeof body.fbclid === "string" ? body.fbclid.trim().slice(0, 150) : null,
    });

    const config = await getSiteConfig(false);
    const resendKey = process.env.RESEND_API_KEY;
    const targetEmail = process.env.CONTACT_TO_EMAIL || config.email;

    if (resendKey && targetEmail) {
      const resendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.CONTACT_FROM_EMAIL || "Portfolio <onboarding@resend.dev>",
          to: [targetEmail],
          reply_to: email,
          subject: subject ? `[Portfolio] ${subject}` : `[Portfolio] Inquiry from ${name}`,
          text: `Name: ${name}\nEmail: ${email}\nPlatform: ${body.platform || "Direct"}\nCampaign: ${body.utmCampaign || "None"}\n\n${message}`,
        }),
      });

      if (!resendRes.ok) {
        return NextResponse.json(
          { ok: false, error: "Inquiry saved, but email forwarding failed." },
          { status: 502 }
        );
      }

      return NextResponse.json({
        ok: true,
        delivery: "email",
        message: "Message sent and saved. Thank you for reaching out.",
      });
    }

    return NextResponse.json({
      ok: true,
      delivery: "recorded",
      message: "Inquiry received and saved to your admin inbox.",
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload. Please try again." },
      { status: 400 }
    );
  }
}
