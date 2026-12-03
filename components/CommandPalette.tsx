'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Link } from '@/lib/schema'
import { applyTheme, getTheme, nextTheme } from '@/lib/theme'

interface Entry {
  label: string
  hint: string
  run: () => void
  /** Keep the palette open after running, so the row can show feedback. */
  keepOpen?: boolean
  /** Nothing to run: choosing this row does nothing. */
  inert?: boolean
}

/** Result of a terminal-style command typed into the palette. */
interface CommandResult {
  output: string
  run?: () => void
  keepOpen?: boolean
}

interface PaletteProps {
  projects: { slug: string; title: string }[]
  posts: { id: string; title: string }[]
  /** Sections marked for the menu that currently have something to show. */
  sections: { label: string; href: string }[]
  email: string
  links: Link[]
}

const COMMAND_WORDS = ['help', 'ls', 'cd', 'cat', 'pwd', 'whoami', 'echo', 'sudo', 'clear', 'exit']

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export const CommandPalette = ({ projects, posts, sections, email, links }: PaletteProps) => {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)
  const [copied, setCopied] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  const entries = useMemo<Entry[]>(() => {
    const go = (path: string) => () => router.push(path)
    return [
      { label: 'Home', hint: '/', run: go('/') },
      { label: 'Who am I', hint: '/whoami', run: go('/whoami') },
      ...sections.map((s) => ({ label: capitalize(s.label), hint: s.href, run: go(s.href) })),
      { label: 'Contact', hint: '/#contact', run: go('/#contact') },
      ...projects.map((p) => ({ label: p.title, hint: `/work/${p.slug}`, run: go(`/work/${p.slug}`) })),
      ...posts.map((p) => ({ label: p.title, hint: `/blog/${p.id}`, run: go(`/blog/${p.id}`) })),
      ...links.map((l) => ({
        label: l.label,
        hint: l.href.replace(/^mailto:/, ''),
        run: () => window.open(l.href, l.href.startsWith('mailto:') ? '_self' : '_blank', 'noopener'),
      })),
      ...(email
        ? [
            {
              label: 'Copy email',
              hint: email,
              keepOpen: true,
              run: () => {
                navigator.clipboard
                  ?.writeText(email)
                  .then(() => {
                    setCopied(true)
                    setTimeout(() => setCopied(false), 1500)
                  })
                  .catch(() => {})
              },
            },
          ]
        : []),
      { label: 'Switch theme', hint: 'system / light / dark', keepOpen: true, run: () => applyTheme(nextTheme(getTheme())) },
    ]
  }, [router, projects, posts, sections, email, links])

  // Terminal commands. Pure: takes the text after "$" (or the whole query) and returns what to show.
  const runCommand = (input: string): CommandResult => {
    const trimmed = input.trim()
    const [rawCmd = ''] = trimmed.split(/\s+/)
    const cmd = rawCmd.toLowerCase()
    const arg = trimmed.slice(rawCmd.length).trim()
    if (!cmd) return { output: '' }

    // Resolve a page name (already lowercased, prefix and trailing slash stripped) to a path.
    const resolve = (x: string): string | undefined => {
      if (x === 'whoami') return '/whoami'
      if (x === 'contact') return '/#contact'
      if (x === 'blog' || x === 'posts') return '/blog'
      const section = sections.find((s) => s.label.toLowerCase() === x || s.href.endsWith(`#${x}`))
      if (section) return section.href
      const project = projects.find((p) => p.slug.toLowerCase() === x || x === `work/${p.slug.toLowerCase()}`)
      if (project) return `/work/${project.slug}`
      const post = posts.find((p) => p.id.toLowerCase() === x || x === `blog/${p.id.toLowerCase()}`)
      if (post) return `/blog/${post.id}`
      return undefined
    }

    switch (cmd) {
      case 'help':
        return { output: 'commands: ls, cd <place>, cat <page>, pwd, whoami, echo, sudo hire, clear, exit' }
      case 'ls':
        return { output: ['whoami', ...sections.map((s) => s.label.toLowerCase()), 'contact'].join('  ') }
      case 'pwd':
        return { output: typeof window === 'undefined' ? '' : window.location.pathname }
      case 'whoami':
        return { output: 'visitor. enter to read about me', run: () => router.push('/whoami') }
      case 'echo':
        return { output: arg }
      case 'clear':
        return { output: 'enter to clear', keepOpen: true, run: () => setQuery('') }
      case 'exit':
        return { output: 'enter to close', run: () => setOpen(false) }
      case 'sudo': {
        const who = arg.toLowerCase().split(/\s+/).join(' ')
        if (who !== 'hire' && who !== 'hire me') return { output: 'nice try.' }
        if (!email) return { output: 'permission granted.' }
        return {
          output: 'permission granted. enter to email',
          run: () => {
            window.location.href = `mailto:${email}`
          },
        }
      }
      case 'cd':
      case 'cat': {
        let x = arg.toLowerCase()
        if (x === '~') x = ''
        x = x.replace(/^~\//, '').replace(/^\//, '').replace(/\/$/, '')
        if (cmd === 'cd' && (x === '' || arg === '..')) {
          return { output: 'cd ~  (enter to go home)', run: () => router.push('/') }
        }
        if (!x) return { output: 'usage: cat <page>' }
        const path = resolve(x)
        if (!path) return { output: `${cmd}: ${x}: No such file or directory` }
        return { output: `${cmd} ${x}  (enter to open)`, run: () => router.push(path) }
      }
      default:
        return { output: `command not found: ${rawCmd}` }
    }
  }

  // Command mode: first word is a known command, or the query starts with "$".
  const trimmedQuery = query.trim()
  const dollar = trimmedQuery.startsWith('$')
  const commandInput = dollar ? trimmedQuery.slice(1).trim() : trimmedQuery
  const firstWord = commandInput.split(/\s+/)[0].toLowerCase()
  const commandResult = dollar || COMMAND_WORDS.includes(firstWord) ? runCommand(commandInput) : undefined

  const results: Entry[] = commandResult
    ? [
        {
          label: commandResult.output,
          hint: commandResult.run ? 'enter' : '',
          run: commandResult.run ?? (() => {}),
          keepOpen: commandResult.keepOpen,
          inert: !commandResult.run,
        },
      ]
    : entries.filter((e) => e.label.toLowerCase().includes(query.toLowerCase()))

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.closest('input, textarea, [contenteditable]')
      if (e.key === '/' && !typing && !open) {
        e.preventDefault()
        setOpen(true)
      } else if (e.key === 'Escape') {
        setOpen(false)
      }
    }
    const onOpen = () => setOpen(true)
    window.addEventListener('keydown', onKey)
    window.addEventListener('open-palette', onOpen)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('open-palette', onOpen)
    }
  }, [open])

  // Open: remember focus, lock page scroll, focus the input. Close: undo both.
  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    setQuery('')
    setIndex(0)
    inputRef.current?.focus()
    return () => {
      document.body.style.overflow = overflow
      previous?.focus?.()
    }
  }, [open])

  // Keep the highlighted row visible when arrowing past the edge of the list.
  useEffect(() => {
    if (!open) return
    const row = listRef.current?.children[index] as HTMLElement | undefined
    row?.scrollIntoView({ block: 'nearest' })
  }, [index, open])

  if (!open) return null

  const choose = (entry?: Entry) => {
    if (!entry || entry.inert) return
    if (!entry.keepOpen) setOpen(false)
    entry.run()
  }

  const activeId = results[index] ? `palette-opt-${index}` : undefined

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-background/70 px-4 pt-[14vh] backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="w-full max-w-md border border-foreground bg-background"
      >
        <div className="flex items-center gap-2 border-b border-border px-3">
          <span className="font-pixel text-sm text-primary" aria-hidden="true">/</span>
          <input
            ref={inputRef}
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={activeId}
            aria-autocomplete="list"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setIndex(0)
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                setIndex((i) => Math.min(i + 1, results.length - 1))
              } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                setIndex((i) => Math.max(i - 1, 0))
              } else if (e.key === 'Enter') {
                choose(results[index])
              } else if (e.key === 'Tab') {
                // The input is the only focusable control; keep focus inside the dialog.
                e.preventDefault()
              }
            }}
            placeholder="go to... (or type help)"
            aria-label="Search pages and projects"
            className="h-11 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground"
            spellCheck={false}
            autoComplete="off"
          />
        </div>
        <ul ref={listRef} id="palette-list" className="max-h-[50vh] overflow-y-auto py-1" role="listbox">
          {results.length === 0 && (
            <li className="px-3 py-2 text-sm text-muted-foreground">Nothing matches &quot;{query}&quot;.</li>
          )}
          {results.map((r, i) => (
            <li
              key={r.label}
              id={`palette-opt-${i}`}
              role="option"
              aria-selected={commandResult ? true : i === index}
              onMouseMove={() => i !== index && setIndex(i)}
              onClick={() => choose(r)}
              className={`flex cursor-pointer items-baseline justify-between gap-4 px-3 py-2 text-sm ${
                commandResult
                  ? commandResult.run
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground'
                  : i === index
                    ? 'bg-primary text-primary-foreground'
                    : ''
              }`}
            >
              <span className={commandResult ? 'whitespace-pre-wrap font-mono text-sm' : undefined}>{r.label}</span>
              <span
                className={`truncate font-pixel text-xs ${i === index ? '' : 'text-muted-foreground'}`}
                aria-live={r.label === 'Copy email' ? 'polite' : undefined}
              >
                {r.label === 'Copy email' && copied ? 'copied' : r.hint}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
