import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ThemeProvider } from '@/app/theme-provider'
import { ToastProvider } from '@/components/ui/toast'
import { ApiError } from '@/lib/api-error'
import { LoginPage } from './login-page'
import { useAuth } from './auth-context'

vi.mock('./auth-context', () => ({ useAuth: vi.fn() }))

const login = vi.fn()

function mockAuth() {
  vi.mocked(useAuth).mockReturnValue({
    user: null,
    status: 'anonymous',
    isAdmin: false,
    probeError: null,
    retryProbe: vi.fn(),
    login,
    register: vi.fn(),
    logout: vi.fn(),
    setUser: vi.fn(),
  } as unknown as ReturnType<typeof useAuth>)
}

function renderLogin() {
  return render(
    <ThemeProvider>
      <ToastProvider>
        <MemoryRouter initialEntries={['/login']}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/dashboard" element={<p>dashboard screen</p>} />
            <Route path="/register" element={<p>register screen</p>} />
          </Routes>
        </MemoryRouter>
      </ToastProvider>
    </ThemeProvider>,
  )
}

describe('LoginPage', () => {
  beforeEach(() => {
    login.mockReset()
    mockAuth()
  })

  it('renders a lock-screen sign-in window', () => {
    renderLogin()
    expect(
      screen.getByRole('heading', { name: 'Sign in to DSA Arcade' }),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Username or email')).toBeInTheDocument()
    expect(screen.getByLabelText('Password')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Create one' })).toBeInTheDocument()
  })

  it('shows validation messages instead of calling the API', async () => {
    const user = userEvent.setup()
    renderLogin()

    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByText('Enter your username or email.')).toBeInTheDocument()
    expect(screen.getByText('Enter your password.')).toBeInTheDocument()
    expect(login).not.toHaveBeenCalled()
  })

  it('lets the user reveal and hide the password', async () => {
    const user = userEvent.setup()
    renderLogin()

    const password = screen.getByLabelText('Password')
    expect(password).toHaveAttribute('type', 'password')

    await user.click(screen.getByRole('button', { name: 'Show password' }))
    expect(password).toHaveAttribute('type', 'text')

    await user.click(screen.getByRole('button', { name: 'Hide password' }))
    expect(password).toHaveAttribute('type', 'password')
  })

  it('signs in and continues to the requested destination', async () => {
    login.mockResolvedValue(undefined)
    const user = userEvent.setup()
    renderLogin()

    await user.type(screen.getByLabelText('Username or email'), 'ada')
    await user.type(screen.getByLabelText('Password'), 'correct horse')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(login).toHaveBeenCalledWith({ identifier: 'ada', password: 'correct horse' })
    expect(await screen.findByText('dashboard screen')).toBeInTheDocument()
  })

  it('surfaces a rejected sign-in without leaking internals', async () => {
    login.mockRejectedValue(new ApiError({ status: 401, message: 'Invalid credentials.' }))
    const user = userEvent.setup()
    renderLogin()

    await user.type(screen.getByLabelText('Username or email'), 'ada')
    await user.type(screen.getByLabelText('Password'), 'wrong')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid credentials.')
  })
})
