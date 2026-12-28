import type { MetadataRoute } from "next";
import { getSiteConfig } from "@/lib/db";

const siteUrl = "https://zyadnasr-portfolio-site.vercel.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const config = await getSiteConfig(false);
  const now = new Date();
  const projectEntries = config.projects.map((project) => ({
    url: `${siteUrl}/projects/${project.id}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [
    { url: siteUrl, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/projects`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    ...projectEntries,
  ];
}
