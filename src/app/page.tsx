import type { CSSProperties } from "react";
import { getSiteConfig } from "@/lib/db";
import { AccentPreset } from "@/lib/site-types";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/sections/HeroSection";
import { SelectedWorkSection } from "@/components/sections/SelectedWorkSection";
import { CapabilitiesSection } from "@/components/sections/CapabilitiesSection";
import { PhilosophySection } from "@/components/sections/PhilosophySection";
import { AboutSection } from "@/components/sections/AboutSection";
import { ProcessSection } from "@/components/sections/ProcessSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { AnalyticsTracker } from "@/components/analytics/AnalyticsTracker";

export const dynamic = "force-dynamic";

const ACCENT_MAP: Record<AccentPreset, { accent: string; bright: string }> = {
  "electric-blue": { accent: "#3b82f6", bright: "#60a5fa" },
  "acid-green": { accent: "#22c55e", bright: "#4ade80" },
  amber: { accent: "#f59e0b", bright: "#fbbf24" },
  monochrome: { accent: "#e4e4e7", bright: "#ffffff" },
};

export default async function HomePage() {
  const config = await getSiteConfig(false);
  const palette = ACCENT_MAP[config.accentPreset] ?? ACCENT_MAP["electric-blue"];

  const themeVars = {
    "--accent": palette.accent,
    "--accent-bright": palette.bright,
  } as CSSProperties;

  return (
    <div
      style={themeVars}
      className="flex min-h-screen flex-col bg-[#09090B] text-[#F4F1EA]"
    >
      <Navbar config={config} />
      <main id="main-content" className="flex-1">
        <HeroSection config={config} />
        {config.sections.work && <SelectedWorkSection config={config} />}
        {config.sections.capabilities && <CapabilitiesSection />}
        {config.sections.philosophy && <PhilosophySection />}
        {config.sections.about && <AboutSection config={config} />}
        {config.sections.process && <ProcessSection />}
        {config.sections.contact && <ContactSection config={config} />}
      </main>
      <Footer config={config} />
      {config.metaPixelId && <AnalyticsTracker metaPixelId={config.metaPixelId} />}
    </div>
  );
}
