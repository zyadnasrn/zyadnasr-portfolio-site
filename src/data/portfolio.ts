export interface ProjectItem {
  id: string;
  name: string;
  category: string;
  description: string;
  role: string;
  stack: string[];
  outcome: string;
  liveUrl: string | null;
  sourceUrl: string | null;
  image?: string | null;
  visualType: "architecture" | "topology" | "editorial" | "motion" | "grid";
}

export interface CapabilityItem {
  id: string;
  title: string;
  summary: string;
  details: string;
  technologies: string[];
  artifactLabel: string;
  artifactTitle: string;
  artifactLines: string[];
  relatedProjectIds: string[];
}

export interface SocialLink {
  label: string;
  href: string;
  handle: string;
}

export interface FreelanceExperienceItem {
  id: string;
  title: string;
  platform: string;
  period: string;
  description: string;
  technologies: string[];
}

export interface PortfolioData {
  name: string;
  monogram: string;
  role: string;
  location: string;
  shortBio: string;
  heroEyebrow: string;
  heroHeadline: string;
  heroSupporting: string;
  email: string | null;
  resumeUrl: string | null;
  portraitUrl: string | null;
  availability: {
    isAvailable: boolean;
    label: string;
  };
  socials: SocialLink[];
  skills: string[];
  projects: ProjectItem[];
  capabilities: CapabilityItem[];
  philosophy: {
    eyebrow: string;
    heading: string;
    principles: {
      title: string;
      description: string;
    }[];
  };
  process: {
    step: string;
    description: string;
    detail: string;
  }[];
}

/**
 * Editable portfolio configuration for ZYAD NASR.
 * All entries below are derived from verified repository metadata at
 * https://github.com/zyadnasr. Optional fields (email, resumeUrl, portraitUrl)
 * are intentionally null until you add your own assets or contact address.
 */
export const portfolioData: PortfolioData = {
  name: "ZYAD NASR",
  monogram: "ZYAD",
  role: "Full-Stack Developer & Software Engineer",
  location: "Egypt",
  shortBio:
    "I engineer full-stack web and cross-platform software with TypeScript, React, Next.js, and Node.js—focusing on clean system boundaries, predictable data flow, and interfaces that feel fast and deliberate.",
  heroEyebrow: "FULL-STACK DEVELOPER / SOFTWARE ENGINEER",
  heroHeadline: "I'm Zyad Nasr, a software engineer. I build web apps, APIs and mobile apps.",
  heroSupporting: "",
  // Add your direct contact email when ready (e.g. "hello@zyadnasr.dev").
  email: null,
  // Add a path to a real PDF in /public (e.g. "/zyad-nasr-resume.pdf") to enable the download button.
  resumeUrl: null,
  // Add a portrait image path in /public (e.g. "/images/zyad.jpg") to replace the abstract profile visual.
  portraitUrl: null,
  availability: {
    isAvailable: true,
    label: "Available for freelance & engineering roles",
  },
  socials: [
    {
      label: "GitHub",
      href: "https://github.com/zyadnasr",
      handle: "@zyadnasr",
    },
  ],
  skills: [
    "TypeScript",
    "React",
    "Next.js",
    "Node.js",
    "Express",
    "Tailwind CSS",
    "Prisma",
    "Supabase",
    "GSAP",
    "Motion",
    "Flutter / Dart",
    "Zod",
  ],
  projects: [
    {
      id: "luna",
      name: "Luna",
      category: "Full-Stack Web Platform",
      description:
        "Full-stack Next.js and Supabase application featuring server-side authentication, centralized role-based access control, and multi-format document export.",
      role: "Full-Stack Engineer",
      stack: [
        "Next.js 16",
        "React 19",
        "TypeScript",
        "Supabase",
        "Tailwind CSS v4",
        "PDFKit / DOCX / XLSX",
      ],
      outcome:
        "Deployed production web app with server-verified RBAC permissions, automated test coverage, and structured document generation.",
      liveUrl: "https://luna-hazel-ten.vercel.app",
      sourceUrl: "https://github.com/zyadnasr/Luna",
      image: "/images/projects/luna.webp",
      visualType: "architecture",
    },
    {
      id: "choco-delight",
      name: "Choco-Delight",
      category: "Multi-Platform Commerce",
      description:
        "End-to-end commerce system spanning a TypeScript Express API with Prisma ORM, a React web storefront, and a Flutter mobile client.",
      role: "Full-Stack & Mobile Engineer",
      stack: [
        "TypeScript",
        "Express",
        "Prisma",
        "JWT",
        "Zod",
        "React",
        "Flutter / Dart",
      ],
      outcome:
        "Unified REST backend serving both web and mobile clients with Zod request validation and automated server tests.",
      liveUrl: "https://choco-delight-web.vercel.app",
      sourceUrl: "https://github.com/zyadnasr/Choco-Delight",
      image: "/images/projects/choco-delight.webp",
      visualType: "topology",
    },
    {
      id: "rock-gate",
      name: "Rock Gate",
      category: "Static-Exported Web Platform",
      description:
        "Public-facing Next.js platform engineered for static export with case-study detail routes, SEO metadata, and Radix UI primitives.",
      role: "Frontend Engineer",
      stack: [
        "Next.js 14",
        "TypeScript",
        "Tailwind CSS",
        "Framer Motion",
        "Radix UI",
      ],
      outcome:
        "Zero-backend static build structured for fast edge delivery, accessible primitives, and clean Open Graph metadata.",
      liveUrl: "https://zyadnasr.github.io/RockGate-preview/",
      sourceUrl: "https://github.com/zyadnasr/RockGate-preview",
      image: "/images/projects/rock-gate.webp",
      visualType: "editorial",
    },
    {
      id: "nexus",
      name: "NEXUS",
      category: "Interactive Motion Experience",
      description:
        "Motion-driven React and TypeScript web experience combining GSAP timelines, Lenis smooth scrolling, SplitType typography, and Gemini AI integration.",
      role: "Frontend & Motion Engineer",
      stack: [
        "React 19",
        "TypeScript",
        "Vite",
        "Tailwind CSS v4",
        "GSAP",
        "Lenis",
        "@google/genai",
      ],
      outcome:
        "Choreographed scroll-driven interface pairing kinetic typography with AI-assisted interactive flows.",
      liveUrl: "https://zyadnasr.github.io/NEXUS/",
      sourceUrl: "https://github.com/zyadnasr/NEXUS",
      image: "/images/projects/nexus.webp",
      visualType: "motion",
    },
    {
      id: "dida",
      name: "DIDA",
      category: "Sportswear Commerce App",
      description:
        "Full-stack sportswear web application pairing a React 19 and Motion storefront with an Express server and Gemini AI integration.",
      role: "Full-Stack Developer",
      stack: [
        "React 19",
        "TypeScript",
        "Express",
        "React Router",
        "Tailwind CSS v4",
        "Motion",
      ],
      outcome:
        "Responsive product storefront backed by a custom Express server and modular client routing.",
      liveUrl: "https://zyadnasr.github.io/DIDA/",
      sourceUrl: "https://github.com/zyadnasr/DIDA",
      image: "/images/projects/dida.webp",
      visualType: "grid",
    },
  ],
  capabilities: [
    {
      id: "frontend",
      title: "Frontend Engineering",
      summary: "Type-safe, component-driven interfaces built for clarity and speed.",
      details:
        "Structuring React and Next.js applications with strict TypeScript boundaries, predictable state, and zero-jank client hydration.",
      technologies: ["React 19", "Next.js", "TypeScript", "Tailwind CSS v4", "Radix UI"],
      artifactLabel: "COMPONENT ARCHITECTURE",
      artifactTitle: "Server-First Composition",
      artifactLines: [
        "app/page.tsx          -> Server Component (static shell + data)",
        "components/motion/*   -> 'use client' isolated interaction leaves",
        "data/portfolio.ts     -> Single typed source of truth",
        "ui/primitives         -> Accessible keyboard-first controls",
      ],
      relatedProjectIds: ["luna", "rock-gate", "nexus"],
    },
    {
      id: "backend",
      title: "Backend Engineering",
      summary: "Resilient server logic, auth guards, and validated request pipelines.",
      details:
        "Designing Express and Next.js server layers where authentication, role permissions, and input validation happen strictly on the server.",
      technologies: ["Node.js", "Express", "Next.js Server", "JWT", "Zod"],
      artifactLabel: "REQUEST PIPELINE",
      artifactTitle: "Server Auth & Validation",
      artifactLines: [
        "1. Parse & validate payload via Zod schema",
        "2. Verify session via server auth helper (never client claims)",
        "3. Enforce centralized RBAC permission tuple",
        "4. Execute transactional write & return typed response",
      ],
      relatedProjectIds: ["luna", "choco-delight", "dida"],
    },
    {
      id: "apis",
      title: "APIs and Integrations",
      summary: "Clean contracts between web clients, mobile apps, and external services.",
      details:
        "Building RESTful endpoints and integrating third-party SDKs—from Supabase SSR and Gemini AI to document generation engines.",
      technologies: ["REST APIs", "Supabase SSR", "@google/genai", "PDFKit", "DOCX / XLSX"],
      artifactLabel: "INTERFACE CONTRACT",
      artifactTitle: "Multi-Client API Surface",
      artifactLines: [
        "POST /api/contact     -> Validated JSON + structured status codes",
        "Web Storefront        -> Typed fetch client + optimistic UI",
        "Flutter Mobile        -> Shared auth & catalog endpoints",
        "Export Pipeline       -> PDF / DOCX / XLSX stream generation",
      ],
      relatedProjectIds: ["choco-delight", "luna", "nexus"],
    },
    {
      id: "databases",
      title: "Databases and Data Modeling",
      summary: "Relational schemas and migrations built for data integrity.",
      details:
        "Modeling entities, relations, and role mappings with Prisma and Supabase Postgres so queries stay predictable as features grow.",
      technologies: ["Prisma ORM", "Supabase", "PostgreSQL", "Schema Migrations"],
      artifactLabel: "DATA MODEL",
      artifactTitle: "Relational Integrity",
      artifactLines: [
        "prisma/schema.prisma  -> Typed models & foreign-key constraints",
        "supabase/migrations   -> Versioned SQL & RLS policies",
        "role_permissions      -> Normalized RBAC lookup tables",
        "prisma/seed.ts        -> Deterministic local & staging seeds",
      ],
      relatedProjectIds: ["choco-delight", "luna"],
    },
    {
      id: "architecture",
      title: "Software Architecture",
      summary: "Clear separation of concerns across monorepos and multi-client apps.",
      details:
        "Organizing repositories so backend services, web frontends, and mobile clients evolve independently without tangled dependencies.",
      technologies: ["Modular Monorepos", "RBAC", "Static Export", "TypeScript"],
      artifactLabel: "SYSTEM BOUNDARIES",
      artifactTitle: "Choco-Delight Workspace",
      artifactLines: [
        "/Backend              -> Express + Prisma + JWT + Zod",
        "/Web                  -> React + Vite storefront",
        "/MobileFlutter        -> Dart / Flutter client",
        "/Shared Assets        -> Unified media & brand tokens",
      ],
      relatedProjectIds: ["choco-delight", "luna", "rock-gate"],
    },
    {
      id: "performance",
      title: "Performance and Accessibility",
      summary: "WCAG AA contrast, reduced-motion support, and lean client bundles.",
      details:
        "Prioritizing semantic HTML, keyboard navigation, GPU-composited transforms, and `prefers-reduced-motion` fallbacks on every screen.",
      technologies: ["Semantic HTML", "WCAG AA", "Core Web Vitals", "GSAP / Motion"],
      artifactLabel: "RUNTIME BUDGET",
      artifactTitle: "Motion & A11y Guardrails",
      artifactLines: [
        "Animations            -> transform & opacity only (zero layout shift)",
        "Reduced Motion        -> Instant state fallback via matchMedia",
        "Navigation            -> Visible focus rings & skip-to-content",
        "Fonts                 -> next/font self-hosted with swap",
      ],
      relatedProjectIds: ["rock-gate", "nexus", "luna"],
    },
    {
      id: "devops",
      title: "DevOps and Deployment",
      summary: "Automated builds, type checks, and zero-downtime edge deployments.",
      details:
        "Configuring build pipelines, static exports, environment isolation, and automated test scripts for Vercel and GitHub Pages.",
      technologies: ["Vercel", "GitHub Pages", "ESLint", "TypeScript", "Node Test Runner"],
      artifactLabel: "SHIP PIPELINE",
      artifactTitle: "Verification Gates",
      artifactLines: [
        "tsc --noEmit          -> Strict type verification",
        "npm run lint          -> ESLint & formatting checks",
        "node --test           -> Automated unit & API assertions",
        "next build            -> Production bundle & static export",
      ],
      relatedProjectIds: ["luna", "choco-delight", "rock-gate"],
    },
    {
      id: "product-ui",
      title: "Product-focused UI Development",
      summary: "Editorial typography, intentional motion, and bespoke interaction design.",
      details:
        "Translating product goals into interfaces with clear visual hierarchy, responsive rhythm, and tactile feedback that respects user attention.",
      technologies: ["GSAP ScrollTrigger", "Motion", "Lenis", "Tailwind CSS"],
      artifactLabel: "INTERACTION CRAFT",
      artifactTitle: "Choreographed Hierarchy",
      artifactLines: [
        "Hero                  -> Asymmetric split-screen, 2-line headline",
        "Scroll Storytelling   -> Pinned & scrubbed section transitions",
        "Micro-interactions    -> Magnetic CTAs & spring state feedback",
        "Responsive            -> Purpose-built mobile & tablet layouts",
      ],
      relatedProjectIds: ["nexus", "rock-gate", "dida"],
    },
  ],
  philosophy: {
    eyebrow: "ENGINEERING PHILOSOPHY",
    heading: "Software should feel effortless to use and straightforward to maintain.",
    principles: [
      {
        title: "Thoughtful architecture",
        description:
          "Clear module boundaries, server-enforced permissions, and typed contracts prevent complexity from leaking into the UI.",
      },
      {
        title: "Maintainable code",
        description:
          "Small, single-purpose components and explicit data flows make it easy for any engineer on the team to read, test, and extend.",
      },
      {
        title: "Performance & accessibility",
        description:
          "Semantic markup, keyboard focusability, WCAG AA contrast, and GPU-composited motion are baseline requirements—not afterthoughts.",
      },
      {
        title: "Pragmatic product focus",
        description:
          "Every technical choice—from static exports to relational schemas—serves the real constraints of the product and the people using it.",
      },
    ],
  },
  process: [
    {
      step: "Understand",
      description: "Clarify product goals, user flows, and technical constraints before writing code.",
      detail: "01 / Discovery & Scope",
    },
    {
      step: "Design the system",
      description: "Define data models, API contracts, auth boundaries, and visual hierarchy.",
      detail: "02 / Architecture & Tokens",
    },
    {
      step: "Build",
      description: "Implement typed backend services and responsive, accessible frontend components.",
      detail: "03 / Full-Stack Execution",
    },
    {
      step: "Refine",
      description: "Audit motion timing, edge cases, keyboard navigation, and Core Web Vitals.",
      detail: "04 / Craft & Verification",
    },
    {
      step: "Ship and improve",
      description: "Deploy cleanly with automated checks and iterate based on real usage.",
      detail: "05 / Release & Iterate",
    },
  ],
};

export const freelanceExperience: FreelanceExperienceItem[] = [
  {
    id: "upwork-full-stack",
    title: "Full-Stack Developer",
    platform: "Freelance · Upwork",
    period: "1 year",
    description:
      "Delivered full-stack web applications for freelance clients, taking features from requirements through implementation, integration, and handoff.",
    technologies: ["TypeScript", "React", "Next.js", "Node.js", "REST APIs"],
  },
  {
    id: "freelancer-frontend",
    title: "Frontend Developer",
    platform: "Freelance · Freelancer",
    period: "Project-based",
    description:
      "Built responsive frontend interfaces from client requirements, focusing on clear UI structure, reusable components, and reliable responsive behavior.",
    technologies: ["React", "JavaScript", "Tailwind CSS", "Responsive UI"],
  },
  {
    id: "odoo-erp",
    title: "Odoo ERP Developer",
    platform: "Freelance · Client referral via Facebook",
    period: "One-time project",
    description:
      "Worked on an Odoo ERP project, adapting business workflows and frontend-facing views to the client’s operational needs.",
    technologies: ["Odoo", "Python", "ERP Workflows", "XML Views"],
  },
];
