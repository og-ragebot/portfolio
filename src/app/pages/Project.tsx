import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { Link, useParams } from 'react-router'

import { bySlug } from '@/content/projects'
import { scrollToId } from '@/lib/scroll'
import { GithubMark } from '../components/ui/BrandIcons'
import { Button } from '../components/ui/Button'

export function ProjectPage() {
  const { slug } = useParams()
  const project = bySlug(slug ?? '')

  if (!project) {
    return (
      <main className="flex min-h-svh flex-col items-center justify-center px-6 text-center">
        <p className="eyebrow">404</p>
        <h1 className="display mt-4 text-4xl text-fg">This page does not exist.</h1>
        <Link to="/" className="mt-6 text-sm text-cyan underline underline-offset-4">
          Return home
        </Link>
      </main>
    )
  }

  return (
    <main>
      <article className="pt-28 pb-20 sm:pt-36">
        <div className="wrap">
          <Link
            to="/"
            className="link-draw inline-flex items-center gap-2 font-mono text-[10.5px] tracking-[0.16em] text-muted uppercase"
          >
            <ArrowLeft size={12} aria-hidden />
            Back to portfolio
          </Link>

          <div className="mt-12 grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="eyebrow text-cyan/80">{project.kind}</p>
              <h1 className="display-tight mt-4 text-[clamp(3rem,9vw,7rem)] text-fg">
                {project.title}
              </h1>
              <p className="mt-4 text-[clamp(1rem,1.7vw,1.3rem)] text-lavender">
                {project.subtitle}
              </p>
              <p className="copy mt-6 max-w-xl text-[15px]">{project.description}</p>
            </div>

            <aside className="lg:col-span-4">
              <dl className="rounded-2xl border border-line/70 bg-surface/25 p-6">
                <div className="flex items-baseline justify-between border-b border-line/60 pb-3">
                  <dt className="font-mono text-[9.5px] tracking-[0.18em] text-muted uppercase">
                    Timeline
                  </dt>
                  <dd className="text-[12.5px] text-fg">{project.year}</dd>
                </div>
                <div className="mt-3 border-b border-line/60 pb-3">
                  <dt className="font-mono text-[9.5px] tracking-[0.18em] text-muted uppercase">
                    Stack
                  </dt>
                  <dd className="mt-2 flex flex-wrap gap-1.5">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-line/80 px-2.5 py-1 font-mono text-[10px] text-muted"
                      >
                        {tech}
                      </span>
                    ))}
                  </dd>
                </div>
                <div className="mt-3">
                  <dt className="font-mono text-[9.5px] tracking-[0.18em] text-muted uppercase">
                    Source
                  </dt>
                  <dd className="mt-2">
                    {project.repo && (
                      <a
                        href={project.repo}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex items-center gap-2 text-[12.5px] text-cyan"
                      >
                        <GithubMark size={13} aria-hidden />
                        github.com/og-ragebot/Rajmahal
                        <ArrowUpRight size={12} aria-hidden />
                      </a>
                    )}
                  </dd>
                </div>
              </dl>
            </aside>
          </div>

          <div className="mt-20 grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="eyebrow text-muted">Overview</h2>
              <div className="mt-6 space-y-5">
                {project.caseStudy.overview.map((paragraph) => (
                  <p key={paragraph.slice(0, 24)} className="copy text-[15px] leading-[1.85]">
                    {paragraph}
                  </p>
                ))}
              </div>

              <div className="mt-14">
                <h2 className="eyebrow text-muted">What it focuses on</h2>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {project.caseStudy.focus.map((item) => (
                    <div
                      key={item.title}
                      className="rounded-xl border border-line/70 bg-surface/25 p-5"
                    >
                      <h3 className="text-[14px] text-fg">{item.title}</h3>
                      <p className="copy mt-2 text-[12.5px]">{item.body}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-line/70 p-6 lg:sticky lg:top-28">
                <h2 className="eyebrow text-muted">Design direction</h2>
                <ul className="mt-5 space-y-3">
                  {project.palette.map((colour) => (
                    <li key={colour.hex} className="flex items-center gap-3">
                      <span
                        className="size-8 rounded-lg border border-white/10"
                        style={{ backgroundColor: colour.hex }}
                      />
                      <span className="text-[12.5px] text-fg">{colour.name}</span>
                      <span className="ml-auto font-mono text-[10px] text-muted">{colour.hex}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 rounded-xl border border-amber/25 bg-amber/5 p-4">
                  <p className="font-mono text-[9px] tracking-[0.18em] text-amber uppercase">
                    Status
                  </p>
                  <p className="mt-2 text-[12px] leading-relaxed text-muted">
                    {project.caseStudy.next}
                  </p>
                </div>

                <div className="mt-6 flex flex-col gap-3">
                  {project.repo && (
                    <Button href={project.repo} external>
                      Open the repository
                    </Button>
                  )}
                  <Button variant="ghost" onClick={() => scrollToId('contact')} icon={false}>
                    Start a conversation
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </article>
    </main>
  )
}
