import type { MetadataRoute } from "next";
import { getFirst, getProjects } from "@/lib/data";
import { str } from "@/lib/schema";
import { SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, posts] = await Promise.all([getProjects(), getFirst("posts")]);
  return [
    { url: SITE_URL, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/whoami`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/work`, changeFrequency: "monthly", priority: 0.8 },
    ...(posts ? [{ url: `${SITE_URL}/blog`, changeFrequency: "weekly" as const, priority: 0.7 }] : []),
    ...projects.map((p) => ({
      url: `${SITE_URL}/work/${p.id}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...(posts?.items ?? []).map((p) => ({
      url: `${SITE_URL}/blog/${p.id}`,
      lastModified: str(p.date),
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ];
}
