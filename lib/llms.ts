/**
 * Plain-markdown copy of the whole public site for LLMs and agents (llmstxt.org convention).
 * Served at /llms.txt (index) and /llms-full.txt (with every write-up). Built from the same
 * visible, arranged sections as the site, so hidden items never appear and new sections
 * show up on their own.
 */
import { getFirst, getProfile, getSections } from "@/lib/data"
import { formatDate, layouts, str, type Item, type LayoutKey, type Value } from "@/lib/schema"
import { SITE_URL } from "@/lib/site"

/** Inline text: one line, with markdown link and emphasis characters made literal. */
const esc = (v: Value) =>
  str(v)
    .replace(/\s+/g, " ")
    .trim()
    .replace(/([\\`*_[\]<>])/g, "\\$1")

/** URLs are checked as http(s) on save; encode the characters that could break out of (...). */
const url = (u: string) => u.replace(/\(/g, "%28").replace(/\)/g, "%29").replace(/ /g, "%20")

const link = (text: Value, href: Value) => (str(href) ? `[${esc(text)}](${url(str(href))})` : esc(text))

/** Multi-line text: keep paragraphs, but stop lines from becoming headings, quotes or HTML. */
const block = (v: Value) =>
  str(v)
    .split("\n")
    .map((l) => l.replace(/^(\s*)([#>]|<)/, "$1\\$2"))
    .join("\n")

const join = (parts: (string | false | undefined | 0)[], sep = " ") => parts.filter(Boolean).join(sep)

/** Ends a sentence with a period unless it already has closing punctuation. */
const sentence = (s: string) => (s && !/[.!?]$/.test(s) ? `${s}.` : s)

interface Renderer {
  /** One bullet for an item. `page` is the item's own page on this site, if it has one. */
  line: (i: Item, page?: string) => string
  /** Address of an item's own page, for layouts that have pages. */
  page?: (id: string) => string
}

// Keyed by every layout: adding a layout to lib/schema.ts is a type error here until handled.
const render: Record<LayoutKey, Renderer> = {
  list: { line: (i) => link(i.text, i.url) },
  roles: {
    line: (i) =>
      join([`**${esc(i.role)}** at ${link(i.org, i.url)}`, i.period && `(${esc(i.period)})`]) +
      (i.note ? `: ${esc(i.note)}` : ""),
  },
  orgs: {
    line: (i) =>
      join([`**${link(i.org, i.url)}**, ${esc(i.role)}`, i.period && `(${esc(i.period)})`]) +
      (i.description ? `: ${esc(i.description)}` : ""),
  },
  projects: {
    page: (id) => `${SITE_URL}/work/${id}`,
    line: (i, page) =>
      `${link(i.title, page)}: ${join([
        sentence(esc(i.description)),
        i.tech && `Tech: ${esc(i.tech)}.`,
        (i.period || i.status) && `${join([esc(i.period), str(i.status)], ", ")}.`,
        i.github && `Repo: ${url(str(i.github))}`,
        i.demo && `Demo: ${url(str(i.demo))}`,
      ])}`,
  },
  posts: {
    page: (id) => `${SITE_URL}/blog/${id}`,
    line: (i, page) => `${link(i.title, page)} (${str(i.date)})` + (i.summary ? `: ${esc(i.summary)}` : ""),
  },
  publications: {
    line: (i) =>
      join([
        `**${link(i.title, i.url)}**.`,
        i.authors && `${esc(i.authors)}.`,
        `${esc(i.venue)}, ${str(i.year)}.`,
        i.summary && esc(i.summary),
      ]),
  },
  facts: { line: (i) => `${esc(i.label)}: ${esc(i.value)}` },
}

export async function renderLlms(full: boolean): Promise<string> {
  const [profile, sections, blog] = await Promise.all([getProfile(), getSections(), getFirst("posts")])
  const out: string[] = [`# ${esc(profile.name) || "Portfolio"}`]

  if (profile.tagline) out.push(`> ${esc(profile.tagline)}`)
  out.push(full ? `Short index: ${SITE_URL}/llms.txt` : `Full content: ${SITE_URL}/llms-full.txt`)
  if (profile.bio) out.push(block(profile.bio))
  if (profile.availability) out.push(esc(profile.availability))
  out.push(
    join(
      [
        profile.email && `- Email: ${esc(profile.email)}`,
        `- Website: ${SITE_URL}`,
        ...profile.links.filter((l) => l.href.startsWith("http")).map((l) => `- ${link(l.label, l.href)}`),
      ],
      "\n",
    ),
  )
  if (full && profile.story) out.push(`## About\n\n${block(profile.story)}`)

  for (const s of sections) {
    if (s.items.length === 0) continue // getSections has already removed hidden items
    const r = render[s.layout]
    // Only the first posts section has /blog pages, so don't link the others to a 404.
    const hasPages = Boolean(r.page) && (s.layout !== "posts" || s.key === blog?.key)
    const pageOf = (i: Item) => (hasPages && r.page ? r.page(i.id) : undefined)

    out.push(`## ${esc(s.title)}\n\n${s.items.map((i) => `- ${r.line(i, pageOf(i))}`).join("\n")}`)

    if (full) {
      for (const i of s.items) {
        if (!str(i.body)) continue
        const title = str(i[layouts[s.layout].titleField]) || i.id
        const page = pageOf(i)
        out.push(
          join(
            [`### ${esc(title)}`, page && `URL: ${page}`, i.date && `Date: ${formatDate(str(i.date))}`, block(i.body)],
            "\n\n",
          ),
        )
      }
    }
  }
  return out.join("\n\n") + "\n"
}

export const llmsResponse = (body: string) =>
  new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "X-Content-Type-Options": "nosniff" },
  })
