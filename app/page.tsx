import Link from "next/link";
import { CopyEmail } from "@/components/CopyEmail";
import { EditLink } from "@/components/EditLink";
import { heading, link, LinkRow, NameHeader, Page, paragraphs, stagger } from "@/components/kit";
import { SectionBlock } from "@/components/SectionBlock";
import { getProfile, getSections } from "@/lib/data";

export default async function Home() {
  const [profile, sections] = await Promise.all([getProfile(), getSections()]);
  // Only the first bio paragraph shows here; the rest of the story is on /whoami.
  const intro = paragraphs(profile.bio)[0] ?? "";
  // Sections show in the order they are stored. Empty ones are skipped.
  const shown = sections.filter((s) => s.home && s.items.length > 0);
  const links = profile.links.filter((l) => !l.href.startsWith("mailto:"));

  return (
    <Page>
      <section aria-labelledby="top">
        <NameHeader id="top" name={profile.name} tagline={profile.tagline} time={false} rise typed />
        {intro && (
          <p className="rise mt-6 max-w-prose text-lg leading-relaxed" style={stagger(2)}>
            {intro}
          </p>
        )}
        <p className="rise mt-4" style={stagger(3)}>
          <Link href="/whoami" className={link}>
            More about me
          </Link>
        </p>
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

      <footer className="mt-24 flex items-baseline justify-between gap-4 border-t border-border pt-6 text-sm text-muted-foreground">
        <span>&copy; {new Date().getFullYear()} {profile.name.toLowerCase()}. have a nice day.</span>
        <span className="flex gap-4">
          <a href="/llms.txt" className="transition-colors [@media(hover:hover)]:hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            llms.txt
          </a>
          <a href="#top" className="transition-colors [@media(hover:hover)]:hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            back to top
          </a>
        </span>
      </footer>
      <EditLink href="/admin" label="edit site" />
    </Page>
  );
}
