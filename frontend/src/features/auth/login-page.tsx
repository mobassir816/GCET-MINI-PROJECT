import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle, Eye, EyeOff, LockKeyhole } from 'lucide-react'
import { useState, type KeyboardEvent } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Logo } from '@/components/layout/logo'
import { ThemeToggle } from '@/components/layout/theme-toggle'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { MacTitleBar, MacWindow } from '@/components/ui/mac-window'
import { useToast } from '@/components/ui/toast'
import { useAuth } from '@/features/auth/auth-context'
import { useDocumentTitle } from '@/hooks/use-document-title'
import { describeError } from '@/lib/api-error'
import { z } from 'zod'

const schema = z.object({
  identifier: z.string().trim().min(1, 'Enter your username or email.'),
  password: z.string().min(1, 'Enter your password.'),
})

type FormValues = z.infer<typeof schema>

export function LoginPage() {
  useDocumentTitle('Sign in')
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const { toast } = useToast()
  const [serverError, setServerError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [capsLock, setCapsLock] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { identifier: '', password: '' },
  })

  const from = (location.state as { from?: string } | null)?.from ?? '/dashboard'

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null)
    try {
      await login(values)
      toast({ title: 'Signed in', tone: 'success' })
      navigate(from, { replace: true })
    } catch (error) {
      setServerError(describeError(error))
    }
  })

  function syncCapsLock(event: KeyboardEvent<HTMLInputElement>) {
    setCapsLock(event.getModifierState?.('CapsLock') ?? false)
  }

  return (
    <div className="mac-wallpaper flex min-h-dvh flex-col">
      {/* Minimal lock-screen menu bar: the logo and the theme switch are real controls. */}
      <header className="mac-menu-bar flex h-12 shrink-0 items-center justify-between border-b border-border/70 px-4 sm:px-6">
        <Logo compact />
        <div className="flex items-center gap-1">
          <Link
            to="/"
            className="hidden rounded-md px-2.5 py-1 text-[12.5px] font-medium text-muted-foreground transition-colors hover:bg-foreground/[0.05] hover:text-foreground sm:inline-block"
          >
            Visualisers
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-[380px]">
          <div className="mb-7 flex flex-col items-center text-center">
            <div className="mac-app-icon mb-4" aria-hidden="true">
              <svg viewBox="0 0 24 24" className="size-9" fill="none">
                <path
                  d="M4 17.5 9 7l4 7 3-4.5 4 8"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="9" cy="7" r="1.9" fill="currentColor" />
              </svg>
            </div>
            <h1 className="text-[19px] font-semibold tracking-[-0.02em] text-foreground">
              Sign in to DSA Arcade
            </h1>
            <p className="mt-1 text-[12.5px] text-muted-foreground">
              Use your username or email address to continue.
            </p>
          </div>

          <MacWindow>
            <MacTitleBar
              title="Secure sign in"
              actions={
                <LockKeyhole
                  className="size-3.5 text-muted-foreground"
                  aria-hidden="true"
                />
              }
            />

            <form onSubmit={onSubmit} className="space-y-4 p-5" noValidate>
              {serverError ? (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-danger/40 bg-danger-soft px-3 py-2 text-[12.5px] leading-relaxed text-danger"
                >
                  <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                  <span>{serverError}</span>
                </div>
              ) : null}

              <Field label="Username or email" htmlFor="identifier" error={errors.identifier?.message}>
                <Input
                  id="identifier"
                  autoComplete="username"
                  autoFocus
                  invalid={Boolean(errors.identifier)}
                  aria-describedby={errors.identifier ? 'identifier-error' : undefined}
                  className="h-9 rounded-lg bg-surface/80 px-3 text-[13px]"
                  {...register('identifier')}
                />
              </Field>

              <Field label="Password" htmlFor="password" error={errors.password?.message}>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? 'password-error' : undefined}
                    className="h-9 rounded-lg bg-surface/80 px-3 pr-10 text-[13px]"
                    onKeyDown={syncCapsLock}
                    onKeyUp={syncCapsLock}
                    {...register('password')}
                    onBlur={() => setCapsLock(false)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    title={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-1.5 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground"
                  >
                    {showPassword ? (
                      <EyeOff className="size-3.5" aria-hidden="true" />
                    ) : (
                      <Eye className="size-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </Field>

              {capsLock ? (
                <p className="flex items-center gap-1.5 text-[11.5px] text-warning">
                  <span className="size-1.5 rounded-full bg-warning" aria-hidden="true" />
                  Caps Lock is on.
                </p>
              ) : null}

              <Button
                type="submit"
                loading={isSubmitting}
                className="h-9 w-full rounded-lg text-[13px]"
              >
                Sign in
              </Button>
            </form>
          </MacWindow>

          <p className="mt-4 text-center text-[12.5px] text-muted-foreground">
            No account?{' '}
            <Link to="/register" className="font-medium text-primary hover:underline">
              Create one
            </Link>
          </p>

          <p className="mx-auto mt-7 max-w-[300px] text-center text-[11.5px] leading-relaxed text-muted-foreground">
            Visualisers and the local demo runner work without an account. Sessions use http-only
            cookies — never tokens in localStorage.
          </p>
        </div>
      </main>
    </div>
  )
}
