import type { CSSProperties } from "react";
import { getSiteConfig } from "@/lib/db";
import { AccentPreset } from "@/lib/site-types";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/sections/HeroSection";
import { SelectedWorkSection } from "@/components/sections/SelectedWorkSection";
import { CapabilitiesSection } from "@/components/sections/CapabilitiesSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { GitHubActivity } from "@/components/sections/GitHubActivity";
import { ExperienceSection } from "@/components/sections/ExperienceSection";
import { AnalyticsTracker } from "@/components/analytics/AnalyticsTracker";

export const dynamic = "force-dynamic";

const ACCENT_MAP: Record<AccentPreset, { accent: string; bright: string }> = {
  orange: { accent: "#b8431f", bright: "#b8431f" },
};

export default async function HomePage() {
  const config = await getSiteConfig(false);
  const palette = ACCENT_MAP.orange;

  const themeVars = {
    "--accent": palette.accent,
    "--accent-bright": palette.bright,
  } as CSSProperties;

  return (
    <div
      style={themeVars}
      className="flex min-h-screen flex-col bg-[#F3F3EF] text-[#0B0C0D]"
    >
      <Navbar config={config} />
      <main id="main-content" className="flex-1">
        <HeroSection config={config} />
        <GitHubActivity />
        <ExperienceSection />
        {config.sections.work && <SelectedWorkSection config={config} />}
        {config.sections.capabilities && <CapabilitiesSection />}
        {config.sections.about && <AboutSection config={config} />}
        {config.sections.contact && <ContactSection config={config} />}
      </main>
      <Footer config={config} />
      {config.metaPixelId && <AnalyticsTracker metaPixelId={config.metaPixelId} />}
    </div>
  );
}
