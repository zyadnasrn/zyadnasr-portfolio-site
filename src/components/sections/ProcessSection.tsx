"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { portfolioData } from "@/data/portfolio";

gsap.registerPlugin(ScrollTrigger);

export function ProcessSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-process-step]", {
          y: 20,
          opacity: 0,
          duration: 0.6,
          stagger: 0.1,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 78%",
            once: true,
          },
        });

        gsap.fromTo(
          "[data-process-rail]",
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 75%",
              end: "bottom 75%",
              scrub: 0.4,
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="process-heading"
      className="border-b border-[rgba(244,241,234,0.08)] bg-[#111114]/30 py-20 sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs tracking-[0.16em] text-[#60A5FA]">
              PROCESS
            </p>
            <h2
              id="process-heading"
              className="mt-3 text-3xl font-semibold tracking-[-0.025em] text-[#F4F1EA] sm:text-4xl"
            >
              How work moves from idea to production.
            </h2>
          </div>
          <p className="max-w-sm text-sm text-[#B2AEA5]">
            A deliberate, repeatable sequence that keeps architecture and user
            experience aligned.
          </p>
        </div>

        {/* Scroll-driven Progress Rail (Desktop) */}
        <div className="relative mt-14 hidden h-px w-full bg-[rgba(244,241,234,0.1)] lg:block">
          <div
            data-process-rail
            className="h-full w-full origin-left bg-[#3B82F6]"
          />
        </div>

        {/* Horizontal Sequence */}
        <ol className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:mt-8 lg:grid-cols-5 lg:gap-6">
          {portfolioData.process.map((item) => (
            <li
              key={item.step}
              data-process-step
              className="relative border-l border-[rgba(244,241,234,0.12)] pl-5 lg:border-l-0 lg:pl-0"
            >
              <span className="font-mono text-[11px] tracking-[0.1em] text-[#60A5FA]">
                {item.detail}
              </span>
              <h3 className="mt-2 text-lg font-medium text-[#F4F1EA]">
                {item.step}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#B2AEA5]">
                {item.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
