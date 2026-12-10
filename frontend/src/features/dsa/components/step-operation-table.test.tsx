import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { StepOperationTable } from './step-operation-table'
import type { StepLogEntry } from './trace-insights'

const sampleEntries: StepLogEntry[] = [
  {
    stepNumber: 1,
    iteration: 'Pass 1',
    action: 'compare',
    details: 'Compare [0] and [1]',
    values: '[0]=3 vs [1]=1',
    stepOps: 1,
    runningTotal: 1,
  },
  {
    stepNumber: 2,
    iteration: 'Pass 1',
    action: 'swap',
    details: 'Swap [0] and [1]',
    values: 'Swap [0] ↔ [1]',
    stepOps: 1,
    runningTotal: 2,
  },
]

describe('StepOperationTable', () => {
  it('allows expanding and clicking rows to inspect steps', async () => {
    const user = userEvent.setup()
    const onSelectStep = vi.fn()

    render(
      <StepOperationTable
        entries={sampleEntries}
        currentIndex={0}
        onSelectStep={onSelectStep}
      />,
    )

    expect(screen.getByText('Execution log')).toBeInTheDocument()
    expect(screen.getByText('2 steps')).toBeInTheDocument()

    // Initially collapsed
    expect(screen.queryByText('Compare [0] and [1]')).not.toBeInTheDocument()

    // Expand
    await user.click(screen.getByRole('button', { name: /Expand/i }))
    expect(screen.getByText('Compare [0] and [1]')).toBeInTheDocument()
    expect(screen.getByText('Swap [0] and [1]')).toBeInTheDocument()

    // Click row 2
    await user.click(screen.getByText('Swap [0] and [1]'))
    expect(onSelectStep).toHaveBeenCalledWith(1)
  })
})
