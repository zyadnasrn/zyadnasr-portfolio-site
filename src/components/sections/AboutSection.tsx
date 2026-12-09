import Image from "next/image";
import { ArrowUpRight, DownloadSimple, MapPin } from "@phosphor-icons/react/dist/ssr";
import { portfolioData } from "@/data/portfolio";
import { SiteConfig } from "@/lib/site-types";

export function AboutSection({ config }: { config?: SiteConfig }) {
  const data = config ?? portfolioData;
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="border-b border-[rgba(244,241,234,0.08)] py-20 sm:py-28 lg:py-32"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-12">
        {/* Visual / Portrait Slot */}
        <div className="lg:col-span-5">
          {data.portraitUrl ? (
            <div className="relative aspect-[4/5] overflow-hidden rounded-[10px] border border-[rgba(244,241,234,0.12)] bg-[#111114]">
              <Image
                src={data.portraitUrl}
                alt={`Portrait of ${data.name}`}
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
            </div>
          ) : (
            <div
              aria-label="Abstract geometric profile visual for ZYAD NASR"
              className="relative flex aspect-[4/4.3] flex-col justify-between overflow-hidden rounded-[10px] border border-[rgba(244,241,234,0.12)] bg-[#111114] p-7"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(59,130,246,0.16),transparent_60%)]"
              />
              <div className="relative z-10 flex items-center justify-between font-mono text-xs text-[#7E7A72]">
                <span>PROFILE // {data.monogram}</span>
                <span className="inline-flex items-center gap-1.5 text-[#B2AEA5]">
                  <MapPin size={14} className="text-[#60A5FA]" />
                  {data.location}
                </span>
              </div>

              {/* Architectural Monogram Geometry */}
              <div className="relative z-10 my-auto flex items-center justify-center py-8">
                <div className="relative flex h-40 w-40 items-center justify-center rounded-[10px] border border-[rgba(244,241,234,0.14)] bg-[#09090B]">
                  <div className="absolute -inset-3 rounded-[14px] border border-dashed border-[rgba(59,130,246,0.3)]" />
                  <span className="font-mono text-5xl font-semibold tracking-tight text-[#F4F1EA]">
                    ZN
                  </span>
                </div>
              </div>

              <div className="relative z-10 flex items-center justify-between border-t border-[rgba(244,241,234,0.08)] pt-4 font-mono text-xs">
                <span className="text-[#B2AEA5]">{data.name}</span>
                <span className="text-[#60A5FA]">
                  {data.availability.isAvailable
                    ? "OPEN TO WORK"
                    : "UNAVAILABLE"}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Bio & Core Stack */}
        <div className="lg:col-span-7">
          <p className="font-mono text-xs tracking-[0.16em] text-[#60A5FA]">
            ABOUT
          </p>
          <h2
            id="about-heading"
            className="mt-3 text-3xl font-semibold tracking-[-0.025em] text-[#F4F1EA] sm:text-4xl"
          >
            {data.name} — {data.role}.
          </h2>

          <p className="mt-5 text-base leading-relaxed text-[#B2AEA5] sm:text-lg">
            {data.shortBio}
          </p>

          <p className="mt-4 text-base leading-relaxed text-[#B2AEA5]">
            Based in {data.location}, I work across the full product
            lifecycle—designing relational data models, securing server
            boundaries, and crafting responsive web and mobile interfaces that
            remain maintainable as teams and requirements grow.
          </p>

          {/* Verified Core Stack */}
          <div className="mt-8">
            <p className="font-mono text-[11px] tracking-[0.14em] text-[#7E7A72]">
              CORE TECHNOLOGIES
            </p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {data.skills.map((skill) => (
                <li
                  key={skill}
                  className="rounded-[6px] border border-[rgba(244,241,234,0.1)] bg-[#111114] px-3 py-1.5 font-mono text-xs text-[#F4F1EA]"
                >
                  {skill}
                </li>
              ))}
            </ul>
          </div>

          {/* Actions */}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            {data.resumeUrl && (
              <a
                href={data.resumeUrl}
                download
                className="inline-flex items-center gap-2 rounded-[6px] bg-[#3B82F6] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#2563EB]"
              >
                <DownloadSimple size={16} weight="bold" />
                <span>Download resume</span>
              </a>
            )}
            <a
              href={data.socials[0]?.href ?? "https://github.com/zyadnasr"}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-[6px] border border-[rgba(244,241,234,0.16)] bg-[#111114] px-4 py-2.5 text-sm font-medium text-[#F4F1EA] transition-colors hover:border-[#3B82F6] hover:bg-[#16161A]"
            >
              <span>Explore GitHub</span>
              <ArrowUpRight size={15} className="text-[#60A5FA]" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
