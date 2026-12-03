import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EditLink } from "@/components/EditLink";
import { Building } from "@/components/Entries";
import { BackLink, link, Page, PrevNext, Prose } from "@/components/kit";
import { getProjects } from "@/lib/data";
import { str, type Item } from "@/lib/schema";

type Params = Promise<{ slug: string }>;

const neighbor = (p?: Item) => (p ? { href: `/work/${p.id}`, title: str(p.title) } : undefined);

export async function generateStaticParams() {
  return (await getProjects()).map((p) => ({ slug: p.id }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const project = (await getProjects()).find((p) => p.id === slug);
  if (!project) return {};
  return {
    title: str(project.title),
    description: str(project.description),
    alternates: { canonical: `/work/${project.id}` },
  };
}

export default async function ProjectPage({ params }: { params: Params }) {
  const { slug } = await params;
  const projects = await getProjects();
  const i = projects.findIndex((p) => p.id === slug);
  if (i < 0) notFound();

  const project = projects[i];
  const tech = Array.isArray(project.tech) ? project.tech : [];
  const github = str(project.github);
  const demo = str(project.demo);
  const body = str(project.body);

  return (
    <Page>
      <BackLink href={`/#${project.section}`}>back to projects</BackLink>

      <h1 className="mt-8 text-3xl font-semibold tracking-tight sm:text-4xl">{str(project.title)}</h1>
      {(project.period || project.status) && (
        <p className="mt-2 flex flex-wrap items-baseline gap-x-3 text-sm text-muted-foreground">
          {project.period && <span className="tabular-nums">{str(project.period)}</span>}
          {project.status === "building" ? <Building /> : project.status && <span>{str(project.status)}</span>}
        </p>
      )}
      <p className="mt-4 max-w-prose text-lg leading-relaxed text-muted-foreground">{str(project.description)}</p>

      {tech.length > 0 && (
        // Same `ls`-style line as the project lists.
        <p className="mt-6 font-mono text-sm text-muted-foreground [word-spacing:0.6em]">
          {tech.map((t) => t.toLowerCase().replace(/\s+/g, "-")).join(" ")}
        </p>
      )}

      {(github || demo) && (
        <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
          {github && (
            <a href={github} target="_blank" rel="noopener noreferrer" className={link}>
              View source on GitHub
            </a>
          )}
          {demo && (
            <a href={demo} target="_blank" rel="noopener noreferrer" className={link}>
              Open the live demo
            </a>
          )}
        </p>
      )}

      <section className="mt-16 border-t border-border pt-6">
        <h2 className="font-pixel text-sm text-muted-foreground">write-up</h2>
        {body ? (
          <Prose text={body} keepLines className="mt-4 leading-relaxed" />
        ) : (
          <p className="mt-3 text-muted-foreground">The write-up for {str(project.title)} isn&apos;t published yet.</p>
        )}
      </section>

      <PrevNext label={["previous", "next"]} prev={neighbor(projects[i - 1])} next={neighbor(projects[i + 1])} />
      <EditLink href={`/admin/c/${project.section}/${project.id}`} label="edit project" />
    </Page>
  );
}
