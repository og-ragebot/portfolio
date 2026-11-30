import { useEffect, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router'

import { profile } from '@/content/profile'
import { scrollToId, scrollToTop } from '@/lib/scroll'
import { MotionSwitch } from './ui/MotionSwitch'
import { ThemeToggle } from './ui/ThemeToggle'

type NavLink = { id: string; label: string; to?: string }

const LINKS: NavLink[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'toolkit', label: 'Toolkit' },
  // Achievements has its own route; the homepage section stays as a teaser.
  { id: 'achievements', label: 'Achievements', to: '/achievements' },
  { id: 'journey', label: 'Journey' },
  { id: 'contact', label: 'Contact' },
]

export function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('home')
  const navigate = useNavigate()
  const location = useLocation()
  const onHome = location.pathname === '/'
  const activeId = onHome
    ? active
    : location.pathname.startsWith('/achievements')
      ? 'achievements'
      : location.pathname.startsWith('/projects/')
        ? 'projects'
        : ''

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!onHome) return
    const sections = LINKS.map((link) => document.getElementById(link.id)).filter(
      (section): section is HTMLElement => Boolean(section),
    )

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id)
        })
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 },
    )

    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [onHome])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  const go = (id: string) => {
    setOpen(false)
    const route = LINKS.find((link) => link.id === id)?.to
    if (route) {
      navigate(route)
      return
    }
    if (!onHome) {
      navigate('/')
      window.setTimeout(() => scrollToId(id), 380)
      return
    }
    if (id === 'home') scrollToTop()
    else scrollToId(id)
  }

  return (
    <>
      <a
        href="#about"
        onClick={(event) => {
          event.preventDefault()
          go('about')
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[130] focus:rounded-full focus:bg-fg focus:px-4 focus:py-2 focus:text-sm focus:text-bg"
      >
        Skip to content
      </a>

      <header className="pointer-events-none fixed inset-x-0 top-0 z-[110] flex justify-center px-3 pt-3 sm:px-5 sm:pt-5">
        <nav
          aria-label="Primary"
          className={`pointer-events-auto flex w-full max-w-6xl items-center justify-between rounded-2xl border px-3.5 py-2.5 transition-all duration-500 sm:px-5 ${
            scrolled
              ? 'border-line/80 bg-bg/70 shadow-[0_20px_60px_-40px_rgba(0,0,0,0.9)] backdrop-blur-xl'
              : 'border-transparent bg-transparent'
          }`}
        >
          <button
            type="button"
            onClick={() => go('home')}
            aria-label="Krishna Naithani — back to top"
            className="group flex items-center gap-3"
          >
            <span className="relative flex size-9 items-center justify-center overflow-hidden rounded-[11px] border border-line bg-surface/60">
              <span className="display text-[15px] text-fg">KN</span>
              <span className="absolute right-1 bottom-1 size-1 rounded-full bg-cyan transition-transform duration-500 group-hover:scale-150" />
            </span>
            <span className="hidden text-[13px] font-medium tracking-tight text-fg sm:block">
              {profile.name}
            </span>
          </button>

          <ul className="hidden items-center gap-1 lg:flex">
            {LINKS.map((link) => (
              <li key={link.id}>
                <button
                  type="button"
                  onClick={() => go(link.id)}
                  aria-current={activeId === link.id ? 'true' : undefined}
                  className={`group relative rounded-full px-3.5 py-2 text-[12.5px] transition-colors duration-300 ${
                    activeId === link.id ? 'text-fg' : 'text-muted hover:text-fg'
                  }`}
                >
                  {link.label}
                  <span
                    className={`absolute inset-x-3.5 -bottom-0.5 h-px origin-left bg-cyan transition-transform duration-400 ${
                      activeId === link.id ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                    }`}
                  />
                </button>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <span className="hidden sm:block">
              <MotionSwitch compact />
            </span>
            <ThemeToggle compact />
            <button
              type="button"
              onClick={() => go('contact')}
              className="hidden items-center gap-1.5 rounded-full bg-fg px-4 py-2 text-[12px] font-medium text-bg transition-colors duration-300 hover:bg-cyan hover:text-[#061015] sm:inline-flex"
            >
              Get in touch
              <ArrowUpRight size={13} strokeWidth={2} aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              className="inline-flex size-9 items-center justify-center rounded-full border border-line/80 text-fg lg:hidden"
            >
              {open ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </nav>
      </header>

      <div
        className={`fixed inset-0 z-[105] transition-[opacity,visibility] duration-300 lg:hidden ${
          open
            ? 'visible pointer-events-auto opacity-100'
            : 'invisible pointer-events-none opacity-0'
        }`}
        aria-hidden={!open}
      >
        <div
          onClick={() => setOpen(false)}
          className={`absolute inset-0 bg-bg/95 backdrop-blur-xl transition-opacity duration-500 ${
            open ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <div className="relative flex h-full flex-col justify-center px-7 pt-20 pb-10">
          <p className="eyebrow mb-6">Navigate</p>
          <ul className="space-y-1">
            {LINKS.map((link, index) => (
              <li key={link.id}>
                <button
                  type="button"
                  onClick={() => go(link.id)}
                  className={`flex w-full items-baseline gap-4 border-b border-line/50 py-3 text-left transition-all duration-500 ${
                    open ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
                  }`}
                  style={{ transitionDelay: open ? `${100 + index * 45}ms` : '0ms' }}
                >
                  <span className="font-mono text-[10px] text-cyan">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="display text-[2rem] text-fg">{link.label}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-10 flex items-center justify-between">
            <span className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
              {profile.role}
            </span>
            <div className="flex items-center gap-2">
              <MotionSwitch compact />
              <ThemeToggle />
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
