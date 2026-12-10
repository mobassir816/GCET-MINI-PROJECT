import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Code2,
  Compass,
  MessagesSquare,
  Pause,
  Play,
  RotateCcw,
  Trophy,
} from 'lucide-react'
import { useEffect, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Reveal } from '@/components/ui/reveal'
import { ScrollProgress } from '@/components/ui/scroll-progress'
import { TiltCard } from '@/components/ui/tilt-card'
import { MacDock, MacSegmented, MacTitleBar, MacWindow } from '@/components/ui/mac-window'
import { useCountUp } from '@/hooks/use-count-up'
import { useDocumentTitle } from '@/hooks/use-document-title'
import { useInView } from '@/hooks/use-in-view'
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion'
import { spotlightMove } from '@/hooks/use-spotlight'
import { binarySearch } from '@/features/dsa/algorithms/arrays'
import { ComplexityCharts } from '@/features/dsa/components/complexity-charts'
import { ComplexityExplainer } from '@/features/dsa/components/complexity-explainer'
import { measureBinarySearch } from '@/features/dsa/components/measure-complexity'
import { halvingSequence } from '@/features/dsa/components/trace-insights'
import { algorithms, topics } from '@/features/dsa/content/catalog'
import { cn } from '@/lib/cn'
import { FloatingCells } from './floating-cells'
import { SortStrip } from './sort-strip'
import { TopicTicker } from './topic-ticker'

const demoValues = [2, 5, 8, 12, 16, 23, 38, 45, 56]
const demoTarget = 23
const demoTrace = binarySearch(demoValues, demoTarget)
const demoSteps = demoTrace.steps
const demoHalving = halvingSequence(demoTrace)
const demoMeasurement = measureBinarySearch()

/** How long each trace step stays on screen while the demo auto-plays. */
const AUTOPLAY_MS = 1800

const delay = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties

const dockItems = [
  { to: '/topics', label: 'Learn', icon: Compass, tone: 'border border-border bg-surface-sunken text-foreground' },
  { to: '/challenges', label: 'Challenges', icon: Code2, tone: 'border border-border bg-surface-sunken text-foreground' },
  { to: '/leaderboard', label: 'Leaderboard', icon: Trophy, tone: 'border border-border bg-surface-sunken text-foreground' },
  { to: '/community', label: 'Community', icon: MessagesSquare, tone: 'border border-border bg-surface-sunken text-foreground' },
] as const

const features = [
  {
    icon: BookOpen,
    title: 'Learn',
    body: 'Deterministic traces make every comparison, swap, and pointer move explicit.',
    to: '/topics',
    cta: 'Open topics',
  },
  {
    icon: Code2,
    title: 'Debug',
    body: 'Fix buggy starter code and submit it to a server-side judge with real verdicts.',
    to: '/challenges',
    cta: 'View challenges',
  },
  {
    icon: Trophy,
    title: 'Compete',
    body: 'Points come from accepted submissions only. The leaderboard is read from the API.',
    to: '/leaderboard',
    cta: 'Leaderboard',
  },
  {
    icon: MessagesSquare,
    title: 'Share',
    body: 'Publish Markdown notes with code blocks, get comments, and report abuse.',
    to: '/community',
    cta: 'Community',
  },
] as const

type Pane = 'trace' | 'complexity'

export function LandingPage() {
  useDocumentTitle()
  const visualizerCount = new Set(algorithms.map((algorithm) => algorithm.visualizer)).size
  const [stepIndex, setStepIndex] = useState(0)
  const [pane, setPane] = useState<Pane>('trace')
  const [playing, setPlaying] = useState(true)
  const reducedMotion = usePrefersReducedMotion()
  const { ref: windowRef, inView: windowInView } = useInView<HTMLDivElement>({
    threshold: 0.4,
    once: false,
  })

  const algorithmTotal = useCountUp(algorithms.length)
  const visualizerTotal = useCountUp(visualizerCount)
  const topicTotal = useCountUp(topics.length)

  const lastIndex = demoSteps.length - 1
  const progress = demoSteps.length > 1 ? (stepIndex / lastIndex) * 100 : 100

  // Auto-play the trace while the window is on screen, looping back to the start.
  // Any manual control (Previous / Next) stops it; the Play button resumes it.
  useEffect(() => {
    if (!playing || reducedMotion || !windowInView || pane !== 'trace') return
    const timer = window.setInterval(() => {
      setStepIndex((index) => (index >= lastIndex ? 0 : index + 1))
    }, AUTOPLAY_MS)
    return () => window.clearInterval(timer)
  }, [playing, reducedMotion, windowInView, pane, lastIndex])

  function step(delta: number) {
    setPlaying(false)
    setStepIndex((index) => Math.min(lastIndex, Math.max(0, index + delta)))
  }

  // Both segment tabs are always mounted, so focusing the Complexity tab works
  // synchronously after switching panes.
  function explainFromTrace() {
    setPane('complexity')
    document.getElementById('home-demo-tab-complexity')?.focus()
  }

  return (
    <div className="pb-16">
      <ScrollProgress />
      {/* Desktop scene: wallpaper, one real app window, a working dock. */}
      <section className="mac-wallpaper relative overflow-hidden border-b border-border">
        <div className="wallpaper-blob a" aria-hidden="true" />
        <div className="wallpaper-blob b" aria-hidden="true" />
        <div className="wallpaper-blob c" aria-hidden="true" />
        <FloatingCells />
        <div className="container-above mx-auto max-w-7xl px-4 pb-12 pt-12 sm:px-6 sm:pb-14 sm:pt-16">
          <div className="mx-auto max-w-3xl text-center">
            <div
              className="anim-rise mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-surface-sunken/80 px-3.5 py-1 text-xs font-medium text-muted-foreground shadow-2xs backdrop-blur-xs"
              style={delay(0)}
            >
              <span className="live-dot size-1.5 rounded-full bg-primary" aria-hidden="true" />
              <span>Deterministic algorithm laboratory</span>
            </div>
            <h1
              className="anim-rise text-4xl font-semibold tracking-[-0.035em] text-foreground sm:text-6xl sm:leading-[1.05]"
              style={delay(100)}
            >
              See the algorithm,
              <br />
              <span className="text-sheen">not just the answer.</span>
            </h1>
            <p
              style={delay(220)}
              className="anim-rise mx-auto mt-5 max-w-2xl text-[15px] leading-relaxed text-muted-foreground sm:text-[17px]"
            >
              Step through data structures one event at a time, repair intentionally broken code,
              and explain what you learned to the community. Every visualisation runs locally, so
              you can inspect the exact state at each step — forward and backward.
            </p>
            <div
              className="anim-rise mt-8 flex flex-wrap items-center justify-center gap-3"
              style={delay(340)}
            >
              <Link to="/topics">
                <Button size="lg" icon={Compass} className="cta-glow shine rounded-lg">
                  Start learning
                </Button>
              </Link>
              <Link to="/challenges">
                <Button size="lg" variant="secondary" icon={Code2} className="rounded-lg">
                  Browse challenges
                </Button>
              </Link>
            </div>
            <p
              className="anim-rise mt-5 font-mono text-[11px] tabular-nums text-muted-foreground"
              style={delay(440)}
              aria-label={`${algorithms.length} algorithms, ${visualizerCount} visualiser modes, ${topics.length} topics`}
            >
              <span aria-hidden="true">
                {algorithmTotal} algorithms · {visualizerTotal} visualiser modes · {topicTotal}{' '}
                topics
              </span>
            </p>
          </div>

          {/* The window is driven by the real binary-search trace engine. */}
          <div ref={windowRef} className="mx-auto mt-10 max-w-3xl sm:mt-12">
            <TiltCard>
            <MacWindow className="window-enter">
              <MacTitleBar
                title="DSA Arcade — binary-search.trace"
                actions={
                  <span className="hidden font-mono text-[11px] tabular-nums text-muted-foreground sm:inline">
                    target = {demoTarget}
                  </span>
                }
              />

              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2.5">
                <span className="inline-flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
                  <span className="size-2 rounded-full bg-success" aria-hidden="true" />
                  binary-search.ts
                </span>
                <MacSegmented
                  label="Window view"
                  idBase="home-demo"
                  value={pane}
                  onChange={setPane}
                  options={[
                    { value: 'trace', label: 'Trace' },
                    { value: 'complexity', label: 'Complexity' },
                  ]}
                />
              </div>

              <div
                className="p-4 sm:p-7"
                role="tabpanel"
                id={`home-demo-panel-${pane}`}
                aria-labelledby={`home-demo-tab-${pane}`}
              >
                {pane === 'trace' ? (
                  <TracePane stepIndex={stepIndex} onExplain={explainFromTrace} />
                ) : (
                  <ComplexityPane />
                )}
              </div>

              {pane === 'trace' ? (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-3">
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      icon={ChevronLeft}
                      disabled={stepIndex === 0}
                      onClick={() => step(-1)}
                      className="rounded-lg"
                    >
                      Previous
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      icon={ChevronRight}
                      disabled={stepIndex === lastIndex}
                      onClick={() => step(1)}
                      className="rounded-lg"
                    >
                      Next
                    </Button>
                    <Button
                      size="sm"
                      icon={playing ? Pause : Play}
                      aria-pressed={playing}
                      onClick={() => setPlaying((value) => !value)}
                      className="rounded-lg"
                    >
                      {playing ? 'Pause' : 'Play'}
                    </Button>
                  </div>

                  <div className="flex items-center gap-3">
                    <div
                      className="h-1 w-24 overflow-hidden rounded-full bg-foreground/10"
                      aria-hidden="true"
                    >
                      <div
                        className="h-full rounded-full bg-primary transition-[width] duration-200 ease-out"
                        style={{ width: `${Math.max(progress, 4)}%` }}
                      />
                    </div>
                    <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                      step {stepIndex + 1} / {demoSteps.length}
                    </span>
                    <Button
                      size="sm"
                      variant="ghost"
                      icon={RotateCcw}
                      onClick={() => {
                        setPlaying(false)
                        setStepIndex(0)
                      }}
                      disabled={stepIndex === 0}
                      className="rounded-lg"
                    >
                      Reset
                    </Button>
                  </div>
                </div>
              ) : null}
            </MacWindow>
            </TiltCard>
          </div>

          <div className="mt-8 flex justify-center">
            <MacDock items={dockItems} className="dock-intro max-w-full flex-wrap justify-center" />
          </div>
        </div>
      </section>

      <SortStrip />
      <TopicTicker />

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <section className="py-14 sm:py-16">
          <Reveal className="mb-6 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-xl font-semibold tracking-[-0.02em]">Four ways in</h2>
              <p className="mt-1 text-[13px] text-muted-foreground">
                Everything below is a real route with real data — no placeholders.
              </p>
            </div>
          </Reveal>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, index) => (
              <Reveal
                as="article"
                key={feature.title}
                delay={index * 90}
                onPointerMove={spotlightMove}
                className="card spotlight-card group flex flex-col gap-3 p-5 hover:-translate-y-1 hover:border-border-strong"
              >
                <span className="card-icon grid size-9 place-items-center rounded-lg border border-border bg-surface-sunken text-foreground transition-colors group-hover:border-primary/40 group-hover:text-primary">
                  <feature.icon className="size-4.5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <h3 className="text-sm font-semibold tracking-tight">{feature.title}</h3>
                <p className="flex-1 text-xs leading-relaxed text-muted-foreground">
                  {feature.body}
                </p>
                <Link
                  to={feature.to}
                  className="card-link inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline active:opacity-75"
                >
                  {feature.cta}
                  <ArrowRight className="size-3" aria-hidden="true" />
                </Link>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="border-t border-border py-14">
          <Reveal className="mb-5 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-xl font-semibold tracking-[-0.02em]">Topics</h2>
              <p className="mt-1 text-[13px] text-muted-foreground">
                A Finder-style view of what you can step through.
              </p>
            </div>
            <Link to="/topics" className="text-xs font-medium text-primary hover:underline">
              Open all {topics.length}
            </Link>
          </Reveal>

          <MacWindow>
            <MacTitleBar
              title="Topics"
              actions={
                <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                  {Math.min(8, topics.length)} of {topics.length}
                </span>
              }
            />
            <div className="grid gap-2.5 p-4 sm:grid-cols-2 lg:grid-cols-4">
              {topics.slice(0, 8).map((topic, index) => (
                <Reveal key={topic.slug} delay={index * 60}>
                <Link
                  to={`/topics/${topic.slug}`}
                  className="group flex h-full flex-col gap-1.5 rounded-[10px] border border-border bg-surface/60 p-4 transition-all duration-150 hover:-translate-y-0.5 hover:border-border-strong hover:bg-surface active:scale-[0.99]"
                >
                  <span className="flex items-center justify-between gap-2 text-[13px] font-semibold tracking-tight">
                    {topic.title}
                    <ArrowRight
                      className="size-3.5 text-muted-foreground transition-transform duration-150 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="line-clamp-2 text-[11.5px] leading-relaxed text-muted-foreground">
                    {topic.blurb}
                  </span>
                  <span className="mt-1 font-mono text-[10.5px] tabular-nums text-muted-foreground/80">
                    {topic.algorithmSlugs.length} algorithms
                  </span>
                </Link>
                </Reveal>
              ))}
            </div>
          </MacWindow>
        </section>
      </div>
    </div>
  )
}

function TracePane({ stepIndex, onExplain }: { stepIndex: number; onExplain: () => void }) {
  const step = demoSteps[stepIndex] ?? demoSteps[0]!
  const array = step.array ?? demoValues
  const candidateCount =
    step.range && step.range.end >= step.range.start
      ? step.range.end - step.range.start + 1
      : null

  return (
    <div>
      <div
        role="list"
        aria-label={`Array at step ${stepIndex + 1}`}
        className="flex flex-wrap items-end justify-center gap-1 sm:gap-2.5"
      >
        {array.map((value, index) => {
          const active = step.range ? index >= step.range.start && index <= step.range.end : true
          const isCompare = step.compare?.includes(index) ?? false
          const isFound = step.visited?.includes(index) ?? false
          const labels = (step.pointers ?? [])
            .filter((pointer) => pointer.index === index)
            .map((pointer) => pointer.label)

          return (
            <div
              key={index}
              role="listitem"
              aria-label={`Index ${index}, value ${value}${
                isFound ? ', found' : isCompare ? ', comparing' : active ? '' : ', discarded'
              }`}
              className="flex flex-col items-center gap-1.5"
            >
              <span
                aria-hidden="true"
                className="flex h-4 items-end gap-1 whitespace-nowrap font-mono text-[8px] font-semibold uppercase leading-none text-primary sm:text-[9px]"
              >
                {labels.length > 0 ? (
                  <span key={labels.join(' ')} className="label-in">
                    {labels.join(' ')}
                  </span>
                ) : null}
              </span>
              <div
                aria-hidden="true"
                // The key changes when a cell becomes "comparing"/"found", which
                // remounts it and replays the pop animation.
                key={isFound ? 'found' : isCompare ? `compare-${stepIndex}` : 'idle'}
                className={cn(
                  isFound ? 'cell-found' : isCompare ? 'cell-pop' : '',
                  'grid size-8 place-items-center rounded-lg border font-mono text-[12px] font-semibold tabular-nums transition-all duration-150 sm:size-12 sm:rounded-[10px] sm:text-sm',
                  isFound
                    ? 'border-success bg-success text-white shadow-md ring-2 ring-success/30'
                    : isCompare
                      ? 'border-primary bg-primary text-primary-foreground shadow-md ring-2 ring-primary/25'
                      : active
                        ? 'border-border-strong bg-surface text-foreground'
                        : 'border-border/60 bg-surface-sunken/60 text-muted-foreground/50',
                )}
              >
                {value}
              </div>
              <span
                className={cn(
                  'font-mono text-[10px] tabular-nums',
                  active ? 'text-muted-foreground' : 'text-muted-foreground/50',
                )}
              >
                {index}
              </span>
            </div>
          )
        })}
      </div>

      {candidateCount !== null ? (
        <p className="mt-3 text-center font-mono text-[10.5px] tabular-nums text-muted-foreground">
          range [{step.range!.start}, {step.range!.end}] · {candidateCount} of {array.length}{' '}
          candidates left
        </p>
      ) : null}

      <div className="mac-panel mt-4 px-4 py-3 text-[12.5px] leading-relaxed text-foreground">
        <span key={stepIndex} className="msg-in inline">
          <span className="mr-1.5 font-semibold text-primary">Step {stepIndex + 1}:</span>
          {step.message}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 sm:justify-between">
        <p className="font-mono text-[10.5px] tabular-nums text-muted-foreground">
          {demoTrace.complexity.time} time · {demoTrace.complexity.space} space
        </p>
        <button
          type="button"
          onClick={onExplain}
          className="inline-flex items-center gap-1 rounded-md text-[11px] font-medium text-primary transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          How do I know?
          <ArrowRight className="size-3" aria-hidden="true" />
        </button>
      </div>

      {demoHalving.length > 0 ? (
        <p className="mt-1.5 text-center text-[11px] leading-relaxed text-muted-foreground sm:text-left">
          Each comparison halves the candidates: {demoHalving.join(' → ')} — that is why the time
          is {demoTrace.complexity.time}.
        </p>
      ) : null}
    </div>
  )
}

function ComplexityPane() {
  return (
    <div className="space-y-3">
      <div className="grid gap-2.5 sm:grid-cols-2">
        {[
          ['Time', demoTrace.complexity.time],
          ['Space', demoTrace.complexity.space],
          ['Input', `${demoValues.length} sorted values`],
          ['Recorded steps', `${demoSteps.length} snapshots`],
        ].map(([term, value]) => (
          <div key={term} className="mac-panel flex items-baseline justify-between gap-4 px-4 py-3">
            <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              {term}
            </span>
            <span className="font-mono text-[13px] tabular-nums text-foreground">{value}</span>
          </div>
        ))}
      </div>

      <ComplexityCharts measurement={demoMeasurement} />

      <ComplexityExplainer trace={demoTrace} visualizer="array" />

      <div className="mac-panel px-4 py-3">
        <p className="text-[12.5px] leading-relaxed text-foreground">
          {demoTrace.complexity.summary}
        </p>
        <ul className="mt-2 space-y-1 text-[12px] leading-relaxed text-muted-foreground">
          {demoTrace.edgeCases.map((edgeCase) => (
            <li key={edgeCase} className="flex gap-2">
              <span className="text-primary" aria-hidden="true">
                •
              </span>
              {edgeCase}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
