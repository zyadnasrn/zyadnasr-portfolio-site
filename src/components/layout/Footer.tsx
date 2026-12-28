"use client";

import { ArrowUp, Cat } from "@phosphor-icons/react";
import { useState } from "react";
import { portfolioData } from "@/data/portfolio";
import { SiteConfig } from "@/lib/site-types";

const footerBubbles = Array.from({ length: 64 }, (_, index) => ({
  left: ((index * 37) % 94) + 3,
  top: ((index * 29) % 69) + 28,
  size: 3 + ((index * 13) % 17),
  delay: -((index * 0.37) % 7),
  duration: 5 + ((index * 17) % 5),
  drift: index % 2 === 0 ? 24 : -24,
}));

export function Footer({ config }: { config?: SiteConfig }) {
  const data = config ?? portfolioData;
  const currentYear = 2026;
  const [pointer, setPointer] = useState({ x: -1000, y: -1000 });
  const [fieldSize, setFieldSize] = useState({ width: 1152, height: 288 });

  const scrollToTop = () => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  const handleBubblePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setFieldSize({ width: rect.width, height: rect.height });
    setPointer({ x: event.clientX - rect.left, y: event.clientY - rect.top });
  };

  return (
    <footer className="border-t border-[#0B0C0D]/15 bg-[#F3F3EF] py-12">
      <div
        className="footer-finale mx-auto mb-12 flex max-w-7xl flex-col items-center justify-center px-5 text-center sm:px-8 lg:px-12"
        onPointerMove={handleBubblePointerMove}
        onPointerLeave={() => setPointer({ x: -1000, y: -1000 })}
      >
        <div className="footer-bubble-field" aria-hidden="true">
          {footerBubbles.map(({ left, top, size, delay, duration, drift }, index) => {
            const bubbleX = (left / 100) * fieldSize.width;
            const bubbleY = (top / 100) * fieldSize.height;
            const distance = Math.hypot(pointer.x - bubbleX, pointer.y - bubbleY);
            const influence = Math.max(0, 1 - distance / 240);
            const pullX = distance ? ((pointer.x - bubbleX) / distance) * influence * 86 : 0;
            const pullY = distance ? ((pointer.y - bubbleY) / distance) * influence * 58 : 0;
            return (
              <span
                key={index}
                className="footer-bubble"
                style={{
                  left: `${left}%`,
                  top: `${top}%`,
                  width: `${size}px`,
                  height: `${size}px`,
                  animationDelay: `${delay}s`,
                  animationDuration: `${duration}s`,
                  "--bubble-x": `${pullX}px`,
                  "--bubble-y": `${pullY}px`,
                  "--bubble-drift": `${drift}px`,
                  "--bubble-scale": `${1 + influence * 0.7}`,
                } as React.CSSProperties}
              />
            );
          })}
          <span className="footer-mascot-bubble"><Cat size={18} weight="duotone" /></span>
        </div>
        <div className="relative z-10 flex flex-col items-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#0B0C0D]/45">End of the line</p>
          <h2 className="mt-3 text-2xl tracking-[-0.035em] text-[#0B0C0D] sm:text-3xl">Thank you for swimming by.</h2>
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 sm:flex-row sm:items-center sm:px-8 lg:px-12">
        <div>
          <p className="text-sm font-semibold tracking-[0.12em] text-[#0B0C0D]">
            {data.name}
          </p>
          <p className="mt-1 text-xs text-[#0B0C0D]/60">{data.role}</p>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          {data.socials.map((social) => (
            <a
              key={social.href}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-[#0B0C0D]/70 transition-colors hover:text-[var(--accent)]"
            >
              {social.label}
            </a>
          ))}
          <span className="font-mono text-xs text-[#0B0C0D]/55">
            © {currentYear} {data.monogram}
          </span>
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent)] underline decoration-[var(--accent)]/40 underline-offset-4 transition-colors hover:text-[#0B0C0D]"
          >
            <span>Top</span>
            <ArrowUp size={13} />
          </button>
        </div>
      </div>
    </footer>
  );
}
