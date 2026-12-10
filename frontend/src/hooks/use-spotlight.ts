import type { PointerEvent } from 'react'

/** onPointerMove handler that feeds the cursor position to the CSS spotlight (--mx / --my). */
export function spotlightMove(event: PointerEvent<HTMLElement>) {
  const el = event.currentTarget
  const rect = el.getBoundingClientRect()
  el.style.setProperty('--mx', `${event.clientX - rect.left}px`)
  el.style.setProperty('--my', `${event.clientY - rect.top}px`)
}
