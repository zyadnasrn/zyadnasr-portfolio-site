"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowUpRight,
  Code,
  DeviceMobile,
  FileText,
  Globe,
  ShieldCheck,
  Stack,
} from "@phosphor-icons/react";
import { portfolioData, ProjectItem } from "@/data/portfolio";
import { SiteConfig } from "@/lib/site-types";

gsap.registerPlugin(ScrollTrigger);

function ProjectVisualSlot({ project, index }: { project: ProjectItem; index: number }) {
  if (project.image) {
    return (
      <div className="group relative overflow-hidden rounded-[10px] border border-[rgba(244,241,234,0.12)] bg-[#111114]">
        <div className="flex items-center justify-between border-b border-[rgba(244,241,234,0.08)] bg-[#09090B]/80 px-4 py-2.5">
          <span className="font-mono text-[11px] tracking-[0.1em] text-[#B2AEA5]">
            0{index + 1} / LIVE HERO PREVIEW
          </span>
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-mono text-[11px] text-[#60A5FA] hover:underline"
            >
              <span>{new URL(project.liveUrl).hostname}</span>
              <ArrowUpRight size={12} />
            </a>
          )}
        </div>
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#09090B]">
          <Image
            src={project.image}
            alt={`${project.name} live hero preview`}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.02]"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-[10px] border border-[rgba(244,241,234,0.1)] bg-[#111114] p-6 sm:p-8">
      {/* Subtle index watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-5 top-4 font-mono text-5xl font-bold tracking-tighter text-[#F4F1EA]/[0.04] sm:text-6xl"
      >
        0{index + 1}
      </div>

      {project.visualType === "architecture" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-[rgba(244,241,234,0.08)] pb-3">
            <span className="font-mono text-[11px] tracking-[0.12em] text-[#60A5FA]">
              RBAC &amp; DOCUMENT PIPELINE
            </span>
            <ShieldCheck size={18} className="text-[#60A5FA]" />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-[6px] border border-[rgba(244,241,234,0.08)] bg-[#09090B] p-3.5">
              <p className="font-mono text-[10px] text-[#7E7A72]">01 / AUTH</p>
              <p className="mt-1 text-xs font-medium text-[#F4F1EA]">Supabase SSR</p>
              <p className="mt-1 text-[11px] text-[#B2AEA5]">Server-verified session</p>
            </div>
            <div className="rounded-[6px] border border-[#3B82F6]/40 bg-[#3B82F6]/10 p-3.5">
              <p className="font-mono text-[10px] text-[#60A5FA]">02 / GUARD</p>
              <p className="mt-1 text-xs font-medium text-[#F4F1EA]">Role Matrix</p>
              <p className="mt-1 text-[11px] text-[#B2AEA5]">Centralized permissions</p>
            </div>
            <div className="rounded-[6px] border border-[rgba(244,241,234,0.08)] bg-[#09090B] p-3.5">
              <p className="font-mono text-[10px] text-[#7E7A72]">03 / EXPORT</p>
              <p className="mt-1 text-xs font-medium text-[#F4F1EA]">PDF · DOCX · XLSX</p>
              <p className="mt-1 text-[11px] text-[#B2AEA5]">Structured output</p>
            </div>
          </div>
          <div className="flex items-center justify-between rounded-[6px] border border-[rgba(244,241,234,0.06)] bg-[#09090B]/70 px-4 py-2.5 font-mono text-[11px] text-[#B2AEA5]">
            <span>src/lib/auth/permissions.ts</span>
            <FileText size={15} className="text-[#60A5FA]" />
          </div>
        </div>
      )}

      {project.visualType === "topology" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-[rgba(244,241,234,0.08)] pb-3">
            <span className="font-mono text-[11px] tracking-[0.12em] text-[#60A5FA]">
              MULTI-CLIENT MONOREPO
            </span>
            <Stack size={18} className="text-[#60A5FA]" />
          </div>
          <div className="rounded-[6px] border border-[#3B82F6]/40 bg-[#3B82F6]/10 p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-medium text-[#F4F1EA]">
                /Backend — Express + Prisma + Zod + JWT
              </span>
              <span className="font-mono text-[10px] text-[#60A5FA]">CORE API</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center gap-3 rounded-[6px] border border-[rgba(244,241,234,0.08)] bg-[#09090B] p-3.5">
              <Globe size={18} className="shrink-0 text-[#B2AEA5]" />
              <div>
                <p className="text-xs font-medium text-[#F4F1EA]">/Web</p>
                <p className="font-mono text-[11px] text-[#7E7A72]">React + Vite</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-[6px] border border-[rgba(244,241,234,0.08)] bg-[#09090B] p-3.5">
              <DeviceMobile size={18} className="shrink-0 text-[#B2AEA5]" />
              <div>
                <p className="text-xs font-medium text-[#F4F1EA]">/MobileFlutter</p>
                <p className="font-mono text-[11px] text-[#7E7A72]">Dart / Flutter</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {project.visualType === "editorial" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-[rgba(244,241,234,0.08)] pb-3">
            <span className="font-mono text-[11px] tracking-[0.12em] text-[#60A5FA]">
              STATIC EDGE BUILD
            </span>
            <Globe size={18} className="text-[#60A5FA]" />
          </div>
          <div className="space-y-2.5 font-mono text-xs">
            <div className="flex items-center justify-between rounded-[6px] bg-[#09090B] px-3.5 py-2.5">
              <span className="text-[#B2AEA5]">output: &quot;export&quot;</span>
              <span className="text-[#60A5FA]">HTML / CSS / JS</span>
            </div>
            <div className="flex items-center justify-between rounded-[6px] bg-[#09090B] px-3.5 py-2.5">
              <span className="text-[#B2AEA5]">UI Primitives</span>
              <span className="text-[#F4F1EA]">Radix UI + Tailwind</span>
            </div>
            <div className="flex items-center justify-between rounded-[6px] bg-[#09090B] px-3.5 py-2.5">
              <span className="text-[#B2AEA5]">Metadata</span>
              <span className="text-[#F4F1EA]">SEO + Open Graph</span>
            </div>
          </div>
        </div>
      )}

      {project.visualType === "motion" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-[rgba(244,241,234,0.08)] pb-3">
            <span className="font-mono text-[11px] tracking-[0.12em] text-[#60A5FA]">
              MOTION CHOREOGRAPHY
            </span>
            <Code size={18} className="text-[#60A5FA]" />
          </div>
          <div className="grid grid-cols-3 gap-2">
            {["GSAP Timeline", "Lenis Scroll", "SplitType"].map((item) => (
              <div
                key={item}
                className="rounded-[6px] border border-[rgba(244,241,234,0.08)] bg-[#09090B] p-3 text-center"
              >
                <p className="font-mono text-[11px] text-[#F4F1EA]">{item}</p>
              </div>
            ))}
          </div>
          <div className="rounded-[6px] border border-[rgba(244,241,234,0.08)] bg-[#09090B] p-3.5 font-mono text-[11px] text-[#B2AEA5]">
            <p>React 19 · Vite · Tailwind CSS v4 · @google/genai</p>
          </div>
        </div>
      )}

      {project.visualType === "grid" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-[rgba(244,241,234,0.08)] pb-3">
            <span className="font-mono text-[11px] tracking-[0.12em] text-[#60A5FA]">
              COMMERCE &amp; SERVER ROUTING
            </span>
            <Code size={18} className="text-[#60A5FA]" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-[6px] border border-[rgba(244,241,234,0.08)] bg-[#09090B] p-3.5">
              <p className="font-mono text-[10px] text-[#7E7A72]">CLIENT</p>
              <p className="mt-1 text-xs font-medium text-[#F4F1EA]">
                React 19 + Router
              </p>
            </div>
            <div className="rounded-[6px] border border-[rgba(244,241,234,0.08)] bg-[#09090B] p-3.5">
              <p className="font-mono text-[10px] text-[#7E7A72]">SERVER</p>
              <p className="mt-1 text-xs font-medium text-[#F4F1EA]">
                Node + Express
              </p>
            </div>
          </div>
          <div className="rounded-[6px] border border-[#3B82F6]/30 bg-[#3B82F6]/10 px-3.5 py-2.5 font-mono text-[11px] text-[#60A5FA]">
            Motion UI · Tailwind CSS v4 · @google/genai
          </div>
        </div>
      )}
    </div>
  );
}

export function SelectedWorkSection({ config }: { config?: SiteConfig }) {
  const projects = config?.projects ?? portfolioData.projects;
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-project-entry]");
        cards.forEach((card) => {
          gsap.from(card, {
            y: 32,
            opacity: 0,
            duration: 0.75,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: card,
              start: "top 84%",
              once: true,
            },
          });
        });

        const visuals = gsap.utils.toArray<HTMLElement>("[data-project-visual]");
        visuals.forEach((visual) => {
          gsap.from(visual, {
            clipPath: "inset(8% 0% 8% 0%)",
            duration: 0.85,
            ease: "power3.out",
            clearProps: "clipPath",
            scrollTrigger: {
              trigger: visual,
              start: "top 82%",
              once: true,
            },
          });
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="work"
      ref={sectionRef}
      aria-labelledby="work-heading"
      className="border-b border-[rgba(244,241,234,0.08)] py-20 sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-[rgba(244,241,234,0.08)] pb-10 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs tracking-[0.16em] text-[#60A5FA]">
              SELECTED WORK
            </p>
            <h2
              id="work-heading"
              className="mt-3 max-w-2xl text-3xl font-semibold tracking-[-0.025em] text-[#F4F1EA] sm:text-4xl lg:text-[2.75rem]"
            >
              Systems and interfaces shipped across the stack.
            </h2>
          </div>
          <div className="max-w-md space-y-4">
            <p className="text-sm leading-relaxed text-[#B2AEA5]">
              Selected repositories from{" "}
              <a
                href="https://github.com/zyadnasr"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#F4F1EA] underline decoration-[#3B82F6] underline-offset-4 hover:text-[#60A5FA]"
              >
                github.com/zyadnasr
              </a>
              , spanning Next.js full-stack apps, Express + Prisma backends, and
              motion-driven interfaces.
            </p>
            <Link
              href="/projects"
              className="inline-flex items-center gap-1.5 rounded-[6px] border border-[rgba(244,241,234,0.16)] bg-[#111114] px-4 py-2 text-xs font-medium text-[#F4F1EA] transition-colors hover:border-[#3B82F6] hover:text-[#60A5FA]"
            >
              <span>Open dedicated Projects page</span>
              <ArrowUpRight size={14} className="text-[#60A5FA]" />
            </Link>
          </div>
        </div>

        {/* Alternating Case Study Entries */}
        <div className="mt-14 space-y-16 lg:mt-20 lg:space-y-24">
          {projects.map((project, index) => {
            const isReversed = index % 2 === 1;
            return (
              <article
                key={project.id}
                data-project-entry
                className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12"
              >
                {/* Visual Composition */}
                <div
                  data-project-visual
                  className={`lg:col-span-6 ${
                    isReversed ? "lg:order-2" : "lg:order-1"
                  }`}
                >
                  <ProjectVisualSlot project={project} index={index} />
                </div>

                {/* Editorial Details */}
                <div
                  className={`lg:col-span-6 ${
                    isReversed ? "lg:order-1" : "lg:order-2"
                  }`}
                >
                  <div className="flex items-center gap-3 font-mono text-xs text-[#7E7A72]">
                    <span className="text-[#60A5FA]">0{index + 1}</span>
                    <span>/</span>
                    <span>{project.category.toUpperCase()}</span>
                  </div>

                  <h3 className="mt-3 text-2xl font-semibold tracking-tight text-[#F4F1EA] sm:text-3xl">
                    {project.name}
                  </h3>

                  <p className="mt-3 text-base leading-relaxed text-[#B2AEA5]">
                    {project.description}
                  </p>

                  <dl className="mt-6 grid grid-cols-1 gap-4 border-y border-[rgba(244,241,234,0.08)] py-4 sm:grid-cols-2">
                    <div>
                      <dt className="font-mono text-[11px] tracking-[0.1em] text-[#7E7A72]">
                        ROLE
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-[#F4F1EA]">
                        {project.role}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[11px] tracking-[0.1em] text-[#7E7A72]">
                        OUTCOME
                      </dt>
                      <dd className="mt-1 text-sm text-[#B2AEA5]">
                        {project.outcome}
                      </dd>
                    </div>
                  </dl>

                  {/* Tech Stack */}
                  <ul
                    aria-label={`${project.name} technology stack`}
                    className="mt-5 flex flex-wrap gap-2"
                  >
                    {project.stack.map((tech) => (
                      <li
                        key={tech}
                        className="rounded-[6px] border border-[rgba(244,241,234,0.1)] bg-[#111114] px-2.5 py-1 font-mono text-xs text-[#B2AEA5]"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>

                  {/* Links */}
                  <div className="mt-6 flex flex-wrap items-center gap-4">
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#3B82F6] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#2563EB]"
                      >
                        <span>Live deployment</span>
                        <ArrowUpRight size={15} weight="bold" />
                      </a>
                    )}
                    {project.sourceUrl && (
                      <a
                        href={project.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-[6px] border border-[rgba(244,241,234,0.16)] bg-[#111114] px-4 py-2 text-sm font-medium text-[#F4F1EA] transition-colors hover:border-[#3B82F6] hover:bg-[#16161A]"
                      >
                        <span>Source code</span>
                        <ArrowUpRight size={15} className="text-[#60A5FA]" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
