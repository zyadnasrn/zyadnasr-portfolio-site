"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { Briefcase, Cat } from "@phosphor-icons/react";
import { freelanceExperience } from "@/data/portfolio";

export function ExperienceSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const [railTravel, setRailTravel] = useState(0);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 75%", "end 35%"],
  });
  const guideY = useTransform(scrollYProgress, [0, 1], [0, railTravel]);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;

    const updateRailTravel = () => {
      setRailTravel(Math.max(0, rail.offsetHeight - 30));
    };

    updateRailTravel();
    const observer = new ResizeObserver(updateRailTravel);
    observer.observe(rail);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="experience"
      aria-labelledby="experience-heading"
      className="border-b border-[#0B0C0D]/15 bg-[#F3F3EF] py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-3xl text-center">
          <p className="section-eyebrow">Experience</p>
          <h2 id="experience-heading" className="section-title mt-4">Freelance work, built end to end.</h2>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[#0B0C0D]/70">A timeline of the freelance work represented by my current projects and technical experience.</p>
        </div>

        <div className="relative mx-auto mt-14 max-w-3xl md:mt-20">
          <div ref={railRef} aria-hidden="true" className="experience-rail absolute bottom-2 left-3 top-2 w-px bg-[#0B0C0D]/15 md:left-5">
            <motion.div
              className="absolute inset-x-0 top-0 origin-top bg-[var(--accent)]"
              style={{ scaleY: prefersReducedMotion ? 1 : scrollYProgress }}
            />
            <motion.div
              className="experience-guide absolute -left-[13px] top-0 z-10 flex h-7 w-7 items-center justify-center rounded-full border border-[#0B0C0D]/15 bg-[#F3F3EF] text-[var(--accent)] shadow-[0_6px_16px_rgba(11,12,13,0.14)]"
              style={{ y: prefersReducedMotion ? 0 : guideY }}
            >
              <Cat size={17} weight="duotone" />
            </motion.div>
          </div>

          <ol className="space-y-8 md:space-y-10">
            {freelanceExperience.map((item) => (
              <li key={item.id} className="experience-card relative pl-12 md:pl-16">
                <span aria-hidden="true" className="experience-dot absolute left-[calc(0.75rem-5px)] top-7 h-2.5 w-2.5 rounded-full border-2 border-[#F3F3EF] bg-[#0B0C0D]/35 md:left-[calc(1.25rem-5px)]" />
                <article className="rounded-[14px] border border-[#0B0C0D]/12 bg-white/55 p-5 shadow-[0_16px_40px_rgba(11,12,13,0.06)] sm:p-7">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
                    <div>
                      <h3 className="text-xl font-semibold tracking-[-0.025em] text-[#0B0C0D]">{item.title}</h3>
                      <p className="mt-1 text-sm text-[#0B0C0D]/60">{item.platform}</p>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--accent)]">{item.period}</span>
                  </div>
                  <p className="mt-5 max-w-2xl text-sm leading-relaxed text-[#0B0C0D]/70">{item.description}</p>
                  <ul className="mt-5 flex flex-wrap gap-2" aria-label={`${item.title} technologies`}>
                    {item.technologies.map((technology) => (
                      <li key={technology} className="inline-flex items-center gap-1.5 rounded-full border border-[#0B0C0D]/12 bg-[#F3F3EF]/80 px-2.5 py-1 text-xs text-[#0B0C0D]/70">
                        <Briefcase size={12} className="text-[var(--accent)]" />
                        {technology}
                      </li>
                    ))}
                  </ul>
                </article>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
