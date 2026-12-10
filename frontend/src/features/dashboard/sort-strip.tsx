import { useEffect, useState } from 'react'
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion'
import { useInView } from '@/hooks/use-in-view'
import { Reveal } from '@/components/ui/reveal'
import { advance, barState, createSortState } from './bubble-sort-state'

/** How often the sort takes one step, in milliseconds. */
const STEP_MS = 70

/**
 * A live, looping bubble sort. It only runs while on screen, and stays a still
 * picture for visitors who prefer reduced motion.
 */
export function SortStrip() {
  const reduced = usePrefersReducedMotion()
  const { ref, inView } = useInView<HTMLElement>({ threshold: 0.2, once: false })
  const [state, setState] = useState(() => createSortState())

  useEffect(() => {
    if (reduced || !inView) return
    const timer = window.setInterval(() => setState((current) => advance(current)), STEP_MS)
    return () => window.clearInterval(timer)
  }, [reduced, inView])

  return (
    <section
      ref={ref}
      aria-label="Live bubble sort animation"
      className="border-b border-border bg-gradient-to-b from-background to-surface-sunken"
    >
      <Reveal className="mx-auto max-w-7xl px-4 pb-7 pt-9 sm:px-6">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-[15px] font-semibold tracking-[-0.015em]">
            Watch an algorithm think — bubble sort, live
          </h2>
          <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
            comparisons {state.compares} · swaps {state.swaps}
          </span>
        </div>

        <div className="sort-bars" aria-hidden="true">
          {state.values.map((value, index) => (
            <span
              key={index}
              className="sort-bar"
              data-state={barState(state, index)}
              style={{ height: `${value}%` }}
            />
          ))}
        </div>

        <div className="mt-3 flex gap-4 font-mono text-[10.5px] text-muted-foreground" aria-hidden="true">
          <Legend color="var(--primary)" label="comparing" />
          <Legend color="var(--warning)" label="swapping" />
          <Legend color="var(--success)" label="in place" />
        </div>
      </Reveal>
    </section>
  )
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="size-2 rounded-[2px]" style={{ background: color }} />
      {label}
    </span>
  )
}
