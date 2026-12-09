"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Cpu,
  Database,
  GitBranch,
  LockKey,
  TerminalWindow,
} from "@phosphor-icons/react";
import { portfolioData } from "@/data/portfolio";
import { SiteConfig } from "@/lib/site-types";
import { MagneticButton } from "@/components/ui/MagneticButton";

interface SystemLayer {
  id: string;
  label: string;
  title: string;
  stack: string;
  contract: string[];
  projectRef: string;
}

const SYSTEM_LAYERS: SystemLayer[] = [
  {
    id: "interface",
    label: "01 / PRESENTATION",
    title: "Next.js & React Client",
    stack: "TypeScript · Tailwind v4 · Motion",
    contract: [
      "export default async function Page() {",
      "  const data = await getVerifiedState();",
      "  return <InteractiveShell data={data} />;",
      "}",
    ],
    projectRef: "Luna / Rock Gate",
  },
  {
    id: "security",
    label: "02 / BOUNDARY",
    title: "Server Auth & RBAC",
    stack: "Supabase SSR · JWT · Role Tuples",
    contract: [
      "const session = await requireRole('admin');",
      "if (!hasPermission(session, 'records:write')) {",
      "  return NextResponse.json({ error: 403 }, { status: 403 });",
      "}",
    ],
    projectRef: "Luna",
  },
  {
    id: "api",
    label: "03 / SERVICES",
    title: "Typed API & Validation",
    stack: "Express · Zod · Node Test Runner",
    contract: [
      "const payload = OrderSchema.parse(req.body);",
      "const result = await catalogService.commit(payload);",
      "return res.status(201).json({ ok: true, id: result.id });",
    ],
    projectRef: "Choco-Delight / DIDA",
  },
  {
    id: "data",
    label: "04 / PERSISTENCE",
    title: "Relational Data Layer",
    stack: "Prisma ORM · PostgreSQL · Migrations",
    contract: [
      "await prisma.$transaction(async (tx) => {",
      "  await tx.order.create({ data: validated });",
      "  await tx.inventory.decrement(items);",
      "});",
    ],
    projectRef: "Choco-Delight",
  },
];

export function HeroSection({ config }: { config?: SiteConfig }) {
  const data = config ?? portfolioData;
  const primaryLabel = config?.buttons?.heroPrimaryLabel ?? "View selected work";
  const primaryHref = config?.buttons?.heroPrimaryHref ?? "#work";
  const secondaryLabel = config?.buttons?.heroSecondaryLabel ?? "Start a conversation";
  const secondaryHref = config?.buttons?.heroSecondaryHref ?? "#contact";
  const containerRef = useRef<HTMLElement>(null);
  const [activeLayerIndex, setActiveLayerIndex] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  const pointerX = useMotionValue(50);
  const pointerY = useMotionValue(50);
  const spotlight = useMotionTemplate`radial-gradient(380px circle at ${pointerX}% ${pointerY}%, rgba(59, 130, 246, 0.12), transparent 70%)`;

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-hero-reveal]", {
          y: 24,
          opacity: 0,
          duration: 0.75,
          stagger: 0.09,
          ease: "power3.out",
          clearProps: "transform",
        });

        gsap.from("[data-hero-artifact]", {
          y: 28,
          opacity: 0,
          duration: 0.85,
          delay: 0.18,
          ease: "power3.out",
          clearProps: "transform",
        });
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const handleArtifactPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    pointerX.set(xPct);
    pointerY.set(yPct);
  };

  const activeLayer = SYSTEM_LAYERS[activeLayerIndex];

  const layerIcons = [
    <TerminalWindow key="i" size={16} className="text-[#60A5FA]" />,
    <LockKey key="s" size={16} className="text-[#60A5FA]" />,
    <Cpu key="a" size={16} className="text-[#60A5FA]" />,
    <Database key="d" size={16} className="text-[#60A5FA]" />,
  ];

  return (
    <section
      ref={containerRef}
      aria-label="Introduction"
      className="relative flex min-h-[calc(100dvh-4rem)] items-center border-b border-[rgba(244,241,234,0.08)] bg-architectural-grid"
    >
      {/* Subtle top-right ambient radial */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_75%_20%,rgba(59,130,246,0.07),transparent)]"
      />

      <div className="relative mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-5 py-14 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:px-12 lg:py-20">
        {/* Left Column: Editorial Narrative */}
        <div className="lg:col-span-7">
          <div
            data-hero-reveal
            className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-[rgba(244,241,234,0.12)] bg-[#111114] px-3.5 py-1.5"
          >
            {data.availability.isAvailable && (
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent)] opacity-70" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--accent-bright)]" />
              </span>
            )}
            <span className="font-mono text-[11px] tracking-[0.14em] text-[#B2AEA5]">
              {data.heroEyebrow}
            </span>
          </div>

          <h1
            data-hero-reveal
            className="max-w-[18ch] text-4xl font-semibold leading-[1.06] tracking-[-0.03em] text-[#F4F1EA] sm:text-5xl lg:text-[3.35rem] xl:text-[3.75rem]"
          >
            {data.heroHeadline}
          </h1>

          <p
            data-hero-reveal
            className="mt-6 max-w-xl text-base leading-relaxed text-[#B2AEA5] sm:text-lg"
          >
            {data.heroSupporting}
          </p>

          <div
            data-hero-reveal
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <MagneticButton
              href={primaryHref}
              className="inline-flex items-center gap-2 rounded-[6px] bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition-colors hover:opacity-90"
            >
              <span>{primaryLabel}</span>
              <ArrowDownRight size={16} weight="bold" />
            </MagneticButton>

            <MagneticButton
              href={secondaryHref}
              className="inline-flex items-center gap-2 rounded-[6px] border border-[rgba(244,241,234,0.16)] bg-[#111114] px-5 py-3 text-sm font-medium text-[#F4F1EA] transition-colors hover:border-[rgba(244,241,234,0.32)] hover:bg-[#16161A]"
            >
              <span>{secondaryLabel}</span>
              <ArrowUpRight size={16} className="text-[#B2AEA5]" />
            </MagneticButton>
          </div>

          {/* Verified Metadata Strip */}
          <div
            data-hero-reveal
            className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-[rgba(244,241,234,0.08)] pt-6 font-mono text-xs text-[#7E7A72]"
          >
            <div className="flex items-center gap-2">
              <span className="text-[#B2AEA5]">BASED IN</span>
              <span className="text-[#F4F1EA]">{data.location}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[#B2AEA5]">STATUS</span>
              <span className="text-[var(--accent-bright)]">
                {data.availability.label}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <GitBranch size={14} className="text-[#B2AEA5]" />
              <a
                href={data.socials[0]?.href ?? "https://github.com/zyadnasr"}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#F4F1EA] underline-offset-4 hover:text-[var(--accent-bright)] hover:underline"
              >
                github.com/zyadnasr
              </a>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive System Architecture Artifact */}
        <div data-hero-artifact className="lg:col-span-5">
          <div
            onPointerMove={handleArtifactPointerMove}
            className="relative overflow-hidden rounded-[10px] border border-[rgba(244,241,234,0.12)] bg-[#111114] p-5 shadow-2xl sm:p-6"
          >
            {/* Pointer spotlight */}
            {!prefersReducedMotion && (
              <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{ background: spotlight }}
              />
            )}

            <div className="relative z-10">
              {/* Artifact Header */}
              <div className="flex items-center justify-between border-b border-[rgba(244,241,234,0.08)] pb-4">
                <div>
                  <p className="font-mono text-[11px] tracking-[0.14em] text-[#60A5FA]">
                    SYSTEM ARCHITECTURE
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-[#F4F1EA]">
                    Full-Stack Request Lifecycle
                  </p>
                </div>
                <span className="rounded-[6px] border border-[rgba(244,241,234,0.1)] bg-[#09090B] px-2.5 py-1 font-mono text-[11px] text-[#B2AEA5]">
                  Interactive
                </span>
              </div>

              {/* Layer Selectors */}
              <div
                role="tablist"
                aria-label="System architecture layers"
                className="mt-4 grid grid-cols-2 gap-2"
              >
                {SYSTEM_LAYERS.map((layer, index) => {
                  const isActive = index === activeLayerIndex;
                  return (
                    <button
                      key={layer.id}
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveLayerIndex(index)}
                      className={`flex flex-col items-start rounded-[6px] border p-3 text-left transition-colors ${
                        isActive
                          ? "border-[#3B82F6] bg-[#3B82F6]/10"
                          : "border-[rgba(244,241,234,0.08)] bg-[#09090B]/70 hover:border-[rgba(244,241,234,0.2)]"
                      }`}
                    >
                      <div className="flex w-full items-center justify-between">
                        <span className="font-mono text-[10px] tracking-[0.1em] text-[#7E7A72]">
                          {layer.label}
                        </span>
                        {layerIcons[index]}
                      </div>
                      <span className="mt-1.5 text-xs font-medium text-[#F4F1EA]">
                        {layer.title}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Inspected Contract Panel */}
              <div
                role="tabpanel"
                aria-label={activeLayer.title}
                className="mt-4 rounded-[6px] border border-[rgba(244,241,234,0.08)] bg-[#09090B] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(244,241,234,0.06)] pb-2.5">
                  <span className="font-mono text-[11px] text-[#B2AEA5]">
                    {activeLayer.stack}
                  </span>
                  <span className="font-mono text-[11px] text-[#60A5FA]">
                    Ref: {activeLayer.projectRef}
                  </span>
                </div>
                <pre className="mt-3 overflow-x-auto font-mono text-[11.5px] leading-relaxed text-[#F4F1EA]/90">
                  <code>{activeLayer.contract.join("\n")}</code>
                </pre>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
