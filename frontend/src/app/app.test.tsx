import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from './App'
import { Providers } from './providers'

/**
 * End-to-end-ish shell check: the real providers, the real router and the real
 * landing page, with the API unreachable. This is the state a reviewer sees when
 * the backend is not running, so it must render without throwing and must not
 * invent content.
 */
describe('App shell without an API', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/')
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('renders the landing page from local content', async () => {
    render(
      <Providers>
        <App />
      </Providers>,
    )

    expect(
      await screen.findByRole('heading', { name: /see the algorithm/i }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /start learning/i })).toBeInTheDocument()
    expect(screen.getByText(/\d+ algorithms · \d+ visualiser modes · \d+ topics/)).toBeInTheDocument()
  })

  it('explains that the backend is not working instead of showing fake data', async () => {
    render(
      <Providers>
        <App />
      </Providers>,
    )

    expect(await screen.findAllByText(/backend not working/i)).not.toHaveLength(0)
  })

  it('offers a working dock and a real complexity view', async () => {
    const user = userEvent.setup()
    render(
      <Providers>
        <App />
      </Providers>,
    )

    const dock = await screen.findByRole('navigation', { name: 'Jump to a section' })
    expect(within(dock).getByRole('link', { name: 'Challenges' })).toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: 'Complexity' }))

    expect(screen.getByText('Recorded steps')).toBeInTheDocument()
    expect(screen.getByText(/Each comparison halves the search space/)).toBeInTheDocument()
  })

  it('shows the trace-derived complexity explanation from the demo', async () => {
    const user = userEvent.setup()
    render(
      <Providers>
        <App />
      </Providers>,
    )

    expect(await screen.findByText(/Each comparison halves the candidates/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'How do I know?' }))

    const tab = screen.getByRole('tab', { name: 'Complexity' })
    expect(tab).toHaveAttribute('aria-selected', 'true')
    expect(tab).toHaveFocus()
    expect(
      screen.getByRole('heading', { name: 'Time — steps vs input size' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('img', {
        name: 'Steps recorded for input sizes 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12: 4, 6, 6, 8, 8, 8, 8, 10, 10, 10, 10, 10.',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('table', {
        name: 'Recorded steps and comparisons for each measured input size.',
      }),
    ).toBeInTheDocument()
    expect(screen.getByText('3 comparisons · 7 steps')).toBeInTheDocument()
    expect(screen.getByLabelText('Candidates remaining per level: 9, 4, 1')).toBeInTheDocument()
    expect(screen.getByText(/a fixed number of slots/)).toBeInTheDocument()
  })
})
