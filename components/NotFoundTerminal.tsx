'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useMemo } from 'react'
import { link } from '@/components/kit'

export interface Place {
  href: string
  label: string
}

const MAX_LEN = 80
const FALLBACK = ['/', '/whoami', '/blog']

/** Edit distance between two strings (classic dynamic programming, one row at a time). */
function distance(a: string, b: string): number {
  const s = a.slice(0, MAX_LEN)
  const t = b.slice(0, MAX_LEN)
  let prev = Array.from({ length: t.length + 1 }, (_, j) => j)
  for (let i = 1; i <= s.length; i++) {
    const cur: number[] = [i]
    for (let j = 1; j <= t.length; j++) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost)
    }
    prev = cur
  }
  return prev[t.length]
}

const lastSegment = (path: string) => path.split('/').pop() ?? ''

function suggest(pathname: string, places: Place[]): Place[] {
  let path = pathname.toLowerCase()
  if (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1)
  const seg = lastSegment(path)
  const limit = Math.max(3, Math.floor(seg.length * 0.6))

  const scored = places
    .map((place) => ({
      place,
      score: Math.min(distance(path, place.href), distance(seg, lastSegment(place.href))),
    }))
    .filter(({ score }) => score <= limit)

  // The home page only counts when nothing else is close.
  const nonRoot = scored.filter(({ place }) => place.href !== '/')
  const pool = nonRoot.length > 0 ? nonRoot : scored

  if (pool.length === 0) return places.filter((p) => FALLBACK.includes(p.href))

  return pool
    .sort((a, b) => a.score - b.score)
    .slice(0, 3)
    .map(({ place }) => place)
}

export default function NotFoundTerminal({ places }: { places: Place[] }) {
  const pathname = usePathname() ?? '/'
  const suggestions = useMemo(() => suggest(pathname, places), [pathname, places])

  return (
    <>
      <div className="mt-6 font-mono text-sm leading-relaxed">
        <p>
          <span className="text-primary">$</span> cd {pathname}
        </p>
        <p className="text-muted-foreground">bash: cd: {pathname}: No such file or directory</p>
      </div>

      {suggestions.length > 0 && (
        <>
          <p className="mt-8 text-muted-foreground">Did you mean</p>
          <ul className="mt-3 space-y-2 text-[1.05rem]">
            {suggestions.map((s) => (
              <li key={s.href} className="flex gap-3">
                <span className="select-none text-primary" aria-hidden="true">
                  &gt;
                </span>
                <Link href={s.href} className={link}>
                  {s.label}
                </Link>{' '}
                <span className="font-mono text-sm text-muted-foreground">{s.href}</span>
              </li>
            ))}
          </ul>
        </>
      )}

      <p className="mt-10">
        <Link href="/" className={link}>
          cd ~
        </Link>
      </p>
    </>
  )
}
