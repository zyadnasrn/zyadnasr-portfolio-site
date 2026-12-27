import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { portfolioData, ProjectItem } from "@/data/portfolio";
import { SiteConfig } from "@/lib/site-types";

function LunaEntry({ project }: { project: ProjectItem }) {
  return (
    <article className="border-t border-[#0B0C0D]/15 pt-8 sm:pt-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-baseline sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.12em] text-[#B8431F]">
            Featured project / {project.category}
          </p>
          <h3 className="mt-3 text-4xl tracking-[-0.04em] text-[#0B0C0D] sm:text-6xl">
            {project.name}
          </h3>
        </div>
        <p className="font-mono text-xs text-[#0B0C0D]/60">{project.role}</p>
      </div>

      <div className="relative mt-8 aspect-[16/8] w-full overflow-hidden bg-[#0B0C0D] sm:mt-10">
        {project.image ? (
          <Image
            src={project.image}
            alt={`${project.name} project screenshot`}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 1200px"
            className="object-cover object-bottom"
          />
        ) : (
          <div className="flex h-full items-center justify-center font-mono text-sm text-[#F3F3EF]/70">
            Project screenshot needed
          </div>
        )}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 border-b border-[#0B0C0D]/15 pb-10 md:grid-cols-3 md:gap-10">
        <div>
          <h4 className="font-mono text-xs uppercase tracking-[0.1em] text-[#B8431F]">The problem</h4>
          <p className="mt-3 text-base leading-relaxed text-[#0B0C0D]/75">
            Needs your wording — the repository does not verify the original product problem this project was built to solve.
          </p>
        </div>
        <div>
          <h4 className="font-mono text-xs uppercase tracking-[0.1em] text-[#B8431F]">What I built</h4>
          <p className="mt-3 text-base leading-relaxed text-[#0B0C0D]/75">{project.description}</p>
        </div>
        <div>
          <h4 className="font-mono text-xs uppercase tracking-[0.1em] text-[#B8431F]">A technical decision</h4>
          <p className="mt-3 text-base leading-relaxed text-[#0B0C0D]/75">
            Server-side authentication with centralized role-based access control. Needs your wording for why this was the right choice.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-5 pt-6">
        <ul aria-label={`${project.name} technology stack`} className="flex max-w-3xl flex-wrap gap-x-4 gap-y-2 font-mono text-xs text-[#0B0C0D]/60">
          {project.stack.map((technology) => <li key={technology}>{technology}</li>)}
        </ul>
        <div className="flex items-center gap-5 text-sm">
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#B8431F] underline underline-offset-4 hover:text-[#0B0C0D]">
              Live site <ArrowUpRight size={14} />
            </a>
          )}
          {project.sourceUrl && (
            <a href={project.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-[#0B0C0D] underline decoration-[#0B0C0D]/35 underline-offset-4 hover:text-[#B8431F]">Source</a>
          )}
        </div>
      </div>
    </article>
  );
}

export function SelectedWorkSection({ config }: { config?: SiteConfig }) {
  const projects = config?.projects ?? portfolioData.projects;
  const featuredProject = projects.find((project) => project.id === "luna") ?? projects[0];
  if (!featuredProject) return null;

  return (
    <section id="work" aria-labelledby="work-heading" className="bg-[#F3F3EF] py-16 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="mb-10 flex flex-col gap-5 sm:mb-14 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="work-heading" className="max-w-xl text-3xl leading-tight tracking-[-0.035em] text-[#0B0C0D] sm:text-5xl">Selected work</h2>
          </div>
          <Link href="/projects" className="text-sm text-[#0B0C0D] underline decoration-[#0B0C0D]/35 underline-offset-4 hover:text-[#B8431F]">View all projects</Link>
        </div>
        <LunaEntry project={featuredProject} />
      </div>
    </section>
  );
}
