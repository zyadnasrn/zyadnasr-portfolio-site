import { ArrowUpRight, ArrowDown } from "@phosphor-icons/react/dist/ssr";
import { portfolioData } from "@/data/portfolio";
import { SiteConfig } from "@/lib/site-types";
import { HeroGallery } from "@/components/sections/HeroGallery";

export function HeroSection({ config }: { config?: SiteConfig }) {
  const data = config ?? portfolioData;
  const primaryHref = config?.buttons.heroPrimaryHref ?? "#work";
  const primaryLabel = config?.buttons.heroPrimaryLabel ?? "View my work";
  const secondaryHref = config?.buttons.heroSecondaryHref ?? "#contact";
  const secondaryLabel = config?.buttons.heroSecondaryLabel ?? "Get in touch";

  return (
    <section id="home" aria-label="Introduction" className="hero-section bg-[#F3F3EF]">
      <div className="relative isolate mx-auto min-h-[calc(100svh-4rem)] max-w-7xl overflow-hidden px-5 pb-12 pt-16 sm:px-8 sm:pb-16 sm:pt-24 lg:px-12 lg:py-20">
        <HeroGallery />
        <div className="hero-content relative z-10 flex min-h-[calc(100svh-8rem)] items-center">
          <div className="hero-content__inner max-w-3xl">
            <p className="font-mono text-xs uppercase tracking-[0.15em] text-[var(--accent)]">{data.heroEyebrow}</p>
            <p className="hero-layer hero-greeting mt-5">Hi, I’m</p>
            <h1 className="hero-layer hero-name mt-2 max-w-3xl">
              {data.name}
            </h1>
            <p className="hero-layer hero-supporting mt-7 max-w-xl">{data.shortBio}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href={primaryHref} className="inline-flex items-center gap-2 bg-[var(--accent)] px-4 py-3 text-sm font-medium text-white transition-transform hover:-translate-y-0.5 hover:bg-[color-mix(in_srgb,var(--accent)_72%,black)] active:translate-y-0">
                {primaryLabel} <ArrowUpRight size={15} weight="bold" />
              </a>
              <a href={secondaryHref} className="inline-flex items-center gap-2 border border-[#0B0C0D]/20 bg-[#F3F3EF]/80 px-4 py-3 text-sm font-medium text-[#0B0C0D] backdrop-blur-sm transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]">
                {secondaryLabel}
              </a>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-5 text-sm">
              {data.socials.map((social) => (
                <a key={social.href} href={social.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-[#0B0C0D]/70 underline decoration-[#0B0C0D]/30 underline-offset-4 transition-colors hover:text-[var(--accent)]">
                  {social.label} <ArrowUpRight size={14} />
                </a>
              ))}
              {data.resumeUrl && <a href={data.resumeUrl} className="text-[#0B0C0D]/70 underline decoration-[#0B0C0D]/30 underline-offset-4 transition-colors hover:text-[var(--accent)]">CV</a>}
            </div>
            <a href="#activity" className="mt-16 inline-flex items-center gap-2 font-mono text-xs text-[#0B0C0D]/60 transition-colors hover:text-[var(--accent)]">
              <ArrowDown size={14} /> Scroll to explore
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
