"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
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
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const navLinks = [
  { label: "Work", href: "/#work", section: "work" },
  { label: "Projects", href: "/projects", section: "projects" },
  { label: "Capabilities", href: "/#capabilities", section: "capabilities" },
  { label: "About", href: "/#about", section: "about" },
  { label: "Contact", href: "/#contact", section: "contact" },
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
  const [activeSection, setActiveSection] = useState(pathname?.startsWith("/projects") ? "projects" : "work");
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

  useEffect(() => {
    if (pathname !== "/") return;

    const sections = navLinks
      .map((link) => document.getElementById(link.section))
      .filter((section): section is HTMLElement => Boolean(section));
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActiveSection(visible.target.id);
      },
      { rootMargin: "-18% 0px -62%", threshold: [0, 0.15, 0.35, 0.6] }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [pathname]);

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-[padding] duration-300 md:px-0 ${
        scrolled
          ? "is-scrolled bg-transparent md:px-4 md:py-3 lg:px-6"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <nav
        aria-label="Primary navigation"
        className={`navbar-shell mx-auto flex items-center justify-between px-0 transition-[max-width,height,padding,border-radius,background-color,box-shadow] duration-300 ${scrolled ? "is-scrolled" : ""} ${
          scrolled
            ? "h-11 max-w-[1008px] rounded-full border border-[#0B0C0D]/15 bg-[#F3F3EF]/90 px-0.5 shadow-[0_14px_40px_rgba(11,12,13,0.08)] backdrop-blur-xl sm:px-1 lg:px-1.5"
            : "h-20 max-w-[1400px] bg-transparent px-5 sm:px-8 lg:px-10"
        }`}
      >
        {/* Monogram */}
        <Link
          href="/"
          aria-label={`${fullName} home`}
          className="group ml-2 inline-flex items-center gap-2.5 text-sm font-semibold tracking-[0.14em] text-[#0B0C0D] md:ml-0"
        >
          <span className="inline-flex h-8 w-8 shrink-0 overflow-hidden rounded-full transition-transform duration-300 group-hover:scale-105 md:h-9 md:w-9">
            <Image
              src="/avatar.png"
              alt=""
              width={38}
              height={38}
              priority
              className="h-full w-full scale-[1.41999] object-cover object-[50%_28%]"
            />
          </span>
          <span className="navbar-brand-name">{monogram}</span>
        </Link>

        {/* Desktop Links */}
        <ul className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => {
            const isActive = pathname === "/"
              ? activeSection === link.section
              : link.section === "projects" && pathname?.startsWith("/projects");
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`rounded-full px-3 py-1.5 text-sm transition-colors ${
                    isActive
                      ? "bg-[#0B0C0D] font-medium text-[#F3F3EF]"
                      : "text-[#0B0C0D]/65 hover:text-[var(--accent)]"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Desktop CTA + Mobile Toggle */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <ThemeToggle />
          <div className="hidden md:block">
            <MagneticButton
              href={ctaHref}
              className="nav-cta inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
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
            className="inline-flex h-10 w-10 items-center justify-center rounded-[6px] bg-transparent text-[#0B0C0D] md:hidden"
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
            className={`fixed inset-x-0 ${scrolled ? "top-[3.5rem]" : "top-16"} bottom-0 z-40 flex flex-col justify-between border-t border-[#0B0C0D]/15 bg-[#F3F3EF] px-6 py-8 md:hidden`}
          >
            <ul className="flex flex-col gap-5">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between border-b border-[#0B0C0D]/15 pb-4 text-2xl font-medium tracking-tight text-[#0B0C0D]"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight size={20} className="text-[var(--accent)]" />
                  </Link>
                </li>
              ))}
            </ul>

            <div className="space-y-4">
              <Link
                href={ctaHref}
                onClick={() => setMobileOpen(false)}
                className="flex w-full items-center justify-center gap-2 text-sm font-semibold text-[var(--accent)] underline decoration-[var(--accent)]/40 underline-offset-4 transition-colors hover:text-[#0B0C0D]"
              >
                <span>{ctaLabel}</span>
                <ArrowUpRight size={16} weight="bold" />
              </Link>
              <p className="text-center font-mono text-xs text-[#0B0C0D]/55">
                {fullName} — {location}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
