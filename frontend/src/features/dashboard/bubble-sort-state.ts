/**
 * Pure, step-by-step bubble sort used by the landing page's live sorting strip.
 * Kept free of React so it is easy to test: each call to `advance` performs
 * exactly one comparison (and a swap if needed) and returns a NEW state.
 */

export type SortPhase = 'sorting' | 'celebrating' | 'resting'
export type BarState = 'idle' | 'compare' | 'swap' | 'sorted'

export interface SortState {
  values: number[]
  /** How many of the largest values are already in their final place. */
  sortedCount: number
  /** Index of the left bar currently being compared. */
  cursor: number
  compares: number
  swaps: number
  phase: SortPhase
  /** Ticks spent in the current non-sorting phase. */
  hold: number
  /** Index pair last touched, plus whether they were swapped. */
  active: { left: number; right: number; swapped: boolean } | null
  round: number
}

export const BAR_COUNT = 30
const CELEBRATE_TICKS = 18
const REST_TICKS = 6

/** Small deterministic random number generator, so every visit looks the same. */
function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function createSortState(round = 0, count = BAR_COUNT): SortState {
  const random = mulberry32(7 + round * 101)
  return {
    values: Array.from({ length: count }, () => 12 + Math.round(random() * 88)),
    sortedCount: 0,
    cursor: 0,
    compares: 0,
    swaps: 0,
    phase: 'sorting',
    hold: 0,
    active: null,
    round,
  }
}

export function advance(state: SortState): SortState {
  const count = state.values.length

  if (state.phase === 'celebrating') {
    const hold = state.hold + 1
    return hold >= CELEBRATE_TICKS ? { ...state, phase: 'resting', hold: 0 } : { ...state, hold }
  }

  if (state.phase === 'resting') {
    const hold = state.hold + 1
    return hold >= REST_TICKS ? createSortState(state.round + 1, count) : { ...state, hold }
  }

  // Finished a full pass: lock in the largest value and start the next pass.
  let { cursor, sortedCount } = state
  if (cursor >= count - 1 - sortedCount) {
    sortedCount += 1
    cursor = 0
    if (sortedCount >= count - 1) {
      return { ...state, sortedCount: count, cursor: 0, phase: 'celebrating', hold: 0, active: null }
    }
  }

  const values = state.values.slice()
  const swapped = values[cursor]! > values[cursor + 1]!
  if (swapped) {
    const left = values[cursor]!
    values[cursor] = values[cursor + 1]!
    values[cursor + 1] = left
  }

  return {
    ...state,
    values,
    sortedCount,
    cursor: cursor + 1,
    compares: state.compares + 1,
    swaps: state.swaps + (swapped ? 1 : 0),
    active: { left: cursor, right: cursor + 1, swapped },
  }
}

export function barState(state: SortState, index: number): BarState {
  const count = state.values.length
  if (state.phase !== 'sorting' || index >= count - state.sortedCount) return 'sorted'
  if (state.active && (index === state.active.left || index === state.active.right)) {
    return state.active.swapped ? 'swap' : 'compare'
  }
  return 'idle'
}
