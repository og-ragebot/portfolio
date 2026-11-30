import { ArrowUp } from 'lucide-react'

import { profile } from '@/content/profile'
import { socials } from '@/content/socials'
import { scrollToTop } from '@/lib/scroll'

export function Footer() {
  return (
    <footer className="relative border-t border-line/60 pt-14 pb-8">
      <div className="wrap">
        <div className="flex flex-col justify-between gap-10 sm:flex-row">
          <div>
            <p className="display text-[clamp(2rem,5vw,3.4rem)] text-fg">{profile.name}</p>
            <p className="mt-2 max-w-xs text-[13px] text-muted">{profile.designation}</p>
          </div>

          <div className="flex gap-14">
            <div>
              <p className="font-mono text-[9.5px] tracking-[0.2em] text-muted/70 uppercase">
                Elsewhere
              </p>
              <ul className="mt-3 space-y-2">
                {socials.map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="link-draw text-[12.5px] text-fg"
                    >
                      {social.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="font-mono text-[9.5px] tracking-[0.2em] text-muted/70 uppercase">
                Sections
              </p>
              <ul className="mt-3 space-y-2">
                {['projects', 'toolkit', 'journey', 'contact'].map((section) => (
                  <li key={section}>
                    <a href={`#${section}`} className="link-draw text-[12.5px] text-fg capitalize">
                      {section}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-line/60 pt-6 sm:flex-row sm:items-center">
          <p className="font-mono text-[10px] tracking-[0.12em] text-muted/70">
            © {new Date().getFullYear()} {profile.name} · Built with React, Three.js and GSAP
          </p>
          <button
            type="button"
            onClick={scrollToTop}
            className="group inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-muted uppercase transition-colors hover:text-cyan"
          >
            Back to top
            <span className="flex size-6 items-center justify-center rounded-full border border-line transition-colors group-hover:border-cyan/60">
              <ArrowUp size={11} aria-hidden />
            </span>
          </button>
        </div>
      </div>
    </footer>
  )
}
