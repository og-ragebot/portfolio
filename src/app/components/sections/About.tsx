import { ArrowUpRight, GraduationCap, Layers, Wrench } from 'lucide-react'

import { profile } from '@/content/profile'
import { journey } from '@/content/journey'
import { SectionHeading } from '../ui/SectionHeading'

const facts = [
  {
    icon: GraduationCap,
    label: 'Right now',
    value: 'Student developer, learning in public',
  },
  {
    icon: Layers,
    label: 'Building',
    value: 'RAJMAHAL — a luxury hotel management system',
  },
  {
    icon: Wrench,
    label: 'Learning',
    value: 'Deployment workflows and better interfaces',
  },
]

export function About() {
  const current = journey.filter((milestone) => milestone.state === 'current')

  return (
    <section id="about" className="relative py-24 sm:py-32">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-line to-transparent" />
      <div className="wrap">
        <SectionHeading
          index="01"
          eyebrow="About"
          title={
            <>
              Beyond the <span className="text-cyan">Code</span>.
            </>
          }
          lede={profile.about.lede}
        />

        <div className="mt-16 grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="space-y-6 lg:col-span-7">
            {profile.about.paragraphs.map((paragraph, index) => (
              <p
                key={paragraph.slice(0, 24)}
                data-reveal
                data-delay={String(index * 0.05)}
                className="copy text-[1.02rem] leading-[1.8]"
              >
                {paragraph}
              </p>
            ))}

            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-4" data-reveal>
              <a
                href="https://github.com/og-ragebot"
                target="_blank"
                rel="noreferrer noopener"
                className="link-draw inline-flex items-center gap-1.5 text-[13px] text-fg"
              >
                Code on GitHub
                <ArrowUpRight size={13} aria-hidden />
              </a>
              <a
                href="https://www.linkedin.com/in/krishna-naithani-966376443/"
                target="_blank"
                rel="noreferrer noopener"
                className="link-draw inline-flex items-center gap-1.5 text-[13px] text-fg"
              >
                Connect on LinkedIn
                <ArrowUpRight size={13} aria-hidden />
              </a>
            </div>
          </div>

          <aside className="lg:col-span-5">
            <div
              data-reveal
              className="panel grain relative overflow-hidden rounded-2xl p-6 sm:p-8 lg:sticky lg:top-28"
            >
              <div className="flex items-center justify-between">
                <span className="eyebrow">Currently</span>
                <span className="flex items-center gap-2 font-mono text-[10px] text-mint">
                  <span className="size-1.5 rounded-full bg-mint" />
                  active
                </span>
              </div>

              <ul className="mt-7 space-y-6">
                {facts.map((fact) => (
                  <li key={fact.label} className="flex gap-4">
                    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-line/80 bg-editor/60 text-cyan">
                      <fact.icon size={14} strokeWidth={1.6} aria-hidden />
                    </span>
                    <div>
                      <p className="font-mono text-[9.5px] tracking-[0.18em] text-muted uppercase">
                        {fact.label}
                      </p>
                      <p className="mt-1 text-[13.5px] leading-snug text-fg">{fact.value}</p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-8 border-t border-line/70 pt-5">
                <p className="font-mono text-[9.5px] tracking-[0.18em] text-muted uppercase">
                  Open tabs
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {current.flatMap((milestone) => milestone.tags).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-line/80 px-2.5 py-1 font-mono text-[10px] text-muted"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <p className="mt-8 font-mono text-[10.5px] leading-relaxed text-muted/80">
                <span className="text-cyan">// </span>
                {profile.availability}
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}
