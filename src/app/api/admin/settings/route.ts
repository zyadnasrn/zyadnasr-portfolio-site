import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { recordAuditLog, saveSiteSettings } from "@/lib/db";
import {
  assertSameOrigin,
  getClientIp,
  hashIp,
  isSafeUrl,
  getSessionFromRequest,
  readJsonBody,
} from "@/lib/security";
import { SiteConfig } from "@/lib/site-types";

export async function PUT(request: Request) {
  if (!getSessionFromRequest(request)) {
    return NextResponse.json({ ok: false, error: "Unauthorized." }, { status: 401 });
  }
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Forbidden origin" }, { status: 403 });
  }

  try {
    const patch = await readJsonBody<Partial<Omit<SiteConfig, "projects">>>(request, 64 * 1024);

    if (patch.metaPixelId !== undefined && patch.metaPixelId !== null && !/^\d{5,20}$/.test(patch.metaPixelId)) {
      return NextResponse.json({ ok: false, error: "Meta Pixel ID must contain 5-20 digits." }, { status: 400 });
    }

    if (patch.accentColor !== undefined && !/^#[0-9a-f]{6}$/i.test(patch.accentColor)) {
      return NextResponse.json(
        { ok: false, error: "Accent color must be a 6-digit hex value." },
        { status: 400 }
      );
    }

    // Validate URL fields against XSS protocols
    const urlsToCheck = [
      patch.resumeUrl,
      patch.portraitUrl,
      patch.buttons?.navCtaHref,
      patch.buttons?.heroPrimaryHref,
      patch.buttons?.heroSecondaryHref,
      ...(patch.socials?.map((s) => s.href) ?? []),
    ];

    for (const u of urlsToCheck) {
      if (!isSafeUrl(u)) {
        return NextResponse.json(
          { ok: false, error: `Unsafe URL detected: ${u}` },
          { status: 400 }
        );
      }
    }

    const updated = await saveSiteSettings(patch);
    await recordAuditLog("site_settings_updated", hashIp(getClientIp(request)), {
      keys: Object.keys(patch),
    });

    revalidatePath("/", "layout");
    revalidatePath("/projects");

    return NextResponse.json({ ok: true, config: updated });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to update settings",
      },
      { status: 500 }
    );
  }
}
