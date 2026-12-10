import type { ComponentProps, KeyboardEvent, ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/cn'

/** A translucent macOS-style window: hairline chrome, soft depth. */
export function MacWindow({ className, children, ...props }: ComponentProps<'div'>) {
  return (
    <div className={cn('mac-window', className)} {...props}>
      {children}
    </div>
  )
}

/**
 * The three window buttons. They are decoration, not controls: they render as
 * spans so assistive tech and keyboard users never land on a dead button.
 */
export function TrafficLights({ className }: { className?: string }) {
  return (
    <span className={cn('flex shrink-0 items-center gap-2', className)} aria-hidden="true">
      <span className="mac-dot bg-[#ff5f57]" />
      <span className="mac-dot bg-[#febc2e]" />
      <span className="mac-dot bg-[#28c840]" />
    </span>
  )
}

export function MacTitleBar({
  title,
  actions,
  className,
}: {
  title: ReactNode
  actions?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('mac-titlebar', className)}>
      <TrafficLights />
      <span className="min-w-0 flex-1 truncate text-center text-[12px] font-medium tracking-tight text-muted-foreground">
        {title}
      </span>
      <div className="flex shrink-0 items-center gap-1">{actions}</div>
    </div>
  )
}

export interface SegmentOption<T extends string> {
  value: T
  label: string
}

/** macOS segmented control with arrow-key navigation between segments. */
export function MacSegmented<T extends string>({
  label,
  idBase,
  options,
  value,
  onChange,
  className,
}: {
  label: string
  idBase: string
  options: ReadonlyArray<SegmentOption<T>>
  value: T
  onChange: (value: T) => void
  className?: string
}) {
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    const current = options.findIndex((option) => option.value === value)
    const offset = event.key === 'ArrowRight' ? 1 : -1
    const next = (current + offset + options.length) % options.length
    const option = options[next]
    if (!option) return
    onChange(option.value)
    event.currentTarget
      .querySelectorAll<HTMLButtonElement>('[role="tab"]')
      .item(next)
      ?.focus()
  }

  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn('mac-segment', className)}
      onKeyDown={onKeyDown}
    >
      {options.map((option) => {
        const selected = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            id={`${idBase}-tab-${option.value}`}
            aria-selected={selected}
            aria-controls={`${idBase}-panel-${option.value}`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(option.value)}
            className={cn(
              'mac-segment-item transition-colors',
              selected ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

export interface DockItem {
  to: string
  label: string
  icon: LucideIcon
  tone: string
}

/**
 * A working dock: every item is a link to a real route. Labels appear as
 * tooltips on hover/focus and are always exposed to screen readers.
 */
export function MacDock({
  items,
  label = 'Jump to a section',
  className,
}: {
  items: ReadonlyArray<DockItem>
  label?: string
  className?: string
}) {
  return (
    <nav aria-label={label} className={cn('mac-dock', className)}>
      {items.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          aria-label={item.label}
          className="mac-dock-item group relative flex size-12 items-center justify-center"
        >
          <span
            className={cn(
              'grid size-10 place-items-center rounded-xl shadow-sm',
              item.tone,
            )}
          >
            <item.icon className="size-5" strokeWidth={1.9} aria-hidden="true" />
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-9 whitespace-nowrap rounded-md border border-border bg-surface px-2 py-1 text-[11px] font-medium tracking-tight text-foreground opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
          >
            {item.label}
          </span>
        </Link>
      ))}
    </nav>
  )
}
