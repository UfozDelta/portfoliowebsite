'use client'

import { useActionState } from 'react'
import { addSection, updateSection, type FormState } from '@/app/admin/actions'
import type { LayoutDef, Section } from '@/lib/schema'
import { button, ghost, input, label } from './styles'

const check = 'h-4 w-4 accent-[hsl(var(--primary))]'

/** Rename a section and choose where it shows. */
export const SectionSettings = ({ section }: { section: Section }) => {
  const [state, action, pending] = useActionState<FormState, FormData>(updateSection, {})
  const id = (name: string) => `${section.key}-${name}`

  return (
    <form action={action} className="mt-3 space-y-3 border border-border p-3">
      <input type="hidden" name="key" value={section.key} />
      <div>
        <label htmlFor={id('title')} className={label}>title (shown as ~/title)</label>
        <input id={id('title')} name="title" required maxLength={40} defaultValue={section.title} className={input} />
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" name="home" defaultChecked={section.home} className={check} />
          Show on home page
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="menu" defaultChecked={section.menu} className={check} />
          Show in menu
        </label>
      </div>
      <p className="font-pixel text-xs text-muted-foreground">
        key: {section.key} / layout: {section.layout}
      </p>
      {state.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
      {state.saved && <p role="status" className="text-sm text-primary">Saved.</p>}
      <button type="submit" disabled={pending} className={ghost}>
        {pending ? 'saving...' : 'save section'}
      </button>
    </form>
  )
}

/** Add a section by giving it a title and picking a layout. */
export const NewSectionForm = ({ layouts }: { layouts: LayoutDef[] }) => {
  const [state, action, pending] = useActionState<FormState, FormData>(addSection, {})

  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="new-title" className={label}>title (for example awards)</label>
          <input id="new-title" name="title" required maxLength={40} className={input} />
        </div>
        <div>
          <label htmlFor="new-key" className={label}>key, optional (the #anchor; made from the title if empty)</label>
          <input id="new-key" name="key" maxLength={60} spellCheck={false} autoCapitalize="none" className={input} />
        </div>
      </div>
      <div>
        <label htmlFor="new-layout" className={label}>layout</label>
        <select id="new-layout" name="layout" required defaultValue="" className={input}>
          <option value="" disabled>pick one</option>
          {layouts.map((l) => (
            <option key={l.key} value={l.key}>
              {l.key}: {l.description}
            </option>
          ))}
        </select>
      </div>
      {state.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
      {state.saved && <p role="status" className="text-sm text-primary">Section added at the bottom. Move it with up and down.</p>}
      <button type="submit" disabled={pending} className={button}>
        {pending ? 'Adding...' : 'Add section'}
      </button>
    </form>
  )
}
