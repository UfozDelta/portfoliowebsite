/**
 * Shared building blocks for every page, so styles and markup live in one place.
 * Change a look here and it changes everywhere.
 */
import Link from "next/link";
import { LocalTime } from "@/components/LocalTime";
import { TypedName } from "@/components/TypedName";

const focus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** Underlined text link. */
export const link = `underline decoration-border underline-offset-4 transition-colors [@media(hover:hover)]:hover:text-primary [@media(hover:hover)]:hover:decoration-primary ${focus}`;

/** Small pixel-font section heading, shown as ~/name. */
export const heading = "mb-3 font-pixel text-sm text-muted-foreground";

/** A whole list row that is one link. */
export const rowLink = `group -mx-3 block px-3 py-4 transition-colors duration-150 ${focus} [@media(hover:hover)]:hover:bg-secondary`;

/** The page column used by every page. */
export const Page = ({ children }: { children: React.ReactNode }) => (
  <main className="mx-auto w-full max-w-2xl px-5 pb-24 pt-14 sm:pt-20">{children}</main>
);

/** The small "< back" link at the top of inner pages. */
export const BackLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Link href={href} className={`font-pixel text-sm text-muted-foreground transition-colors [@media(hover:hover)]:hover:text-primary ${focus}`}>
    &lt; {children}
  </Link>
);

/** Sets an element's place in the .rise entrance animation (each step starts 60ms later). */
export const stagger = (i: number) => ({ "--i": i }) as React.CSSProperties;

interface NameHeaderProps {
  name: string;
  tagline: string;
  id?: string;
  /** Show the local time after the tagline. */
  time?: boolean;
  /** Play the entrance animation (see .rise in globals.css). */
  rise?: boolean;
  /** Type the name out once per session (home page only). */
  typed?: boolean;
}

/** Your name with the blinking cursor, and the tagline under it. */
export const NameHeader = ({ name, tagline, id, time = true, rise = false, typed = false }: NameHeaderProps) => (
  <>
    <h1 id={id} className={`scroll-mt-20 text-3xl font-semibold tracking-tight sm:text-4xl ${rise ? "rise" : ""}`}>
      {typed ? <TypedName name={name} /> : name}
      <span className="cursor" aria-hidden="true" />
    </h1>
    {tagline && (
      <p className={`mt-2 text-base text-muted-foreground ${rise ? "rise" : ""}`} style={rise ? stagger(1) : undefined}>
        {tagline}
        {time && (
          <>
            {" "}
            <LocalTime />
          </>
        )}
      </p>
    )}
  </>
);

/** Splits text on blank lines. */
export const paragraphs = (text: string) => text.split(/\n{2,}/).filter(Boolean);

/** Plain text with blank lines between paragraphs, drawn as paragraphs. */
export const Prose = ({ text, className = "", keepLines = false }: { text: string; className?: string; keepLines?: boolean }) => (
  <div className={`max-w-prose space-y-4 ${className}`}>
    {paragraphs(text).map((p, i) => (
      <p key={i} className={keepLines ? "whitespace-pre-line" : undefined}>
        {p}
      </p>
    ))}
  </div>
);

interface Neighbor {
  href: string;
  title: string;
}

/** The previous and next links at the bottom of a project or post. */
export const PrevNext = ({ label, prev, next }: { label: [string, string]; prev?: Neighbor; next?: Neighbor }) => (
  <nav aria-label={`More ${label.join(" and ")}`} className="mt-16 grid grid-cols-2 gap-4 border-t border-border pt-6 text-sm">
    {prev ? (
      <Link href={prev.href} className={`group min-w-0 ${focus}`}>
        <span className="block text-sm text-muted-foreground">{label[0]}</span>
        <span className="block truncate transition-colors [@media(hover:hover)]:group-hover:text-primary">{prev.title}</span>
      </Link>
    ) : (
      <span />
    )}
    {next && (
      <Link href={next.href} className={`group min-w-0 text-right ${focus}`}>
        <span className="block text-sm text-muted-foreground">{label[1]}</span>
        <span className="block truncate transition-colors [@media(hover:hover)]:group-hover:text-primary">{next.title}</span>
      </Link>
    )}
  </nav>
);

/** External links (GitHub, LinkedIn...) in a wrapping row. */
export const LinkRow = ({ links, className = "" }: { links: { label: string; href: string }[]; className?: string }) =>
  links.length > 0 ? (
    <ul className={`flex flex-wrap gap-x-6 gap-y-2 ${className}`}>
      {links.map((l) => (
        <li key={l.label}>
          <a href={l.href} target="_blank" rel="noopener noreferrer" className={link}>
            {l.label}
          </a>
        </li>
      ))}
    </ul>
  ) : null;
