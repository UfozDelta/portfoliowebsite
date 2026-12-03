import type { Metadata } from "next";
import { ProjectList } from "@/components/Entries";
import { BackLink, heading, Page } from "@/components/kit";
import { getSections } from "@/lib/data";

export const metadata: Metadata = {
  title: "Projects",
  description: "Everything I have built, newest first.",
  alternates: { canonical: "/work" },
};

/** Every projects-layout section (projects, tools...) in full, in page order. */
export default async function WorkPage() {
  const sections = (await getSections()).filter((s) => s.layout === "projects" && s.items.length > 0);
  const items = sections.flatMap((s) => s.items);
  const building = items.filter((i) => i.status === "building").length;

  return (
    <Page>
      <BackLink href="/">home</BackLink>

      <h1 className="mt-8 text-3xl font-semibold tracking-tight sm:text-4xl">Projects</h1>
      <p className="mt-3 font-mono text-sm text-muted-foreground">
        <span className="text-primary">$</span> ls ~/work
        <br />
        {items.length} {items.length === 1 ? "entry" : "entries"}
        {building > 0 && `, ${building} still building`}
      </p>

      {sections.map((s) => (
        <section key={s.key} id={s.key} className="mt-14 scroll-mt-20" aria-labelledby={`${s.key}-h`}>
          <h2 id={`${s.key}-h`} className={heading}>
            ~/{s.title}
          </h2>
          <ProjectList items={s.items} />
        </section>
      ))}
    </Page>
  );
}
