import { unstable_rethrow } from "next/navigation"
import { cache } from "react"
import { arrange, emptyDoc, layouts, validateDoc, type Item, type LayoutKey, type Section, type SiteDoc } from "@/lib/schema"
import { readDoc } from "@/lib/store"

/**
 * Everything comes from Redis. There is no copy in the code: if Redis is empty or unreachable,
 * the site renders with no content rather than stale content.
 * Wrapped in cache() so the layout, page and metadata share one Redis read per request.
 */
export const loadDoc = cache(async (): Promise<SiteDoc> => {
  try {
    const raw = await readDoc<unknown>()
    if (!raw) return emptyDoc
    const result = validateDoc(raw)
    if (!result.ok) {
      console.error(`Stored site document is invalid: ${result.error}`)
      return emptyDoc
    }
    return result.value
  } catch (error) {
    // The Redis client fetches with no-store, which makes Next.js throw an internal signal
    // to render the page per request. Let that through instead of treating it as a failure.
    unstable_rethrow(error)
    console.error("Could not read the site document from Redis.", error)
    return emptyDoc
  }
})

export async function getProfile() {
  return (await loadDoc()).profile
}

/** Every section with only its visible items, arranged the way the public site shows them. */
export async function getSections(): Promise<Section[]> {
  return (await loadDoc()).sections.map((s) => ({
    ...s,
    items: arrange(layouts[s.layout], s.items.filter((i) => i.visible)),
  }))
}

/** The first section using a layout, for pages that belong to one layout (blog, whoami facts). */
export async function getFirst(layout: LayoutKey): Promise<Section | undefined> {
  return (await getSections()).find((s) => s.layout === layout)
}

/** Visible projects from every projects section, in page order, each with its section key. */
export async function getProjects(): Promise<(Item & { section: string })[]> {
  return (await getSections())
    .filter((s) => s.layout === "projects")
    .flatMap((s) => s.items.map((i) => ({ ...i, section: s.key })))
}

export async function getProject(slug: string) {
  return (await getProjects()).find((p) => p.id === slug)
}
