"use server"

import { randomUUID } from "node:crypto"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { checkPassword, endSession, requireAdmin, startSession } from "@/lib/auth"
import { loadDoc } from "@/lib/data"
import { layoutKeys, layouts, validateDoc, validateItem, validateProfile, type LayoutKey, type SiteDoc } from "@/lib/schema"
import { hasDb, writeDoc } from "@/lib/store"

export interface FormState {
  error?: string
  saved?: boolean
}

const NO_STORE = "Redis is not connected, so nothing can be saved."

const text = (data: FormData, key: string) => String(data.get(key) ?? "").trim()

/**
 * Loads the document, applies a change, checks the whole result and saves it.
 * `change` returns an error message to stop without saving.
 */
async function mutate(change: (doc: SiteDoc) => string | void): Promise<FormState> {
  await requireAdmin()
  if (!hasDb) return { error: NO_STORE }
  const doc = structuredClone(await loadDoc())
  const problem = change(doc)
  if (problem) return { error: problem }
  const checked = validateDoc(doc)
  if (!checked.ok) return { error: checked.error }
  await writeDoc(checked.value)
  // Everything public reads from the one document, so refresh all of it.
  revalidatePath("/", "layout")
  return { saved: true }
}

export async function login(_prev: FormState, data: FormData): Promise<FormState> {
  if (!checkPassword(String(data.get("password") ?? ""))) {
    // Slows down guessing. Add a Vercel firewall rate limit on /admin/login for real protection.
    await new Promise((resolve) => setTimeout(resolve, 800))
    return { error: "Wrong password." }
  }
  await startSession()
  redirect("/admin")
}

export async function logout() {
  await endSession()
  redirect("/admin/login")
}

/* ---------- profile ---------- */

/** Links are typed one per line as "Label | https://...". */
function parseLinks(raw: string) {
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, ...rest] = line.split("|")
      return { label: label.trim(), href: rest.join("|").trim() }
    })
}

export async function saveProfile(_prev: FormState, data: FormData): Promise<FormState> {
  const result = validateProfile({
    name: text(data, "name"),
    tagline: text(data, "tagline"),
    bio: String(data.get("bio") ?? ""),
    story: String(data.get("story") ?? ""),
    now: text(data, "now"),
    availability: text(data, "availability"),
    email: text(data, "email"),
    links: parseLinks(String(data.get("links") ?? "")),
  })
  if (!result.ok) return { error: result.error }
  return mutate((doc) => {
    doc.profile = result.value
  })
}

/* ---------- sections ---------- */

export async function addSection(_prev: FormState, data: FormData): Promise<FormState> {
  const title = text(data, "title")
  const layout = text(data, "layout") as LayoutKey
  const key = text(data, "key") || title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
  if (!layoutKeys.includes(layout)) return { error: "Pick a layout." }
  const result = await mutate((doc) => {
    if (doc.sections.some((s) => s.key === key)) return `A section with the key "${key}" already exists.`
    doc.sections.push({ key, title, layout, home: true, menu: true, items: [] })
  })
  return result.error ? result : { saved: true }
}

export async function updateSection(_prev: FormState, data: FormData): Promise<FormState> {
  const key = text(data, "key")
  return mutate((doc) => {
    const section = doc.sections.find((s) => s.key === key)
    if (!section) return "That section no longer exists."
    section.title = text(data, "title")
    section.home = data.get("home") === "on"
    section.menu = data.get("menu") === "on"
  })
}

export async function moveSection(key: string, direction: "up" | "down", _data?: FormData) {
  await mutate((doc) => {
    const from = doc.sections.findIndex((s) => s.key === key)
    const to = direction === "up" ? from - 1 : from + 1
    if (from < 0 || to < 0 || to >= doc.sections.length) return "Can't move further."
    ;[doc.sections[from], doc.sections[to]] = [doc.sections[to], doc.sections[from]]
  })
}

export async function deleteSection(key: string, _data?: FormData) {
  await mutate((doc) => {
    doc.sections = doc.sections.filter((s) => s.key !== key)
  })
}

/* ---------- entries ---------- */

export async function saveItem(_prev: FormState, data: FormData): Promise<FormState> {
  const sectionKey = text(data, "section")
  const isNew = data.get("isNew") === "1"
  const doc = await loadDoc()
  const section = doc.sections.find((s) => s.key === sectionKey)
  if (!section) return { error: "That section no longer exists." }
  const layout = layouts[section.layout]

  const values: Record<string, string> = {}
  for (const f of layout.fields) values[f.name] = String(data.get(f.name) ?? "")
  const id = layout.editableId ? text(data, "id") : isNew ? randomUUID().slice(0, 8) : text(data, "id")

  const result = validateItem(layout, values, id, data.get("visible") === "on")
  if (!result.ok) return { error: result.error }
  const item = result.value

  const saved = await mutate((d) => {
    const items = d.sections.find((s) => s.key === sectionKey)?.items
    if (!items) return "That section no longer exists."
    const index = items.findIndex((i) => i.id === item.id)
    if (isNew && index >= 0) return `An entry with the address "${item.id}" already exists.`
    if (index >= 0) items[index] = item
    else items.push(item)
  })
  if (saved.error) return saved
  redirect("/admin")
}

function withItems(sectionKey: string, change: (items: SiteDoc["sections"][number]["items"]) => string | void) {
  return mutate((doc) => {
    const section = doc.sections.find((s) => s.key === sectionKey)
    if (!section) return "That section no longer exists."
    return change(section.items)
  })
}

export async function deleteItem(sectionKey: string, id: string, _data?: FormData) {
  await withItems(sectionKey, (items) => {
    const index = items.findIndex((i) => i.id === id)
    if (index >= 0) items.splice(index, 1)
  })
  redirect("/admin")
}

export async function setItemVisible(sectionKey: string, id: string, visible: boolean, _data?: FormData) {
  await withItems(sectionKey, (items) => {
    const item = items.find((i) => i.id === id)
    if (item) item.visible = visible
  })
}

export async function moveItem(sectionKey: string, id: string, direction: "up" | "down", _data?: FormData) {
  await withItems(sectionKey, (items) => {
    const from = items.findIndex((i) => i.id === id)
    const to = direction === "up" ? from - 1 : from + 1
    if (from < 0 || to < 0 || to >= items.length) return "Can't move further."
    ;[items[from], items[to]] = [items[to], items[from]]
  })
}

/* ---------- whole document ---------- */

export async function saveJson(_prev: FormState, data: FormData): Promise<FormState> {
  let parsed: unknown
  try {
    parsed = JSON.parse(String(data.get("json") ?? ""))
  } catch (error) {
    return { error: `That is not valid JSON: ${(error as Error).message}` }
  }
  const checked = validateDoc(parsed)
  if (!checked.ok) return { error: checked.error }
  return mutate((doc) => {
    doc.profile = checked.value.profile
    doc.sections = checked.value.sections
  })
}
