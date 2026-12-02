import type { Metadata } from "next";
import { EditLink } from "@/components/EditLink";
import { PostList } from "@/components/Entries";
import { BackLink, Page } from "@/components/kit";
import { getFirst } from "@/lib/data";

export const metadata: Metadata = {
  title: "Blog",
  description: "Notes on the systems I build: how they work, what broke, and what the numbers said.",
  alternates: { canonical: "/blog" },
};

export default async function BlogIndex() {
  const section = await getFirst("posts");
  const posts = section?.items ?? [];

  return (
    <Page>
      <BackLink href="/">home</BackLink>
      <h1 className="mt-8 text-3xl font-semibold capitalize tracking-tight sm:text-4xl">{section?.title ?? "Blog"}</h1>
      <div className="mt-8">
        {posts.length > 0 ? <PostList items={posts} /> : <p className="text-muted-foreground">No posts yet.</p>}
      </div>
      {section && <EditLink href={`/admin/c/${section.key}/new`} label="new post" />}
    </Page>
  );
}
