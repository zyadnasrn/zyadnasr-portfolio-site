import { appendFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { portfolioData } from "@/data/portfolio";
import { getSupabaseAdmin } from "@/lib/supabase";
import {
  AnalyticsEventRecord,
  AnalyticsSummary,
  AuditLogRecord,
  InquiryRecord,
  ManagedProject,
  SiteConfig,
} from "@/lib/site-types";

const DATA_DIR = path.join(process.cwd(), ".data");
const SETTINGS_FILE = path.join(DATA_DIR, "site-settings.json");
const PROJECTS_FILE = path.join(DATA_DIR, "projects.json");
const ANALYTICS_FILE = path.join(DATA_DIR, "analytics.ndjson");
const INQUIRIES_FILE = path.join(DATA_DIR, "inquiries.ndjson");
const AUDIT_FILE = path.join(DATA_DIR, "audit.ndjson");
const DEFAULT_ACCENT_COLOR = "#b8431f";

function normalizeAccentColor(value: unknown): string {
  return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value)
    ? value
    : DEFAULT_ACCENT_COLOR;
}

export function getDefaultSiteConfig(): SiteConfig {
  return {
    ...portfolioData,
    buttons: {
      navCtaLabel: "Let's talk",
      navCtaHref: "/#contact",
      heroPrimaryLabel: "View selected work",
      heroPrimaryHref: "#work",
      heroSecondaryLabel: "Start a conversation",
      heroSecondaryHref: "#contact",
      contactSubmitLabel: "Send message",
    },
    sections: {
      work: true,
      capabilities: true,
      philosophy: false,
      about: true,
      process: false,
      contact: true,
    },
    accentPreset: "orange",
    accentColor: DEFAULT_ACCENT_COLOR,
    metaPixelId: null,
    projects: portfolioData.projects.map((p, index) => ({
      ...p,
      visible: true,
      sortOrder: index,
    })),
  };
}

async function ensureDataDir() {
  await mkdir(DATA_DIR, { recursive: true });
}

async function readJsonFile<T>(filePath: string, fallback: T): Promise<T> {
  try {
    const raw = await readFile(filePath, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function readNdjsonFile<T>(filePath: string): Promise<T[]> {
  try {
    const raw = await readFile(filePath, "utf8");
    return raw
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => JSON.parse(line) as T);
  } catch {
    return [];
  }
}

// ============================================================================
// Site Settings & Projects
// ============================================================================

export async function getSiteConfig(includeHiddenProjects = false): Promise<SiteConfig> {
  const defaults = getDefaultSiteConfig();
  const supabase = getSupabaseAdmin();

  if (supabase) {
    const [{ data: settingsRow }, { data: projectRows }] = await Promise.all([
      supabase.from("site_settings").select("config").eq("id", "default").maybeSingle(),
      supabase.from("projects").select("*").order("sort_order", { ascending: true }),
    ]);

    const storedSettings = (settingsRow?.config ?? {}) as Partial<SiteConfig>;
    const projects: ManagedProject[] =
      projectRows && projectRows.length > 0
        ? projectRows.map((row) => ({
            id: row.id,
            name: row.name,
            category: row.category,
            description: row.description,
            role: row.role,
            stack: Array.isArray(row.stack) ? row.stack : [],
            outcome: row.outcome,
            liveUrl: row.live_url ?? null,
            sourceUrl: row.source_url ?? null,
            image: row.image ?? null,
            visualType: row.visual_type ?? "architecture",
            visible: row.visible ?? true,
            sortOrder: row.sort_order ?? 0,
          }))
        : defaults.projects;

    return {
      ...defaults,
      ...storedSettings,
      heroEyebrow: defaults.heroEyebrow,
      heroHeadline: defaults.heroHeadline,
      heroSupporting: defaults.heroSupporting,
      accentPreset: "orange",
      accentColor: normalizeAccentColor(storedSettings.accentColor),
      buttons: { ...defaults.buttons, ...(storedSettings.buttons ?? {}) },
      sections: { ...defaults.sections, ...(storedSettings.sections ?? {}), philosophy: false, process: false },
      availability: { ...defaults.availability, ...(storedSettings.availability ?? {}) },
      projects: includeHiddenProjects ? projects : projects.filter((p) => p.visible),
    };
  }

  // Local fallback
  const storedSettings = await readJsonFile<Partial<SiteConfig>>(SETTINGS_FILE, {});
  const storedProjects = await readJsonFile<ManagedProject[] | null>(PROJECTS_FILE, null);
  const projects = (storedProjects ?? defaults.projects).sort(
    (a, b) => a.sortOrder - b.sortOrder
  );

  return {
    ...defaults,
    ...storedSettings,
    heroEyebrow: defaults.heroEyebrow,
    heroHeadline: defaults.heroHeadline,
    heroSupporting: defaults.heroSupporting,
    accentPreset: "orange",
    accentColor: normalizeAccentColor(storedSettings.accentColor),
    buttons: { ...defaults.buttons, ...(storedSettings.buttons ?? {}) },
    sections: { ...defaults.sections, ...(storedSettings.sections ?? {}), philosophy: false, process: false },
    availability: { ...defaults.availability, ...(storedSettings.availability ?? {}) },
    projects: includeHiddenProjects ? projects : projects.filter((p) => p.visible),
  };
}

export async function saveSiteSettings(
  patch: Partial<Omit<SiteConfig, "projects">>
): Promise<SiteConfig> {
  const current = await getSiteConfig(true);
  const { projects: _ignored, ...currentSettings } = current;
  void _ignored;

  const merged = {
    ...currentSettings,
    ...patch,
    buttons: { ...currentSettings.buttons, ...(patch.buttons ?? {}) },
    sections: { ...currentSettings.sections, ...(patch.sections ?? {}) },
    availability: { ...currentSettings.availability, ...(patch.availability ?? {}) },
  };

  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { error } = await supabase.from("site_settings").upsert({
      id: "default",
      config: merged,
      updated_at: new Date().toISOString(),
    });
    if (error) throw new Error(error.message);
    return getSiteConfig(true);
  }

  await ensureDataDir();
  await writeFile(SETTINGS_FILE, JSON.stringify(merged, null, 2), "utf8");
  return getSiteConfig(true);
}

export async function upsertManagedProject(
  project: ManagedProject
): Promise<ManagedProject[]> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    // Seed defaults first if table is empty
    const { count } = await supabase
      .from("projects")
      .select("id", { count: "exact", head: true });
    if ((count ?? 0) === 0) {
      const defaults = getDefaultSiteConfig().projects;
      await supabase.from("projects").upsert(
        defaults.map((p) => ({
          id: p.id,
          sort_order: p.sortOrder,
          visible: p.visible,
          name: p.name,
          category: p.category,
          description: p.description,
          role: p.role,
          stack: p.stack,
          outcome: p.outcome,
          live_url: p.liveUrl,
          source_url: p.sourceUrl,
          image: p.image ?? null,
          visual_type: p.visualType,
        }))
      );
    }

    const { error } = await supabase.from("projects").upsert({
      id: project.id,
      sort_order: project.sortOrder,
      visible: project.visible,
      name: project.name,
      category: project.category,
      description: project.description,
      role: project.role,
      stack: project.stack,
      outcome: project.outcome,
      live_url: project.liveUrl,
      source_url: project.sourceUrl,
      image: project.image ?? null,
      visual_type: project.visualType,
      updated_at: new Date().toISOString(),
    });
    if (error) throw new Error(error.message);
    return (await getSiteConfig(true)).projects;
  }

  await ensureDataDir();
  const current = (await getSiteConfig(true)).projects;
  const idx = current.findIndex((p) => p.id === project.id);
  const next =
    idx >= 0
      ? current.map((p) => (p.id === project.id ? project : p))
      : [...current, project];
  await writeFile(PROJECTS_FILE, JSON.stringify(next, null, 2), "utf8");
  return (await getSiteConfig(true)).projects;
}

export async function deleteManagedProject(id: string): Promise<ManagedProject[]> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { error } = await supabase.from("projects").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return (await getSiteConfig(true)).projects;
  }

  await ensureDataDir();
  const current = (await getSiteConfig(true)).projects;
  const next = current.filter((p) => p.id !== id);
  await writeFile(PROJECTS_FILE, JSON.stringify(next, null, 2), "utf8");
  return (await getSiteConfig(true)).projects;
}

// ============================================================================
// Analytics (Meta Ads, Platform Attribution, Clicks & Heatmap)
// ============================================================================

export async function recordAnalyticsEvent(
  event: AnalyticsEventRecord
): Promise<void> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { error } = await supabase.from("analytics_events").insert({
      event_type: event.eventType,
      session_id: event.sessionId,
      path: event.path,
      platform: event.platform,
      referrer: event.referrer,
      utm_source: event.utmSource,
      utm_medium: event.utmMedium,
      utm_campaign: event.utmCampaign,
      utm_content: event.utmContent,
      utm_term: event.utmTerm,
      fbclid: event.fbclid,
      gclid: event.gclid,
      ttclid: event.ttclid,
      device_type: event.deviceType,
      viewport_w: event.viewportW,
      viewport_h: event.viewportH,
      element_tag: event.elementTag,
      element_text: event.elementText,
      element_href: event.elementHref,
      click_x_pct: event.clickXPct,
      click_y_pct: event.clickYPct,
      scroll_depth: event.scrollDepth,
      user_agent: event.userAgent,
      ip_hash: event.ipHash,
      created_at: event.createdAt,
    });
    if (error) throw new Error(error.message);
    return;
  }

  await ensureDataDir();
  const record = { ...event, id: event.id || randomUUID() };
  await appendFile(ANALYTICS_FILE, JSON.stringify(record) + "\n", "utf8");
}

export async function getAnalyticsSummary(rangeDays = 30): Promise<AnalyticsSummary> {
  const cutoff =
    rangeDays > 0 ? Date.now() - rangeDays * 24 * 60 * 60 * 1000 : 0;

  let events: AnalyticsEventRecord[] = [];
  const supabase = getSupabaseAdmin();

  if (supabase) {
    let query = supabase
      .from("analytics_events")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(5000);

    if (cutoff > 0) {
      query = query.gte("created_at", new Date(cutoff).toISOString());
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);

    events = (data ?? []).map((row) => ({
      id: row.id,
      eventType: row.event_type,
      sessionId: row.session_id,
      path: row.path,
      platform: row.platform,
      referrer: row.referrer,
      utmSource: row.utm_source,
      utmMedium: row.utm_medium,
      utmCampaign: row.utm_campaign,
      utmContent: row.utm_content,
      utmTerm: row.utm_term,
      fbclid: row.fbclid,
      gclid: row.gclid,
      ttclid: row.ttclid,
      deviceType: row.device_type,
      viewportW: row.viewport_w,
      viewportH: row.viewport_h,
      elementTag: row.element_tag,
      elementText: row.element_text,
      elementHref: row.element_href,
      clickXPct: row.click_x_pct !== null ? Number(row.click_x_pct) : null,
      clickYPct: row.click_y_pct !== null ? Number(row.click_y_pct) : null,
      scrollDepth: row.scroll_depth,
      userAgent: row.user_agent,
      ipHash: row.ip_hash,
      createdAt: row.created_at,
    }));
  } else {
    const all = await readNdjsonFile<AnalyticsEventRecord>(ANALYTICS_FILE);
    events = all
      .filter((e) => (cutoff > 0 ? new Date(e.createdAt).getTime() >= cutoff : true))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  events = events.filter((event) => {
    const referrer = (event.referrer || "").toLowerCase();
    const platform = (event.platform || "").toLowerCase();
    return !event.path.startsWith("/admin") &&
      !platform.includes("localhost") &&
      !referrer.includes("localhost") &&
      !referrer.includes("127.0.0.1") &&
      !referrer.includes("[::1]");
  });

  const pageviews = events.filter((e) => e.eventType === "pageview");
  const clicks = events.filter((e) => e.eventType === "click");
  const conversions = events.filter((e) => e.eventType === "conversion");
  const uniqueSessions = new Set(events.map((e) => e.sessionId)).size;

  const isMetaEvent = (e: AnalyticsEventRecord) =>
    Boolean(e.fbclid) ||
    ["meta", "facebook", "instagram", "fb", "ig"].includes(
      (e.utmSource || "").toLowerCase()
    ) ||
    e.platform.toLowerCase().includes("meta") ||
    e.platform.toLowerCase().includes("facebook") ||
    e.platform.toLowerCase().includes("instagram");

  const metaAdsVisits = pageviews.filter(isMetaEvent).length;

  // Platform Breakdown
  const platformMap = new Map<
    string,
    { visits: number; sessions: Set<string>; clicks: number }
  >();
  for (const ev of events) {
    const key = ev.platform || "Direct";
    const entry = platformMap.get(key) ?? {
      visits: 0,
      sessions: new Set<string>(),
      clicks: 0,
    };
    entry.sessions.add(ev.sessionId);
    if (ev.eventType === "pageview") entry.visits += 1;
    if (ev.eventType === "click") entry.clicks += 1;
    platformMap.set(key, entry);
  }

  const totalVisitsForPct = Math.max(1, pageviews.length);
  const platforms = Array.from(platformMap.entries())
    .map(([platform, stat]) => ({
      platform,
      visits: stat.visits,
      sessions: stat.sessions.size,
      clicks: stat.clicks,
      sharePct: Math.round((stat.visits / totalVisitsForPct) * 100),
    }))
    .sort((a, b) => b.visits - a.visits || b.sessions - a.sessions);

  // Meta & UTM Campaign Breakdown
  const campaignMap = new Map<
    string,
    {
      campaign: string;
      source: string;
      medium: string;
      content: string;
      visits: number;
      sessions: Set<string>;
      clicks: number;
      conversions: number;
    }
  >();

  for (const ev of events) {
    if (!ev.utmCampaign && !ev.fbclid && !ev.utmSource) continue;
    const campaign = ev.utmCampaign || (ev.fbclid ? "Meta Click (No Campaign Tag)" : "(Direct UTM)");
    const source = ev.utmSource || (ev.fbclid ? "meta" : ev.platform);
    const medium = ev.utmMedium || (ev.fbclid ? "paid_social" : "—");
    const content = ev.utmContent || "—";
    const key = `${campaign}::${source}::${medium}::${content}`;

    const entry = campaignMap.get(key) ?? {
      campaign,
      source,
      medium,
      content,
      visits: 0,
      sessions: new Set<string>(),
      clicks: 0,
      conversions: 0,
    };
    entry.sessions.add(ev.sessionId);
    if (ev.eventType === "pageview") entry.visits += 1;
    if (ev.eventType === "click") entry.clicks += 1;
    if (ev.eventType === "conversion") entry.conversions += 1;
    campaignMap.set(key, entry);
  }

  const metaCampaigns = Array.from(campaignMap.values())
    .map((c) => ({
      campaign: c.campaign,
      source: c.source,
      medium: c.medium,
      content: c.content,
      visits: c.visits,
      sessions: c.sessions.size,
      clicks: c.clicks,
      conversions: c.conversions,
    }))
    .sort((a, b) => b.visits - a.visits);

  // Top Clicked Elements
  const clickMap = new Map<
    string,
    { label: string; href: string | null; tag: string; count: number }
  >();
  for (const ev of clicks) {
    const label = (ev.elementText || ev.elementHref || ev.elementTag || "Element").slice(0, 60);
    const key = `${label}::${ev.elementHref || ""}`;
    const entry = clickMap.get(key) ?? {
      label,
      href: ev.elementHref,
      tag: ev.elementTag || "button",
      count: 0,
    };
    entry.count += 1;
    clickMap.set(key, entry);
  }

  const totalClicksForPct = Math.max(1, clicks.length);
  const topClicks = Array.from(clickMap.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 12)
    .map((c) => ({
      ...c,
      sharePct: Math.round((c.count / totalClicksForPct) * 100),
    }));

  const clickPoints = clicks
    .filter((c) => c.clickXPct !== null && c.clickYPct !== null)
    .slice(0, 120)
    .map((c) => ({
      x: c.clickXPct!,
      y: c.clickYPct!,
      label: c.elementText || c.elementTag || "Click",
      path: c.path,
    }));

  // Device Breakdown
  const deviceMap = new Map<string, number>();
  for (const ev of pageviews) {
    deviceMap.set(ev.deviceType, (deviceMap.get(ev.deviceType) ?? 0) + 1);
  }
  const devices = Array.from(deviceMap.entries()).map(([device, count]) => ({
    device,
    count,
    sharePct: Math.round((count / totalVisitsForPct) * 100),
  }));

  return {
    rangeDays,
    kpis: {
      totalPageviews: pageviews.length,
      uniqueSessions,
      metaAdsVisits,
      totalClicks: clicks.length,
      conversions: conversions.length,
      clickThroughRate:
        pageviews.length > 0
          ? Math.round((clicks.length / pageviews.length) * 100)
          : 0,
    },
    platforms,
    metaCampaigns,
    topClicks,
    clickPoints,
    devices,
    recentEvents: events.slice(0, 30),
  };
}

// ============================================================================
// Inquiries & Audit Logs
// ============================================================================

export async function recordInquiry(
  inquiry: Omit<InquiryRecord, "id" | "status" | "createdAt">
): Promise<InquiryRecord> {
  const record: InquiryRecord = {
    id: randomUUID(),
    ...inquiry,
    status: "new",
    createdAt: new Date().toISOString(),
  };

  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { error } = await supabase.from("inquiries").insert({
      id: record.id,
      name: record.name,
      email: record.email,
      subject: record.subject,
      message: record.message,
      status: record.status,
      platform: record.platform,
      utm_campaign: record.utmCampaign,
      fbclid: record.fbclid,
      created_at: record.createdAt,
    });
    if (error) throw new Error(error.message);
    return record;
  }

  await ensureDataDir();
  await appendFile(INQUIRIES_FILE, JSON.stringify(record) + "\n", "utf8");
  return record;
}

export async function getInquiries(): Promise<InquiryRecord[]> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from("inquiries")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw new Error(error.message);
    return (data ?? []).map((r) => ({
      id: r.id,
      name: r.name,
      email: r.email,
      subject: r.subject,
      message: r.message,
      status: r.status,
      platform: r.platform,
      utmCampaign: r.utm_campaign,
      fbclid: r.fbclid,
      createdAt: r.created_at,
    }));
  }

  const items = await readNdjsonFile<InquiryRecord>(INQUIRIES_FILE);
  return items.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function updateInquiryStatus(
  id: string,
  status: "new" | "read" | "archived"
): Promise<InquiryRecord[]> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { error } = await supabase
      .from("inquiries")
      .update({ status })
      .eq("id", id);
    if (error) throw new Error(error.message);
    return getInquiries();
  }

  await ensureDataDir();
  const items = await readNdjsonFile<InquiryRecord>(INQUIRIES_FILE);
  const updated = items.map((item) =>
    item.id === id ? { ...item, status } : item
  );
  await writeFile(
    INQUIRIES_FILE,
    updated.map((u) => JSON.stringify(u)).join("\n") + (updated.length ? "\n" : ""),
    "utf8"
  );
  return getInquiries();
}

export async function recordAuditLog(
  action: string,
  actorIpHash: string | null,
  details: Record<string, unknown> = {}
): Promise<void> {
  const record: AuditLogRecord = {
    id: randomUUID(),
    action,
    actorIpHash,
    details,
    createdAt: new Date().toISOString(),
  };

  const supabase = getSupabaseAdmin();
  if (supabase) {
    await supabase.from("admin_audit_logs").insert({
      id: record.id,
      action: record.action,
      actor_ip_hash: record.actorIpHash,
      details: record.details,
      created_at: record.createdAt,
    });
    return;
  }

  await ensureDataDir();
  await appendFile(AUDIT_FILE, JSON.stringify(record) + "\n", "utf8");
}

export async function getAuditLogs(): Promise<AuditLogRecord[]> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data } = await supabase
      .from("admin_audit_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);
    return (data ?? []).map((r) => ({
      id: r.id,
      action: r.action,
      actorIpHash: r.actor_ip_hash,
      details: r.details ?? {},
      createdAt: r.created_at,
    }));
  }

  const items = await readNdjsonFile<AuditLogRecord>(AUDIT_FILE);
  return items
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 100);
}
