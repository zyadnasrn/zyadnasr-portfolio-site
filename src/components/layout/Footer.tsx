"use client";

import { ArrowUp } from "@phosphor-icons/react";
import { portfolioData } from "@/data/portfolio";
import { SiteConfig } from "@/lib/site-types";

export function Footer({ config }: { config?: SiteConfig }) {
  const data = config ?? portfolioData;
  const currentYear = 2026;

  const scrollToTop = () => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <footer className="bg-[#09090B] py-12">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 sm:flex-row sm:items-center sm:px-8 lg:px-12">
        <div>
          <p className="text-sm font-semibold tracking-[0.12em] text-[#F4F1EA]">
            {data.name}
          </p>
          <p className="mt-1 text-xs text-[#7E7A72]">{data.role}</p>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          {data.socials.map((social) => (
            <a
              key={social.href}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-[#B2AEA5] transition-colors hover:text-[#60A5FA]"
            >
              {social.label}
            </a>
          ))}
          <span className="font-mono text-xs text-[#7E7A72]">
            © {currentYear} {data.monogram}
          </span>
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="inline-flex items-center gap-1.5 rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#111114] px-3 py-1.5 font-mono text-xs text-[#F4F1EA] transition-colors hover:border-[#3B82F6] hover:text-[#60A5FA]"
          >
            <span>Top</span>
            <ArrowUp size={13} />
          </button>
        </div>
      </div>
    </footer>
  );
}
