"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowClockwise, ArrowUpRight, Check, FloppyDisk, SignOut, WarningCircle } from "@phosphor-icons/react";
import { AnalyticsSummary, AuditLogRecord, InquiryRecord, ManagedProject, SiteConfig } from "@/lib/site-types";

type AdminTab = "analytics" | "customizer" | "projects" | "inquiries" | "security";
interface OverviewResponse {
  ok: boolean;
  config: SiteConfig;
  analytics: AnalyticsSummary;
  inquiries: InquiryRecord[];
  auditLogs: AuditLogRecord[];
  envStatus: { supabaseConnected: boolean; adminPasswordConfigured: boolean; pinEnabled: boolean; sessionSecretConfigured: boolean };
}

const inputClass = "mt-2 w-full border-b border-[#0B0C0D]/25 bg-transparent px-0 py-2.5 text-sm text-[#0B0C0D] outline-none placeholder:text-[#0B0C0D]/40 focus:border-[var(--accent)]";
const labelClass = "block text-xs text-[#4B4C4A]";
const sectionClass = "border-t border-[#0B0C0D]/15 pt-5";

export function AdminDashboardClient() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("analytics");
  const [rangeDays, setRangeDays] = useState(30);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [draftConfig, setDraftConfig] = useState<SiteConfig | null>(null);
  const [editingProject, setEditingProject] = useState<ManagedProject | null>(null);

  const showToast = (type: "ok" | "err", text: string) => { setToast({ type, text }); window.setTimeout(() => setToast(null), 3500); };
  const fetchOverview = useCallback(async (days = rangeDays) => {
    try {
      const response = await fetch(`/api/admin/overview?days=${days}`, { cache: "no-store" });
      if (response.status === 401) { router.push("/admin/login"); return; }
      const json = (await response.json()) as OverviewResponse;
      if (json.ok) { setData(json); setDraftConfig(json.config); }
    } catch { showToast("err", "Failed to load admin overview."); }
    finally { setLoading(false); }
  }, [rangeDays, router]);
  useEffect(() => {
    let active = true;
    fetch(`/api/admin/overview?days=${rangeDays}`, { cache: "no-store" })
      .then(async (response) => {
        if (!active) return;
        if (response.status === 401) { router.push("/admin/login"); return; }
        const json = (await response.json()) as OverviewResponse;
        if (json.ok && active) { setData(json); setDraftConfig(json.config); }
      })
      .catch(() => { if (active) showToast("err", "Failed to load admin overview."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [rangeDays, router]);

  const handleLogout = async () => { await fetch("/api/admin/auth/logout", { method: "POST" }); router.push("/admin/login"); router.refresh(); };
  const handleSaveSettings = async () => {
    if (!draftConfig) return;
    setSaving(true);
    try {
      const { projects: _projects, ...settings } = draftConfig; void _projects;
      const response = await fetch("/api/admin/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(settings) });
      const json = await response.json();
      if (!response.ok || !json.ok) showToast("err", json.error || "Failed to save settings.");
      else { showToast("ok", "Site settings saved and published."); await fetchOverview(rangeDays); }
    } catch { showToast("err", "Network error while saving settings."); }
    finally { setSaving(false); }
  };
  const handleSaveProject = async (project: ManagedProject) => {
    setSaving(true);
    try {
      const response = await fetch("/api/admin/projects", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(project) });
      const json = await response.json();
      if (!response.ok || !json.ok) showToast("err", json.error || "Failed to save project.");
      else { showToast("ok", `Project "${project.name}" saved.`); setEditingProject(null); await fetchOverview(rangeDays); }
    } catch { showToast("err", "Network error while saving project."); }
    finally { setSaving(false); }
  };
  const handleDeleteProject = async (id: string, name: string) => {
    if (!window.confirm(`Delete project "${name}"?`)) return;
    setSaving(true);
    try {
      const response = await fetch("/api/admin/projects", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
      const json = await response.json();
      if (json.ok) { showToast("ok", `Deleted "${name}".`); await fetchOverview(rangeDays); } else showToast("err", json.error || "Delete failed.");
    } finally { setSaving(false); }
  };
  const handleUpdateInquiry = async (id: string, status: "new" | "read" | "archived") => {
    const response = await fetch("/api/admin/inquiries", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, status }) });
    const json = await response.json();
    if (json.ok && data) { setData({ ...data, inquiries: json.inquiries }); showToast("ok", `Inquiry marked as ${status}.`); }
  };

  if (loading && !data) return <div className="flex min-h-screen items-center justify-center bg-[#F3F3EF] font-mono text-sm text-[#4B4C4A]">Loading administration…</div>;
  if (!data || !draftConfig) return null;
  const { analytics, inquiries, auditLogs, envStatus } = data;
  const unread = inquiries.filter((item) => item.status === "new").length;
  const tabs: { id: AdminTab; label: string }[] = [{ id: "analytics", label: "Analytics" }, { id: "customizer", label: "Site Customizer" }, { id: "projects", label: `Projects (${draftConfig.projects.length})` }, { id: "inquiries", label: `Inquiries (${unread} new)` }, { id: "security", label: "Security & Audit" }];
  const updateConfig = (patch: Partial<SiteConfig>) => setDraftConfig({ ...draftConfig, ...patch });

  return <div className="min-h-screen bg-[#F3F3EF] text-[#0B0C0D]">
    <header className="sticky top-0 z-40 border-b border-[#0B0C0D]/15 bg-[#F3F3EF]/95">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8"><div className="flex items-center gap-3"><span className="flex h-8 w-8 items-center justify-center border border-[#0B0C0D]/20 font-mono text-xs text-[var(--accent)]">Z</span><div><p className="text-sm font-semibold tracking-tight">Admin dashboard</p><p className="font-mono text-[10px] text-[#696A67]">{envStatus.supabaseConnected ? "SUPABASE CONNECTED" : "LOCAL STORAGE"}</p></div></div><div className="flex items-center gap-4 text-sm"><button type="button" onClick={() => fetchOverview(rangeDays)} className="inline-flex items-center gap-1.5 text-[#4B4C4A] underline underline-offset-4 hover:text-[var(--accent)]"><ArrowClockwise size={15} />Refresh</button><Link href="/" target="_blank" className="hidden items-center gap-1.5 text-[#4B4C4A] underline underline-offset-4 hover:text-[var(--accent)] sm:inline-flex">Live site <ArrowUpRight size={14} /></Link><button type="button" onClick={handleLogout} className="text-red-700 underline underline-offset-4 hover:text-red-900"><SignOut size={15} className="inline" /> <span className="hidden sm:inline">Sign out</span></button></div></div>
      <nav className="mx-auto flex max-w-7xl gap-5 overflow-x-auto px-5 sm:px-8" aria-label="Admin sections">{tabs.map((tab) => <button key={tab.id} type="button" onClick={() => setActiveTab(tab.id)} className={`shrink-0 border-b-2 px-0 py-3 text-sm ${activeTab === tab.id ? "border-[var(--accent)] text-[var(--accent)]" : "border-transparent text-[#4B4C4A] hover:text-[#0B0C0D]"}`}>{tab.label}</button>)}</nav>
    </header>
    {toast && <div role="status" className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 border bg-[#F3F3EF] px-4 py-3 text-sm shadow-lg ${toast.type === "ok" ? "border-[var(--accent)]/50" : "border-red-500/50 text-red-700"}`}>{toast.type === "ok" ? <Check size={15} className="text-[var(--accent)]" /> : <WarningCircle size={15} />}<span>{toast.text}</span></div>}
    <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
      {activeTab === "analytics" && <AnalyticsTab analytics={analytics} rangeDays={rangeDays} setRangeDays={setRangeDays} />}
      {activeTab === "customizer" && <section className="space-y-10"><PageIntro title="Site Customizer" description="Edit the small set of settings that still feeds the public site." action={<button type="button" disabled={saving} onClick={handleSaveSettings} className="inline-flex items-center gap-2 text-sm font-medium text-[var(--accent)] underline underline-offset-4 disabled:opacity-50"><FloppyDisk size={16} />{saving ? "Saving…" : "Save and publish"}</button>} /><div className="grid gap-10 lg:grid-cols-2"><div className={sectionClass}><h2 className="text-lg">Identity and contact</h2><div className="mt-6 space-y-5"><label className={labelClass}>Display name<input className={inputClass} value={draftConfig.name} onChange={(e) => updateConfig({ name: e.target.value })} /></label><label className={labelClass}>Role<input className={inputClass} value={draftConfig.role} onChange={(e) => updateConfig({ role: e.target.value })} /></label><label className={labelClass}>Short bio<textarea rows={3} className={inputClass} value={draftConfig.shortBio} onChange={(e) => updateConfig({ shortBio: e.target.value })} /></label><label className={labelClass}>Email<input type="email" className={inputClass} value={draftConfig.email ?? ""} onChange={(e) => updateConfig({ email: e.target.value || null })} /></label><label className={labelClass}>CV path<input className={inputClass} value={draftConfig.resumeUrl ?? ""} onChange={(e) => updateConfig({ resumeUrl: e.target.value || null })} /></label><label className={labelClass}>Portrait path<input className={inputClass} value={draftConfig.portraitUrl ?? ""} onChange={(e) => updateConfig({ portraitUrl: e.target.value || null })} /></label></div></div><div className={sectionClass}><h2 className="text-lg">Navigation and analytics</h2><div className="mt-6 space-y-5"><label className={labelClass}>Navigation link label<input className={inputClass} value={draftConfig.buttons.navCtaLabel} onChange={(e) => updateConfig({ buttons: { ...draftConfig.buttons, navCtaLabel: e.target.value } })} /></label><label className={labelClass}>Navigation link<input className={inputClass} value={draftConfig.buttons.navCtaHref} onChange={(e) => updateConfig({ buttons: { ...draftConfig.buttons, navCtaHref: e.target.value } })} /></label><label className={labelClass}>Meta Pixel ID (optional)<input className={inputClass} value={draftConfig.metaPixelId ?? ""} onChange={(e) => updateConfig({ metaPixelId: e.target.value || null })} /></label><label className={labelClass}>Public accent color<div className="mt-2 flex items-center gap-3"><input aria-label="Public accent color" type="color" value={draftConfig.accentColor} onChange={(e) => updateConfig({ accentColor: e.target.value })} className="h-10 w-14 cursor-pointer border-0 bg-transparent p-0" /><input aria-label="Public accent hex" className={inputClass} value={draftConfig.accentColor} pattern="^#[0-9a-fA-F]{6}$" onChange={(e) => updateConfig({ accentColor: e.target.value })} /></div><span className="mt-2 block text-xs text-[#696A67]">Used across buttons, links, focus states, borders, and accents.</span></label><div><p className={labelClass}>Public sections</p><p className="mt-2 text-sm text-[#4B4C4A]">Work, capabilities, about, and contact are active. Philosophy and Process are retired.</p></div></div></div></div></section>}
      {activeTab === "projects" && <ProjectsTab projects={draftConfig.projects} editingProject={editingProject} setEditingProject={setEditingProject} saving={saving} onSave={handleSaveProject} onDelete={handleDeleteProject} />}
      {activeTab === "inquiries" && <InquiriesTab inquiries={inquiries} onUpdate={handleUpdateInquiry} />}
      {activeTab === "security" && <SecurityTab envStatus={envStatus} auditLogs={auditLogs} />}
    </main>
  </div>;
}

function PageIntro({ title, description, action }: { title: string; description: string; action?: React.ReactNode }) { return <div className="flex flex-wrap items-end justify-between gap-5 border-b border-[#0B0C0D]/15 pb-6"><div><h1 className="text-3xl tracking-[-0.04em]">{title}</h1><p className="mt-2 max-w-2xl text-sm text-[#4B4C4A]">{description}</p></div>{action}</div>; }

function AnalyticsTab({ analytics, rangeDays, setRangeDays }: { analytics: AnalyticsSummary; rangeDays: number; setRangeDays: (days: number) => void }) { const stats = [["Pageviews", analytics.kpis.totalPageviews], ["Unique sessions", analytics.kpis.uniqueSessions], ["Meta visits", analytics.kpis.metaAdsVisits], ["Clicks", analytics.kpis.totalClicks], ["Click rate", `${analytics.kpis.clickThroughRate}%`], ["Conversions", analytics.kpis.conversions]]; return <section className="space-y-10"><PageIntro title="Analytics" description="Traffic and click activity, excluding local and admin visits." action={<div className="flex gap-4 text-sm">{[[1, "24h"], [7, "7d"], [30, "30d"], [0, "All"]].map(([days, label]) => <button key={String(days)} type="button" onClick={() => setRangeDays(Number(days))} className={rangeDays === days ? "text-[var(--accent)] underline underline-offset-4" : "text-[#4B4C4A] hover:text-[var(--accent)]"}>{label}</button>)}</div>} /><div className="grid grid-cols-2 divide-x divide-y divide-[#0B0C0D]/15 border-y border-[#0B0C0D]/15 sm:grid-cols-3 lg:grid-cols-6 lg:divide-y-0">{stats.map(([label, value]) => <div key={String(label)} className="px-4 py-4 first:pl-0"><p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#696A67]">{label}</p><p className="mt-2 text-2xl tracking-tight">{value}</p></div>)}</div><div className="grid gap-10 lg:grid-cols-2"><SimpleTable title="Traffic by platform" headers={["Platform", "Visits", "Sessions", "Clicks"]} rows={analytics.platforms.map((p) => [p.platform, p.visits, p.sessions, p.clicks])} empty="No visitor data recorded yet." /><SimpleTable title="Top clicks" headers={["Element", "Count", "Share"]} rows={analytics.topClicks.map((click) => [click.label || "Unnamed element", click.count, `${click.sharePct}%`])} empty="No clicks recorded yet." /></div><SimpleTable title="Campaign performance" headers={["Campaign", "Source", "Visits", "Clicks", "Conversions"]} rows={analytics.metaCampaigns.map((c) => [c.campaign, c.source, c.visits, c.clicks, c.conversions])} empty="No campaign traffic recorded yet." /><SimpleTable title="Recent activity" headers={["Event", "Path", "Device", "Time"]} rows={analytics.recentEvents.map((event) => [event.eventType, event.path, event.deviceType, new Date(event.createdAt).toLocaleString()])} empty="No recent activity." /></section>; }

function SimpleTable({ title, headers, rows, empty }: { title: string; headers: string[]; rows: (string | number | null)[][]; empty: string }) { return <div className="border-t border-[#0B0C0D]/15 pt-5"><h2 className="text-lg">{title}</h2><div className="mt-4 overflow-x-auto"><table className="w-full text-left text-sm"><thead className="border-b border-[#0B0C0D]/15 text-xs text-[#696A67]"><tr>{headers.map((header) => <th key={header} className="pb-3 pr-5 font-normal">{header}</th>)}</tr></thead><tbody className="divide-y divide-[#0B0C0D]/10">{rows.length === 0 ? <tr><td colSpan={headers.length} className="py-5 text-[#696A67]">{empty}</td></tr> : rows.map((row, index) => <tr key={index}>{row.map((cell, cellIndex) => <td key={cellIndex} className="py-3 pr-5 text-[#4B4C4A]">{cell ?? "—"}</td>)}</tr>)}</tbody></table></div></div>; }

function ProjectsTab({ projects, editingProject, setEditingProject, saving, onSave, onDelete }: { projects: ManagedProject[]; editingProject: ManagedProject | null; setEditingProject: (project: ManagedProject | null) => void; saving: boolean; onSave: (project: ManagedProject) => void; onDelete: (id: string, name: string) => void }) { const blank: ManagedProject = { id: "", name: "", category: "", description: "", role: "", stack: [], outcome: "", liveUrl: null, sourceUrl: null, image: null, visualType: "architecture", visible: true, sortOrder: projects.length }; return <section className="space-y-8"><PageIntro title="Projects" description="Edit the work shown across the public site." action={<button type="button" onClick={() => setEditingProject(blank)} className="text-sm text-[var(--accent)] underline underline-offset-4">Add project</button>} />{editingProject && <ProjectEditor project={editingProject} setProject={setEditingProject} saving={saving} onCancel={() => setEditingProject(null)} onSave={onSave} />}<div className="border-t border-[#0B0C0D]/15"><div className="grid grid-cols-[1fr_auto_auto] gap-4 border-b border-[#0B0C0D]/15 py-3 text-xs text-[#696A67]"><span>Project</span><span>Status</span><span>Actions</span></div>{projects.map((project) => <div key={project.id} className="grid grid-cols-[1fr_auto_auto] items-center gap-4 border-b border-[#0B0C0D]/10 py-4"><div><p className="font-medium">{project.name}</p><p className="mt-1 text-sm text-[#4B4C4A]">{project.category} · {project.role}</p></div><span className={`text-xs ${project.visible ? "text-emerald-700" : "text-[#696A67]"}`}>{project.visible ? "Visible" : "Archived"}</span><div className="flex gap-3 text-sm"><button type="button" onClick={() => onSave({ ...project, visible: !project.visible })} className="text-[#4B4C4A] underline underline-offset-4 hover:text-[var(--accent)]">{project.visible ? "Archive" : "Show"}</button><button type="button" onClick={() => setEditingProject(project)} className="text-[var(--accent)] underline underline-offset-4">Edit</button><button type="button" onClick={() => onDelete(project.id, project.name)} className="text-red-700 underline underline-offset-4">Delete</button></div></div>)}</div></section>; }

function ProjectEditor({ project, setProject, saving, onCancel, onSave }: { project: ManagedProject; setProject: (project: ManagedProject) => void; saving: boolean; onCancel: () => void; onSave: (project: ManagedProject) => void }) { const field = (key: keyof ManagedProject, label: string) => <label className={labelClass}>{label}<input className={inputClass} value={Array.isArray(project[key]) ? (project[key] as string[]).join(", ") : String(project[key] ?? "")} onChange={(e) => setProject({ ...project, [key]: key === "stack" ? e.target.value.split(",").map((item) => item.trim()).filter(Boolean) : e.target.value })} /></label>; return <div className="border-y border-[var(--accent)]/40 py-6"><div className="mb-5 flex items-center justify-between"><h2 className="text-lg">{project.id ? `Edit ${project.name}` : "New project"}</h2><button type="button" onClick={onCancel} className="text-sm text-[#4B4C4A] underline underline-offset-4">Cancel</button></div><div className="grid gap-5 sm:grid-cols-2">{field("name", "Project name")}{field("category", "Category")}{field("role", "Role")}{field("sortOrder", "Sort order")}{field("description", "Description")}{field("outcome", "What I built")}{field("stack", "Stack, comma separated")}{field("image", "Image path")}{field("liveUrl", "Live site URL")}{field("sourceUrl", "Source URL")}</div><button type="button" disabled={saving} onClick={() => onSave({ ...project, sortOrder: Number(project.sortOrder) || 0, liveUrl: project.liveUrl || null, sourceUrl: project.sourceUrl || null, image: project.image || null })} className="mt-6 text-sm font-medium text-[var(--accent)] underline underline-offset-4 disabled:opacity-50">{saving ? "Saving…" : "Save project"}</button></div>; }

function InquiriesTab({ inquiries, onUpdate }: { inquiries: InquiryRecord[]; onUpdate: (id: string, status: "new" | "read" | "archived") => void }) { return <section className="space-y-8"><PageIntro title="Inquiries" description="Messages submitted through the public contact form." /><div className="border-t border-[#0B0C0D]/15">{inquiries.length === 0 ? <p className="py-6 text-sm text-[#696A67]">No inquiries yet.</p> : inquiries.map((inquiry) => <article key={inquiry.id} className="border-b border-[#0B0C0D]/10 py-5"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="font-medium">{inquiry.name} <span className="font-normal text-[#4B4C4A]">· {inquiry.email}</span></p><p className="mt-1 text-sm text-[#4B4C4A]">{inquiry.subject || "No subject"} · {new Date(inquiry.createdAt).toLocaleString()}</p></div><div className="flex gap-3 text-sm"><span className={inquiry.status === "new" ? "text-[var(--accent)]" : inquiry.status === "archived" ? "text-[#696A67]" : "text-emerald-700"}>{inquiry.status}</span>{inquiry.status === "new" && <button type="button" onClick={() => onUpdate(inquiry.id, "read")} className="underline underline-offset-4">Mark read</button>}{inquiry.status !== "archived" && <button type="button" onClick={() => onUpdate(inquiry.id, "archived")} className="text-red-700 underline underline-offset-4">Archive</button>}</div></div><p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-[#4B4C4A]">{inquiry.message}</p></article>)}</div></section>; }

function SecurityTab({ envStatus, auditLogs }: { envStatus: OverviewResponse["envStatus"]; auditLogs: AuditLogRecord[] }) { const checks = [["Supabase", envStatus.supabaseConnected, envStatus.supabaseConnected ? "Connected" : "Local storage"], ["Admin password", envStatus.adminPasswordConfigured, envStatus.adminPasswordConfigured ? "Configured" : "Not configured"], ["Session secret", envStatus.sessionSecretConfigured, envStatus.sessionSecretConfigured ? "Configured" : "Fallback active"], ["Access PIN", envStatus.pinEnabled, envStatus.pinEnabled ? "Enabled" : "Optional"]]; return <section className="space-y-8"><PageIntro title="Security and audit" description="Connection checks and a record of administrative changes." /><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{checks.map(([label, ok, detail]) => <div key={String(label)} className="border-t border-[#0B0C0D]/15 pt-4"><div className="flex items-center justify-between"><h2 className="text-sm">{label}</h2><span className={ok ? "text-emerald-700" : "text-amber-700"}>{ok ? "Active" : "Setup"}</span></div><p className="mt-2 text-sm text-[#4B4C4A]">{detail}</p></div>)}</div><SimpleTable title="Audit log" headers={["Action", "IP hash", "Time"]} rows={auditLogs.map((log) => [log.action, log.actorIpHash || "—", new Date(log.createdAt).toLocaleString()])} empty="No audit events recorded yet." /></section>; }
