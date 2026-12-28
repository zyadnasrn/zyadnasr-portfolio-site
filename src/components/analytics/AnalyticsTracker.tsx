"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";

const SESSION_KEY = "zyad_analytics_session";
const ATTRIBUTION_KEY = "zyad_analytics_attribution";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

export function trackMetaEvent(eventName: string, parameters?: Record<string, unknown>) {
  if (typeof window !== "undefined" && window.fbq) {
    window.fbq("track", eventName, parameters ?? {});
  }
}

export function trackInternalConversion(path: string) {
  if (typeof window === "undefined") return;
  const sessionId = getOrCreateSessionId();
  const attr = getAttribution();
  const width = window.innerWidth || 1;
  const height = window.innerHeight || 1;
  sendEvent({
    eventType: "conversion",
    sessionId,
    path,
    ...attr,
    deviceType: detectDeviceType(width),
    viewportW: width,
    viewportH: height,
  });
}

interface StoredAttribution {
  referrer: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  utmContent: string | null;
  utmTerm: string | null;
  fbclid: string | null;
  gclid: string | null;
  ttclid: string | null;
}

function getOrCreateSessionId(): string {
  try {
    const existing = sessionStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    const created =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    sessionStorage.setItem(SESSION_KEY, created);
    return created;
  } catch {
    return `${Date.now()}`;
  }
}

function getAttribution(): StoredAttribution {
  try {
    const params = new URLSearchParams(window.location.search);
    const hasUtmOrClickId =
      params.has("utm_source") ||
      params.has("utm_campaign") ||
      params.has("fbclid") ||
      params.has("gclid") ||
      params.has("ttclid");

    const existingRaw = sessionStorage.getItem(ATTRIBUTION_KEY);
    if (existingRaw && !hasUtmOrClickId) {
      return JSON.parse(existingRaw) as StoredAttribution;
    }

    const fresh: StoredAttribution = {
      referrer: document.referrer || null,
      utmSource: params.get("utm_source"),
      utmMedium: params.get("utm_medium"),
      utmCampaign: params.get("utm_campaign"),
      utmContent: params.get("utm_content"),
      utmTerm: params.get("utm_term"),
      fbclid: params.get("fbclid"),
      gclid: params.get("gclid"),
      ttclid: params.get("ttclid"),
    };

    sessionStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(fresh));
    return fresh;
  } catch {
    return {
      referrer: null,
      utmSource: null,
      utmMedium: null,
      utmCampaign: null,
      utmContent: null,
      utmTerm: null,
      fbclid: null,
      gclid: null,
      ttclid: null,
    };
  }
}

function detectDeviceType(width: number): "mobile" | "tablet" | "desktop" {
  if (width < 768) return "mobile";
  if (width < 1024) return "tablet";
  return "desktop";
}

function sendEvent(payload: Record<string, unknown>) {
  const body = JSON.stringify(payload);
  try {
    if (navigator.sendBeacon) {
      const blob = new Blob([body], { type: "application/json" });
      navigator.sendBeacon("/api/analytics/collect", blob);
      return;
    }
  } catch {
    // Fallback to fetch
  }
  fetch("/api/analytics/collect", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => {});
}

export function AnalyticsTracker({
  metaPixelId = null,
}: {
  metaPixelId?: string | null;
}) {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;

    const sessionId = getOrCreateSessionId();
    const attr = getAttribution();
    const width = window.innerWidth;
    const height = window.innerHeight;

    sendEvent({
      eventType: "pageview",
      sessionId,
      path: pathname,
      ...attr,
      deviceType: detectDeviceType(width),
      viewportW: width,
      viewportH: height,
    });
  }, [pathname]);

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;

    const handleClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest(
        "a, button, [role='tab']"
      ) as HTMLElement | null;
      if (!target) return;

      const sessionId = getOrCreateSessionId();
      const attr = getAttribution();
      const width = window.innerWidth || 1;
      const height = window.innerHeight || 1;

      const text = (target.innerText || target.getAttribute("aria-label") || "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 100);

      const href =
        target instanceof HTMLAnchorElement ? target.getAttribute("href") : null;

      sendEvent({
        eventType: "click",
        sessionId,
        path: pathname,
        ...attr,
        deviceType: detectDeviceType(width),
        viewportW: width,
        viewportH: height,
        elementTag: target.tagName.toLowerCase(),
        elementText: text || null,
        elementHref: href,
        clickXPct: (e.clientX / width) * 100,
        clickYPct: (e.clientY / height) * 100,
      });
    };

    document.addEventListener("click", handleClick, { passive: true });
    return () => document.removeEventListener("click", handleClick);
  }, [pathname]);

  if (!metaPixelId) return null;

  return (
    <Script id="meta-pixel-script" strategy="afterInteractive">
      {`
        !function(f,b,e,v,n,t,s)
        {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
        n.callMethod.apply(n,arguments):n.queue.push(arguments)};
        if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
        n.queue=[];t=b.createElement(e);t.async=!0;
        t.src=v;s=b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t,s)}(window, document,'script',
        'https://connect.facebook.net/en_US/fbevents.js');
        fbq('init', '${metaPixelId.replace(/[^0-9]/g, "")}');
        fbq('track', 'PageView');
      `}
    </Script>
  );
}
