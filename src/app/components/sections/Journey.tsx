import { useRef } from 'react'

import { journey } from '@/content/journey'
import { useReducedMotion } from '@/hooks/useTheme'
import { gsap, useGSAP } from '@/lib/gsap'
import { SectionHeading } from '../ui/SectionHeading'

export function Journey() {
  const list = useRef<HTMLOListElement>(null)
  const rail = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  useGSAP(
    () => {
      if (reduced || !list.current || !rail.current) return

      gsap.fromTo(
        rail.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          transformOrigin: 'top center',
          scrollTrigger: {
            trigger: list.current,
            start: 'top 72%',
            end: 'bottom 68%',
            scrub: 0.7,
          },
        },
      )

      gsap.utils.toArray<HTMLElement>('[data-node]', list.current).forEach((node) => {
        gsap.fromTo(
          node,
          { scale: 0.4, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.5,
            ease: 'back.out(2)',
            scrollTrigger: { trigger: node, start: 'top 82%', once: true },
          },
        )
      })
    },
    { scope: list, dependencies: [reduced] },
  )

  return (
    <section id="journey" className="relative py-24 sm:py-32">
      <div className="wrap">
        <SectionHeading
          index="05"
          eyebrow="Journey"
          title={
            <>
              The Journey <span className="text-cyan">So Far</span>.
            </>
          }
          lede="In order, without invented dates — the sequence is the honest part."
        />

        <ol ref={list} className="relative mt-16">
          <div
            ref={rail}
            aria-hidden
            className="absolute top-2 bottom-8 left-[15px] w-px origin-top bg-linear-to-b from-cyan/70 via-lavender/40 to-transparent sm:left-[19px]"
          />

          {journey.map((milestone) => (
            <li key={milestone.step} data-reveal className="relative pb-12 pl-12 sm:pl-16">
              <span
                data-node
                className={`absolute top-1.5 left-0 flex size-8 items-center justify-center rounded-full border bg-bg font-mono text-[9.5px] sm:size-10 ${
                  milestone.state === 'current'
                    ? 'border-cyan/60 text-cyan'
                    : 'border-line text-muted'
                }`}
              >
                {milestone.step}
              </span>

              <div className="flex flex-wrap items-baseline gap-3">
                <h3 className="text-[clamp(1.15rem,2vw,1.5rem)] font-medium tracking-tight text-fg">
                  {milestone.title}
                </h3>
                {milestone.state === 'current' && (
                  <span className="rounded-full border border-mint/30 bg-mint/5 px-2 py-0.5 font-mono text-[9px] tracking-[0.14em] text-mint uppercase">
                    Now
                  </span>
                )}
              </div>

              <p className="copy mt-3 max-w-2xl text-[14px]">{milestone.body}</p>

              <div className="mt-4 flex flex-wrap gap-2">
                {milestone.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-line/70 px-2.5 py-1 font-mono text-[10px] text-muted/90"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
