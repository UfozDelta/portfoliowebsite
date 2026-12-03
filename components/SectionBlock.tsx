import Link from "next/link";
import { heading, link } from "@/components/kit";
import { FactList, LineList, OrgList, PostList, ProjectGrid, ProjectList, PublicationList, RoleList } from "@/components/Entries";
import { isFeatured, type Item, type LayoutKey, type Section } from "@/lib/schema";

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

/** What the home page shows of a section, and where "all of them" lives when it shows less. */
function preview(section: Section): { items: Item[]; rest?: Item[]; more?: { href: string; label: string } } {
  const all = section.items;
  if (section.layout === "posts" && all.length > LATEST_POSTS) {
    return { items: all.slice(0, LATEST_POSTS), more: { href: "/blog", label: `all ${all.length} posts` } };
  }
  if (section.layout === "projects") {
    // Featured projects get full rows; every other project follows in a compact two-column grid.
    const featured = all.filter(isFeatured);
    if (featured.length > 0 && featured.length < all.length) {
      return { items: featured, rest: all.filter((i) => !isFeatured(i)) };
    }
  }
  return { items: all };
}

/** One home-page section, drawn from its entry in the site document. */
export function SectionBlock({ section }: { section: Section }) {
  const Render = renderers[section.layout];
  const { items, rest, more } = preview(section);
  const headingId = `${section.key}-h`;

  return (
    <section id={section.key} className="mt-20 scroll-mt-20" aria-labelledby={headingId}>
      <div className="flex items-baseline justify-between gap-4">
        <h2 id={headingId} className={heading}>
          ~/{section.title}
          {section.layout === "projects" && ` (${section.items.length})`}
        </h2>
        {more && (
          <Link href={more.href} className={`${link} font-pixel text-xs`}>
            {more.label}
          </Link>
        )}
      </div>
      <Render items={items} />
      {rest && rest.length > 0 && (
        <div className="mt-10">
          <h3 className={heading}>~/{section.title}/more</h3>
          <ProjectGrid items={rest} />
        </div>
      )}
    </section>
  );
}
