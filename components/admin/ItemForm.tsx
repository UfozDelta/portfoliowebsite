'use client'

import { useActionState } from 'react'
import { saveItem, type FormState } from '@/app/admin/actions'
import { str, type Item, type LayoutDef } from '@/lib/schema'
import { button, input, label } from './styles'

interface ItemFormProps {
  sectionKey: string
  layout: LayoutDef
  item?: Item
  isNew: boolean
}

/** One form for every layout: the fields come from the layout's definition in lib/schema.ts. */
export const ItemForm = ({ sectionKey, layout, item, isNew }: ItemFormProps) => {
  const [state, action, pending] = useActionState<FormState, FormData>(saveItem, {})

  return (
    <form action={action} className="mt-8 space-y-5">
      <input type="hidden" name="section" value={sectionKey} />
      <input type="hidden" name="isNew" value={isNew ? '1' : '0'} />
      {!layout.editableId && <input type="hidden" name="id" value={item?.id ?? ''} />}

      {layout.editableId && (
        <div>
          <label htmlFor="id" className={label}>{layout.idLabel ?? 'address'}</label>
          <input
            id="id"
            name="id"
            required
            maxLength={60}
            defaultValue={item?.id}
            readOnly={!isNew}
            spellCheck={false}
            autoCapitalize="none"
            className={`${input} ${isNew ? '' : 'text-muted-foreground'}`}
          />
        </div>
      )}

      {layout.fields.map((f) => {
        const value = item?.[f.name]
        const common = { id: f.name, name: f.name, required: f.required, defaultValue: value === undefined ? undefined : str(value) }
        return (
          <div key={f.name}>
            <label htmlFor={f.name} className={label}>{f.label}</label>
            {f.type === 'textarea' ? (
              <textarea {...common} rows={f.max > 1000 ? 14 : 3} maxLength={f.max} className={`${input} leading-relaxed`} />
            ) : f.type === 'number' ? (
              <input {...common} type="number" inputMode="numeric" min={1900} max={2100} className={input} />
            ) : f.type === 'date' ? (
              <input {...common} type="date" className={input} />
            ) : f.type === 'select' ? (
              <select {...common} defaultValue={common.defaultValue ?? ''} className={input}>
                {!f.required && <option value="">none</option>}
                {f.options?.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            ) : (
              <input
                {...common}
                type={f.type === 'url' ? 'url' : 'text'}
                inputMode={f.type === 'url' ? 'url' : undefined}
                autoCapitalize={f.type === 'url' ? 'none' : undefined}
                maxLength={f.type === 'tags' ? undefined : f.max}
                placeholder={f.type === 'tags' ? 'Python, Next.js, PostgreSQL' : undefined}
                className={input}
              />
            )}
          </div>
        )
      })}

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="visible" defaultChecked={item?.visible ?? true} className="h-4 w-4 accent-[hsl(var(--primary))]" />
        Show on the site
      </label>

      {state.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}

      <button type="submit" disabled={pending} className={button}>
        {pending ? 'Saving...' : isNew ? `Add ${layout.singular}` : 'Save changes'}
      </button>
    </form>
  )
}
