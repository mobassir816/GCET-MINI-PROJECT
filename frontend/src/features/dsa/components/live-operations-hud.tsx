import {
  ArrowRight,
  ArrowRightLeft,
  Calculator,
  Gauge,
  GitCompare,
  Layers,
  Search,
  Zap,
} from 'lucide-react'
import { cn } from '@/lib/cn'
import type { InputSpecificComplexity, LiveOperationsMetrics } from './trace-insights'

export function LiveOperationsHud({
  metrics,
  halving = [],
  inputComplexity,
  className,
}: {
  metrics: LiveOperationsMetrics
  halving?: number[]
  inputComplexity?: InputSpecificComplexity | null
  className?: string
}) {
  return (
    <div
      className={cn(
        'rounded-xl border border-border bg-surface-sunken/60 px-3.5 py-2.5',
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        {/* Telemetry Strip */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 divide-border sm:divide-x">
          <div className="flex items-center gap-1.5">
            <GitCompare className="size-3.5 text-muted-foreground" aria-hidden="true" />
            <span className="text-xs text-muted-foreground">Comparisons</span>
            <span className="font-mono text-xs font-semibold tabular-nums text-foreground">
              {metrics.comparisons}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:pl-4">
            <ArrowRightLeft className="size-3.5 text-muted-foreground" aria-hidden="true" />
            <span className="text-xs text-muted-foreground">Swaps</span>
            <span className="font-mono text-xs font-semibold tabular-nums text-foreground">
              {metrics.swaps}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:pl-4">
            <Calculator className="size-3.5 text-muted-foreground" aria-hidden="true" />
            <span className="text-xs text-muted-foreground">Total Ops</span>
            <span className="font-mono text-xs font-semibold tabular-nums text-foreground">
              {metrics.totalOps}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:pl-4">
            <Layers className="size-3.5 text-muted-foreground" aria-hidden="true" />
            <span className="text-xs text-muted-foreground">Iteration</span>
            <span className="font-mono text-xs font-medium tabular-nums text-foreground">
              {metrics.iteration}
            </span>
          </div>
        </div>

        {/* Search Space Indicator if active */}
        {metrics.searchSpaceRemaining !== null ? (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Search className="size-3.5 text-muted-foreground" aria-hidden="true" />
            <span>Search space:</span>
            <span className="font-mono font-semibold tabular-nums text-foreground">
              {metrics.searchSpaceRemaining}
            </span>
            <span className="text-[11px]">candidate{metrics.searchSpaceRemaining === 1 ? '' : 's'}</span>
          </div>
        ) : null}
      </div>

      {/* Halving Sequence Visualizer (For Binary Search) */}
      {halving.length > 0 ? (
        <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-border/60 pt-2">
          <span className="text-[11px] font-medium text-muted-foreground">
            Halving sequence (<span className="font-mono text-foreground">O(log n)</span>):
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {halving.map((size, index) => {
              const isActive = index === metrics.activeHalvingIndex
              const isPast = index < metrics.activeHalvingIndex
              return (
                <div key={index} className="flex items-center gap-1.5">
                  {index > 0 ? (
                    <ArrowRight className="size-3 text-muted-foreground/60" aria-hidden="true" />
                  ) : null}
                  <span
                    className={cn(
                      'rounded-md px-2 py-0.5 font-mono text-xs tabular-nums transition-colors duration-150',
                      isActive
                        ? 'border border-primary/50 bg-primary-soft font-semibold text-primary'
                        : isPast
                          ? 'border border-border/40 bg-surface text-muted-foreground line-through opacity-60'
                          : 'border border-border bg-surface text-foreground',
                    )}
                  >
                    {size}
                  </span>
                </div>
              )
            })}
          </div>
          <span className="text-[11px] text-muted-foreground">
            (÷2 each step)
          </span>
        </div>
      ) : null}

      {/* Input-Specific Time Complexity & Spectrum Gauge */}
      {inputComplexity ? (
        <div className="mt-2.5 space-y-2 border-t border-border/60 pt-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Gauge className="size-3.5 text-muted-foreground" aria-hidden="true" />
              <span className="text-xs text-muted-foreground">
                Observed Time for this input:
              </span>
              <span
                className={cn(
                  'rounded-md border px-1.5 py-0.5 font-mono text-xs font-semibold tabular-nums',
                  inputComplexity.caseType === 'best' &&
                    'border-success/35 bg-success-soft text-success',
                  inputComplexity.caseType === 'near-best' &&
                    'border-primary/35 bg-primary-soft text-primary',
                  inputComplexity.caseType === 'average' &&
                    'border-border-strong bg-surface text-foreground',
                  inputComplexity.caseType === 'worst' &&
                    'border-danger/35 bg-danger-soft text-danger',
                )}
              >
                {inputComplexity.observedComplexity}
              </span>
              <span className="text-xs text-muted-foreground">
                ({inputComplexity.caseLabel})
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] tabular-nums text-muted-foreground">
              {inputComplexity.inversions !== undefined ? (
                <span>
                  Inversions: <strong className="font-semibold text-foreground">{inputComplexity.inversions}</strong>
                </span>
              ) : null}
              {inputComplexity.passesExecuted !== undefined && inputComplexity.maxPasses !== undefined ? (
                <span>
                  Passes: <strong className="font-semibold text-foreground">{inputComplexity.passesExecuted}</strong>/{inputComplexity.maxPasses}
                </span>
              ) : null}
              {inputComplexity.earlyExit ? (
                <span className="inline-flex items-center gap-1 font-sans font-medium text-success">
                  <Zap className="size-3" aria-hidden="true" /> Early Exit
                </span>
              ) : null}
            </div>
          </div>

          {/* Complexity Spectrum Bar */}
          <div className="space-y-1 pt-0.5 text-[11px]">
            <div className="flex items-center justify-between font-mono tabular-nums text-muted-foreground">
              <span>Best: {inputComplexity.bestCaseOps} ops</span>
              <span className="font-medium text-foreground">
                Actual:{' '}
                {inputComplexity.metricUnit === 'ops'
                  ? `${inputComplexity.totalOps} ops`
                  : `${inputComplexity.actualComparisons} comparisons`}{' '}
                {inputComplexity.isFixedOps || inputComplexity.bestCaseOps === inputComplexity.worstCaseOps
                  ? '(Fixed for n)'
                  : `(${inputComplexity.spectrumPercent}%)`}
              </span>
              <span>Worst: {inputComplexity.worstCaseOps} ops</span>
            </div>
            <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-border">
              <div
                className={cn(
                  'h-full rounded-full transition-[width] duration-200',
                  inputComplexity.caseType === 'best' && 'bg-success',
                  inputComplexity.caseType === 'near-best' && 'bg-primary',
                  inputComplexity.caseType === 'average' && 'bg-foreground/60',
                  inputComplexity.caseType === 'worst' && 'bg-danger',
                )}
                style={{
                  width: `${
                    inputComplexity.isFixedOps || inputComplexity.bestCaseOps === inputComplexity.worstCaseOps
                      ? 100
                      : Math.max(4, inputComplexity.spectrumPercent)
                  }%`,
                }}
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
