import type { CSSProperties } from 'react'
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion'

interface Floater {
  label: string
  /** Horizontal position. Kept to the edges so the headline stays readable. */
  x: string
  /** Seconds for one trip from the bottom to the top. */
  duration: number
  /** Negative start offset (seconds) so cells are already spread out on load. */
  offset: number
  tilt: number
  opacity: number
  size: string
  blur: string
  hot?: boolean
}

const floaters: Floater[] = [
  { label: '7', x: '5%', duration: 16, offset: 0, tilt: -6, opacity: 0.5, size: '3.1rem', blur: '0px' },
  { label: '23', x: '11%', duration: 20, offset: 3, tilt: 8, opacity: 0.55, size: '2.6rem', blur: '0px', hot: true },
  { label: 'mid', x: '18%', duration: 18, offset: 7, tilt: -10, opacity: 0.4, size: '2.4rem', blur: '1px', hot: true },
  { label: 'O(n)', x: '24%', duration: 22, offset: 1, tilt: 6, opacity: 0.35, size: '3.4rem', blur: '2px' },
  { label: '16', x: '76%', duration: 17, offset: 9, tilt: -4, opacity: 0.5, size: '2.8rem', blur: '0px' },
  { label: 'swap', x: '82%', duration: 21, offset: 4, tilt: 11, opacity: 0.4, size: '3.2rem', blur: '1px' },
  { label: '42', x: '88%', duration: 19, offset: 11, tilt: -9, opacity: 0.5, size: '2.6rem', blur: '0px' },
  { label: '56', x: '94%', duration: 23, offset: 6, tilt: 5, opacity: 0.4, size: '3rem', blur: '2px' },
  { label: 'low', x: '8%', duration: 24, offset: 13, tilt: 9, opacity: 0.35, size: '2.4rem', blur: '2px' },
  { label: '5', x: '90%', duration: 26, offset: 15, tilt: -7, opacity: 0.45, size: '2.5rem', blur: '1px' },
]

/** Decorative array cells that drift up behind the hero. Hidden from screen readers. */
export function FloatingCells() {
  const reduced = usePrefersReducedMotion()
  if (reduced) return null

  return (
    <div className="floaters" aria-hidden="true">
      {floaters.map((item, index) => (
        <span
          key={item.label + item.x}
          className={item.hot ? 'floater hot' : 'floater'}
          style={
            {
              '--x': item.x,
              '--t': `${item.duration}s`,
              '--w': `-${item.offset}s`,
              '--r0': `${item.tilt}deg`,
              '--r1': `${-item.tilt}deg`,
              '--o': item.opacity,
              '--s': item.size,
              '--b': item.blur,
              '--dx': `${((index % 3) - 1) * 40}px`,
            } as CSSProperties
          }
        >
          {item.label}
        </span>
      ))}
    </div>
  )
}
