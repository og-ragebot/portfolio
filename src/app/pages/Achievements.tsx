import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowUpRight, ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react'
import { Link, useNavigate } from 'react-router'

import { Picture } from '@/app/components/achievements/Picture'
import { Timeline } from '@/app/components/achievements/Timeline'
import { milestoneStats, milestones, type Milestone, type Shot } from '@/content/milestones'
import { prefersReducedMotion } from '@/lib/motion'
import { scrollToId } from '@/lib/scroll'

/* -------------------------------------------------------------------------- */
/*  Lightweight scroll reveal — one IntersectionObserver, no animation engine  */
/* -------------------------------------------------------------------------- */

function usePageReveal() {
  const root = useRef<HTMLElement>(null)

  // Layout effect: hide the reveal targets before the first paint, so the page
  // never flashes visible content and then fades it in.
  useLayoutEffect(() => {
    const node = root.current
    if (!node || prefersReducedMotion()) return

    node.classList.add('ach-js')
    const targets = Array.from(node.querySelectorAll<HTMLElement>('[data-ach-reveal]'))

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const element = entry.target as HTMLElement
          element.dataset.inview = 'true'
          observer.unobserve(element)
        }
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.05 },
    )

    targets.forEach((target) => observer.observe(target))

    return () => {
      observer.disconnect()
      node.classList.remove('ach-js')
    }
  }, [])

  return root
}

/* -------------------------------------------------------------------------- */
/*  Lightbox                                                                  */
/* -------------------------------------------------------------------------- */

const FOCUSABLE = 'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'

function Lightbox({
  shots,
  start,
  title,
  onClose,
}: {
  shots: Shot[]
  start: number
  title: string
  onClose: () => void
}) {
  const [index, setIndex] = useState(start)
  const closeRef = useRef<HTMLButtonElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const shot = shots[index]

  useEffect(() => {
    closeRef.current?.focus()
  }, [])

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key === 'ArrowRight') setIndex((value) => (value + 1) % shots.length)
      if (event.key === 'ArrowLeft') setIndex((value) => (value - 1 + shots.length) % shots.length)
      if (event.key !== 'Tab' || !boxRef.current) return

      const items = Array.from(boxRef.current.querySelectorAll<HTMLElement>(FOCUSABLE))
      if (items.length === 0) return
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
    }
  }, [onClose, shots.length])

  const step = (direction: 1 | -1) =>
    setIndex((value) => (value + direction + shots.length) % shots.length)

  return (
    <div
      ref={boxRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${title} — image viewer`}
      className="fixed inset-0 z-[190] flex items-center justify-center p-3 sm:p-6"
    >
      <div aria-hidden onClick={onClose} className="absolute inset-0 bg-[#05080c]/95" />

      <div className="relative flex max-h-full w-full max-w-6xl flex-col">
        <div className="mb-3 flex items-center justify-between gap-4">
          <p className="font-mono text-[10px] tracking-[0.18em] text-white/55 uppercase">
            {String(index + 1).padStart(2, '0')} / {String(shots.length).padStart(2, '0')} · {title}
          </p>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close image viewer"
            className="flex size-9 shrink-0 items-center justify-center rounded-full border border-white/20 text-white/75 transition-colors duration-200 hover:border-cyan hover:text-cyan"
          >
            <X size={16} aria-hidden />
          </button>
        </div>

        <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-black/40">
          <Picture
            shot={shot}
            eager
            sizes="(min-width: 1024px) 90vw, 100vw"
            className="h-auto max-h-[70vh] w-auto max-w-full object-contain"
          />

          {shots.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous image"
                className="absolute top-1/2 left-3 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white/80 transition-colors duration-200 hover:border-cyan hover:text-cyan"
              >
                <ChevronLeft size={18} aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next image"
                className="absolute top-1/2 right-3 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white/80 transition-colors duration-200 hover:border-cyan hover:text-cyan"
              >
                <ChevronRight size={18} aria-hidden />
              </button>
            </>
          )}
        </div>

        <p className="mt-3 text-[12.5px] text-white/60">{shot.caption}</p>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  Pieces                                                                    */
/* -------------------------------------------------------------------------- */

function MediaBlock({
  milestone,
  onOpen,
}: {
  milestone: Milestone
  onOpen: (shots: Shot[], index: number, title: string, trigger: HTMLElement) => void
}) {
  const [lead, ...rest] = milestone.media

  return (
    <div className="space-y-3">
      <button
        type="button"
        data-cursor="view"
        onClick={(event) =>
          onOpen(milestone.media, 0, milestone.title, event.currentTarget)
        }
        aria-label={`Open image: ${lead.caption}`}
        className="group relative block w-full overflow-hidden rounded-2xl border border-line/70 bg-surface/20 transition-colors duration-300 hover:border-cyan/40"
      >
        <Picture
          shot={lead}
          eager={milestone.index === '01'}
          sizes="(min-width: 1280px) 52vw, (min-width: 1024px) 46vw, 100vw"
          className="h-auto w-full transition-transform duration-700 ease-out group-hover:scale-[1.015]"
        />
        <span className="pointer-events-none absolute top-3 right-3 flex size-8 items-center justify-center rounded-full border border-white/20 bg-black/45 text-white/85 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
          <Maximize2 size={13} aria-hidden />
        </span>
      </button>

      {rest.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {rest.map((item, index) => (
            <li key={item.name}>
              <button
                type="button"
                data-cursor="view"
                onClick={(event) =>
                  onOpen(milestone.media, index + 1, milestone.title, event.currentTarget)
                }
                aria-label={`Open image: ${item.caption}`}
                className="group relative block aspect-[4/3] w-full overflow-hidden rounded-xl border border-line/70 bg-surface/20 transition-colors duration-300 hover:border-cyan/40"
              >
                <Picture
                  shot={item}
                  sizes="(min-width: 1024px) 17vw, 44vw"
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function StageTrack({ stages }: { stages: NonNullable<Milestone['stages']> }) {
  return (
    <ol className="mt-8 space-y-0 border-t border-line/60 pt-6">
      {stages.map((stage, index) => (
        <li key={stage.label} className="relative flex gap-4 pb-5 last:pb-0">
          {index < stages.length - 1 && (
            <span aria-hidden className="absolute top-4 left-[3.5px] h-full w-px bg-line/70" />
          )}
          <span
            aria-hidden
            className="relative mt-1.5 size-2 shrink-0 rounded-full border border-cyan/60 bg-cyan/25"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-mono text-[9.5px] tracking-[0.18em] text-muted/70 uppercase">
                {stage.label}
              </p>
              <p className="font-mono text-[10px] text-muted">{stage.date}</p>
            </div>
            <p className="mt-1 text-[14px] text-fg">{stage.result}</p>
            <p className="text-[12px] text-muted">{stage.place}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

export function AchievementsPage() {
  const root = usePageReveal()
  const navigate = useNavigate()
  const [viewer, setViewer] = useState<{ shots: Shot[]; index: number; title: string } | null>(null)
  const opener = useRef<HTMLElement | null>(null)

  const open = useCallback(
    (shots: Shot[], index: number, title: string, trigger: HTMLElement) => {
      opener.current = trigger
      setViewer({ shots, index, title })
    },
    [],
  )

  const close = useCallback(() => {
    setViewer(null)
    opener.current?.focus()
  }, [])

  return (
    <>
      <main ref={root} className="relative">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[560px] grid-lines opacity-50"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[420px]"
          style={{
            background:
              'radial-gradient(60% 100% at 50% 0%, color-mix(in oklab, var(--cyan) 12%, transparent), transparent 72%)',
          }}
        />

        {/* Introduction */}
        <header className="relative">
          <div className="wrap pt-32 pb-14 sm:pt-40 sm:pb-20">
            <div className="flex items-center gap-3 font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
              <Link to="/" className="transition-colors duration-200 hover:text-cyan">
                Portfolio
              </Link>
              <span aria-hidden className="text-line">
                /
              </span>
              <span className="text-fg">Achievements</span>
            </div>

            <p className="eyebrow mt-10">05 — Achievements</p>
            <h1 className="display mt-5 max-w-4xl text-[clamp(2.9rem,8vw,6.4rem)] text-fg text-balance">
              The Milestones<span className="text-cyan">.</span>
            </h1>
            <p className="copy mt-6 max-w-xl text-[1.05rem]">
              Competition results, one at a time — with the certificates and photographs that
              back each one. No entry here is written up beyond what its evidence says.
            </p>

            <dl className="mt-12 grid max-w-2xl grid-cols-2 gap-x-8 gap-y-6 border-t border-line/60 pt-6 sm:grid-cols-3">
              {milestoneStats.map((stat) => (
                <div key={stat.label}>
                  <dt className="font-mono text-[9px] tracking-[0.18em] text-muted/70 uppercase">
                    {stat.label}
                  </dt>
                  <dd className="mt-1.5 text-[13.5px] text-fg">{stat.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </header>

        {/* Collection */}
        <div className="wrap">
          {milestones.map((milestone) => (
            <article
              key={milestone.id}
              id={milestone.id}
              className="scroll-mt-28 border-t border-line/60 py-14 sm:py-20"
            >
              <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
                <div className="lg:col-span-6 xl:col-span-5">
                  <div
                    data-ach-reveal
                    className="flex items-center gap-3 font-mono text-[10px] tracking-[0.18em] uppercase"
                  >
                    <span className="text-cyan">{milestone.index}</span>
                    <span aria-hidden className="h-px w-6 bg-line" />
                    <span className="text-muted">{milestone.category}</span>
                    <span
                      className={`ml-auto rounded-full border px-2.5 py-1 text-[9.5px] tracking-[0.14em] ${
                        milestone.badge.tone === 'amber'
                          ? 'border-amber/40 bg-amber/10 text-amber'
                          : 'border-cyan/35 bg-cyan/10 text-cyan'
                      }`}
                    >
                      {milestone.badge.label}
                    </span>
                  </div>

                  <h2
                    data-ach-reveal
                    className="display mt-6 text-[clamp(1.9rem,3.6vw,3.1rem)] text-fg text-balance"
                  >
                    {milestone.title}
                  </h2>

                  <p data-ach-reveal className="mt-4 text-[14px] text-lavender">
                    {milestone.org}
                  </p>
                  <p
                    data-ach-reveal
                    className="mt-1.5 font-mono text-[10px] tracking-[0.14em] text-muted/80 uppercase"
                  >
                    {milestone.year} · {milestone.location}
                  </p>

                  <div data-ach-reveal className="mt-6 space-y-4">
                    {milestone.body.map((paragraph) => (
                      <p key={paragraph.slice(0, 28)} className="copy text-[14.5px] leading-[1.8]">
                        {paragraph}
                      </p>
                    ))}
                  </div>

                  <dl
                    data-ach-reveal
                    className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-line/60 pt-6"
                  >
                    {milestone.facts.map((fact) => (
                      <div key={fact.label}>
                        <dt className="font-mono text-[9px] tracking-[0.18em] text-muted/70 uppercase">
                          {fact.label}
                        </dt>
                        <dd className="mt-1 text-[13.5px] text-fg">{fact.value}</dd>
                      </div>
                    ))}
                  </dl>

                  {milestone.stages && (
                    <div data-ach-reveal>
                      <StageTrack stages={milestone.stages} />
                    </div>
                  )}

                  <div data-ach-reveal className="mt-8">
                    <p className="font-mono text-[9px] tracking-[0.18em] text-muted/70 uppercase">
                      The build
                    </p>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {milestone.highlights.map((item) => (
                        <li
                          key={item}
                          className="rounded-full border border-line/80 px-3 py-1 text-[11.5px] text-muted"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {milestone.links && (
                    <div data-ach-reveal className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
                      {milestone.links.map((link) => (
                        <a
                          key={link.href}
                          href={link.href}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="link-draw inline-flex items-center gap-1.5 text-[12.5px] text-fg"
                        >
                          {link.label}
                          <ArrowUpRight size={13} aria-hidden />
                        </a>
                      ))}
                    </div>
                  )}
                </div>

                <div data-ach-reveal className="lg:col-span-6 xl:col-span-7">
                  <MediaBlock milestone={milestone} onOpen={open} />
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* The year-wise timeline sits directly under the featured records. */}
        <Timeline onOpen={open} />

        {/* Closing */}
        <section className="border-t border-line/60 py-20 sm:py-28">
          <div className="wrap flex flex-col justify-between gap-9 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Back to the work</p>
              <h2 className="display mt-4 max-w-md text-[clamp(1.9rem,4.2vw,3.2rem)] text-fg text-balance">
                The rest of it lives on the portfolio.
              </h2>
              <p className="copy mt-4 max-w-sm text-[14px]">
                Projects, the toolkit behind them, and a way to get in touch.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/"
                className="group inline-flex items-center gap-2.5 rounded-full bg-fg px-6 py-3 text-[13.5px] font-medium text-bg transition-colors duration-300 hover:bg-cyan hover:text-[#061015]"
              >
                <ArrowLeft size={15} strokeWidth={1.8} aria-hidden />
                Return to the portfolio
              </Link>
              <button
                type="button"
                onClick={() => {
                  navigate('/')
                  window.setTimeout(() => scrollToId('projects'), 420)
                }}
                className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-3 text-[13.5px] font-medium text-fg transition-colors duration-300 hover:border-cyan/60 hover:text-cyan"
              >
                See the projects
                <ArrowUpRight size={15} strokeWidth={1.8} aria-hidden />
              </button>
            </div>
          </div>
        </section>
      </main>

      {viewer && (
        <Lightbox
          shots={viewer.shots}
          start={viewer.index}
          title={viewer.title}
          onClose={close}
        />
      )}
    </>
  )
}
