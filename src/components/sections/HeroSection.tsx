import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import Image from "next/image";
import { portfolioData } from "@/data/portfolio";
import { SiteConfig } from "@/lib/site-types";

export function HeroSection({ config }: { config?: SiteConfig }) {
  const data = config ?? portfolioData;
  const githubUrl = data.socials[0]?.href ?? "https://github.com/zyadnasr";

  return (
    <section aria-label="Introduction" className="border-b border-[#0B0C0D]/15 bg-[#F3F3EF]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-5 pb-12 pt-14 sm:px-8 sm:pb-16 sm:pt-20 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-12 lg:items-center lg:gap-8 lg:px-12 lg:py-8">
        <div className="lg:col-span-7">
          <p className="text-xl font-medium tracking-[-0.02em] text-[#0B0C0D]">Zyad Nasr · Software Engineer</p>
          <p className="mt-4 max-w-3xl text-[clamp(2rem,4.4vw,4.25rem)] leading-[1.15] tracking-[-0.05em] text-[#0B0C0D]">
            <span className="block">I build web apps,</span>
            <span className="block">APIs and <span className="hero-underline inline-block">mobile apps.</span></span>
          </p>
          <p className="mt-6 text-sm text-[#0B0C0D]/65">Based in {data.location} · Open to freelance and full-time work</p>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
            <a href="#work" className="inline-flex items-center bg-[#9F3518] px-4 py-2.5 font-medium text-white transition-colors hover:bg-[#7F2A13]">
              View my work
            </a>
            <a href={githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline decoration-[#0B0C0D]/35 underline-offset-4 transition-colors hover:text-[#B8431F] hover:decoration-[#B8431F]">
              GitHub <ArrowUpRight size={14} />
            </a>
            {data.resumeUrl && <a href={data.resumeUrl} className="underline decoration-[#0B0C0D]/35 underline-offset-4 transition-colors hover:text-[#B8431F] hover:decoration-[#B8431F]">CV</a>}
          </div>
        </div>
        <div className="flex justify-center lg:col-span-5 lg:justify-end">
          <Image
            src="/zyad-popout.png"
            alt="Zyad Nasr"
            width={1100}
            height={1371}
            priority
            sizes="(max-width: 1024px) 300px, 560px"
            className="h-auto w-[300px] max-w-full lg:h-[min(72svh,560px)] lg:w-auto lg:max-w-none"
          />
        </div>
      </div>
    </section>
  );
}
