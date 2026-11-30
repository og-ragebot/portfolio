import { ArrowUpRight, CircleDashed } from 'lucide-react'

import { publishedAchievements } from '@/content/achievements'
import { SectionHeading } from '../ui/SectionHeading'

const building = [
  { title: 'RAJMAHAL', detail: 'Hotel management system · Python · MySQL' },
  { title: 'Deployment workflows', detail: 'Learning how projects reach production' },
  { title: 'Interface craft', detail: 'Typography, layout and motion in the browser' },
]

export function Achievements() {
  return (
    <section id="achievements" className="relative py-24 sm:py-32">
      <div className="wrap">
        <SectionHeading
          index="04"
          eyebrow="Achievements"
          title={
            <>
              Milestones That <span className="text-amber">Matter</span>.
            </>
          }
          lede="A record of things actually completed. Nothing is published here before it is real and verified."
        />

        {publishedAchievements.length > 0 ? (
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {publishedAchievements.map((achievement) => (
              <article
                key={achievement.title}
                data-reveal
                className="rounded-2xl border border-line/70 bg-surface/25 p-6"
              >
                <p className="font-mono text-[9.5px] tracking-[0.18em] text-cyan uppercase">
                  {achievement.category}
                </p>
                <h3 className="mt-3 text-[15px] text-fg">{achievement.title}</h3>
                <p className="copy mt-2 text-[13px]">{achievement.detail}</p>
                {achievement.date && (
                  <p className="mt-4 font-mono text-[10px] text-muted">{achievement.date}</p>
                )}
              </article>
            ))}
          </div>
        ) : (
          <div
            data-reveal
            className="panel grain relative mt-14 grid gap-10 overflow-hidden rounded-3xl p-7 sm:p-10 lg:grid-cols-[1.1fr_1fr]"
          >
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-amber/30 bg-amber/5 px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] text-amber uppercase">
                <CircleDashed size={12} aria-hidden className="animate-spin [animation-duration:9s]" />
                In progress
              </span>

              <h3 className="display mt-7 text-[clamp(1.8rem,3.4vw,2.6rem)] text-fg">
                The list is still being written.
              </h3>
              <p className="copy mt-4 max-w-md text-[14.5px]">
                No awards, certifications or competition results are listed yet — so none are
                claimed. When a milestone is genuinely completed, it will appear here with its
                details.
              </p>

              <a
                href="https://github.com/og-ragebot"
                target="_blank"
                rel="noreferrer noopener"
                className="link-draw mt-6 inline-flex items-center gap-1.5 text-[12.5px] text-fg"
              >
                Follow the progress on GitHub
                <ArrowUpRight size={13} aria-hidden />
              </a>
            </div>

            <ul className="space-y-3 border-t border-line/60 pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
              <li className="font-mono text-[9.5px] tracking-[0.2em] text-muted uppercase">
                Currently building
              </li>
              {building.map((item, index) => (
                <li
                  key={item.title}
                  className="flex items-start gap-3 border-b border-line/50 pb-3 last:border-0"
                >
                  <span className="mt-0.5 font-mono text-[10px] text-cyan">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <p className="text-[13.5px] text-fg">{item.title}</p>
                    <p className="mt-0.5 text-[11.5px] text-muted">{item.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}
