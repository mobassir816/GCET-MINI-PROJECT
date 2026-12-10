import { cn } from '@/lib/cn'
import type { AlgorithmTrace } from '../algorithms/types'
import type { VisualizerKind } from '../content/catalog'
import {
  comparisonsIn,
  halvingSequence,
  pointerLabels,
} from './trace-insights'

const SPACE_STATE: Record<VisualizerKind, string> = {
  array:
    'The array plus a few indices and a counter stay in memory; nothing else has to grow with the input.',
  heap: 'The heap lives in the array itself; only an index walks up or down during a sift.',
  list: 'A head/cursor pointer and a couple of rewired links are all that is kept between steps.',
  tree: 'The root-to-node path is the working state, so memory follows the height of the tree.',
  graph:
    'The visited set and the frontier are the extra memory; they grow with the number of nodes.',
  linear: 'The items on screen are the memory held — it grows with the number of pushes, not the steps.',
  board: 'The columns chosen so far and the recursion path are the memory; it follows the board size.',
}

const GUIDES: Record<VisualizerKind, string[]> = {
  array: [
    'Comparisons and swaps mark the repeated work.',
  ],
  heap: [
    'Sift comparisons follow one root-to-leaf path.',
  ],
  list: [
    'Follow the cursor and rewired links; working memory stays O(1).',
  ],
  tree: [
    'Comparisons follow a single root-to-leaf path (tree height).',
  ],
  graph: [
    'Breadth-first and depth-first visit each node and each edge once.',
    'Watch the visited set and the frontier: those are the extra memory, and they grow with the graph.',
  ],
  linear: [
    'Each push, pop, enqueue, or dequeue is one operation; the items on screen are the stored data.',
  ],
  board: [
    'The board shows the columns chosen so far; recursion depth is the extra space.',
  ],
}

/**
 * Explains, in terms of what the visualiser actually shows, why the recorded
 * time and space estimates hold. Every number is derived from the trace.
 */
export function ComplexityExplainer({
  trace,
  visualizer,
  className,
}: {
  trace: AlgorithmTrace
  visualizer: VisualizerKind
  className?: string
}) {
  const comparisons = comparisonsIn(trace.steps)
  const halving = halvingSequence(trace)
  const pointers = pointerLabels(trace.steps)

  return (
    <div className={cn('space-y-3', className)}>
      <section className="mac-panel px-3.5 py-3">
        <h3 className="text-xs font-medium text-muted-foreground">
          Time — what repeats
        </h3>
        <p className="mt-1.5 font-mono text-[10.5px] tabular-nums text-muted-foreground">
          {comparisons} comparison{comparisons === 1 ? '' : 's'} · {trace.steps.length} step
          {trace.steps.length === 1 ? '' : 's'}
        </p>
        {comparisons > 0 && halving.length > 0 ? (
          <p className="mt-1.5 text-xs leading-relaxed text-foreground">
            Every comparison removes half of the remaining candidates, so the count grows like log₂ n — that is the O(log n) above.
          </p>
        ) : null}

        {halving.length > 0 ? (
          <>
            <div
              className="mt-2.5 flex flex-wrap items-center gap-1.5"
              aria-label={`Candidates remaining per level: ${halving.join(', ')}`}
            >
              {halving.map((length, index) => (
                <span key={`${length}-${index}`} className="flex items-center gap-1.5">
                  {index > 0 ? (
                    <span className="text-[10px] text-muted-foreground" aria-hidden="true">
                      →
                    </span>
                  ) : null}
                  <span className="rounded-md border border-border bg-surface px-1.5 py-0.5 font-mono text-[10.5px] tabular-nums text-foreground">
                    {length}
                  </span>
                </span>
              ))}
            </div>
            <p className="mt-1.5 text-[11px] text-muted-foreground">
              candidates left after each comparison
            </p>
          </>
        ) : null}
      </section>

      <section className="mac-panel px-3.5 py-3">
        <h3 className="text-xs font-medium text-muted-foreground">
          Space — what is kept
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-foreground">
          {pointers.length > 0 ? (
            <>
              The only working state is{' '}
              <span className="font-mono text-[11px] tabular-nums">
                {pointers.join(', ')}
              </span>{' '}
              — a fixed number of slots, whatever the input size.
            </>
          ) : (
            SPACE_STATE[visualizer]
          )}
        </p>
        <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
          The step history is a recording cost for the debugger, not memory used by the algorithm.
        </p>
      </section>

      <section>
        <h3 className="text-xs font-medium text-muted-foreground">
          How to read this trace
        </h3>
        <ul className="mt-1.5 space-y-1.5 text-xs leading-relaxed text-muted-foreground">
          {GUIDES[visualizer].map((guide) => (
            <li key={guide} className="flex gap-2">
              <span className="text-primary" aria-hidden="true">
                •
              </span>
              {guide}
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
