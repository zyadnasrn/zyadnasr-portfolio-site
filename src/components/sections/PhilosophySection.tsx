"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { portfolioData } from "@/data/portfolio";

gsap.registerPlugin(ScrollTrigger);

export function PhilosophySection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-philosophy-item]", {
          y: 22,
          opacity: 0,
          duration: 0.65,
          stagger: 0.1,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 78%",
            once: true,
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="philosophy-heading"
      className="border-b border-[rgba(244,241,234,0.08)] bg-[#111114]/40 py-20 sm:py-28 lg:py-32"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-12">
        {/* Left Sticky Editorial Statement */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <p className="font-mono text-xs tracking-[0.16em] text-[#60A5FA]">
              {portfolioData.philosophy.eyebrow}
            </p>
            <h2
              id="philosophy-heading"
              className="mt-4 text-3xl font-semibold leading-[1.12] tracking-[-0.025em] text-[#F4F1EA] sm:text-4xl"
            >
              {portfolioData.philosophy.heading}
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-[#B2AEA5]">
              Good engineering is quiet: predictable data models, explicit error
              states, accessible controls, and interfaces that never make the
              user wait.
            </p>
          </div>
        </div>

        {/* Right Principles */}
        <div className="divide-y divide-[rgba(244,241,234,0.08)] border-y border-[rgba(244,241,234,0.08)] lg:col-span-7">
          {portfolioData.philosophy.principles.map((principle, index) => (
            <div
              key={principle.title}
              data-philosophy-item
              className="grid grid-cols-1 gap-3 py-7 sm:grid-cols-12 sm:gap-6"
            >
              <span className="font-mono text-xs text-[#60A5FA] sm:col-span-2 sm:pt-1">
                0{index + 1}
              </span>
              <div className="sm:col-span-10">
                <h3 className="text-lg font-medium text-[#F4F1EA]">
                  {principle.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#B2AEA5]">
                  {principle.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
