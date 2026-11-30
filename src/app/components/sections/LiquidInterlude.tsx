import { useRef } from 'react'

import { useReducedMotion } from '@/hooks/useTheme'
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'
import { FluidField } from '../ui/FluidField'

const CHAPTERS = [
  { at: 0, label: 'Edges dissolve' },
  { at: 0.34, label: 'Pressure solves' },
  { at: 0.68, label: 'Ink finds form' },
]

/**
 * A pinned material study between About and Projects. The section exists to
 * carry the eye across the seam: the liquid is a real stable-fluids solve, and
 * the typography is scrubbed by the same scroll timeline as the field itself.
 */
export function LiquidInterlude() {
  const section = useRef<HTMLElement>(null)
  const sticky = useRef<HTMLDivElement>(null)
  const progress = useRef(0)
  const chapterLabel = useRef<HTMLSpanElement>(null)
  const readout = useRef<HTMLSpanElement>(null)
  const reduced = useReducedMotion()

  useGSAP(
    () => {
      if (!section.current || !sticky.current) return

      if (reduced) {
        gsap.set('[data-liquid-line] > span', { yPercent: 0, opacity: 1 })
        gsap.set('[data-liquid-fade]', { opacity: 1 })
        return
      }

      const trigger = ScrollTrigger.create({
        trigger: section.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          progress.current = self.progress
        },
      })

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.7,
          onUpdate: (self) => {
            const local = gsap.utils.clamp(0, 1, (self.progress - 0.16) / 0.68)
            let chapter = CHAPTERS[0]
            for (const entry of CHAPTERS) if (local >= entry.at) chapter = entry
            if (chapterLabel.current) chapterLabel.current.textContent = chapter.label
            if (readout.current) {
              readout.current.textContent = `${String(Math.round(local * 100)).padStart(3, '0')}`
            }
          },
        },
      })

      // The seam opens: a sheet of the previous surface dissolves upward.
      timeline.fromTo(
        '[data-liquid-veil]',
        { opacity: 1, yPercent: 0 },
        { opacity: 0, yPercent: -12, ease: 'power2.inOut', duration: 0.7 },
        0,
      )

      timeline.fromTo(
        '[data-liquid-line] > span',
        { yPercent: 112, rotate: 2.4 },
        { yPercent: 0, rotate: 0, ease: 'power3.out', stagger: 0.16, duration: 1.15 },
        0.1,
      )

      timeline.fromTo(
        '[data-liquid-fade]',
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, ease: 'power2.out', stagger: 0.12, duration: 0.8 },
        0.45,
      )

      timeline.fromTo(
        '[data-liquid-rule]',
        { scaleX: 0 },
        { scaleX: 1, ease: 'none', duration: 1.4 },
        0.2,
      )

      timeline.to('[data-liquid-title]', { scale: 1.04, yPercent: -4, ease: 'none' }, 0.6)
      timeline.to('[data-liquid-sheet]', { yPercent: 12, opacity: 0.9, ease: 'none' }, 0.6)

      return () => {
        trigger.kill()
        timeline.scrollTrigger?.kill()
        timeline.kill()
        progress.current = 0
      }
    },
    { scope: section, dependencies: [reduced] },
  )

  return (
    <section
      id="interlude"
      ref={section}
      aria-label="Interlude — liquid study"
      className={`relative bg-[#04070b] ${reduced ? '' : 'h-[300vh]'}`}
    >
      <div ref={sticky} className={`${reduced ? 'relative' : 'sticky top-0'} h-svh overflow-hidden`}>
        <FluidField
          className="absolute inset-0 size-full"
          getProgress={() => progress.current}
          intensity={1.2}
        />

        {/* The seam: the previous section's surface lifts away as the field opens */}
        <div
          data-liquid-veil
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-bg opacity-0"
        />

        {/* Scrims tie the fluid into the page palette and protect the type */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,#04070b_0%,transparent_18%,transparent_72%,#04070b_100%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,transparent_28%,rgba(4,7,11,0.72)_100%)]" />
        {/* Keeps the left-hand type crisp while the right stays vivid */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(4,7,11,0.9)_0%,rgba(4,7,11,0.55)_38%,rgba(4,7,11,0.08)_66%,transparent_82%)]" />

        <div className="pointer-events-none relative flex h-full flex-col justify-between py-24 pt-28 sm:py-28">
          <div className="wrap flex items-start justify-between font-mono text-[10px] tracking-[0.22em] uppercase">
            <span className="flex items-center gap-3 text-fg/60">
              <span className="size-1.5 rounded-full bg-cyan shadow-[0_0_14px_3px_rgba(103,213,232,0.5)]" />
              Interlude
            </span>
            <span className="hidden text-fg/40 sm:block">Material study / WebGL</span>
          </div>

          <div className="wrap">
            <div data-liquid-sheet className="relative">
              <h2
                data-liquid-title
                className="display-tight origin-left text-[clamp(3.2rem,10.5vw,9.6rem)] text-white"
              >
                <span data-liquid-line className="block overflow-hidden pb-[0.06em]">
                  <span className="block">
                    Ideas carry
                  </span>
                </span>
                <span data-liquid-line className="block overflow-hidden pb-[0.06em]">
                  <span className="block text-transparent [-webkit-text-stroke:1px_rgba(230,237,243,0.55)]">
                    a current.
                  </span>
                </span>
              </h2>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-[1fr_auto] sm:items-end">
              <p data-liquid-fade className="max-w-md text-[15px] leading-relaxed text-white/65">
                An incompressible velocity field, solved every frame, then advected through
                dye and refracted on the way to the screen. Move your cursor — or just keep
                scrolling — and the surface answers.
              </p>
              <div
                data-liquid-fade
                className="flex items-center gap-4 font-mono text-[10px] tracking-[0.18em] text-white/70 uppercase [text-shadow:0_2px_14px_rgba(0,0,0,0.9)]"
              >
                <span ref={chapterLabel}>Edges dissolve</span>
                <span className="text-cyan tabular-nums">
                  {`${String(0).padStart(3, '0')}`}
                </span>
              </div>
            </div>

            <div className="mt-9 h-px w-full bg-white/12">
              <div
                data-liquid-rule
                className="h-px origin-left bg-linear-to-r from-cyan via-lavender to-transparent"
              />
            </div>
          </div>

          <div className="wrap flex items-end justify-between font-mono text-[9.5px] tracking-[0.2em] text-white/45 uppercase">
            <span>Pressure · vorticity · advection</span>
            <span className="hidden sm:block">
              <span ref={readout}>000</span> / 100
            </span>
          </div>
        </div>

      </div>
    </section>
  )
}
