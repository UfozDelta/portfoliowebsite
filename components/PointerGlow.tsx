'use client'

import { useEffect, useRef } from 'react'

const SIZE = 320

/**
 * A patch of the dot grid that turns blue around the mouse pointer.
 * It is the same 24px dot pattern as .dot-grid, drawn in the accent colour and moved with
 * transform only; its background is shifted back so its dots sit exactly on the grid's dots.
 * Desktop pointers only, and off for reduced motion (see .dot-glow in globals.css).
 */
export function PointerGlow() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    const allowed = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    if (!el || !allowed.matches) return

    let frame = 0
    let x = 0
    let y = 0
    const draw = () => {
      frame = 0
      const left = x - SIZE / 2
      const top = y - SIZE / 2
      el.style.transform = `translate3d(${left}px, ${top}px, 0)`
      el.style.backgroundPosition = `${-left}px ${-top}px`
    }
    const onMove = (e: PointerEvent) => {
      x = e.clientX
      y = e.clientY
      el.dataset.on = ''
      if (!frame) frame = requestAnimationFrame(draw)
    }
    const onLeave = () => delete el.dataset.on

    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return <div ref={ref} className="dot-glow" aria-hidden="true" style={{ width: SIZE, height: SIZE }} />
}
