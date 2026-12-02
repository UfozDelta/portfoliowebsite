'use client'

import { useState } from 'react'

export const CopyEmail = ({ email }: { email: string }) => {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      window.location.href = `mailto:${email}`
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="text-sm text-muted-foreground transition-[color,border-color,transform] duration-150 ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [@media(hover:hover)]:hover:text-primary"
      aria-live="polite"
    >
      {copied ? 'copied' : 'copy email'}
    </button>
  )
}
