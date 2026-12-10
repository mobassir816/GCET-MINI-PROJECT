import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { LiveOperationsHud } from './live-operations-hud'

describe('LiveOperationsHud', () => {
  it('renders live operation counts and iteration', () => {
    render(
      <LiveOperationsHud
        metrics={{
          comparisons: 4,
          swaps: 2,
          totalOps: 6,
          iteration: 'Pass 1',
          searchSpaceRemaining: 8,
          activeHalvingIndex: 0,
        }}
      />,
    )

    expect(screen.getByText('Comparisons')).toBeInTheDocument()
    expect(screen.getByText('4')).toBeInTheDocument()
    expect(screen.getByText('Swaps')).toBeInTheDocument()
    expect(screen.getByText('2')).toBeInTheDocument()
    expect(screen.getByText('Total Ops')).toBeInTheDocument()
    expect(screen.getByText('6')).toBeInTheDocument()
    expect(screen.getByText('Pass 1')).toBeInTheDocument()
    expect(screen.getByText('8')).toBeInTheDocument()
  })

  it('renders halving sequence when provided', () => {
    render(
      <LiveOperationsHud
        metrics={{
          comparisons: 3,
          swaps: 0,
          totalOps: 3,
          iteration: 'Step 2',
          searchSpaceRemaining: 2,
          activeHalvingIndex: 1,
        }}
        halving={[5, 2, 1]}
      />,
    )

    expect(screen.getByText(/Halving sequence/)).toBeInTheDocument()
    expect(screen.getByText('5')).toBeInTheDocument()
    expect(screen.getAllByText('2').length).toBeGreaterThan(0)
    expect(screen.getByText('1')).toBeInTheDocument()
  })

  it('renders input-specific complexity and spectrum bar for [1, 2, 5, 4]', () => {
    render(
      <LiveOperationsHud
        metrics={{
          comparisons: 5,
          swaps: 1,
          totalOps: 6,
          iteration: 'Pass 2',
          searchSpaceRemaining: 4,
          activeHalvingIndex: -1,
        }}
        inputComplexity={{
          observedComplexity: 'O(n)',
          caseType: 'near-best',
          caseLabel: 'Near Best Case (Adaptive Early Termination)',
          actualComparisons: 5,
          actualSwaps: 1,
          totalOps: 6,
          bestCaseOps: 3,
          worstCaseOps: 6,
          spectrumPercent: 67,
          inversions: 1,
          passesExecuted: 2,
          maxPasses: 3,
          earlyExit: true,
          reasoning: 'Sample reasoning',
        }}
      />,
    )

    expect(screen.getByText('Observed Time for this input:')).toBeInTheDocument()
    expect(screen.getByText('O(n)')).toBeInTheDocument()
    expect(screen.getByText('(Near Best Case (Adaptive Early Termination))')).toBeInTheDocument()
    expect(screen.getByText('Early Exit')).toBeInTheDocument()
    expect(screen.getByText(/Actual: 5 comparisons/)).toBeInTheDocument()
    expect(screen.getByText(/Best: 3 ops/)).toBeInTheDocument()
    expect(screen.getByText(/Worst: 6 ops/)).toBeInTheDocument()
  })
})
