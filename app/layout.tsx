import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { GeistPixelSquare } from "geist/font/pixel";
import { CommandPalette } from "@/components/CommandPalette";
import { PointerGlow } from "@/components/PointerGlow";
import { SiteHeader } from "@/components/SiteHeader";
import { getProfile, getProjects, getSections } from "@/lib/data";
import { firstName, str } from "@/lib/schema";
import { SITE_URL } from "@/lib/site";
import { themeInitScript, typingInitScript } from "@/lib/theme";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getProfile();
  const intro = profile.bio.split(/\n{2,}/)[0] ?? "";
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: profile.tagline ? `${profile.name} - ${profile.tagline}` : profile.name,
      template: `%s - ${profile.name}`,
    },
    description: intro.length > 160 ? `${intro.slice(0, 157)}...` : intro,
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0d0d0d" },
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [profile, sections, projects] = await Promise.all([getProfile(), getSections(), getProjects()]);
  const posts = sections.find((s) => s.layout === "posts")?.items ?? [];
  // Sections marked for the menu that have something to show, in page order.
  const menu = sections
    .filter((s) => s.menu && s.items.length > 0)
    .map((s) => ({ label: s.title, href: s.layout === "posts" ? "/blog" : `/#${s.key}`, layout: s.layout }));

  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    url: SITE_URL,
    sameAs: profile.links.filter((l) => l.href.startsWith("http")).map((l) => l.href),
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script dangerouslySetInnerHTML={{ __html: typingInitScript }} />
        {/* Plain-text copy of the site for LLMs and agents. */}
        <link rel="alternate" type="text/plain" title="llms.txt" href="/llms.txt" />
      </head>
      <body
        className={`${GeistSans.variable} ${GeistMono.variable} ${GeistPixelSquare.variable}`}
      >
        <div className="dot-grid" aria-hidden="true" />
        <PointerGlow />
        <SiteHeader
          logo={firstName(profile.name)}
          // The header stays short: projects and the blog. Everything else is in the palette.
          nav={menu.filter((m) => m.layout === "projects" || m.layout === "posts")}
        />
        <CommandPalette
          projects={projects.map((p) => ({ slug: p.id, title: str(p.title) }))}
          posts={posts.map((p) => ({ id: p.id, title: str(p.title) }))}
          sections={menu}
          email={profile.email}
          links={profile.links}
        />
        <script
          type="application/ld+json"
          // Escape "<" so text from the document can never close this script tag.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }}
        />
        {children}
      </body>
    </html>
  );
}
