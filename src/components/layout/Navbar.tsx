"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import { ArrowUpRight, List, X } from "@phosphor-icons/react";
import { portfolioData } from "@/data/portfolio";
import { SiteConfig } from "@/lib/site-types";
import { MagneticButton } from "@/components/ui/MagneticButton";

const navLinks = [
  { label: "Work", href: "/#work" },
  { label: "Projects", href: "/projects" },
  { label: "Capabilities", href: "/#capabilities" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
];

export function Navbar({ config }: { config?: SiteConfig }) {
  const monogram = config?.monogram ?? portfolioData.monogram;
  const fullName = config?.name ?? portfolioData.name;
  const location = config?.location ?? portfolioData.location;
  const ctaLabel = config?.buttons?.navCtaLabel ?? "Let's talk";
  const ctaHref = config?.buttons?.navCtaHref ?? "/#contact";
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { scrollY } = useScroll();
  const prefersReducedMotion = useReducedMotion();

  useMotionValueEvent(scrollY, "change", (latest) => {
    const next = latest > 32;
    if (next !== scrolled) {
      setScrolled(next);
    }
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && mobileOpen) {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-colors duration-300 ${
        scrolled
          ? "border-b border-[rgba(244,241,234,0.08)] bg-[#09090B]/85 backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12"
      >
        {/* Monogram */}
        <Link
          href="/"
          className="group inline-flex items-center gap-2.5 text-sm font-semibold tracking-[0.18em] text-[#F4F1EA]"
        >
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-[6px] border border-[rgba(244,241,234,0.16)] bg-[#111114] font-mono text-xs text-[#60A5FA] transition-colors group-hover:border-[#3B82F6]">
            Z
          </span>
          <span>{monogram}</span>
        </Link>

        {/* Desktop Links */}
        <ul className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => {
            const isActive =
              link.href === "/projects" && pathname?.startsWith("/projects");
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`text-sm transition-colors ${
                    isActive
                      ? "font-medium text-[#60A5FA]"
                      : "text-[#B2AEA5] hover:text-[#F4F1EA]"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Desktop CTA + Mobile Toggle */}
        <div className="flex items-center gap-3">
          <div className="hidden md:block">
            <MagneticButton
              href={ctaHref}
              className="inline-flex items-center gap-1.5 rounded-[6px] border border-[rgba(244,241,234,0.16)] bg-[#111114] px-4 py-2 text-sm font-medium text-[#F4F1EA] transition-colors hover:border-[var(--accent)] hover:bg-[#16161A]"
            >
              <span>{ctaLabel}</span>
              <ArrowUpRight size={15} weight="bold" className="text-[var(--accent-bright)]" />
            </MagneticButton>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#111114] text-[#F4F1EA] md:hidden"
          >
            {mobileOpen ? <X size={20} /> : <List size={20} />}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-drawer"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed inset-x-0 top-16 bottom-0 z-40 flex flex-col justify-between border-t border-[rgba(244,241,234,0.08)] bg-[#09090B]/98 px-6 py-8 backdrop-blur-xl md:hidden"
          >
            <ul className="flex flex-col gap-5">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between border-b border-[rgba(244,241,234,0.08)] pb-4 text-2xl font-medium tracking-tight text-[#F4F1EA]"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight size={20} className="text-[#60A5FA]" />
                  </Link>
                </li>
              ))}
            </ul>

            <div className="space-y-4">
              <Link
                href={ctaHref}
                onClick={() => setMobileOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-[6px] bg-[var(--accent)] px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:opacity-90"
              >
                <span>{ctaLabel}</span>
                <ArrowUpRight size={16} weight="bold" />
              </Link>
              <p className="text-center font-mono text-xs text-[#7E7A72]">
                {fullName} — {location}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
