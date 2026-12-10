import { useState } from 'react'
import { ChevronDown, ChevronUp, Clock } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'
import type { StepLogEntry } from './trace-insights'

interface StepOperationTableProps {
  entries: StepLogEntry[]
  currentIndex: number
  onSelectStep: (index: number) => void
  className?: string
}

const ACTION_BADGE_PROPS: Record<
  StepLogEntry['action'],
  { label: string; tone: 'warning' | 'primary' | 'success' | 'info' | 'neutral' }
> = {
  compare: { label: 'Compare', tone: 'warning' },
  swap: { label: 'Swap / Write', tone: 'primary' },
  settle: { label: 'Settled', tone: 'success' },
  range: { label: 'Sub-range', tone: 'info' },
  visit: { label: 'Visit', tone: 'neutral' },
  done: { label: 'Complete', tone: 'success' },
}

export function StepOperationTable({
  entries,
  currentIndex,
  onSelectStep,
  className,
}: StepOperationTableProps) {
  const [isOpen, setIsOpen] = useState(false)

  if (entries.length === 0) return null

  return (
    <section
      className={cn('rounded-xl border border-border bg-surface overflow-hidden', className)}
      aria-label="Step-by-step execution log"
    >
      <div className="flex items-center justify-between border-b border-border px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <Clock className="size-4 text-muted-foreground" aria-hidden="true" />
          <h3 className="text-xs font-medium text-foreground">
            Execution log
          </h3>
          <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
            {entries.length} steps
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden text-[11px] text-muted-foreground sm:inline">
            Click any row to inspect step
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsOpen(!isOpen)}
            className="h-7 text-xs text-muted-foreground hover:text-foreground"
          >
            {isOpen ? (
              <>
                <ChevronUp className="mr-1 size-3.5" /> Collapse
              </>
            ) : (
              <>
                <ChevronDown className="mr-1 size-3.5" /> Expand
              </>
            )}
          </Button>
        </div>
      </div>

      {isOpen && (
        <div className="max-h-72 overflow-y-auto overscroll-contain">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 z-10 border-b border-border bg-surface-raised/95 backdrop-blur-sm">
              <tr className="text-[11px] font-medium text-muted-foreground">
                <th className="py-2 pl-4 pr-2 font-mono">#</th>
                <th className="px-2 py-2">Iteration</th>
                <th className="px-2 py-2">Operation</th>
                <th className="px-2 py-2">Values / Range</th>
                <th className="px-2 py-2">Details</th>
                <th className="py-2 pl-2 pr-4 text-right font-mono">Running Ops</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40 font-mono text-[11.5px]">
              {entries.map((entry, idx) => {
                const isCurrent = idx === currentIndex
                const badge = ACTION_BADGE_PROPS[entry.action]

                return (
                  <tr
                    key={entry.stepNumber}
                    onClick={() => onSelectStep(idx)}
                    className={cn(
                      'group cursor-pointer transition-colors hover:bg-surface-sunken/60',
                      isCurrent && 'bg-primary/10 font-medium text-primary hover:bg-primary/15',
                    )}
                  >
                    <td className="py-2 pl-4 pr-2 tabular-nums">
                      <div className="flex items-center gap-1.5">
                        {isCurrent ? (
                          <span
                            className="size-1.5 rounded-full bg-primary"
                            aria-label="Current execution step"
                          />
                        ) : null}
                        <span>{entry.stepNumber}</span>
                      </div>
                    </td>
                    <td className="px-2 py-2 font-sans text-xs text-muted-foreground group-hover:text-foreground">
                      {entry.iteration}
                    </td>
                    <td className="px-2 py-2">
                      <Badge tone={badge.tone} className="text-[10.5px]">
                        {badge.label}
                      </Badge>
                    </td>
                    <td className="max-w-[140px] truncate px-2 py-2 text-foreground/90 sm:max-w-xs">
                      {entry.values || '—'}
                    </td>
                    <td className="max-w-[200px] truncate px-2 py-2 font-sans text-xs text-muted-foreground group-hover:text-foreground sm:max-w-md">
                      {entry.details}
                    </td>
                    <td className="py-2 pl-2 pr-4 text-right tabular-nums text-foreground">
                      {entry.runningTotal}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
