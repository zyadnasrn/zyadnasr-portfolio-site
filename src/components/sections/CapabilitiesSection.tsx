"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, CaretRight, Terminal } from "@phosphor-icons/react";
import { portfolioData } from "@/data/portfolio";

export function CapabilitiesSection() {
  const [selectedId, setSelectedId] = useState(portfolioData.capabilities[0].id);
  const prefersReducedMotion = useReducedMotion();

  const activeCapability =
    portfolioData.capabilities.find((c) => c.id === selectedId) ??
    portfolioData.capabilities[0];

  const relatedProjects = portfolioData.projects.filter((project) =>
    activeCapability.relatedProjectIds.includes(project.id)
  );

  return (
    <section
      id="capabilities"
      aria-labelledby="capabilities-heading"
      className="border-b border-[rgba(244,241,234,0.08)] bg-[#09090B] py-20 sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="max-w-2xl">
          <p className="font-mono text-xs tracking-[0.16em] text-[#60A5FA]">
            CAPABILITIES
          </p>
          <h2
            id="capabilities-heading"
            className="mt-3 text-3xl font-semibold tracking-[-0.025em] text-[#F4F1EA] sm:text-4xl lg:text-[2.75rem]"
          >
            End-to-end engineering, from schema to interface.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#B2AEA5]">
            Select a capability to inspect the architecture patterns, verified
            technologies, and shipped repositories behind it.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Capability Selector List */}
          <div
            role="tablist"
            aria-label="Engineering capabilities"
            className="flex flex-col gap-2 lg:col-span-5"
          >
            {portfolioData.capabilities.map((cap, index) => {
              const isSelected = cap.id === activeCapability.id;
              return (
                <button
                  key={cap.id}
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls="capability-detail-panel"
                  onClick={() => setSelectedId(cap.id)}
                  className={`group flex items-center justify-between rounded-[6px] border px-4 py-3.5 text-left transition-colors ${
                    isSelected
                      ? "border-[#3B82F6] bg-[#111114]"
                      : "border-[rgba(244,241,234,0.08)] bg-transparent hover:border-[rgba(244,241,234,0.2)] hover:bg-[#111114]/60"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <span
                      className={`font-mono text-xs ${
                        isSelected ? "text-[#60A5FA]" : "text-[#7E7A72]"
                      }`}
                    >
                      0{index + 1}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-[#F4F1EA]">
                        {cap.title}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-xs text-[#7E7A72]">
                        {cap.summary}
                      </p>
                    </div>
                  </div>
                  <CaretRight
                    size={16}
                    className={`shrink-0 transition-transform ${
                      isSelected
                        ? "translate-x-0.5 text-[#60A5FA]"
                        : "text-[#7E7A72] group-hover:translate-x-0.5"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Interactive Detail & Artifact Panel */}
          <div className="lg:col-span-7">
            <div
              id="capability-detail-panel"
              role="tabpanel"
              aria-label={activeCapability.title}
              className="sticky top-24 rounded-[10px] border border-[rgba(244,241,234,0.12)] bg-[#111114] p-6 sm:p-8"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeCapability.id}
                  initial={
                    prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: -8 }
                  }
                  transition={{ duration: 0.2, ease: "easeOut" }}
                >
                  <div className="flex items-center justify-between border-b border-[rgba(244,241,234,0.08)] pb-4">
                    <span className="font-mono text-xs tracking-[0.14em] text-[#60A5FA]">
                      {activeCapability.artifactLabel}
                    </span>
                    <Terminal size={18} className="text-[#7E7A72]" />
                  </div>

                  <h3 className="mt-5 text-2xl font-semibold tracking-tight text-[#F4F1EA]">
                    {activeCapability.title}
                  </h3>

                  <p className="mt-3 text-base leading-relaxed text-[#B2AEA5]">
                    {activeCapability.details}
                  </p>

                  {/* Code / Architecture Blueprint */}
                  <div className="mt-6 rounded-[6px] border border-[rgba(244,241,234,0.08)] bg-[#09090B] p-4 sm:p-5">
                    <p className="font-mono text-[11px] text-[#7E7A72]">
                      {activeCapability.artifactTitle}
                    </p>
                    <pre className="mt-3 overflow-x-auto font-mono text-xs leading-relaxed text-[#F4F1EA]/90">
                      <code>{activeCapability.artifactLines.join("\n")}</code>
                    </pre>
                  </div>

                  {/* Verified Technologies */}
                  <div className="mt-6">
                    <p className="font-mono text-[11px] tracking-[0.12em] text-[#7E7A72]">
                      VERIFIED STACK
                    </p>
                    <ul className="mt-2.5 flex flex-wrap gap-2">
                      {activeCapability.technologies.map((tech) => (
                        <li
                          key={tech}
                          className="rounded-[6px] border border-[rgba(244,241,234,0.1)] bg-[#16161A] px-2.5 py-1 font-mono text-xs text-[#F4F1EA]"
                        >
                          {tech}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Related Projects */}
                  {relatedProjects.length > 0 && (
                    <div className="mt-6 border-t border-[rgba(244,241,234,0.08)] pt-5">
                      <p className="font-mono text-[11px] tracking-[0.12em] text-[#7E7A72]">
                        APPLIED IN
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-3">
                        {relatedProjects.map((project) => (
                          <a
                            key={project.id}
                            href="#work"
                            className="inline-flex items-center gap-1.5 rounded-[6px] border border-[rgba(244,241,234,0.12)] bg-[#09090B] px-3 py-1.5 text-xs font-medium text-[#F4F1EA] transition-colors hover:border-[#3B82F6] hover:text-[#60A5FA]"
                          >
                            <span>{project.name}</span>
                            <ArrowRight size={13} />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
