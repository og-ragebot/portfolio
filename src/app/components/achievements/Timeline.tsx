import { useRef } from 'react'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { Link, useNavigate } from 'react-router'

import { timeline, timelineEntries, type TimelineEntry } from '@/content/timeline'
import type { Shot } from '@/content/milestones'
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'
import { prefersReducedMotion } from '@/lib/motion'
import { scrollToId } from '@/lib/scroll'

import { Picture } from './Picture'

/**
 * Cards alternate around the rail. The first 2023 entry opens on the right, so
 * the eye starts on the content and crosses the line at the first 2024 card.
 */
const SIDES = new Map(
  timelineEntries.map((entry, index) => [entry.id, index % 2 === 0 ? 'right' : 'left'] as const),
)

type Open = (shots: Shot[], index: number, title: string, trigger: HTMLElement) => void

/* -------------------------------------------------------------------------- */
/*  Media                                                                     */
/* -------------------------------------------------------------------------- */

function EntryMedia({ entry, onOpen }: { entry: TimelineEntry; onOpen: Open }) {
  const [lead, ...rest] = entry.media

  return (
    <div className="journey-media">
      <div className="journey-media-frame">
        <button
          type="button"
          data-cursor="view"
          className="journey-lead"
          onClick={(event) => onOpen(entry.media, 0, entry.title, event.currentTarget)}
          aria-label={`Open image: ${lead.caption}`}
        >
          <Picture
            shot={lead}
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="journey-lead-img"
          />
        </button>
      </div>

      {rest.length > 0 && (
        <ul className="journey-thumbs">
          {rest.map((item, index) => (
            <li key={item.name}>
              <button
                type="button"
                data-cursor="view"
                className="journey-thumb"
                onClick={(event) =>
                  onOpen(entry.media, index + 1, entry.title, event.currentTarget)
                }
                aria-label={`Open image: ${item.caption}`}
              >
                <Picture
                  shot={item}
                  sizes="(min-width: 1024px) 14vw, 30vw"
                  className="journey-thumb-img"
                />
              </button>
            </li>
          ))}
        </ul>
      )}

      <p className="journey-caption">{lead.caption}</p>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  Timeline                                                                  */
/* -------------------------------------------------------------------------- */

export function Timeline({ onOpen }: { onOpen: Open }) {
  const root = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const reduced = prefersReducedMotion()

  useGSAP(
    () => {
      const scope = root.current
      if (!scope || reduced) return

      const rail = scope.querySelector<HTMLElement>('.journey-rail')

      /* Triggering is done with IntersectionObserver, not scroll positions:
         this page is native-scrolling with a lot of lazy media, so measured
         trigger offsets drift. GSAP still owns every tween. */
      const observers: IntersectionObserver[] = []

      const watch = (
        target: Element | null,
        onEnter: () => void,
        onLeave: (above: boolean) => void,
        band = '-18% 0px -18% 0px',
        sink = observers,
      ) => {
        if (!target) return
        const observer = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (entry.isIntersecting) onEnter()
              else onLeave(entry.boundingClientRect.top < 0)
            }
          },
          { rootMargin: band, threshold: 0 },
        )
        observer.observe(target)
        sink.push(observer)
      }

      /* ------------------------------------------------------------------ */
      /*  1. The line: one scrubbed timeline drives the fill, the travelling  */
      /*     light head and the ambient aura together.                       */
      /* ------------------------------------------------------------------ */

      const fill = scope.querySelector<HTMLElement>('.journey-rail-fill')
      const orb = scope.querySelector<HTMLElement>('.journey-rail-orb')
      const aura = scope.querySelector<HTMLElement>('.journey-aura')

      if (fill && rail) {
        const railTl = gsap.timeline({
          scrollTrigger: {
            trigger: scope,
            start: 'top 78%',
            end: 'bottom 84%',
            scrub: 0.55,
            invalidateOnRefresh: true,
          },
        })

        railTl
          .fromTo(fill, { scaleY: 0 }, { scaleY: 1, ease: 'none' }, 0)
          .fromTo(
            orb,
            { y: 0, opacity: 0 },
            {
              y: () => rail.clientHeight - 12,
              opacity: 1,
              ease: 'none',
              immediateRender: true,
            },
            0,
          )

        if (aura) {
          railTl.fromTo(
            aura,
            { y: () => -180 },
            { y: () => rail.clientHeight - 120, ease: 'none' },
            0,
          )
        }
      }

      /* ------------------------------------------------------------------ */
      /*  2. Opening: masked typography, then the first chapter marker.      */
      /* ------------------------------------------------------------------ */

      const intro = scope.querySelector<HTMLElement>('.journey-intro')
      if (intro) {
        const lines = intro.querySelectorAll<HTMLElement>('[data-intro-line]')
        const kicker = intro.querySelector('[data-intro-kicker]')
        const lede = intro.querySelector('[data-intro-lede]')
        const meta = intro.querySelector('[data-intro-meta]')

        const introTl = gsap.timeline({ paused: true })

        introTl
          .fromTo(
            lines,
            { yPercent: 118 },
            { yPercent: 0, duration: 1.25, stagger: 0.12, ease: 'power4.out' },
            0,
          )
          .fromTo(
            kicker,
            { opacity: 0, y: 14 },
            { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' },
            0.2,
          )
          .fromTo(
            lede,
            { opacity: 0, y: 14 },
            { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out' },
            0.55,
          )
          .fromTo(
            meta,
            { opacity: 0, y: 14 },
            { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' },
            0.75,
          )

        watch(intro, () => introTl.play(), () => introTl.reverse())
      }

      /* ------------------------------------------------------------------ */
      /*  3. Year chapters: the plate holds (sticky) on desktop, reveals     */
      /*     everywhere.                                                     */
      /* ------------------------------------------------------------------ */

      for (const year of gsap.utils.toArray<HTMLElement>('[data-journey-year]', scope)) {
        const label = year.querySelector<HTMLElement>('[data-year-label]')
        const kicker = year.querySelector<HTMLElement>('[data-year-kicker]')
        const note = year.querySelector<HTMLElement>('[data-year-note]')
        const rule = year.querySelector<HTMLElement>('[data-year-rule]')

        const chapterTl = gsap.timeline({ paused: true })

        chapterTl
          .fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: 'power3.inOut' }, 0)
          .fromTo(
            kicker,
            { opacity: 0, y: 16 },
            { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out' },
            0.1,
          )
          .fromTo(label, { yPercent: 112 }, { yPercent: 0, duration: 1.05, ease: 'power4.out' }, 0.12)
          .fromTo(note, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out' }, 0.42)

        watch(year, () => chapterTl.play(), () => chapterTl.reverse())
      }

      /* ------------------------------------------------------------------ */
      /*  4. Milestones: marker state + a choreographed card entrance.       */
      /* ------------------------------------------------------------------ */

      const buildRows = (wide: boolean, sink: IntersectionObserver[]) => {
        for (const row of gsap.utils.toArray<HTMLElement>('[data-journey-row]', scope)) {
          const side = row.dataset.side === 'right' ? 1 : -1
          const card = row.querySelector<HTMLElement>('.journey-card')
          const head = row.querySelector<HTMLElement>('.journey-card-head')
          const title = row.querySelector<HTMLElement>('.journey-title')
          const body = row.querySelector<HTMLElement>('.journey-body')
          const org = row.querySelector<HTMLElement>('.journey-org')
          const chips = row.querySelectorAll<HTMLElement>('.journey-build li')
          const facts = row.querySelectorAll<HTMLElement>('.journey-facts > div')
          const links = row.querySelectorAll<HTMLElement>('.journey-links > *')
          const frame = row.querySelector<HTMLElement>('.journey-media-frame')
          const image = row.querySelector<HTMLElement>('.journey-lead-img')
          const thumbs = row.querySelectorAll<HTMLElement>('.journey-thumbs > li')
          const caption = row.querySelector<HTMLElement>('.journey-caption')
          const ring = row.querySelector<HTMLElement>('.journey-node-ring')

          // fromTo owns both ends of every property, so a re-mount, resize or
          // interrupted playback can never strand an element in its hidden state.
          const entrance = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } })

          entrance
            .fromTo(
              card,
              {
                opacity: 0,
                y: wide ? 84 : 48,
                x: wide ? 46 * side : 0,
                rotateY: wide ? 9 * side : 0,
                transformPerspective: 1200,
                transformOrigin: side > 0 ? 'left center' : 'right center',
              },
              { opacity: 1, y: 0, x: 0, rotateY: 0, duration: 1.1 },
              0,
            )
            .fromTo(head, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.55 }, 0.34)
            .fromTo(title, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.85 }, 0.4)
            .fromTo(
              [org, body],
              { opacity: 0, y: 22 },
              { opacity: 1, y: 0, duration: 0.7, stagger: 0.06 },
              0.62,
            )
            .fromTo(
              chips,
              { opacity: 0, y: 12 },
              { opacity: 1, y: 0, duration: 0.5, stagger: 0.04 },
              0.82,
            )
            .fromTo(
              facts,
              { opacity: 0, y: 16 },
              { opacity: 1, y: 0, duration: 0.5, stagger: 0.05 },
              0.9,
            )
            .fromTo(
              frame,
              { clipPath: 'inset(0% 0% 100% 0%)' },
              { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.15, ease: 'power4.inOut' },
              0.12,
            )
            .fromTo(image, { scale: wide ? 1.16 : 1.08 }, { scale: 1, duration: 1.4 }, 0.12)
            .fromTo(
              thumbs,
              { opacity: 0, y: 18 },
              { opacity: 1, y: 0, duration: 0.6, stagger: 0.07 },
              0.72,
            )
            .fromTo(caption, { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0.9)

          if (links.length) {
            entrance.fromTo(
              links,
              { opacity: 0, y: 14 },
              { opacity: 1, y: 0, duration: 0.5, stagger: 0.06 },
              0.95,
            )
          }

          // Parallax depth on the media column.
          if (wide) {
            gsap.to(row.querySelector('.journey-media'), {
              yPercent: -5,
              ease: 'none',
              scrollTrigger: { trigger: row, start: 'top bottom', end: 'bottom top', scrub: true },
            })
          }

          // Marker: upcoming -> active -> done, reversible, with a pulse at the
          // moment the line reaches it.
          const pulse = () => {
            if (!ring) return
            gsap.fromTo(
              ring,
              { scale: 0.5, opacity: 0.85 },
              { scale: 2.4, opacity: 0, duration: 1.15, ease: 'power2.out', overwrite: true },
            )
          }

          watch(
            row,
            () => {
              row.dataset.state = 'active'
              pulse()
              entrance.play()
            },
            (above) => {
              row.dataset.state = above ? 'done' : 'upcoming'
              entrance.reverse()
            },
            '-24% 0px -24% 0px',
            sink,
          )
        }
      }

      // Rebuilding on the breakpoint keeps desktop transforms off the mobile
      // layout. Each branch owns its own observers, so it disconnects exactly
      // what it created.
      const build = (wide: boolean) => {
        const created: IntersectionObserver[] = []
        buildRows(wide, created)
        return () => {
          for (const observer of created) observer.disconnect()
        }
      }

      const mm = gsap.matchMedia()

      mm.add('(min-width: 1024px)', () => {
        const disposeRows = build(true)

        // Depth: the year mask drifts against its chapter as it passes.
        for (const year of gsap.utils.toArray<HTMLElement>('[data-journey-year]', scope)) {
          gsap.to(year.querySelector('.journey-year-mask'), {
            yPercent: -14,
            ease: 'none',
            scrollTrigger: { trigger: year, start: 'top bottom', end: 'bottom top', scrub: true },
          })
        }

        return disposeRows
      })

      mm.add('(max-width: 1023px)', () => build(false))

      /* ------------------------------------------------------------------ */
      /*  5. Ending: the line arrives, the conclusion is written out.        */
      /* ------------------------------------------------------------------ */

      const end = scope.querySelector<HTMLElement>('[data-journey-end]')
      if (end) {
        const node = end.querySelector<HTMLElement>('.journey-end-node')
        const parts = end.querySelectorAll<HTMLElement>('[data-end-part]')

        gsap
          .timeline({
            scrollTrigger: { trigger: end, start: 'top 88%', toggleActions: 'play none none reverse' },
          })
          .fromTo(
            node,
            { scale: 0.3, opacity: 0 },
            { scale: 1, opacity: 1, duration: 0.8, ease: 'back.out(1.8)' },
            0,
          )
          .fromTo(
            parts,
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.7, stagger: 0.1, ease: 'power2.out' },
            0.15,
          )
      }

      // Native-scrolling page: map every trigger to the current scroll once
      // the whole sequence exists.
      ScrollTrigger.refresh()

      return () => {
        for (const observer of observers) observer.disconnect()
        mm.revert()
      }
    },
    { scope: root },
  )

  return (
    <section id="journey" aria-labelledby="journey-title" className="border-t border-line/60">
      <div className="wrap pt-20 pb-16 sm:pt-28">
        <header className="journey-intro max-w-3xl">
          <p className="eyebrow" data-intro-kicker>
            06 — The Journey
          </p>
          <h2 id="journey-title" className="display journey-intro-title">
            <span className="journey-line-mask">
              <span className="journey-line" data-intro-line>
                Every milestone
              </span>
            </span>
            <span className="journey-line-mask">
              <span className="journey-line" data-intro-line>
                has a story<span className="text-cyan">.</span>
              </span>
            </span>
          </h2>
          <p className="copy journey-intro-lede" data-intro-lede>
            Everything from 2023 onwards, year by year, in the order it happened — the three
            records above included, alongside the results that never made the headline list.
          </p>
          <p className="journey-intro-meta" data-intro-meta>
            {String(timelineEntries.length).padStart(2, '0')} milestones · {timeline.length} years
          </p>
        </header>

        <div className="journey" ref={root}>
          <span className="journey-aura" aria-hidden />

          <div className="journey-rail" aria-hidden>
            <span className="journey-rail-track" />
            <span className="journey-rail-fill" />
            <span className="journey-rail-orb" />
          </div>

          {timeline.map((chapter) => (
            <div key={chapter.year} className="journey-chapter">
              <div className="journey-year" data-journey-year>
                <span className="journey-year-rule" data-year-rule aria-hidden />
                <div className="journey-year-inner">
                  <p className="journey-kicker" data-year-kicker>
                    {chapter.kicker} · {chapter.entries.length}{' '}
                    {chapter.entries.length === 1 ? 'milestone' : 'milestones'}
                  </p>
                  <div className="journey-year-mask">
                    <h3 className="journey-year-label">
                      <span data-year-label>{chapter.year}</span>
                    </h3>
                  </div>
                  <p className="journey-year-note" data-year-note>
                    {chapter.note}
                  </p>
                </div>
              </div>

              <ol className="journey-list">
                {chapter.entries.map((entry) => (
                  <li
                    key={entry.id}
                    id={entry.id}
                    className="journey-row scroll-mt-28"
                    data-journey-row
                    data-side={SIDES.get(entry.id)}
                    data-state="upcoming"
                  >
                    <span className="journey-node" aria-hidden>
                      <span className="journey-node-ring" />
                      <span className="journey-node-dot" />
                    </span>

                    <article className="journey-card">
                      <div className="journey-card-head">
                        <span className="journey-date">{entry.date}</span>
                        <span aria-hidden className="journey-dash" />
                        <span>{entry.category}</span>
                        <span className="journey-badge" data-tone={entry.badge.tone}>
                          {entry.badge.label}
                        </span>
                      </div>

                      <h4 className="journey-title">{entry.title}</h4>
                      <p className="journey-org">{entry.org}</p>
                      <p className="journey-body">{entry.body}</p>

                      <ul className="journey-build" aria-label="The build">
                        {entry.build.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>

                      <dl className="journey-facts">
                        {entry.facts.map((fact) => (
                          <div key={fact.label}>
                            <dt>{fact.label}</dt>
                            <dd>{fact.value}</dd>
                          </div>
                        ))}
                      </dl>

                      {entry.links && (
                        <div className="journey-links">
                          {entry.links.map((link) => (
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
                    </article>

                    <EntryMedia entry={entry} onOpen={onOpen} />
                  </li>
                ))}
              </ol>
            </div>
          ))}

          <div className="journey-end" data-journey-end>
            <span className="journey-end-node" aria-hidden />
            <p className="journey-end-copy" data-end-part>
              That is the record so far — seven results across four years, each one held up by a
              certificate or a photograph, not by a claim.
            </p>
            <div className="journey-end-actions" data-end-part>
              <Link to="/" className="journey-end-link">
                <ArrowLeft size={13} aria-hidden />
                Return to the portfolio
              </Link>
              <button
                type="button"
                className="journey-end-link"
                onClick={() => {
                  navigate('/')
                  window.setTimeout(() => scrollToId('projects'), 420)
                }}
              >
                See the projects
                <ArrowUpRight size={13} aria-hidden />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
