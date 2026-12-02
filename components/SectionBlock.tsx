import Link from "next/link";
import { heading, link } from "@/components/kit";
import { FactList, LineList, OrgList, PostList, ProjectList, PublicationList, RoleList } from "@/components/Entries";
import type { Item, LayoutKey, Section } from "@/lib/schema";

/** How many posts the home page shows before linking to the full blog. */
const LATEST_POSTS = 3;

/** Which component draws each layout. Add a layout in lib/schema.ts, then its renderer here. */
const renderers: Record<LayoutKey, (props: { items: Item[] }) => React.ReactNode> = {
  list: LineList,
  roles: RoleList,
  orgs: OrgList,
  projects: ProjectList,
  posts: PostList,
  publications: PublicationList,
  facts: FactList,
};

/** One home-page section, drawn from its entry in the site document. */
export function SectionBlock({ section }: { section: Section }) {
  const Render = renderers[section.layout];
  const isPosts = section.layout === "posts";
  const items = isPosts ? section.items.slice(0, LATEST_POSTS) : section.items;
  const headingId = `${section.key}-h`;

  return (
    <section id={section.key} className="mt-20 scroll-mt-20" aria-labelledby={headingId}>
      <div className="flex items-baseline justify-between gap-4">
        <h2 id={headingId} className={heading}>
          ~/{section.title}
          {section.layout === "projects" && ` (${section.items.length})`}
        </h2>
        {isPosts && section.items.length > LATEST_POSTS && (
          <Link href="/blog" className={`${link} font-pixel text-xs`}>
            all {section.items.length} posts
          </Link>
        )}
      </div>
      <Render items={items} />
    </section>
  );
}
