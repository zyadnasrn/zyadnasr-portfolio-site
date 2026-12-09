"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ArrowUpRight,
  Code,
  GitBranch,
  Globe,
} from "@phosphor-icons/react";
import { portfolioData, ProjectItem } from "@/data/portfolio";
import { SiteConfig } from "@/lib/site-types";
import { MagneticButton } from "@/components/ui/MagneticButton";

type FilterCategory = "All" | "Full-Stack" | "Commerce" | "Frontend & Motion";

const FILTER_OPTIONS: FilterCategory[] = [
  "All",
  "Full-Stack",
  "Commerce",
  "Frontend & Motion",
];

function matchesFilter(project: ProjectItem, filter: FilterCategory): boolean {
  if (filter === "All") return true;
  if (filter === "Full-Stack") {
    return project.id === "luna" || project.id === "choco-delight" || project.id === "dida";
  }
  if (filter === "Commerce") {
    return project.id === "choco-delight" || project.id === "dida";
  }
  if (filter === "Frontend & Motion") {
    return project.id === "rock-gate" || project.id === "nexus";
  }
  return true;
}

export function ProjectsArchiveClient({ config }: { config?: SiteConfig }) {
  const projects = config?.projects ?? portfolioData.projects;
  const heroRef = useRef<HTMLElement>(null);
  const [activeFilter, setActiveFilter] = useState<FilterCategory>("All");
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-projects-hero]", {
          y: 22,
          opacity: 0,
          duration: 0.7,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform",
        });
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  const filteredProjects = useMemo(
    () => projects.filter((p) => matchesFilter(p, activeFilter)),
    [projects, activeFilter]
  );

  const liveCount = projects.filter((p) => Boolean(p.liveUrl)).length;

  return (
    <>
      {/* Projects Hero */}
      <section
        ref={heroRef}
        aria-labelledby="projects-hero-heading"
        className="relative border-b border-[rgba(244,241,234,0.08)] bg-architectural-grid py-16 sm:py-24 lg:py-28"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_75%_15%,rgba(59,130,246,0.08),transparent)]"
        />

        <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          {/* Breadcrumb */}
          <div data-projects-hero className="mb-8 flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-[#B2AEA5] transition-colors hover:text-[#60A5FA]"
            >
              <ArrowLeft size={14} />
              <span>Home</span>
            </Link>
            <span className="font-mono text-xs text-[#7E7A72]">/</span>
            <span className="font-mono text-xs text-[#60A5FA]">Projects</span>
          </div>

          <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p
                data-projects-hero
                className="font-mono text-xs tracking-[0.16em] text-[#60A5FA]"
              >
                PROJECTS // ARCHIVE &amp; CASE STUDIES
              </p>
              <h1
                id="projects-hero-heading"
                data-projects-hero
                className="mt-4 max-w-[18ch] text-4xl font-semibold leading-[1.06] tracking-[-0.03em] text-[#F4F1EA] sm:text-5xl lg:text-[3.5rem]"
              >
                Engineering work across web, APIs, and mobile.
              </h1>
              <p
                data-projects-hero
                className="mt-5 max-w-2xl text-base leading-relaxed text-[#B2AEA5] sm:text-lg"
              >
                A complete view of shipped applications and technical builds from{" "}
                <a
                  href="https://github.com/zyadnasr"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#F4F1EA] underline decoration-[#3B82F6] underline-offset-4 hover:text-[#60A5FA]"
                >
                  github.com/zyadnasr
                </a>
                —spanning Next.js platforms, Express + Prisma backends, and
                motion-focused frontends.
              </p>
            </div>

            {/* Verified Project Stats */}
            <div
              data-projects-hero
              className="grid grid-cols-3 gap-4 rounded-[10px] border border-[rgba(244,241,234,0.12)] bg-[#111114] p-5 lg:col-span-4"
            >
              <div>
                <p className="font-mono text-[10px] tracking-[0.12em] text-[#7E7A72]">
                  FEATURED
                </p>
                <p className="mt-1 font-mono text-2xl font-semibold text-[#F4F1EA]">
                  0{projects.length}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] tracking-[0.12em] text-[#7E7A72]">
                  LIVE DEMOS
                </p>
                <p className="mt-1 font-mono text-2xl font-semibold text-[#60A5FA]">
                  0{liveCount}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] tracking-[0.12em] text-[#7E7A72]">
                  SOURCE
                </p>
                <a
                  href="https://github.com/zyadnasr"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1 font-mono text-xs text-[#F4F1EA] hover:text-[#60A5FA]"
                >
                  <GitBranch size={14} className="text-[#60A5FA]" />
                  <span>GitHub</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Bar & Projects Grid */}
      <section
        aria-label="Project archive"
        className="border-b border-[rgba(244,241,234,0.08)] py-14 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          {/* Category Filter Tabs */}
          <div className="flex flex-col justify-between gap-4 border-b border-[rgba(244,241,234,0.08)] pb-6 sm:flex-row sm:items-center">
            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="flex flex-wrap gap-2"
            >
              {FILTER_OPTIONS.map((option) => {
                const isSelected = activeFilter === option;
                return (
                  <button
                    key={option}
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveFilter(option)}
                    className={`rounded-[6px] border px-3.5 py-2 font-mono text-xs transition-colors ${
                      isSelected
                        ? "border-[#3B82F6] bg-[#3B82F6]/15 text-[#F4F1EA]"
                        : "border-[rgba(244,241,234,0.12)] bg-[#111114] text-[#B2AEA5] hover:border-[rgba(244,241,234,0.25)] hover:text-[#F4F1EA]"
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>

            <p className="font-mono text-xs text-[#7E7A72]">
              Showing {filteredProjects.length} of{" "}
              {projects.length} projects
            </p>
          </div>

          {/* 2-Column Editorial Grid */}
          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((project, index) => (
                <motion.article
                  key={project.id}
                  layout={!prefersReducedMotion}
                  initial={
                    prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }
                  }
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="group flex flex-col justify-between overflow-hidden rounded-[10px] border border-[rgba(244,241,234,0.12)] bg-[#111114]"
                >
                  <div>
                    {/* Visual Header */}
                    {project.image ? (
                      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[rgba(244,241,234,0.08)] bg-[#09090B]">
                        <Image
                          src={project.image}
                          alt={`${project.name} live hero preview`}
                          fill
                          sizes="(max-width: 1024px) 100vw, 50vw"
                          className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                        />
                        <div className="absolute left-4 top-4 rounded-[6px] border border-[rgba(244,241,234,0.14)] bg-[#09090B]/85 px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] text-[#F4F1EA] backdrop-blur-sm">
                          0{index + 1} / {project.category.toUpperCase()}
                        </div>
                      </div>
                    ) : (
                      <div className="flex aspect-[16/10] flex-col justify-between border-b border-[rgba(244,241,234,0.08)] bg-[#09090B] p-6">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[11px] tracking-[0.12em] text-[#60A5FA]">
                            0{index + 1} / {project.category.toUpperCase()}
                          </span>
                          <Code size={18} className="text-[#7E7A72]" />
                        </div>
                        <div>
                          <p className="font-mono text-xs text-[#7E7A72]">
                            REPOSITORY BUILD
                          </p>
                          <p className="mt-1 text-2xl font-semibold text-[#F4F1EA]">
                            {project.name}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {project.stack.slice(0, 4).map((tech) => (
                            <span
                              key={tech}
                              className="rounded-[6px] border border-[rgba(244,241,234,0.1)] bg-[#111114] px-2.5 py-1 font-mono text-[11px] text-[#B2AEA5]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Body */}
                    <div className="p-6 sm:p-7">
                      <div className="flex items-center justify-between gap-4">
                        <h2 className="text-2xl font-semibold tracking-tight text-[#F4F1EA]">
                          {project.name}
                        </h2>
                        <span className="font-mono text-xs text-[#7E7A72]">
                          {project.role}
                        </span>
                      </div>

                      <p className="mt-3 text-sm leading-relaxed text-[#B2AEA5]">
                        {project.description}
                      </p>

                      <p className="mt-4 border-t border-[rgba(244,241,234,0.08)] pt-4 text-xs leading-relaxed text-[#B2AEA5]">
                        <span className="font-mono text-[#60A5FA]">OUTCOME: </span>
                        {project.outcome}
                      </p>

                      <ul className="mt-4 flex flex-wrap gap-1.5">
                        {project.stack.map((tech) => (
                          <li
                            key={tech}
                            className="rounded-[6px] border border-[rgba(244,241,234,0.1)] bg-[#09090B] px-2.5 py-1 font-mono text-[11px] text-[#B2AEA5]"
                          >
                            {tech}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(244,241,234,0.08)] bg-[#09090B]/60 px-6 py-4">
                    <div className="flex flex-wrap items-center gap-3">
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#3B82F6] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2563EB]"
                        >
                          <Globe size={14} />
                          <span>Live demo</span>
                          <ArrowUpRight size={13} weight="bold" />
                        </a>
                      )}
                      {project.sourceUrl && (
                        <a
                          href={project.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-[6px] border border-[rgba(244,241,234,0.16)] bg-[#111114] px-3.5 py-2 text-xs font-medium text-[#F4F1EA] transition-colors hover:border-[#3B82F6]"
                        >
                          <span>Source code</span>
                          <ArrowUpRight size={13} className="text-[#60A5FA]" />
                        </a>
                      )}
                    </div>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="border-b border-[rgba(244,241,234,0.08)] bg-[#111114]/40 py-16 sm:py-20">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 sm:px-8 md:flex-row md:items-center lg:px-12">
          <div>
            <p className="font-mono text-xs tracking-[0.16em] text-[#60A5FA]">
              COLLABORATE
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#F4F1EA] sm:text-3xl">
              Have a product or engineering role in mind?
            </h2>
          </div>
          <MagneticButton
            href="/#contact"
            className="inline-flex items-center gap-2 rounded-[6px] bg-[#3B82F6] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#2563EB]"
          >
            <span>Start a conversation</span>
            <ArrowUpRight size={16} weight="bold" />
          </MagneticButton>
        </div>
      </section>
    </>
  );
}
