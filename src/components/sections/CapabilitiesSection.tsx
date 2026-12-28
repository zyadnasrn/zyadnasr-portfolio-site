import type { SimpleIcon } from "simple-icons";
import {
  siCss,
  siApachepdfbox,
  siExpress,
  siFlutter,
  siFramer,
  siGit,
  siGithub,
  siGreensock,
  siHtml5,
  siJavascript,
  siNextdotjs,
  siNodedotjs,
  siPostgresql,
  siPrisma,
  siReact,
  siRadixui,
  siSupabase,
  siTailwindcss,
  siTypescript,
  siVercel,
  siZod,
} from "simple-icons";
import { portfolioData } from "@/data/portfolio";

function BrandIcon({ icon }: { icon: SimpleIcon }) {
  const isDarkBrand = Number.parseInt(icon.hex, 16) < 0x707070;

  return (
    <svg aria-hidden="true" className="skill-chip__icon" data-dark-brand={isDarkBrand ? "true" : undefined} fill="currentColor" role="img" viewBox="0 0 24 24" style={{ color: `#${icon.hex}` }}>
      <path d={icon.path} />
    </svg>
  );
}

const skillRows = [
  [
    { name: "TypeScript", icon: siTypescript },
    { name: "JavaScript", icon: siJavascript },
    { name: "React", icon: siReact },
    { name: "Next.js", icon: siNextdotjs },
    { name: "HTML", icon: siHtml5 },
    { name: "CSS", icon: siCss },
    { name: "Tailwind CSS", icon: siTailwindcss },
    { name: "Motion", icon: siFramer },
  ],
  [
    { name: "Node.js", icon: siNodedotjs },
    { name: "Express", icon: siExpress },
    { name: "Prisma", icon: siPrisma },
    { name: "Supabase", icon: siSupabase },
    { name: "PostgreSQL", icon: siPostgresql },
    { name: "Zod", icon: siZod },
    { name: "Flutter / Dart", icon: siFlutter },
    { name: "PDFKit", icon: siApachepdfbox },
  ],
  [
    { name: "GSAP", icon: siGreensock },
    { name: "Git", icon: siGit },
    { name: "GitHub", icon: siGithub },
    { name: "Vercel", icon: siVercel },
    { name: "Radix UI", icon: siRadixui },
    { name: "PDFKit", icon: siApachepdfbox },
    { name: "TypeScript", icon: siTypescript },
    { name: "React", icon: siReact },
  ],
] as const;

export function CapabilitiesSection() {
  return (
    <section id="capabilities" aria-labelledby="capabilities-heading" className="skills-section border-b border-[#0B0C0D]/15 bg-[#F3F3EF] py-20 sm:py-28 lg:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-2xl text-center">
          <p className="section-eyebrow">Skills</p>
          <h2 id="capabilities-heading" className="section-title mt-4">What I work with.</h2>
          <p className="mt-5 text-base leading-relaxed text-[#0B0C0D]/70 sm:text-lg">I use different tools depending on what I&apos;m building. These are the ones I reach for most often.</p>
        </div>
      </div>

      <div className="skills-marquee mt-16 space-y-4" aria-label={`Skills: ${portfolioData.skills.join(", ")}`}>
        {skillRows.map((row, rowIndex) => (
          <div key={rowIndex} className="skills-marquee__viewport">
            <div className={`skills-marquee__track skills-marquee__track--${rowIndex + 1}`}>
              {Array.from({ length: 4 }, (_, copyIndex) => (
                <div className="skills-marquee__group" key={`${rowIndex}-copy-${copyIndex}`} aria-hidden={copyIndex > 0}>
                  {row.map(({ name, icon }) => (
                    <span className="skill-chip" key={`${rowIndex}-${name}-copy-${copyIndex}`}>
                      <BrandIcon icon={icon} />
                      <span>{name}</span>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
