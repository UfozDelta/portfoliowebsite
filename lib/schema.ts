/**
 * The one place that describes the site's structure.
 *
 * All content lives in Redis as a single SiteDoc: a profile plus an ordered list of sections.
 * The order of `sections` is the order on the home page. Every page, the menu, the admin and
 * the sitemap read from that list, so adding or reordering a section needs no code change.
 *
 * Each section picks a layout from `layouts` below. A layout decides which fields an entry has
 * and how the section looks. New code is only needed for a brand-new layout.
 */

import { isHttpUrl, isSlug } from "@/lib/validate"

export type Value = string | number | boolean | string[] | undefined

export interface Item {
  /** Stable key. For projects and posts it is also the page address. */
  id: string
  visible: boolean
  [field: string]: Value
}

export interface FieldDef {
  name: string
  label: string
  type: "text" | "textarea" | "url" | "number" | "date" | "tags" | "select"
  required?: boolean
  max: number
  options?: string[]
}

export type LayoutKey = "list" | "roles" | "orgs" | "projects" | "posts" | "publications" | "facts"

export interface LayoutDef {
  key: LayoutKey
  /** Shown in the admin when picking a layout for a new section. */
  description: string
  singular: string
  /** Field shown as the row title in the admin. */
  titleField: string
  subtitleField?: string
  fields: FieldDef[]
  /** "date" sorts newest first and hides the manual up/down controls. */
  sort?: "date"
  /** The id is typed by hand because it becomes a page address. */
  editableId?: boolean
  idLabel?: string
}

export const layouts: Record<LayoutKey, LayoutDef> = {
  list: {
    key: "list",
    description: "short lines, each with an optional link (working on now, interests)",
    singular: "line",
    titleField: "text",
    subtitleField: "url",
    fields: [
      { name: "text", label: "text", type: "text", required: true, max: 200 },
      { name: "url", label: "link (optional)", type: "url", max: 300 },
    ],
  },
  roles: {
    key: "roles",
    description: "role at organization, with dates (experience, startups)",
    singular: "role",
    titleField: "role",
    subtitleField: "org",
    fields: [
      { name: "role", label: "role", type: "text", required: true, max: 80 },
      { name: "org", label: "organization", type: "text", required: true, max: 80 },
      { name: "period", label: "period, optional (for example Jun to Aug 2025)", type: "text", max: 40 },
      { name: "url", label: "organization link (optional)", type: "url", max: 300 },
      { name: "note", label: "what you did (optional)", type: "textarea", max: 300 },
    ],
  },
  orgs: {
    key: "orgs",
    description: "organization first, then your role and a line about it (non-profit, clubs)",
    singular: "entry",
    titleField: "org",
    subtitleField: "role",
    fields: [
      { name: "org", label: "organization", type: "text", required: true, max: 80 },
      { name: "role", label: "your role", type: "text", required: true, max: 80 },
      { name: "period", label: "period (optional)", type: "text", max: 40 },
      { name: "description", label: "what you did (optional)", type: "textarea", max: 400 },
      { name: "url", label: "organization link (optional)", type: "url", max: 300 },
    ],
  },
  projects: {
    key: "projects",
    description: "projects, each with its own page at /work/address",
    singular: "project",
    titleField: "title",
    subtitleField: "period",
    editableId: true,
    idLabel: "address (the page URL, like /work/this-part)",
    fields: [
      { name: "title", label: "title", type: "text", required: true, max: 80 },
      { name: "description", label: "one-line description", type: "text", required: true, max: 300 },
      { name: "tech", label: "tech, separated by commas", type: "tags", max: 12 },
      { name: "github", label: "repo link (optional)", type: "url", max: 300 },
      { name: "demo", label: "live demo link (optional)", type: "url", max: 300 },
      { name: "period", label: "dates, optional (for example Jun to Aug 2025, or 2025)", type: "text", max: 40 },
      { name: "status", label: "status (optional)", type: "select", options: ["building", "live", "archived"], max: 10 },
      { name: "featured", label: "show on the home page", type: "select", options: ["yes"], max: 3 },
      { name: "body", label: "write-up (plain text, blank line between paragraphs)", type: "textarea", max: 20000 },
    ],
  },
  posts: {
    key: "posts",
    description: "blog posts, each with its own page at /blog/address",
    singular: "post",
    titleField: "title",
    subtitleField: "date",
    sort: "date",
    editableId: true,
    idLabel: "address (the page URL, like /blog/this-part)",
    fields: [
      { name: "title", label: "title", type: "text", required: true, max: 120 },
      { name: "date", label: "date", type: "date", required: true, max: 10 },
      { name: "summary", label: "one-line summary", type: "textarea", max: 300 },
      { name: "body", label: "post (plain text, blank line between paragraphs)", type: "textarea", max: 30000 },
    ],
  },
  publications: {
    key: "publications",
    description: "papers with venue, year and link",
    singular: "publication",
    titleField: "title",
    subtitleField: "venue",
    fields: [
      { name: "title", label: "title", type: "text", required: true, max: 200 },
      { name: "authors", label: "authors (optional)", type: "text", max: 200 },
      { name: "venue", label: "venue or journal", type: "text", required: true, max: 120 },
      { name: "year", label: "year", type: "number", required: true, max: 4 },
      { name: "url", label: "link (optional)", type: "url", max: 300 },
      { name: "summary", label: "one-line summary (optional)", type: "textarea", max: 400 },
    ],
  },
  facts: {
    key: "facts",
    description: "label and value pairs (the whoami facts)",
    singular: "fact",
    titleField: "label",
    subtitleField: "value",
    fields: [
      { name: "label", label: "label (for example location)", type: "text", required: true, max: 40 },
      { name: "value", label: "value", type: "text", required: true, max: 200 },
    ],
  },
}

export const layoutKeys = Object.keys(layouts) as LayoutKey[]

export interface Section {
  /** Used as the #anchor on the home page. */
  key: string
  /** Heading, shown as ~/title. */
  title: string
  layout: LayoutKey
  /** Show this section on the home page. */
  home: boolean
  /** Show this section in the menu and command palette. */
  menu: boolean
  items: Item[]
}

export interface Link {
  label: string
  href: string
}

export interface Profile {
  name: string
  tagline: string
  /** Paragraphs separated by a blank line. */
  bio: string
  /** The longer text on the whoami page. */
  story: string
  availability: string
  email: string
  links: Link[]
}

export interface SiteDoc {
  version: 2
  profile: Profile
  sections: Section[]
}

export const emptyDoc: SiteDoc = {
  version: 2,
  profile: { name: "", tagline: "", bio: "", story: "", availability: "", email: "", links: [] },
  sections: [],
}

/** Anchors the home page already uses for its own blocks. */
const RESERVED_KEYS = new Set(["top", "contact"])

const PROFILE_LIMITS: Record<Exclude<keyof Profile, "links">, number> = {
  name: 80,
  tagline: 120,
  bio: 4000,
  story: 8000,
  availability: 400,
  email: 200,
}

type Result<T> = { ok: true; value: T } | { ok: false; error: string }
const fail = (error: string): { ok: false; error: string } => ({ ok: false, error })

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v)

const clean = (v: unknown) => String(v).replace(/\r\n/g, "\n").trim()

/**
 * Checks one entry against its layout and returns a tidy copy. Unknown fields are dropped.
 * Used by both the admin forms (string values) and the JSON editor (typed values).
 */
export function validateItem(layout: LayoutDef, values: Record<string, unknown>, id: string, visible: boolean): Result<Item> {
  const item: Item = { id: id.trim(), visible }

  if (layout.editableId) {
    if (!isSlug(item.id)) return fail(`"${item.id}" is not a valid address. Use lowercase letters, numbers and single hyphens.`)
  } else if (!item.id || item.id.length > 60) {
    return fail("Every entry needs an id of 60 characters or fewer.")
  }

  for (const f of layout.fields) {
    const raw = values[f.name]

    if (f.type === "tags") {
      const tags = (Array.isArray(raw) ? raw.map(String) : String(raw ?? "").split(",")).map((t) => t.trim()).filter(Boolean)
      if (tags.length > f.max || tags.some((t) => t.length > 30)) return fail(`${f.label}: at most ${f.max} tags, each 30 characters or fewer.`)
      if (f.required && tags.length === 0) return fail(`${f.label} is required.`)
      if (tags.length > 0) item[f.name] = tags
      continue
    }

    const text = raw === undefined || raw === null ? "" : clean(raw)
    if (!text) {
      if (f.required) return fail(`${f.label} is required.`)
      continue
    }

    if (f.type === "number") {
      const n = Number(text)
      if (!Number.isInteger(n) || n < 1900 || n > 2100) return fail(`${f.label} must be a four-digit year.`)
      item[f.name] = n
      continue
    }
    if (text.length > f.max) return fail(`${f.label} is too long (${f.max} characters max).`)
    if (f.type === "url" && !isHttpUrl(text)) return fail(`${f.label} must start with http:// or https://.`)
    if (f.type === "date" && !/^\d{4}-\d{2}-\d{2}$/.test(text)) return fail(`${f.label} must look like 2026-10-23.`)
    if (f.type === "select" && !f.options?.includes(text)) return fail(`${f.label} must be one of: ${f.options?.join(", ")}.`)
    item[f.name] = text
  }
  return { ok: true, value: item }
}

/** Links must be http(s) or mailto, so nothing like javascript: can reach an href. */
const isSafeHref = (href: string) => isHttpUrl(href) || /^mailto:[^\s@]+@[^\s@]+$/.test(href)

export function validateProfile(raw: unknown): Result<Profile> {
  if (!isRecord(raw)) return fail("profile must be an object.")
  const profile = { ...emptyDoc.profile, links: [] as Link[] }

  for (const [key, max] of Object.entries(PROFILE_LIMITS) as [keyof typeof PROFILE_LIMITS, number][]) {
    const value = raw[key] === undefined || raw[key] === null ? "" : clean(raw[key])
    if (value.length > max) return fail(`profile.${key} is too long (${max} characters max).`)
    profile[key] = value
  }
  if (profile.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) return fail("profile.email is not a valid email address.")

  const links = raw.links ?? []
  if (!Array.isArray(links) || links.length > 12) return fail("profile.links must be a list of at most 12 links.")
  for (const l of links) {
    if (!isRecord(l)) return fail("Each link needs a label and an href.")
    const label = clean(l.label ?? "")
    const href = clean(l.href ?? "")
    if (!label || label.length > 40) return fail("Each link needs a label of 40 characters or fewer.")
    if (!isSafeHref(href)) return fail(`Link "${label}" must start with https:// or mailto:.`)
    profile.links.push({ label, href })
  }
  return { ok: true, value: profile }
}

export function validateSection(raw: unknown): Result<Section> {
  if (!isRecord(raw)) return fail("Each section must be an object.")
  const key = clean(raw.key ?? "")
  const title = clean(raw.title ?? "")
  const layoutKey = String(raw.layout ?? "") as LayoutKey

  if (!isSlug(key)) return fail(`Section key "${key}" must use lowercase letters, numbers and single hyphens.`)
  if (RESERVED_KEYS.has(key)) return fail(`Section key "${key}" is reserved. Pick another.`)
  if (!title || title.length > 40) return fail(`Section "${key}" needs a title of 40 characters or fewer.`)
  const layout = layouts[layoutKey]
  if (!layout) return fail(`Section "${key}" has an unknown layout "${layoutKey}". Use one of: ${layoutKeys.join(", ")}.`)

  const rawItems = raw.items ?? []
  if (!Array.isArray(rawItems) || rawItems.length > 500) return fail(`Section "${key}" items must be a list of at most 500.`)

  const items: Item[] = []
  const seen = new Set<string>()
  for (const r of rawItems) {
    if (!isRecord(r)) return fail(`Section "${key}" has an entry that is not an object.`)
    const result = validateItem(layout, r, String(r.id ?? ""), r.visible !== false)
    if (!result.ok) return fail(`${key}: ${result.error}`)
    if (seen.has(result.value.id)) return fail(`${key}: the id "${result.value.id}" is used twice.`)
    seen.add(result.value.id)
    items.push(result.value)
  }

  return { ok: true, value: { key, title, layout: layoutKey, home: raw.home !== false, menu: raw.menu !== false, items } }
}

/** Checks a whole document. Every save goes through this, so Redis never holds a broken site. */
export function validateDoc(raw: unknown): Result<SiteDoc> {
  if (!isRecord(raw)) return fail("The document must be a JSON object.")
  const profile = validateProfile(raw.profile)
  if (!profile.ok) return profile

  const rawSections = raw.sections ?? []
  if (!Array.isArray(rawSections) || rawSections.length > 30) return fail("sections must be a list of at most 30.")

  const sections: Section[] = []
  const keys = new Set<string>()
  // Project and post addresses share one URL space per layout, so they must be unique across sections.
  const pages = new Set<string>()
  for (const s of rawSections) {
    const result = validateSection(s)
    if (!result.ok) return result
    const section = result.value
    if (keys.has(section.key)) return fail(`The section key "${section.key}" is used twice.`)
    keys.add(section.key)
    if (layouts[section.layout].editableId) {
      for (const item of section.items) {
        const page = `${section.layout}/${item.id}`
        if (pages.has(page)) return fail(`The address "${item.id}" is used by two ${section.layout}.`)
        pages.add(page)
      }
    }
    sections.push(section)
  }

  return { ok: true, value: { version: 2, profile: profile.value, sections } }
}

/** Sorted the way the public site shows them. */
export function arrange(layout: LayoutDef, items: Item[]) {
  if (layout.sort !== "date") return items
  return [...items].sort((a, b) => String(b.date ?? "").localeCompare(String(a.date ?? "")))
}

export function formatDate(iso: string) {
  const date = new Date(`${iso}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleDateString("en-CA", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" })
}

/** Reads a field as display text. */
export const str = (value: Value) => (value === undefined ? "" : Array.isArray(value) ? value.join(", ") : String(value))

/** "maksym" from "Maksym Syagrovskyy", used for the small header logo. */
export const firstName = (name: string) => name.split(/\s+/)[0]?.toLowerCase() ?? ""

/** Projects marked "show on the home page". */
export const isFeatured = (i: Item) => i.featured === "yes"
