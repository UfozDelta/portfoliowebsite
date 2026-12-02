'use client'

import { useActionState, useState } from 'react'
import { saveJson, type FormState } from '@/app/admin/actions'
import { button, ghost, input } from './styles'

/** The whole site as one JSON document: edit, check and save, or download a backup. */
export const JsonEditor = ({ initial }: { initial: string }) => {
  const [state, action, pending] = useActionState<FormState, FormData>(saveJson, {})
  const [text, setText] = useState(initial)

  const download = () => {
    const blob = new Blob([text], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `site-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const format = () => {
    try {
      setText(JSON.stringify(JSON.parse(text), null, 2))
    } catch {
      // Leave it as typed; saving shows the parse error.
    }
  }

  return (
    <form action={action} className="mt-8 space-y-4">
      <textarea
        name="json"
        aria-label="Site document as JSON"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={32}
        spellCheck={false}
        autoCapitalize="none"
        className={`${input} font-mono text-sm leading-relaxed`}
      />
      {state.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
      {state.saved && <p role="status" className="text-sm text-primary">Saved. The site is updated.</p>}
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={pending} className={button}>
          {pending ? 'Checking...' : 'Check and save'}
        </button>
        <button type="button" onClick={format} className={ghost}>
          tidy
        </button>
        <button type="button" onClick={download} className={ghost}>
          download backup
        </button>
        <button type="button" onClick={() => setText(initial)} className={ghost}>
          undo changes
        </button>
      </div>
    </form>
  )
}
