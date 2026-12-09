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
};

export default async function ProjectsPage() {
  const config = await getSiteConfig(false);

  return (
    <div className="flex min-h-screen flex-col bg-[#09090B] text-[#F4F1EA]">
      <Navbar config={config} />
      <main id="main-content" className="flex-1">
        <ProjectsArchiveClient config={config} />
      </main>
      <Footer config={config} />
      {config.metaPixelId && <AnalyticsTracker metaPixelId={config.metaPixelId} />}
    </div>
  );
}
