import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { binarySearch } from '../algorithms/arrays'
import { bfs } from '../algorithms/graph'
import { mergeSort } from '../algorithms/sorting'
import { graphDatasets } from '../content/catalog'
import type { AlgorithmTrace } from '../algorithms/types'
import { ComplexityExplainer } from './complexity-explainer'

const demoValues = [2, 5, 8, 12, 16, 23, 38, 45, 56]

describe('ComplexityExplainer', () => {
  it('derives the comparison count, halving levels and pointers from a binary search', () => {
    const trace = binarySearch(demoValues, 23)
    expect(trace.steps).toHaveLength(7)

    render(<ComplexityExplainer trace={trace} visualizer="array" />)

    expect(screen.getByText('Time — what repeats')).toBeInTheDocument()
    expect(screen.getByText('3 comparisons · 7 steps')).toBeInTheDocument()
    expect(
      screen.getByLabelText('Candidates remaining per level: 9, 4, 1'),
    ).toBeInTheDocument()
    expect(screen.getByText('candidates left after each comparison')).toBeInTheDocument()
    expect(screen.getByText(/is the O\(log n\) above/)).toBeInTheDocument()

    // Space is explained from the actual pointers carried between steps.
    expect(screen.getByText('low, mid, high')).toBeInTheDocument()
    expect(screen.getByText(/a fixed number of slots/)).toBeInTheDocument()
    expect(screen.getByText(/not memory used by the algorithm/)).toBeInTheDocument()
  })

  it('does not show a halving strip for a divide-and-conquer sort', () => {
    const trace = mergeSort([5, 2, 9, 1])

    render(<ComplexityExplainer trace={trace} visualizer="array" />)

    expect(screen.queryByLabelText(/Candidates remaining per level/)).not.toBeInTheDocument()
    expect(screen.queryByText('candidates left after each comparison')).not.toBeInTheDocument()
  })

  it('gives graph-specific guidance when the trace visits nodes and edges', () => {
    const dataset = graphDatasets.sample!
    const trace = bfs(dataset.data, dataset.start)

    render(<ComplexityExplainer trace={trace} visualizer="graph" />)

    expect(
      screen.getByText(/visit each node and each edge once/i),
    ).toBeInTheDocument()
    expect(screen.getByText(/those are the extra memory/)).toBeInTheDocument()
  })

  it('falls back to the visualiser guidance when a trace carries no pointers', () => {
    const trace: AlgorithmTrace = {
      steps: [{ message: 'Push 1', linear: { items: [1], kind: 'stack' } }],
      complexity: { time: 'O(1)', space: 'O(n)', summary: 'One push per step.' },
      edgeCases: [],
    }

    render(<ComplexityExplainer trace={trace} visualizer="linear" />)

    expect(screen.getByText('0 comparisons · 1 step')).toBeInTheDocument()
    expect(screen.getByText(/each push, pop, enqueue, or dequeue is one operation/i)).toBeInTheDocument()
  })
})
