import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { portfolioData, ProjectItem } from "@/data/portfolio";
import { SiteConfig } from "@/lib/site-types";

function projectImage(project: ProjectItem) {
  return project.image ?? portfolioData.projects.find((item) => item.id === project.id)?.image ?? null;
}

function ProjectLinks({ project }: { project: ProjectItem }) {
  return (
    <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
      {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[var(--accent)] underline decoration-[var(--accent)]/40 underline-offset-4 hover:text-[#0B0C0D]">Live site <ArrowUpRight size={14} /></a>}
      {project.sourceUrl && <a href={project.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#0B0C0D] underline decoration-[#0B0C0D]/30 underline-offset-4 hover:text-[var(--accent)]">Source <ArrowUpRight size={14} /></a>}
    </div>
  );
}

function ProjectDetails({ project }: { project: ProjectItem }) {
  return (
    <div className="grid gap-7 border-t border-[#0B0C0D]/15 pt-7 md:grid-cols-[1.05fr_1fr_1.1fr] md:gap-10">
      <div><p className="font-mono text-xs uppercase tracking-[0.1em] text-[var(--accent)]">Description</p><p className="mt-3 text-base leading-relaxed text-[#0B0C0D]/75">{project.description}</p></div>
      <div><p className="font-mono text-xs uppercase tracking-[0.1em] text-[var(--accent)]">What I built</p><p className="mt-3 text-base leading-relaxed text-[#0B0C0D]/75">{project.outcome}</p></div>
      <div><p className="font-mono text-xs uppercase tracking-[0.1em] text-[var(--accent)]">Stack</p><p className="mt-3 text-sm leading-relaxed text-[#0B0C0D]/65">{project.stack.join(" · ")}</p></div>
    </div>
  );
}

function FeaturedProject({ project, cropPromo = false }: { project: ProjectItem; cropPromo?: boolean }) {
  const image = projectImage(project);
  return (
    <article className="border-t border-[#0B0C0D]/15 py-12 sm:py-16 lg:py-20">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-baseline sm:justify-between"><h2 className="text-4xl tracking-[-0.04em] text-[#0B0C0D] sm:text-6xl">{project.name}</h2><p className="font-mono text-xs text-[#0B0C0D]/60">{project.role}</p></div>
      {image && <div className="relative mt-8 aspect-[16/8] w-full overflow-hidden bg-[#0B0C0D] sm:mt-10"><Image src={image} alt={`${project.name} project screenshot`} fill preload={project.id === "luna"} loading={project.id === "luna" ? "eager" : "lazy"} sizes="(max-width: 1024px) 100vw, 1200px" className={`object-cover ${cropPromo ? "object-bottom" : "object-top"}`} /></div>}
      <div className="mt-8"><ProjectDetails project={project} /><div className="mt-6"><ProjectLinks project={project} /></div></div>
    </article>
  );
}

function MediumProject({ project }: { project: ProjectItem }) {
  const image = projectImage(project);
  return (
    <article className="border-t border-[#0B0C0D]/15 py-12 sm:py-16">
      <div className="grid gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:items-start lg:gap-14">
        {image && <div className="relative aspect-[16/8] w-full overflow-hidden bg-[#0B0C0D]"><Image src={image} alt={`${project.name} project screenshot`} fill loading="lazy" sizes="(max-width: 1024px) 100vw, 65vw" className="object-cover object-top" /></div>}
        <div><h2 className="text-4xl tracking-[-0.04em] text-[#0B0C0D] sm:text-5xl">{project.name}</h2><p className="mt-2 font-mono text-xs text-[#0B0C0D]/60">{project.role}</p><div className="mt-8"><ProjectDetails project={project} /></div><div className="mt-6"><ProjectLinks project={project} /></div></div>
      </div>
    </article>
  );
}

function OtherWork({ projects }: { projects: ProjectItem[] }) {
  return (
    <section aria-labelledby="other-work-heading" className="border-t border-[#0B0C0D]/15 py-12 sm:py-16">
      <h2 id="other-work-heading" className="text-3xl tracking-[-0.035em] text-[#0B0C0D] sm:text-4xl">Other work</h2>
      <div className="mt-8 divide-y divide-[#0B0C0D]/15 border-y border-[#0B0C0D]/15">
        {projects.map((project) => {
          const image = projectImage(project);
          return <article key={project.id} className="grid gap-5 py-6 md:grid-cols-[minmax(10rem,0.7fr)_minmax(0,1.5fr)_minmax(12rem,0.8fr)] md:items-start md:gap-8">
            {image ? <div className="relative aspect-[16/8] w-full overflow-hidden bg-[#0B0C0D] md:row-span-2"><Image src={image} alt={`${project.name} project screenshot`} fill loading="lazy" sizes="(max-width: 768px) 100vw, 20vw" className="object-cover object-top" /></div> : <div className="font-mono text-xs uppercase tracking-[0.1em] text-[var(--accent)]">Repository</div>}
            <div><h3 className="text-2xl tracking-[-0.03em] text-[#0B0C0D]">{project.name}</h3><p className="mt-2 text-sm leading-relaxed text-[#0B0C0D]/70">{project.description}</p></div>
            <div className="md:text-right"><p className="font-mono text-xs leading-relaxed text-[#0B0C0D]/60">{project.stack.join(" · ")}</p><div className="mt-4 md:flex md:justify-end"><ProjectLinks project={project} /></div></div>
          </article>;
        })}
      </div>
    </section>
  );
}

export function ProjectsArchiveClient({ config }: { config?: SiteConfig }) {
  const projects = config?.projects ?? portfolioData.projects;
  const luna = projects.find((project) => project.id === "luna");
  const chocoDelight = projects.find((project) => project.id === "choco-delight");
  const rockGate = projects.find((project) => project.id === "rock-gate");
  const otherProjects = projects.filter((project) => project.id === "nexus" || project.id === "dida");
  const email = config?.email ?? portfolioData.email;

  return <>
    <section aria-labelledby="projects-heading" className="border-b border-[#0B0C0D]/15 bg-[#F3F3EF] py-20 sm:py-28 lg:py-36"><div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12"><h1 id="projects-heading" className="text-5xl tracking-[-0.05em] text-[#0B0C0D] sm:text-7xl">Projects</h1><p className="mt-5 max-w-xl text-lg leading-relaxed text-[#0B0C0D]/70">Selected work across web apps, APIs, and mobile products.</p></div></section>
    <section aria-label="Project archive" className="bg-[#F3F3EF]"><div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">{luna && <FeaturedProject project={luna} cropPromo />}{chocoDelight && <FeaturedProject project={chocoDelight} />}{rockGate && <MediumProject project={rockGate} />}<OtherWork projects={otherProjects} /></div></section>
    <section className="border-t border-[#0B0C0D]/15 bg-[#F3F3EF] py-12 sm:py-16"><div className="mx-auto max-w-7xl px-5 text-sm text-[#0B0C0D]/70 sm:px-8 lg:px-12">Have a project or role in mind? {email ? <a href={`mailto:${email}`} className="text-[var(--accent)] underline decoration-[var(--accent)]/40 underline-offset-4 hover:text-[#0B0C0D]">Email me</a> : <Link href="/#contact" className="text-[var(--accent)] underline decoration-[var(--accent)]/40 underline-offset-4 hover:text-[#0B0C0D]">Get in touch</Link>}.</div></section>
  </>;
}
