import type { AlgorithmTrace, StepSnapshot } from '../algorithms/types'

/**
 * Candidate lengths per level, but only when the trace really halves its range
 * once per comparison and the recorded time is logarithmic. Merge sort also
 * shrinks ranges, but it does so across a level of recursion, so it must not
 * get a "halving" strip that implies O(log n).
 */
export function halvingSequence(trace: AlgorithmTrace): number[] {
  const time = trace.complexity.time.replace(/\s/g, '')
  if (time !== 'O(logn)') return []

  const lengths: number[] = []
  for (const step of trace.steps) {
    if (!step.range) continue
    const length = step.range.end - step.range.start + 1
    if (length < 1) continue
    const previous = lengths[lengths.length - 1]
    if (previous === undefined || length < previous) lengths.push(length)
  }

  const halves = lengths.every(
    (length, index) => index === 0 || length <= Math.ceil(lengths[index - 1]! / 2),
  )
  return lengths.length >= 2 && halves ? lengths : []
}

export function comparisonsIn(steps: StepSnapshot[]): number {
  return steps.filter((step) => (step.compare?.length ?? 0) > 0).length
}

export function swapsIn(steps: StepSnapshot[]): number {
  return steps.filter((step) => (step.swap?.length ?? 0) > 0).length
}

export interface LiveOperationsMetrics {
  comparisons: number
  swaps: number
  totalOps: number
  iteration: string
  searchSpaceRemaining: number | null
  activeHalvingIndex: number
}

/**
 * Derives exact operations and state up to `currentIndex` in the trace.
 */
export function operationsUpTo(
  steps: StepSnapshot[],
  currentIndex: number,
  halving: number[] = [],
): LiveOperationsMetrics {
  const boundedIndex = Math.max(0, Math.min(currentIndex, steps.length - 1))
  const slice = steps.slice(0, boundedIndex + 1)

  const comparisons = comparisonsIn(slice)
  const swaps = swapsIn(slice)
  const currentStep = steps[boundedIndex]

  // Extract iteration/pass info from step message
  let iteration = '1'
  if (currentStep) {
    const passMatch = currentStep.message.match(/Pass\s+(\d+)/i)
    const iterMatch = currentStep.message.match(/(?:Iteration|Comparison|Step)\s+(\d+)/i)
    if (passMatch) {
      iteration = `Pass ${passMatch[1]}`
    } else if (iterMatch) {
      iteration = `Step ${iterMatch[1]}`
    } else {
      iteration = `Step ${boundedIndex + 1}`
    }
  }

  // Calculate search space remaining
  let searchSpaceRemaining: number | null = null
  let activeHalvingIndex = -1

  if (currentStep?.range) {
    const len = Math.max(0, currentStep.range.end - currentStep.range.start + 1)
    searchSpaceRemaining = len
    if (halving.length > 0) {
      const idx = halving.findIndex((l) => l <= len)
      activeHalvingIndex = idx !== -1 ? idx : 0
    }
  } else if (currentStep?.array) {
    searchSpaceRemaining = currentStep.array.length
  }

  return {
    comparisons,
    swaps,
    totalOps: comparisons + swaps,
    iteration,
    searchSpaceRemaining,
    activeHalvingIndex,
  }
}

export interface StepLogEntry {
  stepNumber: number
  iteration: string
  action: 'compare' | 'swap' | 'settle' | 'range' | 'visit' | 'done'
  details: string
  values: string
  stepOps: number
  runningTotal: number
}

/**
 * Builds a chronological log of every operation in the trace.
 */
export function buildStepLog(steps: StepSnapshot[]): StepLogEntry[] {
  let runningComparisons = 0
  let runningSwaps = 0

  return steps.map((step, idx) => {
    const hasCompare = (step.compare?.length ?? 0) > 0
    const hasSwap = (step.swap?.length ?? 0) > 0

    let action: StepLogEntry['action'] = 'visit'
    let stepOps = 0

    if (hasSwap) {
      action = 'swap'
      stepOps = 1
      runningSwaps += 1
    } else if (hasCompare) {
      action = 'compare'
      stepOps = 1
      runningComparisons += 1
    } else if (step.settled && step.settled.length > 0) {
      action = 'settle'
    } else if (step.range) {
      action = 'range'
    } else if (idx === steps.length - 1) {
      action = 'done'
    }

    let values = ''
    if (step.compare && step.array) {
      const [i, j] = step.compare
      values = i === j ? `Target check at [${i}] = ${step.array[i]}` : `[${i}]=${step.array[i]} vs [${j}]=${step.array[j]}`
    } else if (step.swap && step.array) {
      const [i, j] = step.swap
      values = `Swap [${i}] ↔ [${j}] (${step.array[i]}, ${step.array[j]})`
    } else if (step.range) {
      values = `Range [${step.range.start} .. ${step.range.end}]`
    }

    const passMatch = step.message.match(/Pass\s+(\d+)/i)
    const iteration = passMatch ? `Pass ${passMatch[1]}` : `#${idx + 1}`

    return {
      stepNumber: idx + 1,
      iteration,
      action,
      details: step.message,
      values,
      stepOps,
      runningTotal: runningComparisons + runningSwaps,
    }
  })
}

/** The pointers carried by the busiest step, e.g. low / mid / high. */
export function pointerLabels(steps: StepSnapshot[]): string[] {
  let widest: string[] = []
  for (const step of steps) {
    const labels = (step.pointers ?? []).map((pointer) => pointer.label)
    if (labels.length > widest.length) widest = labels
  }
  return widest
}

export interface InputSpecificComplexity {
  observedComplexity: string
  caseType: 'best' | 'near-best' | 'average' | 'worst'
  caseLabel: string
  actualComparisons: number
  actualSwaps: number
  totalOps: number
  bestCaseOps: number
  worstCaseOps: number
  spectrumPercent: number
  metricUnit?: 'comparisons' | 'ops'
  isFixedOps?: boolean
  inversions?: number
  passesExecuted?: number
  maxPasses?: number
  earlyExit: boolean
  reasoning: string
}

function computeSpectrum(actual: number, best: number, worst: number): number {
  if (worst <= best) return 0
  return Math.min(100, Math.max(0, Math.round(((actual - best) / (worst - best)) * 100)))
}

function mergeSortBounds(n: number): { best: number; worst: number } {
  if (n <= 1) return { best: 0, worst: 0 }
  const leftLen = Math.floor((n - 1) / 2) + 1
  const rightLen = n - leftLen
  const left = mergeSortBounds(leftLen)
  const right = mergeSortBounds(rightLen)
  return {
    best: left.best + right.best + Math.min(leftLen, rightLen),
    worst: left.worst + right.worst + (leftLen + rightLen - 1),
  }
}

function quickSortBestComparisons(n: number): number {
  if (n <= 1) return 0
  const leftLen = Math.floor((n - 1) / 2)
  const rightLen = n - 1 - leftLen
  return (n - 1) + quickSortBestComparisons(leftLen) + quickSortBestComparisons(rightLen)
}

function normalizeTimeLabel(time: string): string {
  const worstMatch = time.match(/worst\s+(.+)$/i)
  if (worstMatch?.[1]) return worstMatch[1].trim()
  return time.trim()
}

/** Counts inversion pairs (i < j and a[i] > a[j]) */
export function countInversions(values: number[]): number {
  let count = 0
  for (let i = 0; i < values.length; i += 1) {
    for (let j = i + 1; j < values.length; j += 1) {
      if (values[i]! > values[j]!) count += 1
    }
  }
  return count
}

/**
 * Derives the exact time complexity and case classification produced
 * by a specific input array and target.
 */
export function deriveInputComplexity(
  slug: string,
  values: number[],
  target?: number,
  trace?: AlgorithmTrace | null,
): InputSpecificComplexity | null {
  if (!trace || !values || values.length === 0) return null

  const steps = trace.steps
  const actualComparisons = comparisonsIn(steps)
  const actualSwaps = swapsIn(steps)
  const totalOps = actualComparisons + actualSwaps
  const n = values.length

  // BUBBLE SORT
  if (slug === 'bubble-sort') {
    const inversions = countInversions(values)
    const bestCaseOps = Math.max(1, n - 1)
    const worstCaseOps = Math.max(1, Math.floor((n * (n - 1)) / 2))
    const maxPasses = Math.max(1, n - 1)

    // Determine passes executed
    let passesExecuted = 1
    for (const step of steps) {
      const match = step.message.match(/Pass\s+(\d+)/i)
      if (match) {
        const p = parseInt(match[1]!, 10)
        if (p > passesExecuted) passesExecuted = p
      }
    }

    const earlyExit = steps.some((step) =>
      step.message.toLowerCase().includes('no swaps in this pass'),
    )

    const spectrumPercent =
      worstCaseOps === bestCaseOps
        ? 0
        : Math.min(
            100,
            Math.max(
              0,
              Math.round(
                ((actualComparisons - bestCaseOps) / (worstCaseOps - bestCaseOps)) * 100,
              ),
            ),
          )

    if (inversions === 0 || (passesExecuted === 1 && actualSwaps === 0)) {
      return {
        observedComplexity: 'O(n)',
        caseType: 'best',
        caseLabel: 'Best Case (Sorted Input)',
        actualComparisons,
        actualSwaps,
        totalOps,
        bestCaseOps,
        worstCaseOps,
        spectrumPercent: 0,
        inversions: 0,
        passesExecuted: 1,
        maxPasses,
        earlyExit: true,
        reasoning: `The array is already sorted (0 inversions). Bubble Sort verified ordering in a single pass of ${actualComparisons} comparisons with 0 swaps, achieving optimal O(n) linear time.`,
      }
    }

    if (earlyExit && passesExecuted <= Math.max(2, Math.ceil(n / 2))) {
      return {
        observedComplexity: 'O(n)',
        caseType: 'near-best',
        caseLabel: 'Near Best Case (Adaptive Early Termination)',
        actualComparisons,
        actualSwaps,
        totalOps,
        bestCaseOps,
        worstCaseOps,
        spectrumPercent,
        inversions,
        passesExecuted,
        maxPasses,
        earlyExit: true,
        reasoning: `For input [${values.join(
          ', ',
        )}], there is only ${inversions} inversion (${
          inversions === 1 ? '1 inverted pair' : `${inversions} inverted pairs`
        }). Pass 1 resolved it and Pass ${passesExecuted} had 0 swaps, triggering early termination after ${passesExecuted} of ${maxPasses} passes. Total operations scaled as ${passesExecuted}n - 1 = ${actualComparisons} comparisons, yielding O(k·n) ≈ O(n) linear performance for this input instead of worst-case O(n²).`,
      }
    }

    if (passesExecuted >= maxPasses && actualComparisons >= worstCaseOps) {
      return {
        observedComplexity: 'O(n²)',
        caseType: 'worst',
        caseLabel: 'Worst Case (Max Passes Required)',
        actualComparisons,
        actualSwaps,
        totalOps,
        bestCaseOps,
        worstCaseOps,
        spectrumPercent: 100,
        inversions,
        passesExecuted,
        maxPasses,
        earlyExit: false,
        reasoning: `For input [${values.join(
          ', ',
        )}], elements required all ${maxPasses} passes (${inversions} inversions). Bubble Sort executed all ${actualComparisons} comparisons and ${actualSwaps} swaps, showing full quadratic O(n²) execution time.`,
      }
    }

    return {
      observedComplexity: 'O(n²)',
      caseType: 'average',
      caseLabel: 'Intermediate Case',
      actualComparisons,
      actualSwaps,
      totalOps,
      bestCaseOps,
      worstCaseOps,
      spectrumPercent,
      inversions,
      passesExecuted,
      maxPasses,
      earlyExit,
      reasoning: `For input [${values.join(
        ', ',
      )}], Bubble Sort executed ${passesExecuted} of ${maxPasses} passes with ${actualComparisons} comparisons and ${actualSwaps} swaps (${inversions} inversions).`,
    }
  }

  // LINEAR SEARCH
  if (slug === 'linear-search') {
    const bestCaseOps = 1
    const worstCaseOps = n
    const spectrumPercent =
      worstCaseOps === bestCaseOps
        ? 0
        : Math.min(
            100,
            Math.max(
              0,
              Math.round(((actualComparisons - 1) / Math.max(1, n - 1)) * 100),
            ),
          )

    if (actualComparisons === 1) {
      return {
        observedComplexity: 'O(1)',
        caseType: 'best',
        caseLabel: 'Best Case (Found Immediately)',
        actualComparisons,
        actualSwaps: 0,
        totalOps,
        bestCaseOps,
        worstCaseOps,
        spectrumPercent: 0,
        earlyExit: true,
        reasoning: `Target ${target} was located at index 0 on the very first comparison, terminating immediately in optimal O(1) constant time.`,
      }
    }

    if (actualComparisons >= n) {
      return {
        observedComplexity: 'O(n)',
        caseType: 'worst',
        caseLabel: 'Worst Case (Full Array Scan)',
        actualComparisons,
        actualSwaps: 0,
        totalOps,
        bestCaseOps,
        worstCaseOps,
        spectrumPercent: 100,
        earlyExit: false,
        reasoning: `Target ${target} required checking every element across the full array length of ${n}, running in O(n) linear time.`,
      }
    }

    return {
      observedComplexity: 'O(n)',
      caseType: 'average',
      caseLabel: 'Average Case (Found Mid-Array)',
      actualComparisons,
      actualSwaps: 0,
      totalOps,
      bestCaseOps,
      worstCaseOps,
      spectrumPercent,
      earlyExit: true,
      reasoning: `Target ${target} was found after ${actualComparisons} comparisons out of ${n} elements (${spectrumPercent}% scan depth), running in O(n) linear time.`,
    }
  }

  // BINARY SEARCH
  if (slug === 'binary-search') {
    const bestCaseOps = 1
    const worstCaseOps = Math.max(1, Math.floor(Math.log2(n)) + 1)
    const spectrumPercent =
      worstCaseOps === bestCaseOps
        ? 0
        : Math.min(
            100,
            Math.max(
              0,
              Math.round(
                ((actualComparisons - 1) / Math.max(1, worstCaseOps - 1)) * 100,
              ),
            ),
          )

    if (actualComparisons === 1) {
      return {
        observedComplexity: 'O(1)',
        caseType: 'best',
        caseLabel: 'Best Case (Found at Midpoint)',
        actualComparisons,
        actualSwaps: 0,
        totalOps,
        bestCaseOps,
        worstCaseOps,
        spectrumPercent: 0,
        earlyExit: true,
        reasoning: `Target ${target} matched the initial middle index on the first comparison, finishing in optimal O(1) constant time.`,
      }
    }

    return {
      observedComplexity: 'O(log n)',
      caseType: 'average',
      caseLabel: 'Logarithmic Halving Case',
      actualComparisons,
      actualSwaps: 0,
      totalOps,
      bestCaseOps,
      worstCaseOps,
      spectrumPercent,
      earlyExit: true,
      reasoning: `For input size ${n}, binary search executed ${actualComparisons} comparisons (theoretical max is ⌈log₂(${n})⌉ ≈ ${worstCaseOps}), halving the search space each step to achieve O(log n) time.`,
    }
  }

  // SELECTION SORT
  if (slug === 'selection-sort') {
    const inversions = countInversions(values)
    const fixedComparisons = Math.floor((n * (n - 1)) / 2)
    const bestCaseOps = fixedComparisons
    const worstCaseOps = fixedComparisons + Math.max(0, n - 1)
    const spectrumPercent = computeSpectrum(totalOps, bestCaseOps, worstCaseOps)
    const isMinSwaps = actualSwaps === 0
    const isMaxSwaps = n > 1 && actualSwaps >= n - 1

    return {
      observedComplexity: 'O(n²)',
      caseType: isMinSwaps ? 'best' : isMaxSwaps ? 'worst' : 'average',
      caseLabel: isMinSwaps
        ? 'Fixed Comparisons (0 Swaps)'
        : isMaxSwaps
          ? 'Fixed Comparisons (Max Swaps)'
          : 'Fixed Comparisons (O(n²) Always)',
      actualComparisons,
      actualSwaps,
      totalOps,
      bestCaseOps,
      worstCaseOps,
      spectrumPercent,
      metricUnit: 'ops',
      isFixedOps: bestCaseOps === worstCaseOps,
      inversions,
      earlyExit: false,
      reasoning: `Selection Sort always performs n(n−1)/2 = ${actualComparisons} comparisons regardless of input order (${inversions} inversions), plus ${actualSwaps} swap${actualSwaps === 1 ? '' : 's'} (${totalOps} total ops).`,
    }
  }

  // INSERTION SORT
  if (slug === 'insertion-sort') {
    const inversions = countInversions(values)
    const bestCaseOps = Math.max(0, n - 1)
    const worstCaseOps = Math.max(0, (n - 1) + Math.floor((n * (n - 1)) / 2))
    const spectrumPercent = computeSpectrum(actualComparisons, bestCaseOps, worstCaseOps)

    if (inversions === 0) {
      return {
        observedComplexity: 'O(n)',
        caseType: 'best',
        caseLabel: 'Best Case (Sorted Input)',
        actualComparisons,
        actualSwaps,
        totalOps,
        bestCaseOps,
        worstCaseOps,
        spectrumPercent: 0,
        inversions: 0,
        earlyExit: true,
        reasoning: `The array is already sorted (0 inversions). Insertion Sort checked each element once in ${actualComparisons} comparisons with 0 shifts, achieving O(n) linear time.`,
      }
    }

    if (inversions <= n || spectrumPercent <= 15) {
      return {
        observedComplexity: 'O(n)',
        caseType: 'near-best',
        caseLabel: 'Near Best Case (Nearly Sorted)',
        actualComparisons,
        actualSwaps,
        totalOps,
        bestCaseOps,
        worstCaseOps,
        spectrumPercent,
        inversions,
        earlyExit: true,
        reasoning: `With only ${inversions} inversion${inversions === 1 ? '' : 's'} across ${n} elements, Insertion Sort performed ${actualComparisons} comparisons, staying close to O(n) linear time.`,
      }
    }

    if (spectrumPercent >= 90) {
      return {
        observedComplexity: 'O(n²)',
        caseType: 'worst',
        caseLabel: 'Worst Case (Reverse-Sorted Shifts)',
        actualComparisons,
        actualSwaps,
        totalOps,
        bestCaseOps,
        worstCaseOps,
        spectrumPercent,
        inversions,
        earlyExit: false,
        reasoning: `With ${inversions} inversions, elements shifted across nearly the entire sorted prefix (${actualComparisons} comparisons), hitting O(n²) quadratic time.`,
      }
    }

    return {
      observedComplexity: 'O(n²)',
      caseType: 'average',
      caseLabel: 'Average Case',
      actualComparisons,
      actualSwaps,
      totalOps,
      bestCaseOps,
      worstCaseOps,
      spectrumPercent,
      inversions,
      earlyExit: false,
      reasoning: `For ${inversions} inversions across ${n} elements, Insertion Sort performed ${actualComparisons} comparisons (${spectrumPercent}% of worst-case shift work), scaling as O(n²).`,
    }
  }

  // MERGE SORT
  if (slug === 'merge-sort') {
    const { best: bestCaseOps, worst: worstCaseOps } = mergeSortBounds(n)
    const spectrumPercent = computeSpectrum(actualComparisons, bestCaseOps, worstCaseOps)
    const isBest = actualComparisons <= bestCaseOps
    const isWorst = actualComparisons >= worstCaseOps && worstCaseOps > bestCaseOps

    return {
      observedComplexity: 'O(n log n)',
      caseType: isBest ? 'best' : isWorst ? 'worst' : 'average',
      caseLabel: isBest
        ? 'Best Case (Minimal Merge Comparisons)'
        : isWorst
          ? 'Worst Case (Max Merge Comparisons)'
          : 'Divide & Conquer (O(n log n))',
      actualComparisons,
      actualSwaps,
      totalOps,
      bestCaseOps,
      worstCaseOps,
      spectrumPercent,
      isFixedOps: bestCaseOps === worstCaseOps,
      earlyExit: false,
      reasoning: `Merge Sort always splits to ⌈log₂(${n})⌉ levels and merges in linear work per level, executing ${actualComparisons} comparisons (bounds for n=${n}: ${bestCaseOps}–${worstCaseOps}) in O(n log n) time.`,
    }
  }

  // QUICK SORT
  if (slug === 'quick-sort') {
    const inversions = countInversions(values)
    const bestCaseOps = quickSortBestComparisons(n)
    const worstCaseOps = Math.floor((n * (n - 1)) / 2)
    const spectrumPercent = computeSpectrum(actualComparisons, bestCaseOps, worstCaseOps)
    const isWorst = n >= 4 && (spectrumPercent >= 85 || actualComparisons >= worstCaseOps)
    const isBest = !isWorst && spectrumPercent <= 25

    return {
      observedComplexity: isWorst ? 'O(n²)' : 'O(n log n)',
      caseType: isWorst ? 'worst' : isBest ? 'best' : 'average',
      caseLabel: isWorst
        ? 'Worst Case (Unbalanced Pivot Partitions)'
        : isBest
          ? 'Best Case (Balanced Partitions)'
          : 'Average Case (Divide & Conquer)',
      actualComparisons,
      actualSwaps,
      totalOps,
      bestCaseOps,
      worstCaseOps,
      spectrumPercent,
      isFixedOps: bestCaseOps === worstCaseOps,
      inversions,
      earlyExit: false,
      reasoning: isWorst
        ? `With a last-element Lomuto pivot on this input (${inversions} inversions), partitions became highly skewed, requiring ${actualComparisons} comparisons (O(n²) worst case).`
        : `Quick Sort partitioned in ${actualComparisons} comparisons and ${actualSwaps} swaps (balanced best: ${bestCaseOps}, skewed worst: ${worstCaseOps}), achieving O(n log n) time.`,
    }
  }

  // Default fallback for other algorithms
  return {
    observedComplexity: normalizeTimeLabel(trace.complexity.time),
    caseType: 'average',
    caseLabel: 'Observed Execution',
    actualComparisons,
    actualSwaps,
    totalOps,
    bestCaseOps: actualComparisons,
    worstCaseOps: actualComparisons,
    spectrumPercent: 0,
    isFixedOps: true,
    earlyExit: false,
    reasoning: `Observed ${actualComparisons} comparisons and ${actualSwaps} swaps across ${steps.length} steps for input of size ${n}.`,
  }
}
