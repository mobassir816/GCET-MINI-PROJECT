import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { algorithmBySlug } from '../content/catalog'
import { ComplexityCharts } from './complexity-charts'
import { measureAlgorithm, measureBinarySearch } from './measure-complexity'

function measure(slug: string) {
  const measurement = measureAlgorithm(algorithmBySlug.get(slug)!)
  expect(measurement).not.toBeNull()
  return measurement!
}

function rowValues(rowHeader: HTMLElement) {
  const row = rowHeader.closest('tr')
  expect(row).not.toBeNull()
  return within(row!).getAllByRole('cell').map((cell) => cell.textContent)
}

describe('ComplexityCharts', () => {
  it('draws one measured bar per size for the demo, plus a table of every size', () => {
    render(<ComplexityCharts measurement={measureBinarySearch()} />)

    expect(
      screen.getByRole('heading', { name: 'Time — steps vs input size' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('img', {
        name: 'Steps recorded for input sizes 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12: 4, 6, 6, 8, 8, 8, 8, 10, 10, 10, 10, 10.',
      }),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('heading', { name: 'Space — working state vs input size' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('img', {
        name: 'Working state for input sizes 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12: 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3.',
      }),
    ).toBeInTheDocument()
    expect(screen.getByText(/stays at 3/)).toBeInTheDocument()

    const table = screen.getByRole('table', {
      name: 'Recorded steps and comparisons for each measured input size.',
    })
    expect(within(table).getByRole('columnheader', { name: '12' })).toBeInTheDocument()
    expect(rowValues(within(table).getByRole('rowheader', { name: 'steps' }))).toEqual([
      '4', '6', '6', '8', '8', '8', '8', '10', '10', '10', '10', '10',
    ])
    expect(rowValues(within(table).getByRole('rowheader', { name: 'comparisons' }))).toEqual([
      '1', '2', '2', '3', '3', '3', '3', '4', '4', '4', '4', '4',
    ])
  })

  it('lists bubble sort comparisons for every n up to 10', () => {
    render(<ComplexityCharts measurement={measure('bubble-sort')} />)

    expect(
      screen.getByRole('img', {
        name: 'Steps recorded for input sizes 1, 2, 3, 4, 5, 6, 7, 8, 9, 10: 1, 4, 9, 11, 18, 21, 35, 40, 54, 77.',
      }),
    ).toBeInTheDocument()

    const table = screen.getByRole('table', {
      name: 'Recorded steps and comparisons for each measured input size.',
    })
    expect(within(table).getByRole('columnheader', { name: '10' })).toBeInTheDocument()
    expect(rowValues(within(table).getByRole('rowheader', { name: 'comparisons' }))).toEqual([
      '0', '1', '3', '5', '9', '12', '20', '25', '33', '45',
    ])
  })

  it('shows merge sort scratch space growing with the input', () => {
    render(<ComplexityCharts measurement={measure('merge-sort')} />)

    expect(
      screen.getByRole('img', {
        name: 'Working state for input sizes 1, 2, 3, 4, 5, 6, 7, 8, 9, 10: 0, 2, 3, 4, 5, 6, 7, 8, 9, 10.',
      }),
    ).toBeInTheDocument()
    expect(screen.getByText(/peaks at 10/)).toBeInTheDocument()
  })

  it('walks a fixed dataset step by step instead of inventing sizes', () => {
    render(<ComplexityCharts measurement={measure('bfs')} />)

    expect(
      screen.getByRole('heading', { name: 'Space — working state per step' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: 'Time — steps vs input size' }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('table', {
        name: 'Recorded steps and comparisons for each measured input size.',
      }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('img', { name: /Working state at each of \d+ recorded steps; it peaks at 8/ }),
    ).toBeInTheDocument()
  })
})
