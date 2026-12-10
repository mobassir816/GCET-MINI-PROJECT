import { useRef, type PointerEvent, type ReactNode } from 'react'
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion'
import { cn } from '@/lib/cn'

/**
 * Leans its children toward the mouse and adds a soft light glare.
 * Mouse only: touch and pen input, and reduced-motion users, get no tilt.
 */
export function TiltCard({
  children,
  className,
  maxX = 7,
  maxY = 9,
}: {
  children: ReactNode
  className?: string
  /** Maximum rotation around the X axis, in degrees. */
  maxX?: number
  /** Maximum rotation around the Y axis, in degrees. */
  maxY?: number
}) {
  const cardRef = useRef<HTMLDivElement | null>(null)
  const reduced = usePrefersReducedMotion()

  function onMove(event: PointerEvent<HTMLDivElement>) {
    const card = cardRef.current
    if (!card || reduced || event.pointerType !== 'mouse') return
    const rect = card.getBoundingClientRect()
    const px = (event.clientX - rect.left) / rect.width
    const py = (event.clientY - rect.top) / rect.height
    card.dataset.live = 'true'
    card.style.setProperty('--ry', `${((px - 0.5) * 2 * maxY).toFixed(2)}deg`)
    card.style.setProperty('--rx', `${((0.5 - py) * 2 * maxX).toFixed(2)}deg`)
    card.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`)
    card.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`)
    card.style.setProperty('--go', '1')
  }

  function onLeave() {
    const card = cardRef.current
    if (!card) return
    card.dataset.live = 'false'
    card.style.setProperty('--rx', '0deg')
    card.style.setProperty('--ry', '0deg')
    card.style.setProperty('--go', '0')
  }

  return (
    <div className="tilt-scene" onPointerMove={onMove} onPointerLeave={onLeave}>
      <div ref={cardRef} className={cn('tilt-card', className)}>
        <div className="tilt-glare" aria-hidden="true" />
        {children}
      </div>
    </div>
  )
}
