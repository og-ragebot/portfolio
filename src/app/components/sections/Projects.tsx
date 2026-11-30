import { useRef } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router'

import { projects } from '@/content/projects'
import { useReducedMotion } from '@/hooks/useTheme'
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'
import { GithubMark } from '../ui/BrandIcons'
import { SectionHeading } from '../ui/SectionHeading'

function RajmahalArtwork() {
  return (
    <div className="relative min-h-[330px] overflow-hidden bg-[#150c0d] p-7 sm:p-9 lg:min-h-[560px]">
      <div
        data-arch-glow
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,#5a1d22_0%,transparent_64%)] opacity-40"
      />
      <div className="absolute inset-0 opacity-[0.16] [background-image:radial-gradient(#c9917e_0.6px,transparent_0.6px)] [background-size:14px_14px]" />
      <div className="grain absolute inset-0" />

      {/* Mughal-inspired arch composition, each arch on its own parallax plane */}
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-center gap-3 px-6">
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            data-arch
            className="relative w-1/3 rounded-t-full border border-[#c9917e]/35 bg-linear-to-b from-[#7a1f2b]/45 to-transparent will-change-transform"
            style={{ height: `${150 + index * 34}px`, opacity: index === 1 ? 1 : 0.72 }}
          >
            <div className="absolute inset-x-3 top-0 h-full rounded-t-full border border-[#c9917e]/15" />
            <div className="absolute inset-x-0 top-8 mx-auto size-6 rounded-full bg-[#e4b86a]/25 blur-[1px]" />
            <div
              className="absolute inset-x-0 bottom-0 h-24 bg-[linear-gradient(to_top,rgba(228,184,106,0.16),transparent)]"
              style={{ animationDelay: `${index * 1.2}s` }}
            />
          </div>
        ))}
      </div>

      <div className="relative flex h-full flex-col justify-between">
        <div className="flex items-center justify-between font-mono text-[9.5px] tracking-[0.22em] text-[#d9c7a7]/70 uppercase">
          <span>Featured project</span>
          <span>01 / 01</span>
        </div>

        <div>
          <p className="font-mono text-[10px] tracking-[0.3em] text-[#c9917e] uppercase">
            Udaipur · Rajasthan
          </p>
          <p className="display mt-2 text-[clamp(2.2rem,5vw,3.4rem)] text-[#f4ede1]">RAJMAHAL</p>
          <div className="mt-4 flex gap-1.5">
            {['#7A1F2B', '#C9917E', '#D9C7A7', '#F4EDE1'].map((colour) => (
              <span
                key={colour}
                className="size-2.5 rounded-full border border-white/20"
                style={{ backgroundColor: colour }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export function Projects() {
  const scope = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()

  useGSAP(
    () => {
      if (reduced || !scope.current) return

      const card = scope.current.querySelector<HTMLElement>('[data-feature-card]')
      if (!card) return

      const progressLine = scope.current.querySelector<HTMLElement>('[data-feature-line]')

      gsap.utils.toArray<HTMLElement>('[data-arch]', card).forEach((arch, index) => {
        gsap.fromTo(
          arch,
          { yPercent: 12 + index * 6 },
          {
            yPercent: -10 - index * 8,
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          },
        )
      })

      gsap.fromTo(
        card.querySelector('[data-arch-glow]'),
        { opacity: 0.22, scale: 0.94 },
        {
          opacity: 0.9,
          scale: 1.12,
          ease: 'none',
          scrollTrigger: { trigger: card, start: 'top bottom', end: 'center center', scrub: 0.8 },
        },
      )

      // The copy is scrubbed in as the pinned card settles into the viewport.
      gsap.fromTo(
        '[data-feature-title]',
        { yPercent: 26, opacity: 0.2, filter: 'blur(8px)' },
        {
          yPercent: 0,
          opacity: 1,
          filter: 'blur(0px)',
          ease: 'power2.out',
          scrollTrigger: { trigger: card, start: 'top 82%', end: 'top 38%', scrub: 0.7 },
        },
      )

      gsap.fromTo(
        '[data-feature-row]',
        { opacity: 0, y: 22 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.09,
          ease: 'power2.out',
          scrollTrigger: { trigger: card, start: 'top 74%', end: 'top 34%', scrub: 0.7 },
        },
      )

      gsap.fromTo(
        '[data-feature-ghost]',
        { yPercent: 24, opacity: 0 },
        {
          yPercent: -18,
          opacity: 0.5,
          ease: 'none',
          scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: 1 },
        },
      )

      const pinTrigger = ScrollTrigger.create({
        trigger: '[data-feature-pin]',
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          if (progressLine) progressLine.style.transform = `scaleX(${self.progress})`
        },
      })

      return () => pinTrigger.kill()
    },
    { scope, dependencies: [reduced] },
  )

  const featured = projects.filter((project) => project.featured)
  const others = projects.filter((project) => !project.featured)

  return (
    <section id="projects" ref={scope} className="relative py-24 sm:py-32">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <SectionHeading
            index="02"
            eyebrow="Projects"
            title={
              <>
                Things I&apos;ve <span className="text-lavender">Built</span>.
              </>
            }
            lede="A small body of work, described honestly — only what exists is listed here."
          />
          <a
            href="https://github.com/og-ragebot"
            target="_blank"
            rel="noreferrer noopener"
            className="link-draw hidden items-center gap-1.5 pb-2 font-mono text-[11px] tracking-[0.14em] text-muted uppercase sm:inline-flex"
            data-reveal
          >
            <GithubMark size={13} aria-hidden />
            All repositories
          </a>
        </div>

        {/* Pinned on desktop: the card holds while the artwork drifts. */}
        <div
          data-feature-pin
          className={`relative mt-14 ${reduced ? '' : 'lg:h-[205vh]'}`}
        >
          <div className={reduced ? '' : 'lg:sticky lg:top-[13vh]'}>
            <div className="relative">
              <span
                data-feature-ghost
                aria-hidden
                className="display pointer-events-none absolute -top-16 right-0 hidden text-[11rem] leading-none text-line/60 select-none lg:block"
              >
                01
              </span>

              {featured.map((project) => (
                <article
                  key={project.slug}
                  data-feature-card
                  className="group relative grid overflow-hidden rounded-3xl border border-line/70 bg-surface/25 transition-colors duration-500 hover:border-line lg:grid-cols-[1.05fr_1fr]"
                >
                  <RajmahalArtwork />

                  <div className="flex flex-col p-7 sm:p-10">
                    <div className="mb-6 h-px w-full bg-line/70">
                      <div
                        data-feature-line
                        className="h-px origin-left scale-x-0 bg-linear-to-r from-cyan via-lavender to-transparent"
                      />
                    </div>

                    <div
                      data-feature-row
                      className="flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-muted uppercase"
                    >
                      <span>{project.year}</span>
                      <span className="text-mint">{project.kind}</span>
                    </div>

                    <h3
                      data-feature-title
                      className="display mt-7 text-[clamp(2rem,4vw,3rem)] text-fg"
                    >
                      {project.title}
                    </h3>
                    <p data-feature-row className="mt-2 text-[13px] text-lavender">
                      {project.subtitle}
                    </p>
                    <p data-feature-row className="copy mt-5 text-[15px]">
                      {project.summary}
                    </p>

                    <ul data-feature-row className="mt-7 flex flex-wrap gap-2">
                      {project.stack.map((tech) => (
                        <li
                          key={tech}
                          className="rounded-full border border-line/80 bg-editor/50 px-2.5 py-1 font-mono text-[10.5px] text-muted"
                        >
                          {tech}
                        </li>
                      ))}
                    </ul>

                    <div className="mt-auto flex flex-wrap items-center gap-5 pt-9">
                      <Link
                        to={`/projects/${project.slug}`}
                        data-cursor="view"
                        className="group/link inline-flex items-center gap-2 rounded-full bg-fg px-5 py-2.5 text-[12.5px] font-medium text-bg transition-colors duration-300 hover:bg-cyan hover:text-[#061015]"
                      >
                        Read the case study
                        <ArrowUpRight
                          size={14}
                          aria-hidden
                          className="transition-transform duration-300 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
                        />
                      </Link>
                      {project.repo && (
                        <a
                          href={project.repo}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="link-draw inline-flex items-center gap-1.5 text-[12.5px] text-muted transition-colors hover:text-fg"
                        >
                          <GithubMark size={13} aria-hidden />
                          Repository
                        </a>
                      )}
                      <span className="ml-auto hidden font-mono text-[9.5px] tracking-[0.16em] text-muted/50 uppercase lg:block">
                        Keep scrolling
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {others.map((project) => (
            <article key={project.slug} data-reveal className="rounded-2xl border border-line/70 p-6">
              <h3 className="text-lg text-fg">{project.title}</h3>
              <p className="copy mt-2 text-sm">{project.summary}</p>
            </article>
          ))}
        </div>

        <div
          data-reveal
          className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-dashed border-line/70 px-6 py-5"
        >
          <p className="text-[13px] text-muted">
            More projects are in progress. Nothing is added here until it runs.
          </p>
          <a
            href="https://github.com/og-ragebot"
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.12em] text-cyan uppercase"
          >
            Follow the build
            <ArrowUpRight size={12} aria-hidden />
          </a>
        </div>
      </div>
    </section>
  )
}
