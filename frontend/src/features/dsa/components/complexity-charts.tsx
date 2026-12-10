import { useState, type ReactNode } from 'react'
import { cn } from '@/lib/cn'
import type { ComplexityMeasurement, MeasurementPoint } from './measure-complexity'

const WIDTH = 320
const HEIGHT = 132
const TOP = 16
const BOTTOM = 20
const SIDE = 8
const PLOT_W = WIDTH - SIDE * 2
const PLOT_H = HEIGHT - TOP - BOTTOM

function ChartShell({
  title,
  caption,
  children,
  headerAction,
}: {
  title: string
  caption: string
  children: ReactNode
  headerAction?: ReactNode
}) {
  return (
    <section className="mac-panel px-3.5 py-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-medium text-muted-foreground">
          {title}
        </h3>
        {headerAction}
      </div>
      {children}
      <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">{caption}</p>
    </section>
  )
}

function Bars({ points }: { points: MeasurementPoint[] }) {
  const max = Math.max(...points.map((point) => point.steps), 1)
  const slot = PLOT_W / points.length
  const barWidth = Math.min(28, slot * 0.52)

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="mt-1 h-auto w-full"
      role="img"
      aria-label={`Steps recorded for input sizes ${points
        .map((point) => point.x)
        .join(', ')}: ${points.map((point) => point.steps).join(', ')}.`}
    >
      <line
        x1={SIDE}
        x2={WIDTH - SIDE}
        y1={TOP + PLOT_H}
        y2={TOP + PLOT_H}
        stroke="var(--border)"
      />
      {points.map((point, index) => {
        const height = (point.steps / max) * PLOT_H
        const x = SIDE + slot * index + (slot - barWidth) / 2
        return (
          <g key={point.x}>
            <rect
              x={x}
              y={TOP + PLOT_H - Math.max(height, 1)}
              width={barWidth}
              height={Math.max(height, 1)}
              rx={2.5}
              fill="var(--primary)"
              opacity={0.9}
            />
            <text
              x={x + barWidth / 2}
              y={TOP + PLOT_H - Math.max(height, 1) - 3}
              textAnchor="middle"
              fontSize={8}
              fill="var(--foreground)"
            >
              {point.steps}
            </text>
            <text
              x={x + barWidth / 2}
              y={TOP + PLOT_H + 11}
              textAnchor="middle"
              fontSize={8}
              fill="var(--muted-foreground)"
            >
              {point.x}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

type AsymptoticClass = 'O(1)' | 'O(log n)' | 'O(n)' | 'O(n log n)' | 'O(n²)'

function GrowthCurve({ points }: { points: MeasurementPoint[] }) {
  const [selectedAsymptote, setSelectedAsymptote] = useState<AsymptoticClass | 'none'>('none')

  const minX = points[0]?.x ?? 1
  const maxX = points[points.length - 1]?.x ?? 1
  const maxY = Math.max(...points.map((p) => p.totalOps ?? p.steps), 1)

  const toCoord = (x: number, y: number) => {
    const normX = maxX === minX ? 0.5 : (x - minX) / (maxX - minX)
    const normY = Math.min(1, Math.max(0, y / maxY))
    return {
      cx: SIDE + normX * PLOT_W,
      cy: TOP + PLOT_H - normY * PLOT_H,
    }
  }

  const measuredCoords = points.map((p) => ({
    ...toCoord(p.x, p.totalOps ?? p.steps),
    xVal: p.x,
    yVal: p.totalOps ?? p.steps,
  }))

  const pathD = measuredCoords.reduce((acc, coord, idx) => {
    return idx === 0 ? `M ${coord.cx} ${coord.cy}` : `${acc} L ${coord.cx} ${coord.cy}`
  }, '')

  // Generate reference curve coordinates
  const lastPoint = points[points.length - 1]
  const targetEndOps = lastPoint?.totalOps ?? lastPoint?.steps ?? maxY

  let refCoords: { cx: number; cy: number }[] = []
  if (selectedAsymptote !== 'none') {
    const stepsCount = 20
    const xStep = (maxX - minX) / stepsCount
    const xs = Array.from({ length: stepsCount + 1 }, (_, i) => minX + i * xStep)

    const f = (x: number): number => {
      switch (selectedAsymptote) {
        case 'O(1)':
          return 1
        case 'O(log n)':
          return Math.log2(Math.max(1, x))
        case 'O(n)':
          return x
        case 'O(n log n)':
          return x * Math.log2(Math.max(1, x))
        case 'O(n²)':
          return x * x
      }
    }

    const fEnd = f(maxX) || 1
    const scale = targetEndOps / fEnd

    refCoords = xs.map((x) => toCoord(x, f(x) * scale))
  }

  const refPathD = refCoords.reduce((acc, coord, idx) => {
    return idx === 0 ? `M ${coord.cx} ${coord.cy}` : `${acc} L ${coord.cx} ${coord.cy}`
  }, '')

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-1 pt-1 text-[10px]">
        <span className="text-muted-foreground">Compare against asymptote:</span>
        <div className="flex flex-wrap gap-1">
          {(['none', 'O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)'] as const).map((cls) => (
            <button
              key={cls}
              type="button"
              onClick={() => setSelectedAsymptote(cls)}
              className={cn(
                'cursor-pointer rounded-md px-1.5 py-0.5 font-mono text-[9.5px] transition-all active:scale-95 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40',
                selectedAsymptote === cls
                  ? 'bg-primary text-primary-foreground font-semibold shadow-2xs'
                  : 'bg-surface-sunken text-muted-foreground hover:text-foreground',
              )}
            >
              {cls}
            </button>
          ))}
        </div>
      </div>

      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="mt-1 h-auto w-full"
        role="img"
        aria-label={`Operation growth curve across input sizes ${points
          .map((p) => p.x)
          .join(', ')}`}
      >
        <line
          x1={SIDE}
          x2={WIDTH - SIDE}
          y1={TOP + PLOT_H}
          y2={TOP + PLOT_H}
          stroke="var(--border)"
        />
        <line
          x1={SIDE}
          x2={SIDE}
          y1={TOP}
          y2={TOP + PLOT_H}
          stroke="var(--border)"
        />

        {/* Reference asymptotic curve */}
        {selectedAsymptote !== 'none' && refCoords.length > 0 && (
          <path
            d={refPathD}
            fill="none"
            stroke="var(--warning)"
            strokeWidth={1.5}
            strokeDasharray="3 3"
            opacity={0.85}
          />
        )}

        {/* Actual measured curve */}
        <path
          d={pathD}
          fill="none"
          stroke="var(--primary)"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Data points */}
        {measuredCoords.map((coord, idx) => (
          <g key={idx}>
            <circle
              cx={coord.cx}
              cy={coord.cy}
              r={3}
              fill="var(--surface)"
              stroke="var(--primary)"
              strokeWidth={1.8}
            />
            <text
              x={coord.cx}
              y={Math.max(TOP + 6, coord.cy - 6)}
              textAnchor="middle"
              fontSize={7.5}
              fill="var(--foreground)"
              fontWeight={600}
            >
              {coord.yVal}
            </text>
            <text
              x={coord.cx}
              y={TOP + PLOT_H + 11}
              textAnchor="middle"
              fontSize={7.5}
              fill="var(--muted-foreground)"
            >
              {coord.xVal}
            </text>
          </g>
        ))}
      </svg>
      <div className="flex items-center justify-between text-[10px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-primary" />
          Measured Operations (Actual Run)
        </span>
        {selectedAsymptote !== 'none' && (
          <span className="flex items-center gap-1.5 text-warning">
            <span className="h-0.5 w-3 border-t-2 border-dashed border-warning" />
            Theoretical {selectedAsymptote}
          </span>
        )}
      </div>
    </div>
  )
}

function DoublingRatioTable({ points }: { points: MeasurementPoint[] }) {
  if (points.length < 2) return null

  const rows: {
    fromN: number
    toN: number
    sizeRatio: number
    fromOps: number
    toOps: number
    opsRatio: number
    interpretation: string
  }[] = []

  for (let i = 1; i < points.length; i += 1) {
    const prev = points[i - 1]!
    const curr = points[i]!
    const fromOps = prev.totalOps ?? prev.steps
    const toOps = curr.totalOps ?? curr.steps
    const sizeRatio = curr.x / prev.x
    const opsRatio = fromOps > 0 ? toOps / fromOps : 1

    let interpretation = 'Constant O(1)'
    if (opsRatio >= sizeRatio * 1.5) {
      interpretation = `Quadrupling growth → O(n²)`
    } else if (opsRatio >= sizeRatio * 0.85) {
      interpretation = `Linear growth → O(n)`
    } else if (opsRatio > 1.05) {
      interpretation = `Logarithmic growth → O(log n)`
    }

    rows.push({
      fromN: prev.x,
      toN: curr.x,
      sizeRatio,
      fromOps,
      toOps,
      opsRatio,
      interpretation,
    })
  }

  return (
    <div className="mt-2 overflow-x-auto">
      <table className="w-full min-w-max border-collapse text-left font-mono text-[10px] tabular-nums">
        <thead>
          <tr className="border-b border-border/60 text-muted-foreground">
            <th scope="col" className="py-1 pr-2">Size Step (n)</th>
            <th scope="col" className="px-2 py-1">Measured Ops</th>
            <th scope="col" className="px-2 py-1">Growth Multiplier</th>
            <th scope="col" className="py-1 pl-2 font-sans text-right">Empirical Class</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/30">
          {rows.map((row, idx) => (
            <tr key={idx} className="hover:bg-surface-sunken/40">
              <td className="py-1 pr-2 font-semibold text-foreground">
                {row.fromN} → {row.toN} ({row.sizeRatio.toFixed(1)}×)
              </td>
              <td className="px-2 py-1">
                {row.fromOps} → {row.toOps}
              </td>
              <td className="px-2 py-1 font-semibold text-primary">
                {row.opsRatio.toFixed(2)}×
              </td>
              <td className="py-1 pl-2 font-sans text-xs text-right text-muted-foreground">
                {row.interpretation}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function StateBars({ points }: { points: MeasurementPoint[] }) {
  const max = Math.max(...points.flatMap((point) => [point.x, point.state]), 1)
  const slot = PLOT_W / points.length
  const barWidth = Math.min(17, slot * 0.3)
  const gap = 2

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="mt-1 h-auto w-full"
      role="img"
      aria-label={`Working state for input sizes ${points
        .map((point) => point.x)
        .join(', ')}: ${points.map((point) => point.state).join(', ')}.`}
    >
      <line
        x1={SIDE}
        x2={WIDTH - SIDE}
        y1={TOP + PLOT_H}
        y2={TOP + PLOT_H}
        stroke="var(--border)"
      />
      {points.map((point, index) => {
        const centre = SIDE + slot * index + slot / 2
        const inputHeight = Math.max((point.x / max) * PLOT_H, 1)
        const stateHeight = Math.max((point.state / max) * PLOT_H, 1)
        return (
          <g key={point.x}>
            <rect
              x={centre - barWidth - gap / 2}
              y={TOP + PLOT_H - inputHeight}
              width={barWidth}
              height={inputHeight}
              rx={2.5}
              fill="var(--muted-foreground)"
              opacity={0.34}
            />
            <rect
              x={centre + gap / 2}
              y={TOP + PLOT_H - Math.max(stateHeight, 2)}
              width={barWidth}
              height={Math.max(stateHeight, 2)}
              rx={2.5}
              fill="var(--primary)"
              opacity={0.95}
            />
            <text
              x={centre + gap / 2 + barWidth / 2}
              y={TOP + PLOT_H - stateHeight - 3}
              textAnchor="middle"
              fontSize={8}
              fill="var(--foreground)"
            >
              {point.state}
            </text>
            <text
              x={centre}
              y={TOP + PLOT_H + 11}
              textAnchor="middle"
              fontSize={8}
              fill="var(--muted-foreground)"
            >
              {point.x}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

function SizeTable({ points }: { points: MeasurementPoint[] }) {
  const showComparisons = points.some((point) => point.comparisons > 0)
  const showSwaps = points.some((point) => (point.swaps ?? 0) > 0)

  return (
    <div className="mt-1.5 overflow-x-auto">
      <table className="w-full min-w-max border-collapse text-left font-mono text-[10px] tabular-nums">
        <caption className="sr-only">
          Recorded steps and comparisons for each measured input size.
        </caption>
        <thead>
          <tr className="text-muted-foreground">
            <th scope="col" className="py-0.5 pr-2 font-medium">
              n
            </th>
            {points.map((point) => (
              <th key={point.x} scope="col" className="px-1 py-0.5 text-right font-medium">
                {point.x}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row" className="py-0.5 pr-2 text-left font-medium text-muted-foreground">
              steps
            </th>
            {points.map((point) => (
              <td key={point.x} className="px-1 py-0.5 text-right">
                {point.steps}
              </td>
            ))}
          </tr>
          {showComparisons ? (
            <tr>
              <th scope="row" className="py-0.5 pr-2 text-left font-medium text-muted-foreground">
                comparisons
              </th>
              {points.map((point) => (
                <td key={point.x} className="px-1 py-0.5 text-right">
                  {point.comparisons}
                </td>
              ))}
            </tr>
          ) : null}
          {showSwaps ? (
            <tr>
              <th scope="row" className="py-0.5 pr-2 text-left font-medium text-muted-foreground">
                swaps
              </th>
              {points.map((point) => (
                <td key={point.x} className="px-1 py-0.5 text-right">
                  {point.swaps ?? 0}
                </td>
              ))}
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  )
}

function StateLine({ points }: { points: MeasurementPoint[] }) {
  const max = Math.max(...points.map((point) => point.state), 1)
  const step = points.length > 1 ? PLOT_W / (points.length - 1) : 0
  const coordinates = points.map((point, index) => ({
    x: SIDE + step * index,
    y: TOP + PLOT_H - (point.state / max) * PLOT_H,
  }))
  const labelIndices = Array.from(
    new Set([0, Math.floor(points.length / 2), points.length - 1]),
  )

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="mt-1 h-auto w-full"
      role="img"
      aria-label={`Working state at each of ${points.length} recorded steps; it peaks at ${max}.`}
    >
      <line
        x1={SIDE}
        x2={WIDTH - SIDE}
        y1={TOP + PLOT_H}
        y2={TOP + PLOT_H}
        stroke="var(--border)"
      />
      <polyline
        points={coordinates.map((point) => `${point.x},${point.y}`).join(' ')}
        fill="none"
        stroke="var(--primary)"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {coordinates.map((point, index) => (
        <circle
          key={index}
          cx={point.x}
          cy={point.y}
          r={1.5}
          fill="var(--primary)"
          opacity={0.85}
        />
      ))}
      {labelIndices.map((pointIndex) => {
        const point = points[pointIndex]!
        const coordinate = coordinates[pointIndex]!
        return (
          <text
            key={pointIndex}
            x={coordinate.x}
            y={TOP + PLOT_H + 11}
            textAnchor="middle"
            fontSize={7.5}
            fill="var(--muted-foreground)"
          >
            {point.x}
          </text>
        )
      })}
    </svg>
  )
}

/**
 * Charts complexity from actual runs instead of theoretical statements.
 * Supports standard input sizes (1-10) and extended scaling (5-1000)
 * with visual growth curve comparisons and doubling ratio analysis.
 */
export function ComplexityCharts({
  measurement,
  scalingMeasurement,
  className,
}: {
  measurement: ComplexityMeasurement
  scalingMeasurement?: ComplexityMeasurement | null
  className?: string
}) {
  const [timeViewMode, setTimeViewMode] = useState<'bars' | 'curve' | 'ratios'>('bars')
  const [useScaling, setUseScaling] = useState(false)

  const activeMeasurement =
    useScaling && scalingMeasurement ? scalingMeasurement : measurement
  const { points } = activeMeasurement
  if (points.length < 2) return null

  if (activeMeasurement.kind === 'steps') {
    const peak = Math.max(...points.map((point) => point.state))
    return (
      <div className={cn(className)}>
        <ChartShell
          title="Space — working state per step"
          caption={`Visited plus frontier after each recorded step of the real trace on this fixed dataset. It peaks at ${peak} of the ${points.length} steps; snapshot history is a debugger cost and is excluded.`}
        >
          <StateLine points={points} />
        </ChartShell>
      </div>
    )
  }

  const steps = points.map((point) => point.steps)
  const states = points.map((point) => point.state)
  const growth = points.map((point) => point.x)
  const first = steps[0]!
  const flatSteps = steps.every((value) => value === first)
  const flatState = states.every((value) => value === states[0])
  const maxState = Math.max(...states)
  const firstSize = growth[0]!
  const last = points[points.length - 1]!

  return (
    <div className={cn('space-y-3', className)}>
      <ChartShell
        title="Time — steps vs input size"
        headerAction={
          <div className="flex items-center gap-1.5">
            {scalingMeasurement && (
              <div className="flex rounded-md border border-border bg-surface-sunken p-0.5 text-[9px]">
                <button
                  type="button"
                  onClick={() => setUseScaling(false)}
                  className={cn(
                    'rounded px-1.5 py-0.5 transition-colors',
                    !useScaling ? 'bg-surface font-semibold text-foreground shadow-sm' : 'text-muted-foreground',
                  )}
                >
                  n≤10
                </button>
                <button
                  type="button"
                  onClick={() => setUseScaling(true)}
                  className={cn(
                    'rounded px-1.5 py-0.5 transition-colors',
                    useScaling ? 'bg-surface font-semibold text-foreground shadow-sm' : 'text-muted-foreground',
                  )}
                >
                  n≤1000
                </button>
              </div>
            )}
            <div className="flex rounded-md border border-border bg-surface-sunken p-0.5 text-[9px]">
              <button
                type="button"
                onClick={() => setTimeViewMode('bars')}
                className={cn(
                  'rounded px-1.5 py-0.5 transition-colors',
                  timeViewMode === 'bars' ? 'bg-surface font-semibold text-foreground shadow-sm' : 'text-muted-foreground',
                )}
              >
                Bars
              </button>
              <button
                type="button"
                onClick={() => setTimeViewMode('curve')}
                className={cn(
                  'rounded px-1.5 py-0.5 transition-colors',
                  timeViewMode === 'curve' ? 'bg-surface font-semibold text-foreground shadow-sm' : 'text-muted-foreground',
                )}
              >
                Growth
              </button>
              <button
                type="button"
                onClick={() => setTimeViewMode('ratios')}
                className={cn(
                  'rounded px-1.5 py-0.5 transition-colors',
                  timeViewMode === 'ratios' ? 'bg-surface font-semibold text-foreground shadow-sm' : 'text-muted-foreground',
                )}
              >
                Ratios
              </button>
            </div>
          </div>
        }
        caption={
          flatSteps
            ? `Each bar is a real run on deterministic input, one bar per size from n = ${firstSize} to n = ${last.x}. The run performs a fixed script of operations, so the step count stays at ${first} for every size.`
            : `Each bar is a real run of this implementation on deterministic input, one bar per size from n = ${firstSize} to n = ${last.x}. Steps go from ${first} to ${steps[steps.length - 1]}; the table lists every size, including the comparison count. That is the shape behind the recorded ${activeMeasurement.time}.`
        }
      >
        {timeViewMode === 'bars' && (
          <>
            <Bars points={points} />
            <SizeTable points={points} />
          </>
        )}
        {timeViewMode === 'curve' && <GrowthCurve points={points} />}
        {timeViewMode === 'ratios' && <DoublingRatioTable points={points} />}
      </ChartShell>

      <ChartShell
        title="Space — working state vs input size"
        caption={`Input size (grey) rises from ${firstSize} to ${last.x}; the working state the trace keeps between steps (blue) ${
          flatState ? `stays at ${states[0]}` : `peaks at ${maxState}`
        }. Snapshot history is a debugger cost and is excluded from the recorded ${activeMeasurement.space}.`}
      >
        <div className="mt-1 flex flex-wrap items-center gap-3 text-[10px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-sm bg-muted-foreground/25" aria-hidden="true" />
            input size
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-sm bg-primary" aria-hidden="true" />
            working state
          </span>
        </div>
        <StateBars points={points} />
      </ChartShell>
    </div>
  )
}
