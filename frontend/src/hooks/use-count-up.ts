import { useEffect, useState } from 'react'
import { usePrefersReducedMotion } from './use-prefers-reduced-motion'

/** Eases a number from 0 up to `target` (ease-out cubic). Jumps straight to it for reduced motion. */
export function useCountUp(target: number, { duration = 1100, delay = 500 } = {}): number {
  const reduced = usePrefersReducedMotion()
  const [value, setValue] = useState(0)

  useEffect(() => {
    if (reduced) return
    let frame = 0
    const start = performance.now() + delay
    const tick = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - start) / duration))
      setValue(Math.round(target * (1 - Math.pow(1 - progress, 3))))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target, duration, delay, reduced])

  return reduced ? target : value
}
