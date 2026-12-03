import NotFoundTerminal from "@/components/NotFoundTerminal";
import { Page } from "@/components/kit";
import { getFirst, getProjects } from "@/lib/data";
import { str } from "@/lib/schema";

export default async function NotFound() {
  const [projects, posts] = await Promise.all([getProjects(), getFirst("posts")]);

  const places: { href: string; label: string }[] = [
    { href: "/", label: "home" },
    { href: "/whoami", label: "whoami" },
    { href: "/blog", label: "blog" },
    ...projects.map((p) => ({ href: `/work/${p.id}`, label: str(p.title) })),
    ...(posts?.items ?? []).map((p) => ({ href: `/blog/${p.id}`, label: str(p.title) })),
  ];

  return (
    <Page>
      <h1 className="text-3xl font-semibold tracking-tight">No such page.</h1>
      <NotFoundTerminal places={places} />
    </Page>
  );
}
