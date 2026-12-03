import { getFirst, getProfile } from "@/lib/data";
import { ogImage } from "@/lib/og";
import { formatDate, str } from "@/lib/schema";

export const alt = "Blog post";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function BlogOpengraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [posts, profile] = await Promise.all([getFirst("posts").then((s) => s?.items ?? []), getProfile()]);
  const post = posts.find((p) => p.id === slug);

  const date = post ? formatDate(str(post.date)) : "";
  const summary = post ? str(post.summary) : "";
  const subtitle = [date, summary].filter(Boolean).join(" / ");

  return ogImage({
    path: `~/blog/${slug}`,
    title: post ? str(post.title) || "Post" : "Post",
    subtitle: subtitle || undefined,
    name: profile.name,
  });
}
