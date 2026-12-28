import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { getSiteConfig } from "@/lib/db";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ProjectsArchiveClient } from "@/components/sections/ProjectsArchiveClient";
import { AnalyticsTracker } from "@/components/analytics/AnalyticsTracker";
import { portfolioData } from "@/data/portfolio";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Projects — ${portfolioData.name}`,
  description: `Explore full-stack, commerce, and interactive frontend projects built by ${portfolioData.name}.`,
  alternates: { canonical: "/projects" },
  openGraph: {
    title: `Projects — ${portfolioData.name}`,
    description: `Explore full-stack, commerce, and interactive frontend projects built by ${portfolioData.name}.`,
    url: "/projects",
    images: [{ url: "/images/projects/nexus.webp", alt: "Selected projects" }],
  },
};

export default async function ProjectsPage() {
  const config = await getSiteConfig(false);
  const themeVars = {
    "--accent": config.accentColor,
    "--accent-bright": config.accentColor,
    "--accent-subtle": `color-mix(in srgb, ${config.accentColor} 10%, transparent)`,
  } as CSSProperties;

  return (
    <div style={themeVars} className="flex min-h-screen flex-col bg-[#F3F3EF] text-[#0B0C0D]">
      <Navbar config={config} />
      <main id="main-content" className="flex-1">
        <ProjectsArchiveClient config={config} />
      </main>
      <Footer config={config} />
      {config.metaPixelId && <AnalyticsTracker metaPixelId={config.metaPixelId} />}
    </div>
  );
}
