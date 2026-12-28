"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { ProjectItem } from "@/data/portfolio";

function ProjectCard({ project, index }: { project: ProjectItem; index: number }) {
  const itemRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const [transitionRange, setTransitionRange] = useState<[number, number] | null>(null);

  useLayoutEffect(() => {
    const item = itemRef.current;
    const nextItem = item?.nextElementSibling;
    if (!(item instanceof HTMLElement) || !(nextItem instanceof HTMLElement)) {
      setTransitionRange(null);
      return;
    }

    const nextCardTop = nextItem.getBoundingClientRect().top + window.scrollY + 16;
    const nextStickyTop = 96 + (index + 1) * 16 + 16;
    setTransitionRange([
      nextCardTop - window.innerHeight,
      Math.max(nextCardTop - nextStickyTop, nextCardTop - window.innerHeight + 1),
    ]);
  }, [index, project.id]);

  const scale = useTransform(scrollY, transitionRange ?? [0, 1], [1, 0.95]);
  const coverOpacity = useTransform(scrollY, transitionRange ?? [0, 1], [0, 0.72]);

  return (
    <article
      ref={itemRef}
      className="project-stack__item"
      style={{ "--stack-top": `${96 + index * 16}px`, "--stack-index": index } as CSSProperties}
    >
      <motion.div className="project-stack__card" style={{ scale: reduceMotion || !transitionRange ? 1 : scale }}>
        <Link href={`/projects/${project.id}`} className="project-stack__card-link" aria-label={`Open ${project.name} project details`}>
          <div className="project-stack__media">
            {project.image ? (
              <Image
                src={project.image}
                alt={`${project.name} project screenshot`}
                fill
                loading={index === 0 ? "eager" : "lazy"}
                sizes="(max-width: 768px) 100vw, 1100px"
                className="object-cover object-top"
              />
            ) : (
              <span>Project screenshot needed</span>
            )}
          </div>
          <span className="sr-only">{project.name} — {project.category}</span>
        </Link>

        <motion.div
          aria-hidden="true"
          className="project-stack__cover"
          style={{ opacity: reduceMotion || !transitionRange ? 0 : coverOpacity }}
        />
      </motion.div>
    </article>
  );
}

export function StackedProjects({ projects }: { projects: ProjectItem[] }) {
  return (
    <div className="project-stack" aria-label="Selected projects">
      {projects.map((project, index) => <ProjectCard key={project.id} project={project} index={index} />)}
    </div>
  );
}
