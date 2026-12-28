import Link from "next/link";
import { portfolioData } from "@/data/portfolio";
import { SiteConfig } from "@/lib/site-types";
import { StackedProjects } from "@/components/sections/StackedProjects";

export function SelectedWorkSection({ config }: { config?: SiteConfig }) {
  const projects = config?.projects ?? portfolioData.projects;
  if (projects.length === 0) return null;

  return (
    <section id="work" aria-labelledby="work-heading" className="bg-[#F3F3EF] py-16 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="mb-10 flex flex-col gap-5 sm:mb-14 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="work-heading" className="section-title max-w-xl">Selected work</h2>
          </div>
          <Link href="/projects" className="text-sm text-[#0B0C0D] underline decoration-[#0B0C0D]/35 underline-offset-4 hover:text-[var(--accent)]">View all projects</Link>
        </div>
        <StackedProjects projects={projects} />
      </div>
    </section>
  );
}
