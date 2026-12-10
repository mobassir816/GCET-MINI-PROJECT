import { describe, expect, it } from 'vitest'
import { advance, barState, createSortState } from './bubble-sort-state'

function runUntilCelebrating(limit = 5000) {
  let state = createSortState()
  for (let i = 0; i < limit && state.phase === 'sorting'; i += 1) state = advance(state)
  return state
}

describe('bubble sort strip', () => {
  it('ends with every value in ascending order', () => {
    const done = runUntilCelebrating()
    expect(done.phase).toBe('celebrating')
    expect(done.values).toEqual([...done.values].sort((a, b) => a - b))
  })

  it('does not mutate the previous state', () => {
    const first = createSortState()
    const snapshot = [...first.values]
    advance(first)
    expect(first.values).toEqual(snapshot)
  })

  it('marks every bar as sorted once finished', () => {
    const done = runUntilCelebrating()
    expect(done.values.every((_, index) => barState(done, index) === 'sorted')).toBe(true)
  })

  it('starts a fresh shuffle after resting', () => {
    let state = runUntilCelebrating()
    for (let i = 0; i < 100 && state.round === 0; i += 1) state = advance(state)
    expect(state.round).toBe(1)
    expect(state.phase).toBe('sorting')
    expect(state.compares).toBe(0)
  })
})
