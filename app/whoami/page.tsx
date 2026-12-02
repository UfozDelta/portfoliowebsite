import type { Metadata } from "next";
import Link from "next/link";
import { EditLink } from "@/components/EditLink";
import { FactList, LineList } from "@/components/Entries";
import { link, LinkRow, NameHeader, Page, Prose } from "@/components/kit";
import { getProfile, getSections } from "@/lib/data";

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getProfile();
  return {
    title: "Who am I",
    description: `Who ${profile.name} is, what they study, and what they build.`,
    alternates: { canonical: "/whoami" },
  };
}

export default async function WhoAmI() {
  const [profile, sections] = await Promise.all([getProfile(), getSections()]);
  const facts = sections.find((s) => s.layout === "facts");
  // The "now" section, shared with the home page, so it is written in one place.
  const now = sections.find((s) => s.key === "now" && s.items.length > 0);
  const projects = sections.find((s) => s.layout === "projects" && s.items.length > 0);
  const posts = sections.find((s) => s.layout === "posts" && s.items.length > 0);
  const links = profile.links.filter((l) => !l.href.startsWith("mailto:"));

  return (
    <Page>
      <p className="mb-4 font-pixel text-sm text-muted-foreground">
        <span className="text-primary" aria-hidden="true">$ </span>whoami
      </p>
      <NameHeader name={profile.name} tagline={profile.tagline} />

      {facts && facts.items.length > 0 && (
        <div className="mt-10">
          <FactList items={facts.items} />
        </div>
      )}

      <Prose text={profile.story} className="mt-10 text-lg leading-relaxed" />
      {now && (
        <section className="mt-10" aria-labelledby="now-h">
          <h2 id="now-h" className="mb-3 font-pixel text-sm text-muted-foreground">
            ~/{now.title}
          </h2>
          <LineList items={now.items} />
        </section>
      )}

      <section className="mt-16 border-t border-border pt-6" aria-labelledby="next-h">
        <h2 id="next-h" className="mb-3 font-pixel text-sm text-muted-foreground">
          next
        </h2>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          {projects && (
            <li>
              <Link href={`/#${projects.key}`} className={link}>
                See the {projects.title}
              </Link>
            </li>
          )}
          {posts && (
            <li>
              <Link href="/blog" className={link}>
                Read the {posts.title}
              </Link>
            </li>
          )}
          {profile.email && (
            <li>
              <a href={`mailto:${profile.email}`} className={link}>
                Email me
              </a>
            </li>
          )}
        </ul>
        <LinkRow links={links} className="mt-2" />
      </section>
      <EditLink href={facts ? `/admin#${facts.key}` : "/admin"} label="edit whoami" />
    </Page>
  );
}
