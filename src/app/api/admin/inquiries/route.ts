import { NextResponse } from "next/server";
import { recordAuditLog, updateInquiryStatus } from "@/lib/db";
import { assertSameOrigin, getClientIp, hashIp } from "@/lib/security";

export async function PATCH(request: Request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Forbidden origin" }, { status: 403 });
  }

  try {
    const { id, status } = (await request.json()) as {
      id?: string;
      status?: "new" | "read" | "archived";
    };

    if (!id || !status || !["new", "read", "archived"].includes(status)) {
      return NextResponse.json({ ok: false, error: "Invalid inquiry update" }, { status: 400 });
    }

    const inquiries = await updateInquiryStatus(id, status);
    await recordAuditLog("inquiry_status_updated", hashIp(getClientIp(request)), {
      id,
      status,
    });

    return NextResponse.json({ ok: true, inquiries });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to update inquiry",
      },
      { status: 500 }
    );
  }
}
