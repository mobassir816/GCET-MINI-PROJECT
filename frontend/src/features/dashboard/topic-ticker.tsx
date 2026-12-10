import { Link } from 'react-router-dom'
import { algorithms, topics } from '@/features/dsa/content/catalog'

const chipClass =
  'inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-medium'

/** A slowly scrolling row of topics and algorithms. Pauses on hover or keyboard focus. */
export function TopicTicker() {
  const topicChips = topics.map((topic) => ({ label: topic.title, to: `/topics/${topic.slug}` }))
  const algorithmChips = algorithms
    .slice(0, 12)
    .map((algorithm) => ({ label: algorithm.title, to: `/algorithms/${algorithm.slug}` }))
  const chips = [...topicChips, ...algorithmChips]

  return (
    <nav aria-label="Browse topics" className="border-b border-border py-3.5">
      <div className="ticker">
        <div className="ticker-track">
          {/* Two copies make the loop seamless; the second is hidden from assistive tech. */}
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 gap-2.5" aria-hidden={copy === 1 || undefined}>
              {chips.map((chip) => (
                <Link
                  key={`${copy}-${chip.to}`}
                  to={chip.to}
                  tabIndex={copy === 1 ? -1 : undefined}
                  className={`${chipClass} transition-colors hover:border-border-strong hover:bg-surface-sunken`}
                >
                  <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
                  {chip.label}
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>
    </nav>
  )
}
