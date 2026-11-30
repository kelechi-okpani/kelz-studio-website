import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { tutorials } from "@/content/tutorials";
import { getReleases } from "@/lib/releases/github";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (site.url || "https://kelzstudio.com").replace(/\/$/, "");
  const now = new Date();
  const d = await getReleases();

  const staticRoutes: Array<{
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
  }> = [
    { path: "/", changeFrequency: "weekly", priority: 1 },
    { path: "/features", changeFrequency: "monthly", priority: 0.8 },
    { path: "/download", changeFrequency: "weekly", priority: 0.9 },
    { path: "/releases", changeFrequency: "weekly", priority: 0.9 },
    { path: "/media", changeFrequency: "daily", priority: 0.9 },
    { path: "/media/backgrounds", changeFrequency: "daily", priority: 0.9 },
    { path: "/media/bible", changeFrequency: "weekly", priority: 0.9 },
    { path: "/how-it-works", changeFrequency: "monthly", priority: 0.7 },
    { path: "/support", changeFrequency: "monthly", priority: 0.6 },
    { path: "/privacy-policy", changeFrequency: "yearly", priority: 0.4 },
    { path: "/terms", changeFrequency: "yearly", priority: 0.4 },
  ];

  const tutorialRoutes = tutorials.map((t) => ({
    url: `${baseUrl}/how-it-works/${encodeURIComponent(t.slug)}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const releaseRoutes = d.ok
    ? d.releases.map((r) => ({
        url: `${baseUrl}/releases/${encodeURIComponent(r.tag)}`,
        lastModified: r.publishedAt ? new Date(r.publishedAt) : now,
        changeFrequency: "monthly" as const,
        priority: 0.6,
      }))
    : [];

  const seen = new Set<string>();
  const entries: MetadataRoute.Sitemap = [];

  for (const route of staticRoutes) {
    const url = `${baseUrl}${route.path}`;
    if (!seen.has(url)) {
      seen.add(url);
      entries.push({
        url,
        lastModified: now,
        changeFrequency: route.changeFrequency,
        priority: route.priority,
      });
    }
  }

  for (const item of [...tutorialRoutes, ...releaseRoutes]) {
    if (!seen.has(item.url)) {
      seen.add(item.url);
      entries.push(item);
    }
  }

  return entries;
}