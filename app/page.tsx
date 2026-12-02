import Link from "next/link";
import { CopyEmail } from "@/components/CopyEmail";
import { EditLink } from "@/components/EditLink";
import { heading, link, LinkRow, NameHeader, Now, Page, Prose } from "@/components/kit";
import { SectionBlock } from "@/components/SectionBlock";
import { getProfile, getSections } from "@/lib/data";
import { str } from "@/lib/schema";

export default async function Home() {
  const [profile, sections] = await Promise.all([getProfile(), getSections()]);
  // One line of the first three whoami facts, so the key details show without a click.
  const facts = sections.find((s) => s.layout === "facts")?.items ?? [];
  const summary = facts.slice(0, 3).map((f) => str(f.value).toLowerCase());
  // Sections show in the order they are stored. Empty ones are skipped.
  const shown = sections.filter((s) => s.home && s.items.length > 0);
  const links = profile.links.filter((l) => !l.href.startsWith("mailto:"));

  return (
    <Page>
      <section aria-labelledby="top">
        <NameHeader id="top" name={profile.name} tagline={profile.tagline} />
        {summary.length > 0 && (
          <p className="mt-1 font-pixel text-xs leading-relaxed text-muted-foreground">{summary.join(" / ")}</p>
        )}
        <Prose text={profile.bio} className="mt-8 text-lg leading-relaxed" />
        <p className="mt-4">
          <Link href="/whoami" className={link}>
            More about me
          </Link>
        </p>
        <Now text={profile.now} className="mt-6" />
      </section>

      {shown.map((s) => (
        <SectionBlock key={s.key} section={s} />
      ))}

      <section id="contact" className="mt-20 scroll-mt-20" aria-labelledby="contact-h">
        <h2 id="contact-h" className={heading}>
          ~/contact
        </h2>
        {profile.availability && <p className="max-w-prose text-lg leading-relaxed">{profile.availability}</p>}
        {profile.email && (
          <p className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <a href={`mailto:${profile.email}`} className={link}>
              {profile.email}
            </a>
            <CopyEmail email={profile.email} />
          </p>
        )}
        <LinkRow links={links} className="mt-6" />
      </section>

      <footer className="mt-24 flex items-baseline justify-between gap-4 border-t border-border pt-6 font-pixel text-xs text-muted-foreground">
        <span>&copy; {new Date().getFullYear()} {profile.name.toLowerCase()}. have a nice day.</span>
        <a href="#top" className="transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          back to top
        </a>
      </footer>
      <EditLink href="/admin" label="edit site" />
    </Page>
  );
}
