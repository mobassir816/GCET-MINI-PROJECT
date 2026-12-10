import { describe, expect, it } from 'vitest'
import { binarySearch } from '../algorithms/arrays'
import { mergeSort, quickSort } from '../algorithms/sorting'
import { algorithmBySlug, algorithms } from '../content/catalog'
import { measureAlgorithm, measureBinarySearch, measureGrowthScaling, workingState } from './measure-complexity'

function algorithm(slug: string) {
  const found = algorithmBySlug.get(slug)
  expect(found, `missing algorithm ${slug}`).toBeDefined()
  return found!
}

const ALL_SIZES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

describe('measureBinarySearch', () => {
  it('measures every size from 1 to 12, with a comparison count per size', () => {
    const measurement = measureBinarySearch()

    expect(measurement.kind).toBe('sizes')
    expect(measurement.points.map((point) => point.x)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
    ])
    // The home demo's real not-found search: one extra level per halving.
    expect(measurement.points.map((point) => point.steps)).toEqual([
      4, 6, 6, 8, 8, 8, 8, 10, 10, 10, 10, 10,
    ])
    expect(measurement.points.map((point) => point.comparisons)).toEqual([
      1, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 4,
    ])
    expect(measurement.points.map((point) => point.state)).toEqual(Array(12).fill(3))
    expect(measurement.time).toBe('O(log n)')
    expect(measurement.space).toBe('O(1)')
  })
})

describe('measureAlgorithm', () => {
  it('measures every n from 1 to 10 and counts bubble sort comparisons', () => {
    const measurement = measureAlgorithm(algorithm('bubble-sort'))

    expect(measurement).not.toBeNull()
    expect(measurement!.kind).toBe('sizes')
    expect(measurement!.points.map((point) => point.x)).toEqual(ALL_SIZES)
    // Bubble sort exits early after a clean pass, so a few sizes use fewer than
    // n(n − 1) / 2 comparisons; n = 10 still reaches the full 45.
    expect(measurement!.points.map((point) => point.comparisons)).toEqual([
      0, 1, 3, 5, 9, 12, 20, 25, 33, 45,
    ])
    // The quadratic growth is visible size by size, not just at the endpoints.
    expect(measurement!.points[0]!.steps).toBeLessThan(measurement!.points[4]!.steps)
    expect(measurement!.points[4]!.steps).toBeLessThan(measurement!.points[9]!.steps)
    // n = 1 has no loop to run, so its only working token is the empty state.
    expect(measurement!.points[0]!.state).toBe(0)
    expect(measurement!.points.slice(1).every((point) => point.state === 1)).toBe(true)
  })

  it('counts the scratch buffer of merge sort instead of claiming constant space', () => {
    const measurement = measureAlgorithm(algorithm('merge-sort'))

    expect(measurement!.points.map((point) => point.state)).toEqual([
      0, 2, 3, 4, 5, 6, 7, 8, 9, 10,
    ])
    expect(measurement!.space).toMatch(/O\(n\)/)
  })

  it('counts the recursion depth of quick sort', () => {
    const measurement = measureAlgorithm(algorithm('quick-sort'))
    const states = measurement!.points.map((point) => point.state)

    expect(states[0]).toBe(1)
    expect(Math.max(...states)).toBeGreaterThan(1)
    expect(states[states.length - 1]).toBeGreaterThan(states[0]!)
  })

  it('walks a fixed dataset per step for graph algorithms', () => {
    const measurement = measureAlgorithm(algorithm('bfs'))

    expect(measurement).not.toBeNull()
    expect(measurement!.kind).toBe('steps')
    expect(measurement!.points[0]!.x).toBe(1)
    expect(Math.max(...measurement!.points.map((point) => point.state))).toBe(8)
    expect(measurement!.points.every((point) => point.comparisons === 0)).toBe(true)
  })

  it('scales the board size for N-Queens', () => {
    const measurement = measureAlgorithm(algorithm('n-queens'))

    expect(measurement!.points.map((point) => point.x)).toEqual([4, 5, 6, 7, 8])
    expect(measurement!.points[4]!.steps).toBeGreaterThan(measurement!.points[0]!.steps)
    expect(measurement!.points.map((point) => point.steps)).toEqual(
      [...measurement!.points.map((point) => point.steps)].sort((a, b) => a - b),
    )
  })

  it('produces a measurement for every algorithm in the catalogue', () => {
    for (const algorithmMeta of algorithms) {
      const measurement = measureAlgorithm(algorithmMeta)
      expect(measurement, algorithmMeta.slug).not.toBeNull()
      expect(measurement!.points.length, algorithmMeta.slug).toBeGreaterThanOrEqual(3)
    }
  })
})

describe('measureGrowthScaling', () => {
  it('measures scaling sizes up to 1000 for binary search', () => {
    const measurement = measureGrowthScaling(algorithm('binary-search'))
    expect(measurement).not.toBeNull()
    expect(measurement!.points.map((p) => p.x)).toEqual([5, 10, 20, 50, 100, 1000])
    expect(measurement!.points.every((p) => p.totalOps !== undefined)).toBe(true)
    // O(log n): comparisons at 1000 should be small (<= 12)
    const last = measurement!.points[measurement!.points.length - 1]!
    expect(last.comparisons).toBeLessThanOrEqual(12)
  })

  it('measures scaling sizes up to 100 for quadratic algorithms', () => {
    const measurement = measureGrowthScaling(algorithm('bubble-sort'))
    expect(measurement).not.toBeNull()
    expect(measurement!.points.map((p) => p.x)).toEqual([5, 10, 20, 50, 100])
    const p10 = measurement!.points.find((p) => p.x === 10)!
    const p20 = measurement!.points.find((p) => p.x === 20)!
    // Work quadruples roughly when size doubles
    expect(p20.comparisons).toBeGreaterThan(p10.comparisons * 3)
  })
})

describe('workingState', () => {
  it('counts the indices an array trace carries', () => {
    expect(workingState(binarySearch([1, 2, 3], 2).steps, 'array')).toBe(3)
  })

  it('counts merge sort scratch cells', () => {
    expect(workingState(mergeSort([3, 1, 2]).steps, 'array')).toBe(3)
  })

  it('counts quick sort stack depth', () => {
    expect(workingState(quickSort([3, 1, 2]).steps, 'array')).toBeGreaterThan(1)
  })
})
