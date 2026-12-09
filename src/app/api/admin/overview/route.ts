import { NextRequest, NextResponse } from "next/server";
import {
  getAnalyticsSummary,
  getAuditLogs,
  getInquiries,
  getSiteConfig,
} from "@/lib/db";
import { isAdminAuthConfigured } from "@/lib/security";
import { isSupabaseConfigured } from "@/lib/supabase";

export async function GET(request: NextRequest) {
  const daysParam = Number(request.nextUrl.searchParams.get("days") || "30");
  const rangeDays = Number.isFinite(daysParam) && daysParam >= 0 ? daysParam : 30;

  const [config, analytics, inquiries, auditLogs] = await Promise.all([
    getSiteConfig(true),
    getAnalyticsSummary(rangeDays),
    getInquiries(),
    getAuditLogs(),
  ]);

  return NextResponse.json({
    ok: true,
    config,
    analytics,
    inquiries,
    auditLogs,
    envStatus: {
      supabaseConnected: isSupabaseConfigured(),
      adminPasswordConfigured: isAdminAuthConfigured(),
      pinEnabled: Boolean(process.env.ADMIN_ACCESS_PIN?.trim()),
      sessionSecretConfigured: Boolean(process.env.ADMIN_SESSION_SECRET?.trim()),
    },
  });
}
