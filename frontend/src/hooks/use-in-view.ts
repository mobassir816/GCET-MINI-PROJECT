import { useEffect, useRef, useState } from 'react'

/**
 * True once the element has scrolled into view. With `once` (default) it stays
 * true afterwards. Falls back to "visible" where IntersectionObserver is missing
 * (older browsers, jsdom tests) so content is never left hidden.
 */
export function useInView<T extends Element>({
  threshold = 0.15,
  once = true,
}: { threshold?: number; once?: boolean } = {}) {
  const ref = useRef<T | null>(null)
  const unsupported = typeof IntersectionObserver === 'undefined'
  const [inView, setInView] = useState(unsupported)

  useEffect(() => {
    const node = ref.current
    if (!node || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return
        if (entry.isIntersecting) {
          setInView(true)
          if (once) observer.disconnect()
        } else if (!once) {
          setInView(false)
        }
      },
      { threshold },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [threshold, once])

  return { ref, inView }
}
