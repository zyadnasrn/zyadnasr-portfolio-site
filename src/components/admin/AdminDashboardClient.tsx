"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowClockwise,
  ArrowUpRight,
  ChartBar,
  Check,
  CursorClick,
  Database,
  EnvelopeSimple,
  Eye,
  EyeSlash,
  FloppyDisk,
  FolderSimple,
  Plus,
  ShieldCheck,
  SignOut,
  SlidersHorizontal,
  Trash,
  WarningCircle,
} from "@phosphor-icons/react";
import {
  AccentPreset,
  AnalyticsSummary,
  AuditLogRecord,
  InquiryRecord,
  ManagedProject,
  SiteConfig,
} from "@/lib/site-types";

type AdminTab = "analytics" | "customizer" | "projects" | "inquiries" | "security";

interface OverviewResponse {
  ok: boolean;
  config: SiteConfig;
  analytics: AnalyticsSummary;
  inquiries: InquiryRecord[];
  auditLogs: AuditLogRecord[];
  envStatus: {
    supabaseConnected: boolean;
    adminPasswordConfigured: boolean;
    pinEnabled: boolean;
    sessionSecretConfigured: boolean;
  };
}

export function AdminDashboardClient() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("analytics");
  const [rangeDays, setRangeDays] = useState<number>(30);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [data, setData] = useState<OverviewResponse | null>(null);
  const [draftConfig, setDraftConfig] = useState<SiteConfig | null>(null);
  const [editingProject, setEditingProject] = useState<ManagedProject | null>(null);

  const showToast = (type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchOverview = useCallback(async (days = rangeDays) => {
    try {
      const res = await fetch(`/api/admin/overview?days=${days}`, {
        cache: "no-store",
      });
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      const json = (await res.json()) as OverviewResponse;
      if (json.ok) {
        setData(json);
        setDraftConfig(json.config);
      }
    } catch {
      showToast("err", "Failed to load admin overview.");
    } finally {
      setLoading(false);
    }
  }, [rangeDays, router]);

  useEffect(() => {
    let active = true;
    fetch(`/api/admin/overview?days=${rangeDays}`, { cache: "no-store" })
      .then(async (res) => {
        if (!active) return;
        if (res.status === 401) {
          router.push("/admin/login");
          return;
        }
        const json = (await res.json()) as OverviewResponse;
        if (json.ok && active) {
          setData(json);
          setDraftConfig(json.config);
        }
      })
      .catch(() => {
        if (active) showToast("err", "Failed to load admin overview.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [rangeDays, router]);

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const handleSaveSettings = async () => {
    if (!draftConfig) return;
    setSaving(true);
    try {
      const { projects: _projects, ...settingsPayload } = draftConfig;
      void _projects;
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settingsPayload),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        showToast("err", json.error || "Failed to save settings.");
      } else {
        showToast("ok", "Site settings saved and published.");
        await fetchOverview(rangeDays);
      }
    } catch {
      showToast("err", "Network error while saving settings.");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveProject = async (project: ManagedProject) => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(project),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        showToast("err", json.error || "Failed to save project.");
      } else {
        showToast("ok", `Project "${project.name}" saved.`);
        setEditingProject(null);
        await fetchOverview(rangeDays);
      }
    } catch {
      showToast("err", "Network error while saving project.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProject = async (id: string, name: string) => {
    if (!confirm(`Delete project "${name}"?`)) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/projects", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const json = await res.json();
      if (json.ok) {
        showToast("ok", `Deleted "${name}".`);
        await fetchOverview(rangeDays);
      } else {
        showToast("err", json.error || "Delete failed.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateInquiry = async (
    id: string,
    status: "new" | "read" | "archived"
  ) => {
    const res = await fetch("/api/admin/inquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    const json = await res.json();
    if (json.ok && data) {
      setData({ ...data, inquiries: json.inquiries });
      showToast("ok", `Inquiry marked as ${status}.`);
    }
  };

  if (loading && !data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09090B] font-mono text-sm text-[#B2AEA5]">
        Loading administration control plane...
      </div>
    );
  }

  if (!data || !draftConfig) return null;

  const { analytics, inquiries, auditLogs, envStatus } = data;
  const unreadInquiries = inquiries.filter((i) => i.status === "new").length;

  return (
    <div className="min-h-screen bg-[#09090B] text-[#F4F1EA]">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-40 border-b border-[rgba(244,241,234,0.08)] bg-[#09090B]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-4">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-[rgba(244,241,234,0.16)] bg-[#111114] font-mono text-xs text-[#60A5FA]">
              Z
            </span>
            <div>
              <p className="text-sm font-semibold tracking-tight text-[#F4F1EA]">
                Admin Control Plane
              </p>
              <p className="font-mono text-[10px] text-[#7E7A72]">
                {envStatus.supabaseConnected
                  ? "SUPABASE POSTGRES CONNECTED"
                  : "LOCAL SERVER STORAGE (.data)"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => fetchOverview(rangeDays)}
              className="inline-flex items-center gap-1.5 rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#111114] px-3 py-1.5 font-mono text-xs text-[#B2AEA5] hover:border-[#3B82F6] hover:text-[#F4F1EA]"
            >
              <ArrowClockwise size={14} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#111114] px-3 py-1.5 font-mono text-xs text-[#F4F1EA] hover:border-[#3B82F6]"
            >
              <span>Live Site</span>
              <ArrowUpRight size={13} className="text-[#60A5FA]" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-[6px] border border-red-500/30 bg-red-500/10 px-3 py-1.5 font-mono text-xs text-red-300 hover:bg-red-500/20"
            >
              <SignOut size={14} />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-5 pb-2 sm:px-8">
          {(
            [
              { id: "analytics", label: "Analytics & Meta Ads", icon: ChartBar },
              { id: "customizer", label: "Site Customizer", icon: SlidersHorizontal },
              { id: "projects", label: `Projects (${draftConfig.projects.length})`, icon: FolderSimple },
              { id: "inquiries", label: `Inquiries (${unreadInquiries} new)`, icon: EnvelopeSimple },
              { id: "security", label: "Security & Audit", icon: ShieldCheck },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-[6px] px-3.5 py-2 text-xs font-medium transition-colors ${
                  active
                    ? "bg-[#3B82F6] text-white"
                    : "text-[#B2AEA5] hover:bg-[#111114] hover:text-[#F4F1EA]"
                }`}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-[6px] border px-4 py-3 text-xs font-medium shadow-xl ${
            toast.type === "ok"
              ? "border-[#3B82F6]/50 bg-[#111114] text-[#F4F1EA]"
              : "border-red-500/50 bg-[#111114] text-red-300"
          }`}
        >
          {toast.type === "ok" ? (
            <Check size={15} className="text-[#60A5FA]" />
          ) : (
            <WarningCircle size={15} className="text-red-400" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        {/* ================================================================
            TAB 1: ANALYTICS & META ADS
           ================================================================ */}
        {activeTab === "analytics" && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold text-[#F4F1EA]">
                  Visitor &amp; Meta Ads Intelligence
                </h1>
                <p className="mt-1 text-sm text-[#B2AEA5]">
                  Track platform origin, Meta Ads (`fbclid` &amp; UTM campaigns),
                  click coordinates, and form conversions.
                </p>
              </div>
              <div className="flex items-center gap-1.5 rounded-[6px] border border-[rgba(244,241,234,0.12)] bg-[#111114] p-1">
                {[
                  { label: "24h", days: 1 },
                  { label: "7d", days: 7 },
                  { label: "30d", days: 30 },
                  { label: "All", days: 0 },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setRangeDays(opt.days)}
                    className={`rounded-[4px] px-3 py-1 font-mono text-xs transition-colors ${
                      rangeDays === opt.days
                        ? "bg-[#3B82F6] text-white"
                        : "text-[#B2AEA5] hover:text-[#F4F1EA]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {[
                { label: "PAGEVIEWS", value: analytics.kpis.totalPageviews },
                { label: "UNIQUE SESSIONS", value: analytics.kpis.uniqueSessions },
                { label: "META ADS VISITS", value: analytics.kpis.metaAdsVisits, accent: true },
                { label: "TOTAL CLICKS", value: analytics.kpis.totalClicks },
                { label: "CLICK RATE", value: `${analytics.kpis.clickThroughRate}%` },
                { label: "CONVERSIONS", value: analytics.kpis.conversions, accent: true },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-[10px] border border-[rgba(244,241,234,0.1)] bg-[#111114] p-4"
                >
                  <p className="font-mono text-[10px] tracking-[0.12em] text-[#7E7A72]">
                    {kpi.label}
                  </p>
                  <p
                    className={`mt-2 font-mono text-2xl font-semibold ${
                      kpi.accent ? "text-[#60A5FA]" : "text-[#F4F1EA]"
                    }`}
                  >
                    {kpi.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Platform Sources + Click Heatmap */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Platform Attribution */}
              <div className="rounded-[10px] border border-[rgba(244,241,234,0.1)] bg-[#111114] p-6 lg:col-span-6">
                <h2 className="text-base font-semibold text-[#F4F1EA]">
                  Traffic by Platform / Origin
                </h2>
                <p className="mt-1 text-xs text-[#7E7A72]">
                  Detected via `fbclid`, `utm_source`, and `document.referrer`.
                </p>
                <div className="mt-5 space-y-4">
                  {analytics.platforms.length === 0 ? (
                    <p className="font-mono text-xs text-[#7E7A72]">
                      No visitor data recorded yet. Visit the site to generate events.
                    </p>
                  ) : (
                    analytics.platforms.map((p) => (
                      <div key={p.platform} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-[#F4F1EA]">{p.platform}</span>
                          <span className="font-mono text-[#B2AEA5]">
                            {p.visits} visits · {p.sessions} sessions · {p.clicks} clicks ({p.sharePct}%)
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-[#09090B]">
                          <div
                            className="h-full rounded-full bg-[#3B82F6]"
                            style={{ width: `${Math.max(4, p.sharePct)}%` }}
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Click Coordinate Heatmap */}
              <div className="rounded-[10px] border border-[rgba(244,241,234,0.1)] bg-[#111114] p-6 lg:col-span-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-semibold text-[#F4F1EA]">
                      Click Coordinate Map (أماكن الضغط)
                    </h2>
                    <p className="mt-1 text-xs text-[#7E7A72]">
                      Normalized viewport X% / Y% distribution of user clicks.
                    </p>
                  </div>
                  <CursorClick size={18} className="text-[#60A5FA]" />
                </div>

                <div className="relative mt-5 aspect-[16/9] w-full overflow-hidden rounded-[6px] border border-[rgba(244,241,234,0.1)] bg-[#09090B]">
                  {analytics.clickPoints.length === 0 ? (
                    <div className="flex h-full items-center justify-center font-mono text-xs text-[#7E7A72]">
                      No click coordinates recorded yet.
                    </div>
                  ) : (
                    analytics.clickPoints.map((pt, idx) => (
                      <span
                        key={`${pt.x}-${pt.y}-${idx}`}
                        title={`${pt.path}: ${pt.label} (${pt.x}%, ${pt.y}%)`}
                        className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#3B82F6]/70 ring-4 ring-[#3B82F6]/20"
                        style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                      />
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Meta Ads Campaigns Table */}
            <div className="rounded-[10px] border border-[rgba(244,241,234,0.1)] bg-[#111114] p-6">
              <h2 className="text-base font-semibold text-[#F4F1EA]">
                Meta Ads &amp; UTM Campaign Performance
              </h2>
              <p className="mt-1 text-xs text-[#7E7A72]">
                Use URL parameters like{" "}
                <code className="text-[#60A5FA]">
                  ?utm_source=meta&amp;utm_medium=paid_social&amp;utm_campaign=portfolio_launch
                </code>{" "}
                on your Meta Ads.
              </p>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[rgba(244,241,234,0.08)] font-mono text-[11px] text-[#7E7A72]">
                    <tr>
                      <th className="pb-3 pr-4">CAMPAIGN</th>
                      <th className="pb-3 pr-4">SOURCE</th>
                      <th className="pb-3 pr-4">MEDIUM</th>
                      <th className="pb-3 pr-4">AD CONTENT</th>
                      <th className="pb-3 pr-4">VISITS</th>
                      <th className="pb-3 pr-4">CLICKS</th>
                      <th className="pb-3">CONVERSIONS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[rgba(244,241,234,0.06)]">
                    {analytics.metaCampaigns.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-6 text-center font-mono text-[#7E7A72]">
                          No UTM or fbclid campaign traffic recorded yet.
                        </td>
                      </tr>
                    ) : (
                      analytics.metaCampaigns.map((c, idx) => (
                        <tr key={`${c.campaign}-${idx}`}>
                          <td className="py-3 pr-4 font-medium text-[#F4F1EA]">{c.campaign}</td>
                          <td className="py-3 pr-4 font-mono text-[#60A5FA]">{c.source}</td>
                          <td className="py-3 pr-4 font-mono text-[#B2AEA5]">{c.medium}</td>
                          <td className="py-3 pr-4 font-mono text-[#B2AEA5]">{c.content}</td>
                          <td className="py-3 pr-4 font-mono">{c.visits}</td>
                          <td className="py-3 pr-4 font-mono">{c.clicks}</td>
                          <td className="py-3 font-mono text-[#60A5FA]">{c.conversions}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Top Clicked Elements + Recent Events */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="rounded-[10px] border border-[rgba(244,241,234,0.1)] bg-[#111114] p-6 lg:col-span-5">
                <h2 className="text-base font-semibold text-[#F4F1EA]">
                  Top Clicked Buttons &amp; Links
                </h2>
                <div className="mt-4 space-y-3">
                  {analytics.topClicks.length === 0 ? (
                    <p className="font-mono text-xs text-[#7E7A72]">No clicks yet.</p>
                  ) : (
                    analytics.topClicks.map((item, idx) => (
                      <div
                        key={`${item.label}-${idx}`}
                        className="flex items-center justify-between rounded-[6px] border border-[rgba(244,241,234,0.08)] bg-[#09090B] px-3.5 py-2.5 text-xs"
                      >
                        <div className="min-w-0 pr-3">
                          <p className="truncate font-medium text-[#F4F1EA]">{item.label}</p>
                          <p className="truncate font-mono text-[10px] text-[#7E7A72]">
                            &lt;{item.tag}&gt; {item.href || ""}
                          </p>
                        </div>
                        <span className="shrink-0 font-mono text-[#60A5FA]">
                          {item.count} ({item.sharePct}%)
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="rounded-[10px] border border-[rgba(244,241,234,0.1)] bg-[#111114] p-6 lg:col-span-7">
                <h2 className="text-base font-semibold text-[#F4F1EA]">
                  Recent Visitor Activity
                </h2>
                <div className="mt-4 max-h-80 space-y-2 overflow-y-auto pr-1">
                  {analytics.recentEvents.length === 0 ? (
                    <p className="font-mono text-xs text-[#7E7A72]">No events yet.</p>
                  ) : (
                    analytics.recentEvents.map((ev, idx) => (
                      <div
                        key={`${ev.sessionId}-${ev.createdAt}-${idx}`}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-[rgba(244,241,234,0.06)] bg-[#09090B] px-3.5 py-2 font-mono text-[11px]"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="rounded bg-[#3B82F6]/15 px-1.5 py-0.5 text-[10px] text-[#60A5FA]">
                            {ev.eventType.toUpperCase()}
                          </span>
                          <span className="text-[#F4F1EA]">{ev.platform}</span>
                          <span className="text-[#7E7A72]">{ev.path}</span>
                          {ev.elementText && (
                            <span className="text-[#B2AEA5]">→ {ev.elementText}</span>
                          )}
                        </div>
                        <span className="text-[10px] text-[#7E7A72]">
                          {ev.deviceType} · {new Date(ev.createdAt).toLocaleString()}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================
            TAB 2: SITE CUSTOMIZER
           ================================================================ */}
        {activeTab === "customizer" && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold text-[#F4F1EA]">
                  Site Customizer
                </h1>
                <p className="mt-1 text-sm text-[#B2AEA5]">
                  Edit hero copy, buttons, section visibility, theme accent, and
                  Meta Pixel ID.
                </p>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveSettings}
                className="inline-flex items-center gap-2 rounded-[6px] bg-[#3B82F6] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2563EB] disabled:opacity-60"
              >
                <FloppyDisk size={16} weight="bold" />
                <span>{saving ? "Saving..." : "Save & Publish"}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Identity & Hero */}
              <div className="space-y-4 rounded-[10px] border border-[rgba(244,241,234,0.1)] bg-[#111114] p-6">
                <h2 className="text-base font-semibold text-[#F4F1EA]">
                  Identity &amp; Hero Section
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  <label className="block text-xs text-[#B2AEA5]">
                    Display Name
                    <input
                      type="text"
                      value={draftConfig.name}
                      onChange={(e) =>
                        setDraftConfig({ ...draftConfig, name: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-3 py-2 text-sm text-[#F4F1EA]"
                    />
                  </label>
                  <label className="block text-xs text-[#B2AEA5]">
                    Monogram
                    <input
                      type="text"
                      value={draftConfig.monogram}
                      onChange={(e) =>
                        setDraftConfig({ ...draftConfig, monogram: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-3 py-2 text-sm text-[#F4F1EA]"
                    />
                  </label>
                </div>

                <label className="block text-xs text-[#B2AEA5]">
                  Role / Title
                  <input
                    type="text"
                    value={draftConfig.role}
                    onChange={(e) =>
                      setDraftConfig({ ...draftConfig, role: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-3 py-2 text-sm text-[#F4F1EA]"
                  />
                </label>

                <label className="block text-xs text-[#B2AEA5]">
                  Hero Eyebrow
                  <input
                    type="text"
                    value={draftConfig.heroEyebrow}
                    onChange={(e) =>
                      setDraftConfig({ ...draftConfig, heroEyebrow: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-3 py-2 text-sm text-[#F4F1EA]"
                  />
                </label>

                <label className="block text-xs text-[#B2AEA5]">
                  Hero Headline
                  <input
                    type="text"
                    value={draftConfig.heroHeadline}
                    onChange={(e) =>
                      setDraftConfig({ ...draftConfig, heroHeadline: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-3 py-2 text-sm text-[#F4F1EA]"
                  />
                </label>

                <label className="block text-xs text-[#B2AEA5]">
                  Hero Supporting Paragraph
                  <textarea
                    rows={3}
                    value={draftConfig.heroSupporting}
                    onChange={(e) =>
                      setDraftConfig({ ...draftConfig, heroSupporting: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-3 py-2 text-sm text-[#F4F1EA]"
                  />
                </label>

                <label className="block text-xs text-[#B2AEA5]">
                  Short Bio (About Section)
                  <textarea
                    rows={3}
                    value={draftConfig.shortBio}
                    onChange={(e) =>
                      setDraftConfig({ ...draftConfig, shortBio: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-3 py-2 text-sm text-[#F4F1EA]"
                  />
                </label>
              </div>

              {/* Buttons, Contact, Theme & Meta Pixel */}
              <div className="space-y-6">
                <div className="space-y-4 rounded-[10px] border border-[rgba(244,241,234,0.1)] bg-[#111114] p-6">
                  <h2 className="text-base font-semibold text-[#F4F1EA]">
                    Buttons &amp; CTAs (الأزرار)
                  </h2>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="block text-xs text-[#B2AEA5]">
                      Navbar CTA Label
                      <input
                        type="text"
                        value={draftConfig.buttons.navCtaLabel}
                        onChange={(e) =>
                          setDraftConfig({
                            ...draftConfig,
                            buttons: {
                              ...draftConfig.buttons,
                              navCtaLabel: e.target.value,
                            },
                          })
                        }
                        className="mt-1 w-full rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-3 py-2 text-sm text-[#F4F1EA]"
                      />
                    </label>
                    <label className="block text-xs text-[#B2AEA5]">
                      Navbar CTA Link
                      <input
                        type="text"
                        value={draftConfig.buttons.navCtaHref}
                        onChange={(e) =>
                          setDraftConfig({
                            ...draftConfig,
                            buttons: {
                              ...draftConfig.buttons,
                              navCtaHref: e.target.value,
                            },
                          })
                        }
                        className="mt-1 w-full rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-3 py-2 text-sm text-[#F4F1EA]"
                      />
                    </label>
                    <label className="block text-xs text-[#B2AEA5]">
                      Hero Primary Label
                      <input
                        type="text"
                        value={draftConfig.buttons.heroPrimaryLabel}
                        onChange={(e) =>
                          setDraftConfig({
                            ...draftConfig,
                            buttons: {
                              ...draftConfig.buttons,
                              heroPrimaryLabel: e.target.value,
                            },
                          })
                        }
                        className="mt-1 w-full rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-3 py-2 text-sm text-[#F4F1EA]"
                      />
                    </label>
                    <label className="block text-xs text-[#B2AEA5]">
                      Hero Primary Link
                      <input
                        type="text"
                        value={draftConfig.buttons.heroPrimaryHref}
                        onChange={(e) =>
                          setDraftConfig({
                            ...draftConfig,
                            buttons: {
                              ...draftConfig.buttons,
                              heroPrimaryHref: e.target.value,
                            },
                          })
                        }
                        className="mt-1 w-full rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-3 py-2 text-sm text-[#F4F1EA]"
                      />
                    </label>
                    <label className="block text-xs text-[#B2AEA5]">
                      Hero Secondary Label
                      <input
                        type="text"
                        value={draftConfig.buttons.heroSecondaryLabel}
                        onChange={(e) =>
                          setDraftConfig({
                            ...draftConfig,
                            buttons: {
                              ...draftConfig.buttons,
                              heroSecondaryLabel: e.target.value,
                            },
                          })
                        }
                        className="mt-1 w-full rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-3 py-2 text-sm text-[#F4F1EA]"
                      />
                    </label>
                    <label className="block text-xs text-[#B2AEA5]">
                      Contact Submit Label
                      <input
                        type="text"
                        value={draftConfig.buttons.contactSubmitLabel}
                        onChange={(e) =>
                          setDraftConfig({
                            ...draftConfig,
                            buttons: {
                              ...draftConfig.buttons,
                              contactSubmitLabel: e.target.value,
                            },
                          })
                        }
                        className="mt-1 w-full rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-3 py-2 text-sm text-[#F4F1EA]"
                      />
                    </label>
                  </div>
                </div>

                {/* Theme Accent, Meta Pixel, Contact Assets */}
                <div className="space-y-4 rounded-[10px] border border-[rgba(244,241,234,0.1)] bg-[#111114] p-6">
                  <h2 className="text-base font-semibold text-[#F4F1EA]">
                    Theme, Meta Pixel &amp; Direct Assets
                  </h2>

                  <div>
                    <p className="text-xs text-[#B2AEA5]">Accent Preset</p>
                    <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {(
                        [
                          { id: "electric-blue", label: "Electric Blue", color: "#3b82f6" },
                          { id: "acid-green", label: "Acid Green", color: "#22c55e" },
                          { id: "amber", label: "Amber", color: "#f59e0b" },
                          { id: "monochrome", label: "Monochrome", color: "#e4e4e7" },
                        ] as { id: AccentPreset; label: string; color: string }[]
                      ).map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() =>
                            setDraftConfig({ ...draftConfig, accentPreset: preset.id })
                          }
                          className={`flex items-center gap-2 rounded-[6px] border px-3 py-2 text-xs ${
                            draftConfig.accentPreset === preset.id
                              ? "border-[#3B82F6] bg-[#09090B] text-[#F4F1EA]"
                              : "border-[rgba(244,241,234,0.1)] bg-[#09090B]/50 text-[#B2AEA5]"
                          }`}
                        >
                          <span
                            className="h-3 w-3 rounded-full"
                            style={{ backgroundColor: preset.color }}
                          />
                          <span>{preset.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="block text-xs text-[#B2AEA5]">
                      Meta Pixel ID (Optional)
                      <input
                        type="text"
                        value={draftConfig.metaPixelId ?? ""}
                        onChange={(e) =>
                          setDraftConfig({
                            ...draftConfig,
                            metaPixelId: e.target.value.trim() || null,
                          })
                        }
                        placeholder="e.g. 123456789012345"
                        className="mt-1 w-full rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-3 py-2 text-sm text-[#F4F1EA]"
                      />
                    </label>
                    <label className="block text-xs text-[#B2AEA5]">
                      Direct Contact Email
                      <input
                        type="email"
                        value={draftConfig.email ?? ""}
                        onChange={(e) =>
                          setDraftConfig({
                            ...draftConfig,
                            email: e.target.value.trim() || null,
                          })
                        }
                        placeholder="zyad@domain.com"
                        className="mt-1 w-full rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-3 py-2 text-sm text-[#F4F1EA]"
                      />
                    </label>
                    <label className="block text-xs text-[#B2AEA5]">
                      Resume PDF Path
                      <input
                        type="text"
                        value={draftConfig.resumeUrl ?? ""}
                        onChange={(e) =>
                          setDraftConfig({
                            ...draftConfig,
                            resumeUrl: e.target.value.trim() || null,
                          })
                        }
                        placeholder="/zyad-nasr-resume.pdf"
                        className="mt-1 w-full rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-3 py-2 text-sm text-[#F4F1EA]"
                      />
                    </label>
                    <label className="block text-xs text-[#B2AEA5]">
                      Portrait Image Path
                      <input
                        type="text"
                        value={draftConfig.portraitUrl ?? ""}
                        onChange={(e) =>
                          setDraftConfig({
                            ...draftConfig,
                            portraitUrl: e.target.value.trim() || null,
                          })
                        }
                        placeholder="/images/zyad.jpg"
                        className="mt-1 w-full rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-3 py-2 text-sm text-[#F4F1EA]"
                      />
                    </label>
                  </div>

                  {/* Section Visibility Toggles */}
                  <div>
                    <p className="text-xs text-[#B2AEA5]">Section Visibility</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {(
                        Object.keys(draftConfig.sections) as Array<
                          keyof SiteConfig["sections"]
                        >
                      ).map((sec) => {
                        const enabled = draftConfig.sections[sec];
                        return (
                          <button
                            key={sec}
                            type="button"
                            onClick={() =>
                              setDraftConfig({
                                ...draftConfig,
                                sections: {
                                  ...draftConfig.sections,
                                  [sec]: !enabled,
                                },
                              })
                            }
                            className={`rounded-[6px] border px-3 py-1.5 font-mono text-xs capitalize ${
                              enabled
                                ? "border-[#3B82F6] bg-[#3B82F6]/15 text-[#F4F1EA]"
                                : "border-[rgba(244,241,234,0.1)] bg-[#09090B] text-[#7E7A72]"
                            }`}
                          >
                            {sec}: {enabled ? "ON" : "OFF"}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================
            TAB 3: PROJECTS MANAGER
           ================================================================ */}
        {activeTab === "projects" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold text-[#F4F1EA]">
                  Projects Manager
                </h1>
                <p className="mt-1 text-sm text-[#B2AEA5]">
                  Add, edit, hide, or remove portfolio projects shown on `/` and
                  `/projects`.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setEditingProject({
                    id: "",
                    name: "",
                    category: "Full-Stack Web Platform",
                    description: "",
                    role: "Full-Stack Engineer",
                    stack: ["Next.js", "TypeScript"],
                    outcome: "",
                    liveUrl: null,
                    sourceUrl: null,
                    image: null,
                    visualType: "architecture",
                    visible: true,
                    sortOrder: draftConfig.projects.length,
                  })
                }
                className="inline-flex items-center gap-2 rounded-[6px] bg-[#3B82F6] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#2563EB]"
              >
                <Plus size={16} weight="bold" />
                <span>Add Project</span>
              </button>
            </div>

            {editingProject && (
              <div className="rounded-[10px] border border-[#3B82F6]/50 bg-[#111114] p-6">
                <h2 className="text-base font-semibold text-[#F4F1EA]">
                  {editingProject.id ? `Edit ${editingProject.name}` : "New Project"}
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="block text-xs text-[#B2AEA5]">
                    Project Name
                    <input
                      type="text"
                      value={editingProject.name}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, name: e.target.value })
                      }
                      className="mt-1 w-full rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-3 py-2 text-sm text-[#F4F1EA]"
                    />
                  </label>
                  <label className="block text-xs text-[#B2AEA5]">
                    Category
                    <input
                      type="text"
                      value={editingProject.category}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, category: e.target.value })
                      }
                      className="mt-1 w-full rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-3 py-2 text-sm text-[#F4F1EA]"
                    />
                  </label>
                  <label className="block text-xs text-[#B2AEA5]">
                    Role
                    <input
                      type="text"
                      value={editingProject.role}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, role: e.target.value })
                      }
                      className="mt-1 w-full rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-3 py-2 text-sm text-[#F4F1EA]"
                    />
                  </label>
                  <label className="block text-xs text-[#B2AEA5]">
                    Tech Stack (comma separated)
                    <input
                      type="text"
                      value={editingProject.stack.join(", ")}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          stack: e.target.value
                            .split(",")
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                      className="mt-1 w-full rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-3 py-2 text-sm text-[#F4F1EA]"
                    />
                  </label>
                  <label className="block text-xs text-[#B2AEA5] sm:col-span-2">
                    Description
                    <textarea
                      rows={2}
                      value={editingProject.description}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          description: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-3 py-2 text-sm text-[#F4F1EA]"
                    />
                  </label>
                  <label className="block text-xs text-[#B2AEA5] sm:col-span-2">
                    Outcome
                    <input
                      type="text"
                      value={editingProject.outcome}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, outcome: e.target.value })
                      }
                      className="mt-1 w-full rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-3 py-2 text-sm text-[#F4F1EA]"
                    />
                  </label>
                  <label className="block text-xs text-[#B2AEA5]">
                    Live Demo URL
                    <input
                      type="url"
                      value={editingProject.liveUrl ?? ""}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          liveUrl: e.target.value.trim() || null,
                        })
                      }
                      className="mt-1 w-full rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-3 py-2 text-sm text-[#F4F1EA]"
                    />
                  </label>
                  <label className="block text-xs text-[#B2AEA5]">
                    GitHub / Source URL
                    <input
                      type="url"
                      value={editingProject.sourceUrl ?? ""}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          sourceUrl: e.target.value.trim() || null,
                        })
                      }
                      className="mt-1 w-full rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-3 py-2 text-sm text-[#F4F1EA]"
                    />
                  </label>
                  <label className="block text-xs text-[#B2AEA5]">
                    Preview Image Path (e.g. /images/projects/luna.png)
                    <input
                      type="text"
                      value={editingProject.image ?? ""}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          image: e.target.value.trim() || null,
                        })
                      }
                      className="mt-1 w-full rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-3 py-2 text-sm text-[#F4F1EA]"
                    />
                  </label>
                  <label className="block text-xs text-[#B2AEA5]">
                    Sort Order
                    <input
                      type="number"
                      value={editingProject.sortOrder}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          sortOrder: Number(e.target.value) || 0,
                        })
                      }
                      className="mt-1 w-full rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-3 py-2 text-sm text-[#F4F1EA]"
                    />
                  </label>
                </div>

                <div className="mt-5 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setEditingProject(null)}
                    className="rounded-[6px] border border-[rgba(244,241,234,0.14)] px-4 py-2 text-xs text-[#B2AEA5]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSaveProject(editingProject)}
                    className="rounded-[6px] bg-[#3B82F6] px-4 py-2 text-xs font-semibold text-white"
                  >
                    {saving ? "Saving..." : "Save Project"}
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-3">
              {draftConfig.projects.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col justify-between gap-4 rounded-[10px] border border-[rgba(244,241,234,0.1)] bg-[#111114] p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs text-[#60A5FA]">
                        #{p.sortOrder}
                      </span>
                      <h3 className="text-base font-semibold text-[#F4F1EA]">
                        {p.name}
                      </h3>
                      <span
                        className={`rounded px-2 py-0.5 font-mono text-[10px] ${
                          p.visible
                            ? "bg-[#3B82F6]/15 text-[#60A5FA]"
                            : "bg-zinc-800 text-[#7E7A72]"
                        }`}
                      >
                        {p.visible ? "VISIBLE" : "HIDDEN"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#B2AEA5]">{p.description}</p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleSaveProject({ ...p, visible: !p.visible })
                      }
                      title={p.visible ? "Hide project" : "Show project"}
                      className="rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B] p-2 text-[#B2AEA5] hover:text-[#F4F1EA]"
                    >
                      {p.visible ? <Eye size={15} /> : <EyeSlash size={15} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingProject(p)}
                      className="rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-3 py-1.5 font-mono text-xs text-[#F4F1EA] hover:border-[#3B82F6]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProject(p.id, p.name)}
                      aria-label={`Delete ${p.name}`}
                      className="rounded-[6px] border border-red-500/30 bg-red-500/10 p-2 text-red-300 hover:bg-red-500/20"
                    >
                      <Trash size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================================================================
            TAB 4: INQUIRIES INBOX
           ================================================================ */}
        {activeTab === "inquiries" && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-semibold text-[#F4F1EA]">
                Contact Inquiries Inbox
              </h1>
              <p className="mt-1 text-sm text-[#B2AEA5]">
                Messages submitted via your contact form with Meta Ads / platform
                attribution.
              </p>
            </div>

            <div className="space-y-4">
              {inquiries.length === 0 ? (
                <div className="rounded-[10px] border border-[rgba(244,241,234,0.1)] bg-[#111114] p-8 text-center font-mono text-xs text-[#7E7A72]">
                  No inquiries received yet.
                </div>
              ) : (
                inquiries.map((inq) => (
                  <div
                    key={inq.id}
                    className="rounded-[10px] border border-[rgba(244,241,234,0.1)] bg-[#111114] p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="text-base font-semibold text-[#F4F1EA]">
                            {inq.name}
                          </span>
                          <span className="font-mono text-xs text-[#60A5FA]">
                            {inq.email}
                          </span>
                          <span className="rounded bg-[#09090B] px-2 py-0.5 font-mono text-[10px] uppercase text-[#B2AEA5]">
                            {inq.status}
                          </span>
                        </div>
                        {inq.subject && (
                          <p className="mt-1 text-xs font-medium text-[#F4F1EA]">
                            Subject: {inq.subject}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 font-mono text-[11px]">
                        <button
                          type="button"
                          onClick={() => handleUpdateInquiry(inq.id, "read")}
                          className="rounded border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-2.5 py-1 text-[#B2AEA5] hover:text-[#F4F1EA]"
                        >
                          Mark Read
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateInquiry(inq.id, "archived")}
                          className="rounded border border-[rgba(244,241,234,0.14)] bg-[#09090B] px-2.5 py-1 text-[#B2AEA5] hover:text-[#F4F1EA]"
                        >
                          Archive
                        </button>
                      </div>
                    </div>

                    <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[#B2AEA5]">
                      {inq.message}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-4 border-t border-[rgba(244,241,234,0.06)] pt-3 font-mono text-[11px] text-[#7E7A72]">
                      <span>{new Date(inq.createdAt).toLocaleString()}</span>
                      <span>Platform: {inq.platform || "Direct"}</span>
                      {inq.utmCampaign && <span>Campaign: {inq.utmCampaign}</span>}
                      {inq.fbclid && <span className="text-[#60A5FA]">Meta Click ID Present</span>}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ================================================================
            TAB 5: SECURITY & AUDIT LOGS
           ================================================================ */}
        {activeTab === "security" && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-semibold text-[#F4F1EA]">
                Security Posture &amp; Audit Logs
              </h1>
              <p className="mt-1 text-sm text-[#B2AEA5]">
                Database connection status, hardening checks, and real-time admin
                audit trail.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  title: "Supabase PostgreSQL",
                  ok: envStatus.supabaseConnected,
                  desc: envStatus.supabaseConnected
                    ? "Connected with Service Role + RLS"
                    : "Using local .data fallback (add SUPABASE_URL)",
                },
                {
                  title: "Admin Password",
                  ok: envStatus.adminPasswordConfigured,
                  desc: envStatus.adminPasswordConfigured
                    ? "Configured via environment variable"
                    : "Dev fallback active — set ADMIN_PASSWORD!",
                },
                {
                  title: "Session Signing Secret",
                  ok: envStatus.sessionSecretConfigured,
                  desc: envStatus.sessionSecretConfigured
                    ? "Dedicated HMAC-SHA256 secret active"
                    : "Derived fallback — set ADMIN_SESSION_SECRET",
                },
                {
                  title: "2nd-Factor Security PIN",
                  ok: envStatus.pinEnabled,
                  desc: envStatus.pinEnabled
                    ? "ADMIN_ACCESS_PIN enforced at login"
                    : "Optional — set ADMIN_ACCESS_PIN to enable",
                },
              ].map((check) => (
                <div
                  key={check.title}
                  className="rounded-[10px] border border-[rgba(244,241,234,0.1)] bg-[#111114] p-5"
                >
                  <div className="flex items-center justify-between">
                    <Database size={18} className="text-[#60A5FA]" />
                    <span
                      className={`rounded px-2 py-0.5 font-mono text-[10px] ${
                        check.ok
                          ? "bg-[#3B82F6]/15 text-[#60A5FA]"
                          : "bg-amber-500/15 text-amber-300"
                      }`}
                    >
                      {check.ok ? "ACTIVE" : "SETUP"}
                    </span>
                  </div>
                  <h2 className="mt-3 text-sm font-semibold text-[#F4F1EA]">
                    {check.title}
                  </h2>
                  <p className="mt-1 text-xs text-[#B2AEA5]">{check.desc}</p>
                </div>
              ))}
            </div>

            <div className="rounded-[10px] border border-[rgba(244,241,234,0.1)] bg-[#111114] p-6">
              <h2 className="text-base font-semibold text-[#F4F1EA]">
                Admin Security Audit Trail
              </h2>
              <div className="mt-4 max-h-96 space-y-2 overflow-y-auto">
                {auditLogs.length === 0 ? (
                  <p className="font-mono text-xs text-[#7E7A72]">
                    No audit events recorded yet.
                  </p>
                ) : (
                  auditLogs.map((log) => (
                    <div
                      key={log.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-[rgba(244,241,234,0.06)] bg-[#09090B] px-3.5 py-2.5 font-mono text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] ${
                            log.action.includes("failed") ||
                            log.action.includes("rate_limited")
                              ? "bg-red-500/15 text-red-300"
                              : "bg-[#3B82F6]/15 text-[#60A5FA]"
                          }`}
                        >
                          {log.action}
                        </span>
                        <span className="text-[#B2AEA5]">
                          IP Hash: {log.actorIpHash || "n/a"}
                        </span>
                      </div>
                      <span className="text-[11px] text-[#7E7A72]">
                        {new Date(log.createdAt).toLocaleString()}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
