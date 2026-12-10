import { describe, expect, it } from 'vitest'
import { binarySearch, linearSearch } from '../algorithms/arrays'
import { bubbleSort, insertionSort, mergeSort, quickSort, selectionSort } from '../algorithms/sorting'
import {
  buildStepLog,
  comparisonsIn,
  deriveInputComplexity,
  halvingSequence,
  operationsUpTo,
  swapsIn,
} from './trace-insights'

describe('trace-insights', () => {
  describe('halvingSequence', () => {
    it('extracts halving search space lengths for binary search', () => {
      const trace = binarySearch([2, 4, 6, 8, 10], 8)
      const sequence = halvingSequence(trace)
      expect(sequence.length).toBeGreaterThanOrEqual(2)
      expect(sequence[0]).toBe(5)
      // Check each step halves or is <= ceil(previous / 2)
      for (let i = 1; i < sequence.length; i += 1) {
        expect(sequence[i]).toBeLessThanOrEqual(Math.ceil(sequence[i - 1]! / 2))
      }
    })

    it('returns empty for non-halving sorting algorithm', () => {
      const trace = bubbleSort([5, 1, 4, 2, 8])
      expect(halvingSequence(trace)).toEqual([])
    })
  })

  describe('operationsUpTo', () => {
    it('computes live counts correctly as user steps through bubble sort', () => {
      const trace = bubbleSort([3, 1, 2])
      const totalSteps = trace.steps.length

      const start = operationsUpTo(trace.steps, 0)
      expect(start.comparisons).toBe(0)
      expect(start.swaps).toBe(0)
      expect(start.totalOps).toBe(0)

      const end = operationsUpTo(trace.steps, totalSteps - 1)
      expect(end.comparisons).toBe(comparisonsIn(trace.steps))
      expect(end.swaps).toBe(swapsIn(trace.steps))
      expect(end.totalOps).toBe(end.comparisons + end.swaps)
      expect(end.totalOps).toBeGreaterThan(0)
    })

    it('tracks active halving index for binary search', () => {
      const trace = binarySearch([2, 4, 6, 8, 10], 8)
      const halving = halvingSequence(trace)
      const metrics = operationsUpTo(trace.steps, 1, halving)

      expect(metrics.searchSpaceRemaining).not.toBeNull()
      expect(metrics.activeHalvingIndex).toBeGreaterThanOrEqual(0)
    })
  })

  describe('buildStepLog', () => {
    it('constructs chronological step entries with action types and running totals', () => {
      const trace = bubbleSort([3, 1, 2])
      const log = buildStepLog(trace.steps)

      expect(log.length).toBe(trace.steps.length)
      expect(log[0]!.stepNumber).toBe(1)
      expect(log.some((entry) => entry.action === 'compare')).toBe(true)
      expect(log.some((entry) => entry.action === 'swap')).toBe(true)

      // Running total is monotonic
      for (let i = 1; i < log.length; i += 1) {
        expect(log[i]!.runningTotal).toBeGreaterThanOrEqual(log[i - 1]!.runningTotal)
      }
    })
  })

  describe('deriveInputComplexity', () => {
    it('correctly classifies [1, 2, 5, 4] for bubble sort as Near Best Case O(n)', () => {
      const values = [1, 2, 5, 4]
      const trace = bubbleSort(values)
      const result = deriveInputComplexity('bubble-sort', values, undefined, trace)

      expect(result).not.toBeNull()
      expect(result!.actualComparisons).toBe(5)
      expect(result!.actualSwaps).toBe(1)
      expect(result!.inversions).toBe(1)
      expect(result!.passesExecuted).toBe(2)
      expect(result!.maxPasses).toBe(3)
      expect(result!.earlyExit).toBe(true)
      expect(result!.observedComplexity).toBe('O(n)')
      expect(result!.caseType).toBe('near-best')
      expect(result!.reasoning).toContain('1 inverted pair')
      expect(result!.reasoning).toContain('Pass 2 had 0 swaps')
    })

    it('classifies already-sorted [1, 2, 3, 4] as Best Case O(n)', () => {
      const values = [1, 2, 3, 4]
      const trace = bubbleSort(values)
      const result = deriveInputComplexity('bubble-sort', values, undefined, trace)

      expect(result).not.toBeNull()
      expect(result!.actualComparisons).toBe(3)
      expect(result!.actualSwaps).toBe(0)
      expect(result!.inversions).toBe(0)
      expect(result!.passesExecuted).toBe(1)
      expect(result!.observedComplexity).toBe('O(n)')
      expect(result!.caseType).toBe('best')
      expect(result!.spectrumPercent).toBe(0)
    })

    it('classifies reverse-sorted [4, 3, 2, 1] as Worst Case O(n²)', () => {
      const values = [4, 3, 2, 1]
      const trace = bubbleSort(values)
      const result = deriveInputComplexity('bubble-sort', values, undefined, trace)

      expect(result).not.toBeNull()
      expect(result!.actualComparisons).toBe(6)
      expect(result!.actualSwaps).toBe(6)
      expect(result!.inversions).toBe(6)
      expect(result!.passesExecuted).toBe(3)
      expect(result!.observedComplexity).toBe('O(n²)')
      expect(result!.caseType).toBe('worst')
      expect(result!.spectrumPercent).toBe(100)
    })

    it('classifies linear search finding target at index 0 as Best Case O(1)', () => {
      const values = [1, 2, 5, 4]
      const trace = linearSearch(values, 1)
      const result = deriveInputComplexity('linear-search', values, 1, trace)

      expect(result).not.toBeNull()
      expect(result!.actualComparisons).toBe(1)
      expect(result!.observedComplexity).toBe('O(1)')
      expect(result!.caseType).toBe('best')
    })

    it('classifies linear search with missing target as Worst Case O(n)', () => {
      const values = [1, 2, 5, 4]
      const trace = linearSearch(values, 99)
      const result = deriveInputComplexity('linear-search', values, 99, trace)

      expect(result).not.toBeNull()
      expect(result!.actualComparisons).toBe(4)
      expect(result!.observedComplexity).toBe('O(n)')
      expect(result!.caseType).toBe('worst')
    })

    it('derives accurate bounds and 80% spectrum for merge sort on [11, 69, 95, 34, 34, 81, 11, 32]', () => {
      const values = [11, 69, 95, 34, 34, 81, 11, 32]
      const trace = mergeSort(values)
      const result = deriveInputComplexity('merge-sort', values, undefined, trace)

      expect(result).not.toBeNull()
      expect(result!.observedComplexity).toBe('O(n log n)')
      expect(result!.bestCaseOps).toBe(12)
      expect(result!.worstCaseOps).toBe(17)
      expect(result!.actualComparisons).toBe(16)
      expect(result!.spectrumPercent).toBe(80)
    })

    it('classifies sorted insertion sort as Best Case O(n) and reversed as Worst Case O(n²)', () => {
      const sorted = [1, 2, 2, 3, 5]
      const sortedResult = deriveInputComplexity('insertion-sort', sorted, undefined, insertionSort(sorted))
      expect(sortedResult).not.toBeNull()
      expect(sortedResult!.observedComplexity).toBe('O(n)')
      expect(sortedResult!.caseType).toBe('best')
      expect(sortedResult!.spectrumPercent).toBe(0)

      const reversed = [5, 4, 3, 2, 1]
      const reversedResult = deriveInputComplexity('insertion-sort', reversed, undefined, insertionSort(reversed))
      expect(reversedResult).not.toBeNull()
      expect(reversedResult!.observedComplexity).toBe('O(n²)')
      expect(reversedResult!.caseType).toBe('worst')
      expect(reversedResult!.spectrumPercent).toBe(100)
    })

    it('tracks selection sort swap range in total ops on sorted [1, 2, 2, 3, 5]', () => {
      const values = [1, 2, 2, 3, 5]
      const result = deriveInputComplexity('selection-sort', values, undefined, selectionSort(values))

      expect(result).not.toBeNull()
      expect(result!.observedComplexity).toBe('O(n²)')
      expect(result!.metricUnit).toBe('ops')
      expect(result!.bestCaseOps).toBe(10)
      expect(result!.worstCaseOps).toBe(14)
      expect(result!.totalOps).toBe(10)
      expect(result!.spectrumPercent).toBe(0)
      expect(result!.caseType).toBe('best')
    })

    it('classifies sorted quick sort as Worst Case O(n²) due to Lomuto last-element pivot', () => {
      const values = [1, 2, 3, 4, 5]
      const result = deriveInputComplexity('quick-sort', values, undefined, quickSort(values))

      expect(result).not.toBeNull()
      expect(result!.observedComplexity).toBe('O(n²)')
      expect(result!.caseType).toBe('worst')
      expect(result!.spectrumPercent).toBe(100)
    })
  })
})
