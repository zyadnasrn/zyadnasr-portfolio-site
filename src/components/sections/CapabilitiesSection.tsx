import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { portfolioData } from "@/data/portfolio";

export function CapabilitiesSection() {
  return (
    <section id="capabilities" aria-labelledby="capabilities-heading" className="border-b border-[#0B0C0D]/15 bg-[#F3F3EF] py-16 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.12em] text-[#B8431F]">Capabilities</p>
          <h2 id="capabilities-heading" className="mt-3 text-3xl leading-tight tracking-[-0.035em] text-[#0B0C0D] sm:text-5xl">What I work on.</h2>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#0B0C0D]/70">A plain list of the engineering work represented by the projects on this site.</p>
        </div>

        <ul className="mt-12 divide-y divide-[#0B0C0D]/15 border-y border-[#0B0C0D]/15">
          {portfolioData.capabilities.map((capability) => {
            const relatedProjects = portfolioData.projects.filter((project) => capability.relatedProjectIds.includes(project.id));
            return (
              <li key={capability.id} className="grid gap-4 py-6 sm:grid-cols-[minmax(12rem,0.8fr)_minmax(0,1.5fr)_minmax(12rem,0.8fr)] sm:items-start sm:gap-8">
                <h3 className="text-lg text-[#0B0C0D]">{capability.title}</h3>
                <p className="max-w-xl text-sm leading-relaxed text-[#0B0C0D]/70">{capability.summary}</p>
                <div className="flex flex-wrap gap-x-4 gap-y-2 sm:justify-end">
                  {relatedProjects.map((project) => (
                    <a key={project.id} href="#work" className="inline-flex items-center gap-1 text-sm text-[#B8431F] underline decoration-[#B8431F]/40 underline-offset-4 hover:text-[#0B0C0D]">
                      {project.name} <ArrowUpRight size={13} />
                    </a>
                  ))}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
