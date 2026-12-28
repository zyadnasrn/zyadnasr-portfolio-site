import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { notFound } from "next/navigation";
import { getSiteConfig } from "@/lib/db";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { portfolioData } from "@/data/portfolio";
import { AnalyticsTracker } from "@/components/analytics/AnalyticsTracker";

export const dynamic = "force-dynamic";

type ProjectDetailPageProps = {
  params: Promise<{ id: string }>;
};

async function getProject(id: string) {
  const config = await getSiteConfig(false);
  return { config, project: config.projects.find((item) => item.id === id) };
}

export async function generateMetadata({ params }: ProjectDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const { project } = await getProject(id);
  if (!project) return { title: `Project — ${portfolioData.name}` };

  return {
    title: `${project.name} — ${portfolioData.name}`,
    description: project.description,
    alternates: { canonical: `/projects/${project.id}` },
    openGraph: {
      title: `${project.name} — ${portfolioData.name}`,
      description: project.description,
      url: `/projects/${project.id}`,
      images: project.image ? [{ url: project.image, alt: `${project.name} project screenshot` }] : undefined,
      type: "article",
    },
  };
}

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { id } = await params;
  const { config, project } = await getProject(id);
  if (!project) notFound();
  const projectIndex = config.projects.findIndex((item) => item.id === project.id);
  const nextProject = config.projects[(projectIndex + 1) % config.projects.length];
  const themeVars = {
    "--accent": config.accentColor,
    "--accent-bright": config.accentColor,
    "--accent-subtle": `color-mix(in srgb, ${config.accentColor} 10%, transparent)`,
  } as CSSProperties;

  return (
    <div style={themeVars} className="flex min-h-screen flex-col bg-[#F3F3EF] text-[#0B0C0D]">
      <Navbar config={config} />
      <main id="main-content" className="flex-1">
        <section className="bg-[#F3F3EF] px-5 pb-20 pt-32 sm:px-8 sm:pb-28 lg:px-12 lg:pt-40">
          <div className="mx-auto max-w-7xl">
            <Link href="/#work" className="inline-flex items-center gap-2 text-sm text-[#0B0C0D]/65 underline decoration-[#0B0C0D]/25 underline-offset-4 transition-colors hover:text-[var(--accent)]">
              <ArrowLeft size={15} /> Back to selected work
            </Link>

            <div className="mt-10 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-start lg:gap-16">
              <div className="relative aspect-[16/10] overflow-hidden rounded-[1.1rem] bg-[#0B0C0D] shadow-[0_8px_24px_rgb(0_0_0_/_0.25)]">
                {project.image ? (
                  <Image
                    src={project.image}
                    alt={`${project.name} project screenshot`}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 65vw"
                    className="object-cover object-top"
                  />
                ) : (
                  <span className="grid h-full place-items-center text-sm text-white/60">Project screenshot needed</span>
                )}
              </div>

              <div>
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--accent)]">{project.category}</p>
                <h1 className="mt-4 text-5xl tracking-[-0.06em] text-[#0B0C0D] sm:text-7xl">{project.name}</h1>
                <p className="mt-5 font-mono text-xs uppercase tracking-[0.1em] text-[#0B0C0D]/55">{project.role}</p>
                <p className="mt-8 text-lg leading-relaxed text-[#0B0C0D]/75">{project.description}</p>

                <div className="mt-10 flex flex-wrap gap-3">
                  {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-[var(--accent)] px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-[color-mix(in_srgb,var(--accent)_72%,black)]">Live site <ArrowUpRight size={15} /></a>}
                  {project.sourceUrl && <a href={project.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 border border-[#0B0C0D]/20 px-4 py-3 text-sm font-medium text-[#0B0C0D] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]">Source <ArrowUpRight size={15} /></a>}
                </div>
              </div>
            </div>

            <div className="mt-16 grid gap-8 border-t border-[#0B0C0D]/15 pt-8 md:grid-cols-[1fr_1fr_0.8fr] md:gap-12">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--accent)]">What I built</p>
                <p className="mt-3 leading-relaxed text-[#0B0C0D]/75">{project.outcome}</p>
              </div>
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--accent)]">Technology</p>
                <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-2 text-sm leading-relaxed text-[#0B0C0D]/70">
                  {project.stack.map((technology) => <li key={technology}>{technology}</li>)}
                </ul>
              </div>
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--accent)]">Project ID</p>
                <p className="mt-3 font-mono text-sm text-[#0B0C0D]/60">{project.id}</p>
              </div>
            </div>

          {nextProject && (
            <nav aria-label="Project navigation" className="mt-16 flex flex-col gap-5 border-t border-[#0B0C0D]/15 pt-7 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--accent)]">Next project</p>
                <p className="mt-2 text-sm text-[#0B0C0D]/60">Continue exploring the selected work</p>
              </div>
              <Link href={`/projects/${nextProject.id}`} className="group inline-flex items-center gap-4 text-3xl tracking-[-0.04em] text-[#0B0C0D] transition-colors hover:text-[var(--accent)] sm:text-4xl">
                {nextProject.name}
                <ArrowRight size={25} className="transition-transform group-hover:translate-x-1" />
              </Link>
            </nav>
          )}
          </div>
        </section>
      </main>
      <Footer config={config} />
      <AnalyticsTracker metaPixelId={config.metaPixelId} />
    </div>
  );
}
