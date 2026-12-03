import { getProfile, getProject } from "@/lib/data";
import { ogImage } from "@/lib/og";
import { str } from "@/lib/schema";

export const alt = "Project";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function ProjectOpengraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [project, profile] = await Promise.all([getProject(slug), getProfile()]);

  return ogImage({
    path: `~/work/${slug}`,
    title: project ? str(project.title) || "Project" : "Project",
    subtitle: project ? str(project.description) : undefined,
    name: profile.name,
  });
}
