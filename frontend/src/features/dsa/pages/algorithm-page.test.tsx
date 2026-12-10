import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AlgorithmPage } from './algorithm-page'

function renderAlgorithm(slug: string) {
  return render(
    <MemoryRouter initialEntries={[`/algorithms/${slug}`]}>
      <Routes>
        <Route path="/algorithms/:slug" element={<AlgorithmPage />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('AlgorithmPage', () => {
  it('renders an unknown slug as a clear empty state', () => {
    renderAlgorithm('not-a-real-algorithm')
    expect(screen.getByText('Algorithm not found')).toBeInTheDocument()
  })

  it('renders a sorting trace with controls and step copy', () => {
    renderAlgorithm('bubble-sort')
    expect(screen.getByRole('heading', { name: 'Bubble sort' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Visualisation' })).toBeInTheDocument()
    expect(screen.getByText('Compare neighbours and bubble the largest value to the right each pass.')).toBeInTheDocument()
    expect(screen.getByRole('slider', { name: 'Timeline position' })).toBeInTheDocument()
    // Complexity is derived from the trace, not hard-coded on the page.
    expect(screen.getAllByText(/best O\(n\)/).length).toBeGreaterThan(0)
  })

  it('steps forward and backward through the trace', async () => {
    const user = userEvent.setup()
    renderAlgorithm('bubble-sort')

    expect(screen.getByText('step 1/', { exact: false })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Next step' }))
    expect(screen.getByText('step 2/', { exact: false })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Previous step' }))
    expect(screen.getByText('step 1/', { exact: false })).toBeInTheDocument()
  })

  it('rejects invalid input without crashing the visualiser', async () => {
    const user = userEvent.setup()
    renderAlgorithm('bubble-sort')

    const values = screen.getByLabelText('Array values')
    await user.clear(values)
    await user.type(values, '1, 2, nope')
    await user.click(screen.getByRole('button', { name: 'Apply' }))

    expect(screen.getByText('"nope" is not a whole number.')).toBeInTheDocument()
    // The previous trace is still shown so the user does not lose context.
    expect(screen.getByRole('slider', { name: 'Timeline position' })).toBeInTheDocument()
  })

  it('applies a valid new input and regenerates the trace', async () => {
    const user = userEvent.setup()
    renderAlgorithm('bubble-sort')

    const values = screen.getByLabelText('Array values')
    await user.clear(values)
    await user.type(values, '3, 1, 2')
    await user.click(screen.getByRole('button', { name: 'Apply' }))

    expect(screen.getByText('Compare neighbours and bubble the largest value to the right each pass.')).toBeInTheDocument()
    expect(screen.queryByText('"nope" is not a whole number.')).not.toBeInTheDocument()
  })

  it('renders the BST visualiser with an accessible image description', () => {
    renderAlgorithm('bst-search')
    expect(screen.getByRole('img', { name: /binary search tree with 9 nodes/i })).toBeInTheDocument()
  })

  it('renders the N-Queens board as a grid', () => {
    renderAlgorithm('n-queens')
    expect(screen.getByRole('grid', { name: /6 by 6 n-queens board/i })).toBeInTheDocument()
  })

  it('explains the complexity from the trace, not just the recorded labels', () => {
    renderAlgorithm('bubble-sort')

    expect(
      screen.getByRole('heading', { name: 'Time — steps vs input size' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('img', { name: /Steps recorded for input sizes 1, 2, 3, 4, 5, 6, 7, 8, 9, 10/ }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('table', {
        name: 'Recorded steps and comparisons for each measured input size.',
      }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Time — what repeats' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Space — what is kept' })).toBeInTheDocument()
    expect(screen.getByText(/\d+ comparisons · \d+ steps/)).toBeInTheDocument()
    expect(screen.getByText(/a fixed number of slots/)).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'How to read this trace' }),
    ).toBeInTheDocument()
  })

  it('shows per-step space for a fixed graph dataset', () => {
    renderAlgorithm('bfs')

    expect(
      screen.getByRole('heading', { name: 'Space — working state per step' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Time — steps vs input size' })).not.toBeInTheDocument()
  })

  it('renders the live operations HUD and updates metrics as player steps', async () => {
    const user = userEvent.setup()
    renderAlgorithm('binary-search')

    expect(screen.getByText('Comparisons')).toBeInTheDocument()
    expect(screen.getByText('Swaps')).toBeInTheDocument()
    expect(screen.getByText('Total Ops')).toBeInTheDocument()
    expect(screen.getByText('Iteration')).toBeInTheDocument()

    // Halving sequence visualizer for binary search
    expect(screen.getByText(/Halving sequence/)).toBeInTheDocument()

    // Step forward and verify step changes
    await user.click(screen.getByRole('button', { name: 'Next step' }))
    expect(screen.getByText('step 2/', { exact: false })).toBeInTheDocument()
  })

  it('allows clicking quick preset size buttons to generate and run scaled inputs', async () => {
    const user = userEvent.setup()
    renderAlgorithm('bubble-sort')

    const sizeButton = screen.getByRole('button', { name: 'n=5' })
    expect(sizeButton).toBeInTheDocument()
    await user.click(sizeButton)

    const valuesInput = screen.getByLabelText('Array values') as HTMLInputElement
    const parsedValues = valuesInput.value.split(',').map((s) => s.trim())
    expect(parsedValues).toHaveLength(5)
  })

  it('calculates and shows input-specific time complexity for [1, 2, 5, 4] in bubble sort', async () => {
    const user = userEvent.setup()
    renderAlgorithm('bubble-sort')

    const valuesInput = screen.getByLabelText('Array values')
    await user.clear(valuesInput)
    await user.type(valuesInput, '1, 2, 5, 4')
    await user.click(screen.getByRole('button', { name: 'Apply' }))

    // Verified input-specific time complexity display
    expect(screen.getByText('Observed Time for this input:')).toBeInTheDocument()
    expect(screen.getByText('(Near Best Case (Adaptive Early Termination))')).toBeInTheDocument()
    expect(screen.getByText(/Inversions:/)).toBeInTheDocument()
    expect(screen.getByText(/Passes:/)).toBeInTheDocument()
    expect(screen.getByText('Early Exit')).toBeInTheDocument()
    expect(screen.getByText(/Actual: 5 comparisons/)).toBeInTheDocument()
  })
})
