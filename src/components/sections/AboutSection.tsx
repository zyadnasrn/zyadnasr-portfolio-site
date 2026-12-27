import { ArrowUpRight, DownloadSimple } from "@phosphor-icons/react/dist/ssr";
import { portfolioData } from "@/data/portfolio";
import { SiteConfig } from "@/lib/site-types";

export function AboutSection({ config }: { config?: SiteConfig }) {
  const data = config ?? portfolioData;
  const githubUrl = data.socials[0]?.href ?? "https://github.com/zyadnasr";

  return (
    <section id="about" aria-labelledby="about-heading" className="bg-[#F3F3EF] py-16 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-[0.12em] text-[#B8431F]">About</p>
          <h2 id="about-heading" className="mt-3 text-3xl leading-tight tracking-[-0.035em] text-[#0B0C0D] sm:text-5xl">{data.name}, software engineer.</h2>
          <div className="mt-8 grid gap-5 text-base leading-relaxed text-[#0B0C0D]/75 sm:grid-cols-2 sm:gap-10 sm:text-lg">
            <p>{data.shortBio}</p>
            <p>Based in {data.location}, I work across the product lifecycle: shaping data models, securing server boundaries, and building responsive web and mobile interfaces.</p>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
            {data.resumeUrl && (
              <a href={data.resumeUrl} download className="inline-flex items-center gap-1.5 text-[#B8431F] underline decoration-[#B8431F]/40 underline-offset-4 hover:text-[#0B0C0D]">
                CV <DownloadSimple size={14} />
              </a>
            )}
            <a href={githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-[#0B0C0D] underline decoration-[#0B0C0D]/35 underline-offset-4 hover:text-[#B8431F]">
              GitHub <ArrowUpRight size={14} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
