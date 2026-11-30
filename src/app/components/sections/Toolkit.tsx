import { useRef, type PointerEvent } from 'react'

import { skillGroups, toolkit, type SkillGroup } from '@/content/skills'
import { useReducedMotion } from '@/hooks/useTheme'
import { gsap, useGSAP } from '@/lib/gsap'
import { SectionHeading } from '../ui/SectionHeading'

const accentText: Record<SkillGroup['accent'], string> = {
  cyan: 'text-cyan',
  lavender: 'text-lavender',
  mint: 'text-mint',
  amber: 'text-amber',
}

const accentLine: Record<SkillGroup['accent'], string> = {
  cyan: 'from-cyan/60',
  lavender: 'from-lavender/60',
  mint: 'from-mint/60',
  amber: 'from-amber/60',
}

function GroupCard({ group }: { group: SkillGroup }) {
  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`)
    event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`)
  }

  return (
    <article
      data-tool-card
      onPointerMove={onPointerMove}
      className="spot group relative overflow-hidden rounded-2xl border border-line/70 bg-surface/25 p-6 transition-colors duration-500 hover:border-line sm:p-7"
    >
      <div
        aria-hidden
        className={`absolute inset-x-0 top-0 h-px bg-linear-to-r ${accentLine[group.accent]} to-transparent opacity-60`}
      />

      <div className="flex items-start justify-between">
        <span className={`font-mono text-[17px] ${accentText[group.accent]}`}>{group.glyph}</span>
        <span className="font-mono text-[9px] tracking-[0.16em] text-muted/80 uppercase">
          {group.caption}
        </span>
      </div>

      <h3 className="mt-7 text-[1.1rem] font-medium tracking-tight text-fg">{group.title}</h3>

      <ul className="mt-4 space-y-3.5">
        {group.items.map((item) => (
          <li key={item.name} className="border-t border-line/50 pt-3">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-[13.5px] text-fg">{item.name}</span>
              <span className="size-1 rounded-full bg-line transition-colors duration-300 group-hover:bg-cyan/70" />
            </div>
            <p className="mt-1 text-[11.5px] leading-relaxed text-muted">{item.note}</p>
          </li>
        ))}
      </ul>
    </article>
  )
}

export function Toolkit() {
  const marquee = [...toolkit, ...toolkit]
  const scope = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()

  useGSAP(
    () => {
      if (reduced) return
      gsap.fromTo(
        '[data-tool-card]',
        { opacity: 0, y: 64, rotateX: 9, transformPerspective: 900 },
        {
          opacity: 1,
          y: 0,
          rotateX: 0,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: { trigger: '[data-tool-grid]', start: 'top 82%', once: true },
        },
      )

    },
    { scope, dependencies: [reduced] },
  )

  return (
    <section id="toolkit" ref={scope} className="relative py-24 sm:py-32">
      <div className="wrap">
        <SectionHeading
          index="03"
          eyebrow="Toolkit"
          title={
            <>
              My Digital <span className="text-mint">Toolkit</span>.
            </>
          }
          lede="The tools I actually reach for — no proficiency percentages, because numbers like that mean nothing without measurement."
        />

        <div data-tool-grid className="mt-14 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {skillGroups.map((group) => (
            <GroupCard key={group.title} group={group} />
          ))}
        </div>
      </div>

      <div className="mt-16 overflow-hidden border-y border-line/60 py-5">
        <div data-tool-marquee className="flex w-max animate-marquee items-center gap-10 pr-10">
          {marquee.map((name, index) => (
            <span
              key={`${name}-${index}`}
              className="flex items-center gap-10 font-mono text-[11px] tracking-[0.22em] whitespace-nowrap text-muted/70 uppercase"
              aria-hidden={index >= toolkit.length}
            >
              {name}
              <span className="size-1 rounded-full bg-cyan/40" />
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
