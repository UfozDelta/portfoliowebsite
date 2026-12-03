import Link from 'next/link'
import { link, rowLink } from '@/components/kit'
import { formatDate, str, type Item } from '@/lib/schema'


const List = ({ children }: { children: React.ReactNode }) => (
  <ul className="border-t border-border">{children}</ul>
)

/** Text that becomes a link when the entry has a url. */
const MaybeLink = ({ href, children }: { href?: string; children: React.ReactNode }) =>
  href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={link}>
      {children}
    </a>
  ) : (
    <>{children}</>
  )

const Period = ({ value }: { value: string }) =>
  value ? <span className="shrink-0 text-sm tabular-nums text-muted-foreground transition-colors duration-150 [@media(hover:hover)]:group-hover:text-primary">{value}</span> : null

/** Short lines, like what you are working on now. */
export const LineList = ({ items }: { items: Item[] }) => (
  <ul className="space-y-2 text-[1.05rem] leading-relaxed">
    {items.map((l) => (
      <li key={l.id} className="flex gap-3">
        <span className="select-none text-primary" aria-hidden="true">
          &gt;
        </span>
        <span>
          <MaybeLink href={str(l.url) || undefined}>{str(l.text)}</MaybeLink>
        </span>
      </li>
    ))}
  </ul>
)

export const RoleList =({ items }: { items: Item[] }) => (
  <List>
    {items.map((r) => (
      <li key={r.id} className="border-b border-border py-4">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <span className="font-medium">
            {str(r.role)}{' '}
            <span className="font-normal text-muted-foreground">
              at <MaybeLink href={str(r.url) || undefined}>{str(r.org)}</MaybeLink>
            </span>
          </span>
          <Period value={str(r.period)} />
        </div>
        {r.note && <p className="mt-1 text-[0.95rem] leading-relaxed text-muted-foreground">{str(r.note)}</p>}
      </li>
    ))}
  </List>
)

export const OrgList = ({ items }: { items: Item[] }) => (
  <List>
    {items.map((r) => (
      <li key={r.id} className="border-b border-border py-4">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <span className="font-medium">
            <MaybeLink href={str(r.url) || undefined}>{str(r.org)}</MaybeLink>{' '}
            <span className="font-normal text-muted-foreground">{str(r.role)}</span>
          </span>
          <Period value={str(r.period)} />
        </div>
        {r.description && <p className="mt-1 text-[0.95rem] leading-relaxed text-muted-foreground">{str(r.description)}</p>}
      </li>
    ))}
  </List>
)

export const PublicationList = ({ items }: { items: Item[] }) => (
  <List>
    {items.map((p) => (
      <li key={p.id} className="border-b border-border py-4">
        <div className="flex items-baseline justify-between gap-4">
          <span className="font-medium">
            <MaybeLink href={str(p.url) || undefined}>{str(p.title)}</MaybeLink>
          </span>
          <Period value={str(p.year)} />
        </div>
        <p className="mt-1 text-[0.95rem] leading-relaxed text-muted-foreground">
          {[p.authors, p.venue].filter(Boolean).map(str).join(' / ')}
        </p>
        {p.summary && <p className="mt-1.5 text-[0.95rem] leading-relaxed">{str(p.summary)}</p>}
      </li>
    ))}
  </List>
)

export const PostList = ({ items }: { items: Item[] }) => (
  <List>
    {items.map((p) => (
      <li key={p.id} className="border-b border-border">
        <Link href={`/blog/${p.id}`} className={rowLink}>
          <div className="flex items-baseline justify-between gap-4">
            <span className="font-medium transition-[color,transform] duration-150 ease-out [@media(hover:hover)]:group-hover:translate-x-1 [@media(hover:hover)]:group-hover:text-primary motion-reduce:transform-none">{str(p.title)}</span>
            <Period value={formatDate(str(p.date))} />
          </div>
          {p.summary && <p className="mt-1 text-[0.95rem] leading-relaxed text-muted-foreground">{str(p.summary)}</p>}
        </Link>
      </li>
    ))}
  </List>
)

/** Marks a project that is still being worked on: a small blue block, like a cursor at rest. */
export const Building = () => (
  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-primary">
    <span className="inline-block h-[0.55rem] w-[0.55rem] bg-primary" aria-hidden="true" />
    building
  </span>
)

const techList = (p: Item) => (Array.isArray(p.tech) ? p.tech : [])

export const ProjectList = ({ items }: { items: Item[] }) => (
  <List>
    {items.map((p) => {
      const tech = techList(p)
      return (
        <li key={p.id} className="border-b border-border">
          <Link href={`/work/${p.id}`} className={rowLink}>
            <div className="flex items-baseline justify-between gap-4">
              <span className="flex flex-wrap items-baseline gap-x-3">
                <span className="font-medium transition-[color,transform] duration-150 ease-out [@media(hover:hover)]:group-hover:translate-x-1 [@media(hover:hover)]:group-hover:text-primary motion-reduce:transform-none">{str(p.title)}</span>
                {p.status === 'building' && <Building />}
              </span>
              <Period value={str(p.period)} />
            </div>
            <p className="mt-1 text-[0.95rem] leading-relaxed text-muted-foreground">{str(p.description)}</p>
            {tech.length > 0 && (
              // Spaced like `ls` output rather than pills or dots.
              <p className="mt-2 font-mono text-xs text-muted-foreground [word-spacing:0.6em]">
                {tech.map((t) => t.toLowerCase().replace(/\s+/g, '-')).join(' ')}
              </p>
            )}
          </Link>
        </li>
      )
    })}
  </List>
)

/**
 * The rest of the projects, two to a row on wider screens: title, dates and the one-liner,
 * kept short so the whole list stays on the home page.
 */
export const ProjectGrid = ({ items }: { items: Item[] }) => (
  <ul className="grid border-t border-border sm:grid-cols-2 sm:gap-x-8">
    {items.map((p) => (
      <li key={p.id} className="border-b border-border">
        <Link href={`/work/${p.id}`} className={`${rowLink} h-full`}>
          <div className="flex items-baseline justify-between gap-3">
            <span className="flex flex-wrap items-baseline gap-x-2">
              <span className="font-medium transition-[color,transform] duration-150 ease-out [@media(hover:hover)]:group-hover:translate-x-1 [@media(hover:hover)]:group-hover:text-primary motion-reduce:transform-none">{str(p.title)}</span>
              {p.status === 'building' && <Building />}
            </span>
            <Period value={str(p.period)} />
          </div>
          <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{str(p.description)}</p>
        </Link>
      </li>
    ))}
  </ul>
)

export const FactList =({ items }: { items: Item[] }) => (
  <dl className="border-t border-border">
    {items.map((f) => (
      <div key={f.id} className="grid gap-1 border-b border-border py-3 sm:grid-cols-[9rem_1fr] sm:gap-4">
        <dt className="text-muted-foreground">{str(f.label)}</dt>
        <dd>{str(f.value)}</dd>
      </div>
    ))}
  </dl>
)
