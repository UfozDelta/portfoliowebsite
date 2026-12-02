'use client'

import { useActionState } from 'react'
import { saveProfile, type FormState } from '@/app/admin/actions'
import type { Profile } from '@/lib/schema'
import { button, input, label } from './styles'

const fields: { name: Exclude<keyof Profile, 'links'>; label: string; rows?: number; max: number }[] = [
  { name: 'name', label: 'name', max: 80 },
  { name: 'tagline', label: 'tagline', max: 120 },
  { name: 'email', label: 'email', max: 200 },
  { name: 'bio', label: 'bio (blank line between paragraphs)', rows: 8, max: 4000 },
  { name: 'story', label: 'whoami story (longer, blank line between paragraphs)', rows: 10, max: 8000 },
  { name: 'now', label: 'now (what you are working on)', rows: 2, max: 400 },
  { name: 'availability', label: 'availability (contact section)', rows: 2, max: 400 },
]

export const ProfileForm = ({ profile }: { profile: Profile }) => {
  const [state, action, pending] = useActionState<FormState, FormData>(saveProfile, {})

  return (
    <form action={action} className="space-y-5">
      {fields.map((f) => (
        <div key={f.name}>
          <label htmlFor={f.name} className={label}>{f.label}</label>
          {f.rows ? (
            <textarea id={f.name} name={f.name} rows={f.rows} maxLength={f.max} defaultValue={profile[f.name]} className={`${input} leading-relaxed`} />
          ) : (
            <input id={f.name} name={f.name} maxLength={f.max} defaultValue={profile[f.name]} className={input} />
          )}
        </div>
      ))}
      <div>
        <label htmlFor="links" className={label}>links, one per line as: Label | https://...</label>
        <textarea
          id="links"
          name="links"
          rows={5}
          spellCheck={false}
          defaultValue={profile.links.map((l) => `${l.label} | ${l.href}`).join('\n')}
          className={`${input} font-mono text-sm`}
        />
      </div>
      {state.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
      {state.saved && <p role="status" className="text-sm text-primary">Saved.</p>}
      <button type="submit" disabled={pending} className={button}>
        {pending ? 'Saving...' : 'Save profile'}
      </button>
    </form>
  )
}
