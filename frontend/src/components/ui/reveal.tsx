import {
  useEffect,
  useState,
  type CSSProperties,
  type ElementType,
  type PointerEventHandler,
  type ReactNode,
} from 'react'
import { useInView } from '@/hooks/use-in-view'
import { cn } from '@/lib/cn'

/**
 * Fades and slides its children up the first time they scroll into view.
 * The stagger delay is dropped once the reveal has played, so later hover
 * effects on the same element are not delayed.
 */
export function Reveal({
  as: Tag = 'div',
  delay = 0,
  className,
  onPointerMove,
  children,
}: {
  as?: ElementType
  /** Stagger delay in ms. */
  delay?: number
  className?: string
  onPointerMove?: PointerEventHandler<HTMLElement>
  children: ReactNode
}) {
  const { ref, inView } = useInView<HTMLElement>()
  const [settled, setSettled] = useState(false)

  useEffect(() => {
    if (!inView) return
    const timer = window.setTimeout(() => setSettled(true), delay + 700)
    return () => window.clearTimeout(timer)
  }, [inView, delay])

  return (
    <Tag
      ref={ref}
      data-visible={inView}
      className={cn('reveal', className)}
      style={{ '--d': `${settled ? 0 : delay}ms` } as CSSProperties}
      onPointerMove={onPointerMove}
    >
      {children}
    </Tag>
  )
}
