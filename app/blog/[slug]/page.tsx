import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EditLink } from "@/components/EditLink";
import { BackLink, Page, PrevNext, Prose } from "@/components/kit";
import { getFirst } from "@/lib/data";
import { formatDate, str, type Item } from "@/lib/schema";

type Params = Promise<{ slug: string }>;

const getPosts = async () => (await getFirst("posts")) ?? { key: "", items: [] };
const neighbor = (p?: Item) => (p ? { href: `/blog/${p.id}`, title: str(p.title) } : undefined);

export async function generateStaticParams() {
  return (await getPosts()).items.map((p) => ({ slug: p.id }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const post = (await getPosts()).items.find((p) => p.id === slug);
  if (!post) return {};
  return {
    title: str(post.title),
    description: str(post.summary) || undefined,
    alternates: { canonical: `/blog/${post.id}` },
  };
}

export default async function PostPage({ params }: { params: Params }) {
  const { slug } = await params;
  const { key, items: posts } = await getPosts();
  const index = posts.findIndex((p) => p.id === slug);
  if (index < 0) notFound();

  const post = posts[index];
  const body = str(post.body);

  return (
    <Page>
      <BackLink href="/blog">all posts</BackLink>

      <article>
        <h1 className="mt-8 text-3xl font-semibold tracking-tight sm:text-4xl">{str(post.title)}</h1>
        <p className="mt-2 font-pixel text-xs text-muted-foreground">
          <time dateTime={str(post.date)}>{formatDate(str(post.date))}</time>
        </p>
        {body ? (
          <Prose text={body} keepLines className="mt-8 text-lg leading-relaxed" />
        ) : (
          <p className="mt-8 text-lg text-muted-foreground">This post has no text yet.</p>
        )}
      </article>

      {/* Posts are newest first, so the previous index is the newer post. */}
      <PrevNext label={["newer", "older"]} prev={neighbor(posts[index - 1])} next={neighbor(posts[index + 1])} />
      <EditLink href={`/admin/c/${key}/${post.id}`} label="edit post" />
    </Page>
  );
}
