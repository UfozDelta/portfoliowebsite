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
  value ? <span className="shrink-0 font-pixel text-xs text-muted-foreground">{value}</span> : null

export const RoleList = ({ items }: { items: Item[] }) => (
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
        {r.note && <p className="mt-1 text-sm text-muted-foreground">{str(r.note)}</p>}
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
        {r.description && <p className="mt-1 text-sm text-muted-foreground">{str(r.description)}</p>}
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
        <p className="mt-1 text-sm text-muted-foreground">
          {[p.authors, p.venue].filter(Boolean).map(str).join(' / ')}
        </p>
        {p.summary && <p className="mt-1.5 text-sm leading-relaxed">{str(p.summary)}</p>}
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
            <span className="font-medium group-hover:text-primary">{str(p.title)}</span>
            <Period value={formatDate(str(p.date))} />
          </div>
          {p.summary && <p className="mt-1 text-sm text-muted-foreground">{str(p.summary)}</p>}
        </Link>
      </li>
    ))}
  </List>
)

export const ProjectList = ({ items }: { items: Item[] }) => (
  <List>
    {items.map((p) => (
      <li key={p.id} className="border-b border-border">
        <Link href={`/work/${p.id}`} className={rowLink}>
          <div className="flex items-baseline justify-between gap-4">
            <span className="font-medium group-hover:text-primary">{str(p.title)}</span>
            <Period value={str(p.year)} />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{str(p.description)}</p>
        </Link>
      </li>
    ))}
  </List>
)

export const FactList = ({ items }: { items: Item[] }) => (
  <dl className="border-t border-border text-sm">
    {items.map((f) => (
      <div key={f.id} className="grid gap-1 border-b border-border py-3 sm:grid-cols-[9rem_1fr] sm:gap-4">
        <dt className="font-pixel text-xs text-muted-foreground">{str(f.label)}</dt>
        <dd>{str(f.value)}</dd>
      </div>
    ))}
  </dl>
)
