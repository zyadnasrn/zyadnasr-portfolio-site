import { PortfolioData, ProjectItem } from "@/data/portfolio";

export type AccentPreset = "electric-blue" | "acid-green" | "amber" | "monochrome";

export interface ManagedProject extends ProjectItem {
  visible: boolean;
  sortOrder: number;
}

export interface SiteButtonsConfig {
  navCtaLabel: string;
  navCtaHref: string;
  heroPrimaryLabel: string;
  heroPrimaryHref: string;
  heroSecondaryLabel: string;
  heroSecondaryHref: string;
  contactSubmitLabel: string;
}

export interface SectionsVisibility {
  work: boolean;
  capabilities: boolean;
  philosophy: boolean;
  about: boolean;
  process: boolean;
  contact: boolean;
}

export interface SiteConfig extends PortfolioData {
  buttons: SiteButtonsConfig;
  sections: SectionsVisibility;
  accentPreset: AccentPreset;
  metaPixelId: string | null;
  projects: ManagedProject[];
}

export interface AnalyticsEventRecord {
  id?: string;
  eventType: "pageview" | "click" | "scroll" | "conversion";
  sessionId: string;
  path: string;
  platform: string;
  referrer: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  utmContent: string | null;
  utmTerm: string | null;
  fbclid: string | null;
  gclid: string | null;
  ttclid: string | null;
  deviceType: "mobile" | "tablet" | "desktop";
  viewportW: number | null;
  viewportH: number | null;
  elementTag: string | null;
  elementText: string | null;
  elementHref: string | null;
  clickXPct: number | null;
  clickYPct: number | null;
  scrollDepth: number | null;
  userAgent: string | null;
  ipHash: string | null;
  createdAt: string;
}

export interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  status: "new" | "read" | "archived";
  platform: string | null;
  utmCampaign: string | null;
  fbclid: string | null;
  createdAt: string;
}

export interface AuditLogRecord {
  id: string;
  action: string;
  actorIpHash: string | null;
  details: Record<string, unknown>;
  createdAt: string;
}

export interface AnalyticsSummary {
  rangeDays: number;
  kpis: {
    totalPageviews: number;
    uniqueSessions: number;
    metaAdsVisits: number;
    totalClicks: number;
    conversions: number;
    clickThroughRate: number;
  };
  platforms: {
    platform: string;
    visits: number;
    sessions: number;
    clicks: number;
    sharePct: number;
  }[];
  metaCampaigns: {
    campaign: string;
    source: string;
    medium: string;
    content: string;
    visits: number;
    sessions: number;
    clicks: number;
    conversions: number;
  }[];
  topClicks: {
    label: string;
    href: string | null;
    tag: string;
    count: number;
    sharePct: number;
  }[];
  clickPoints: {
    x: number;
    y: number;
    label: string;
    path: string;
  }[];
  devices: {
    device: string;
    count: number;
    sharePct: number;
  }[];
  recentEvents: AnalyticsEventRecord[];
}
