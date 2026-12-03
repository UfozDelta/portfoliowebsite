'use client'

import { useEffect, useLayoutEffect, useState } from 'react'

/** The hero name, typed out once per session. The full name is always in the HTML for screen readers and search. */
export function TypedName({ name }: { name: string }) {
  const [shown, setShown] = useState(name)

  // Before paint: if the inline script marked this visit for typing, start from empty.
  useLayoutEffect(() => {
    const root = document.documentElement
    if (!root.hasAttribute('data-typing')) return
    setShown('')
    root.removeAttribute('data-typing')
    try { sessionStorage.setItem('typed', '1') } catch {}
  }, [])

  // Type one character at a time; about 450ms in total, each step between 25 and 60ms.
  useEffect(() => {
    if (shown === name) return
    const step = Math.min(60, Math.max(25, Math.round(450 / Math.max(name.length, 1))))
    const t = setTimeout(() => setShown(name.slice(0, shown.length + 1)), shown === '' ? 120 : step)
    return () => clearTimeout(t)
  }, [shown, name])

  return (
    <>
      <span className="sr-only">{name}</span>
      <span aria-hidden="true" className="typed-text">{shown}</span>
    </>
  )
}
