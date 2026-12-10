import type { AlgorithmTrace, StepSnapshot } from '../algorithms/types'
import { seededArray } from '../algorithms/types'
import type { AlgorithmMeta, AlgorithmParams, VisualizerKind } from '../content/catalog'
import { defaultParams } from '../content/catalog'
import { binarySearch } from '../algorithms/arrays'

/**
 * A measured point. Every value comes from running the real algorithm — no
 * curve fitting and no extrapolation.
 */
export interface MeasurementPoint {
  /** Input size for `sizes` measurements, step number for `steps` ones. */
  x: number
  steps: number
  /** Steps in this run that recorded a comparison. */
  comparisons: number
  /** Steps in this run that recorded a swap / array assignment. */
  swaps?: number
  /** Total operations (comparisons + swaps). */
  totalOps?: number
  state: number
}

export interface ComplexityMeasurement {
  /**
   * `sizes` compares different input sizes; `steps` walks a single fixed
   * dataset (graphs), where varying the size would mean inventing one.
   */
  kind: 'sizes' | 'steps'
  points: MeasurementPoint[]
  time: string
  space: string
}

/** Consecutive sizes, so every n from 1 to 10 gets its own measured point. */
const VALUE_SIZES = Array.from({ length: 10 }, (_, index) => index + 1)
const BOARD_SIZES = [4, 5, 6, 7, 8]
/** The home demo measures every size from 1 to 12. */
const DEMO_SIZES = Array.from({ length: 12 }, (_, index) => index + 1)

/** Working state carried by one snapshot, in the trace's own terms. */
function stateTokens(step: StepSnapshot, visualizer: VisualizerKind): number {
  switch (visualizer) {
    case 'array':
    case 'heap':
      return (step.pointers?.length ?? 0) + (step.auxCells ?? 0)
    case 'list':
      return step.list?.cursor === undefined ? 0 : 1
    case 'tree':
      return step.tree?.path?.length ?? 0
    case 'graph':
      return (step.graph?.visited?.length ?? 0) + (step.graph?.frontier?.length ?? 0)
    case 'linear':
      return step.linear?.items.length ?? 0
    case 'board':
      return step.board?.queens.filter((column) => column >= 0).length ?? 0
  }
}

/** Largest working set the trace records in any single step. */
export function workingState(steps: StepSnapshot[], visualizer: VisualizerKind): number {
  let widest = 0
  for (const step of steps) {
    const tokens = stateTokens(step, visualizer)
    if (tokens > widest) widest = tokens
  }
  return widest
}

function scaledParams(base: AlgorithmParams, size: number): AlgorithmParams {
  return {
    ...base,
    values: seededArray(size, 11),
    // Dependent inputs must stay inside the array the size produces.
    index: Math.max(0, Math.min(base.index, size - 1)),
    k: Math.max(1, Math.min(base.k, size)),
    size: Math.max(4, Math.min(8, size)),
  }
}

/** Counts snapshots that recorded a comparison. */
function countComparisons(steps: StepSnapshot[]): number {
  let total = 0
  for (const step of steps) {
    if (step.compare && step.compare.length > 0) total += 1
  }
  return total
}

/** Counts snapshots that recorded a swap or write. */
function countSwaps(steps: StepSnapshot[]): number {
  let total = 0
  for (const step of steps) {
    if (step.swap && step.swap.length > 0) total += 1
  }
  return total
}

function measureTrace(
  trace: AlgorithmTrace,
  visualizer: VisualizerKind,
): { steps: number; comparisons: number; swaps: number; totalOps: number; state: number } {
  const comparisons = countComparisons(trace.steps)
  const swaps = countSwaps(trace.steps)
  return {
    steps: trace.steps.length,
    comparisons,
    swaps,
    totalOps: comparisons + swaps,
    state: workingState(trace.steps, visualizer),
  }
}

/**
 * Runs the algorithm at several deterministic input sizes. Returns null when
 * fewer than three sizes can be simulated, so a chart is never drawn from a
 * single guess.
 */
export function measureAlgorithm(algorithm: AlgorithmMeta): ComplexityMeasurement | null {
  const base = defaultParams(algorithm)

  if (algorithm.controls.includes('graph')) {
    let trace: AlgorithmTrace
    try {
      trace = algorithm.run(base)
    } catch {
      return null
    }
    const measurement = measureTraceSteps(trace, algorithm.visualizer)
    return measurement.points.length >= 2 ? measurement : null
  }

  const sizes = algorithm.controls.includes('size') ? BOARD_SIZES : VALUE_SIZES
  const points: MeasurementPoint[] = []
  let complexity = { time: algorithm.time, space: algorithm.space }

  for (const size of sizes) {
    try {
      const trace = algorithm.run(scaledParams(base, size))
      if (trace.steps.length === 0) continue
      points.push({ x: size, ...measureTrace(trace, algorithm.visualizer) })
      complexity = { time: trace.complexity.time, space: trace.complexity.space }
    } catch {
      // An input size this algorithm rejects is simply not plotted.
    }
  }

  if (points.length < 3) return null
  return { kind: 'sizes', points, ...complexity }
}

/**
 * Measures the home demo on sorted values at every size from 1 to 12. The
 * target is larger than every value, so the search always runs to the
 * not-found case.
 */
export function measureBinarySearch(): ComplexityMeasurement {
  const points = DEMO_SIZES.map((size) => {
    const values = Array.from({ length: size }, (_, index) => (index + 1) * 2)
    const trace = binarySearch(values, 1000)
    return { x: size, ...measureTrace(trace, 'array') }
  })

  return { kind: 'sizes', points, time: 'O(log n)', space: 'O(1)' }
}

/** A real trace as a per-step series, used when the input size is fixed. */
export function perStepState(
  trace: AlgorithmTrace,
  visualizer: VisualizerKind,
): MeasurementPoint[] {
  let comparisons = 0
  let swaps = 0
  return trace.steps.map((step, index) => {
    if (step.compare && step.compare.length > 0) comparisons += 1
    if (step.swap && step.swap.length > 0) swaps += 1
    return {
      x: index + 1,
      steps: index + 1,
      comparisons,
      swaps,
      totalOps: comparisons + swaps,
      state: stateTokens(step, visualizer),
    }
  })
}

/** The measurement for a currently displayed fixed-dataset trace. */
export function measureTraceSteps(
  trace: AlgorithmTrace,
  visualizer: VisualizerKind,
): ComplexityMeasurement {
  return {
    kind: 'steps',
    points: perStepState(trace, visualizer),
    time: trace.complexity.time,
    space: trace.complexity.space,
  }
}

export const SCALING_GROWTH_SIZES = [5, 10, 20, 50, 100, 1000]

/**
 * Runs the algorithm with larger input sizes: 5, 10, 20, 50, 100, 1000
 * to visually illustrate asymptotic complexity growth.
 */
export function measureGrowthScaling(algorithm: AlgorithmMeta): ComplexityMeasurement | null {
  const base = defaultParams(algorithm)
  if (algorithm.controls.includes('graph')) return null

  const isBoard = algorithm.controls.includes('size')
  const isQuadratic =
    algorithm.time.toLowerCase().includes('n²') ||
    algorithm.time.toLowerCase().includes('n^2') ||
    algorithm.slug.includes('bubble') ||
    algorithm.slug.includes('selection') ||
    algorithm.slug.includes('insertion')

  let targetSizes: number[]
  if (isBoard) {
    targetSizes = [4, 5, 6, 7, 8]
  } else if (isQuadratic) {
    // For n^2 algorithms, testing sizes up to 100 takes ~15ms total without freezing the browser.
    targetSizes = [5, 10, 20, 50, 100]
  } else {
    targetSizes = [5, 10, 20, 50, 100, 1000]
  }

  const points: MeasurementPoint[] = []
  let complexity = { time: algorithm.time, space: algorithm.space }

  for (const size of targetSizes) {
    try {
      const trace = algorithm.run(scaledParams(base, size))
      if (trace.steps.length === 0) continue
      points.push({ x: size, ...measureTrace(trace, algorithm.visualizer) })
      complexity = { time: trace.complexity.time, space: trace.complexity.space }
    } catch {
      // Input size rejected by algorithm
    }
  }

  if (points.length < 2) return null
  return { kind: 'sizes', points, ...complexity }
}
