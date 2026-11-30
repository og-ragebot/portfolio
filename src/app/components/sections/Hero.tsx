import { useEffect, useRef, useState } from 'react'
import { ArrowDown } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

import { profile } from '@/content/profile'
import { useReducedMotion, useRichScene } from '@/hooks/useTheme'
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'
import { scrollToId } from '@/lib/scroll'
import { sceneState } from '@/lib/sceneState'
import { WorkstationCanvas } from '@/three/SceneCanvas'
import { Button } from '../ui/Button'

const CHAPTERS = ['Establishing', 'Approach', 'Detail', 'Immersion']

function RotatingRoles() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const id = window.setInterval(() => setIndex((value) => (value + 1) % profile.rotating.length), 2700)
    return () => window.clearInterval(id)
  }, [])

  return (
    <div className="flex items-center gap-2.5 font-mono text-[11.5px] tracking-[0.08em] text-cyan/90">
      <span className="size-1.5 rounded-full bg-cyan shadow-[0_0_12px_2px_rgba(103,213,232,0.45)]" />
      <div className="relative h-4 w-44 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.span
            key={profile.rotating[index]}
            initial={{ y: 14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -14, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 uppercase"
          >
            {profile.rotating[index]}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  )
}

export function Hero() {
  const wrapper = useRef<HTMLElement>(null)
  const copy = useRef<HTMLDivElement>(null)
  const cue = useRef<HTMLDivElement>(null)
  const veil = useRef<HTMLDivElement>(null)
  const rail = useRef<HTMLDivElement>(null)
  const progressBar = useRef<HTMLDivElement>(null)
  const depthLabel = useRef<HTMLSpanElement>(null)
  const reduced = useReducedMotion()
  const rich = useRichScene()

  useGSAP(
    () => {
      if (!wrapper.current) return

      if (reduced) {
        sceneState.heroProgress = 0
        return
      }

      const chapterIndex = (value: number) => (value < 0.26 ? 0 : value < 0.56 ? 1 : value < 0.84 ? 2 : 3)
      let lastChapter = 0

      // Entrance: the name rises out of its own baseline, then the details.
      gsap.from('[data-hero-line] > span', {
        yPercent: 118,
        rotate: 1.5,
        duration: 1.3,
        ease: 'power4.out',
        stagger: 0.1,
        delay: 0.15,
      })
      gsap.from('[data-hero-meta]', {
        opacity: 0,
        y: 18,
        duration: 1,
        ease: 'power3.out',
        stagger: 0.09,
        delay: 0.55,
      })

      const scrub = ScrollTrigger.create({
        trigger: wrapper.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          sceneState.heroProgress = self.progress
          if (progressBar.current) {
            progressBar.current.style.transform = `scaleY(${Math.max(0.002, self.progress)})`
          }
          if (depthLabel.current) {
            depthLabel.current.textContent = `d${String(Math.round(self.progress * 240)).padStart(3, '0')}`
          }
          const next = chapterIndex(self.progress)
          if (next !== lastChapter) {
            lastChapter = next
            rail.current?.querySelectorAll('[data-chapter]').forEach((node, index) => {
              node.classList.toggle('is-current', index === next)
            })
          }
        },
      })

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: wrapper.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.9,
        },
      })

      timeline.to(copy.current, { y: -90, ease: 'power1.inOut', duration: 0.24 }, 0)
      timeline.to(
        copy.current,
        { y: -230, opacity: 0, filter: 'blur(14px)', ease: 'power2.in', duration: 0.4 },
        0.1,
      )
      timeline.to(cue.current, { opacity: 0, duration: 0.16 }, 0)
      timeline.to(rail.current, { opacity: 0, x: -18, duration: 0.25 }, 0.14)
      timeline.to('[data-hero-readout]', { opacity: 0, duration: 0.2 }, 0.2)
      timeline.to(veil.current, { opacity: 1, ease: 'power1.in', duration: 0.62 }, 0.42)

      return () => {
        scrub.kill()
        timeline.scrollTrigger?.kill()
        timeline.kill()
        sceneState.heroProgress = 0
      }
    },
    { scope: wrapper, dependencies: [reduced] },
  )

  return (
    <section
      id="home"
      ref={wrapper}
      className={`relative ${reduced ? 'min-h-svh' : 'h-[320vh]'}`}
      aria-label="Introduction"
    >
      <div className={`${reduced ? 'relative' : 'sticky'} top-0 h-svh overflow-hidden`}>
        <WorkstationCanvas
          mode="hero"
          quality={rich ? 'full' : 'lite'}
          className="absolute inset-0 size-full"
        />

        {/* Cinematic scrims keep the type legible over the scene */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,color-mix(in_oklab,var(--bg)_82%,transparent)_0%,transparent_28%,transparent_52%,color-mix(in_oklab,var(--bg)_55%,transparent)_76%,var(--bg)_100%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_45%,transparent_35%,color-mix(in_oklab,var(--bg)_65%,transparent)_100%)]" />

        {/* Chapter rail — reads the same progress as the camera */}
        <div
          ref={rail}
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-[max(1.4rem,calc((100vw-1320px)/2))] z-20 hidden -translate-y-1/2 flex-col gap-5 lg:flex"
        >
          {CHAPTERS.map((chapter, index) => (
            <div
              key={chapter}
              data-chapter
              className={`group flex items-center gap-3 transition-opacity duration-500 ${
                index === 0 ? 'is-current opacity-100' : 'opacity-45'
              } [&.is-current>span:first-child]:w-9 [&.is-current>span:first-child]:bg-cyan`}
            >
              <span className="h-px w-4 bg-fg/40 transition-[width,background-color] duration-500" />
              <span className="font-mono text-[9px] tracking-[0.2em] text-fg/70 uppercase">
                {String(index).padStart(2, '0')} {chapter}
              </span>
            </div>
          ))}
          <div className="mt-2 ml-px h-16 w-px bg-fg/15">
            <div ref={progressBar} className="h-full w-px origin-top bg-cyan" />
          </div>
        </div>

        <div className="relative flex h-full flex-col justify-between pt-24 pb-8 sm:pt-28 sm:pb-10">
          <div className="wrap flex items-start justify-between">
            <div className="flex items-center gap-3 font-mono text-[10px] tracking-[0.22em] text-muted uppercase">
              <span className="size-1.5 animate-pulse rounded-full bg-mint" />
              Portfolio / 2026
            </div>
            <div
              data-hero-readout
              className="hidden items-center gap-3 font-mono text-[10px] tracking-[0.16em] text-muted/80 uppercase sm:flex"
            >
              <span>Scroll to move through the workstation</span>
              <span ref={depthLabel} className="tabular-nums text-cyan/70">
                d000
              </span>
            </div>
          </div>

          <div ref={copy} className="wrap">
            <div className="grid items-end gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p data-hero-meta className="eyebrow mb-4 text-cyan/80">
                  {profile.role}
                </p>
                <h1 className="display-tight text-[clamp(3rem,9.4vw,8.4rem)] text-fg">
                  <span data-hero-line className="block overflow-hidden pb-[0.04em]">
                    <span className="block">KRISHNA</span>
                  </span>
                  <span data-hero-line className="block overflow-hidden pb-[0.04em]">
                    <span className="block text-fg/90">NATHANI</span>
                  </span>
                </h1>
                <p
                  data-hero-meta
                  className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted sm:text-sm"
                >
                  <span className="text-fg/90">Developer.</span>
                  <span className="text-fg/90">Creator.</span>
                  <span className="text-fg/90">Problem Solver.</span>
                </p>
              </div>

              <div data-hero-meta className="lg:col-span-5 lg:pb-2">
                <p className="max-w-sm text-[clamp(1.05rem,1.7vw,1.35rem)] leading-snug text-balance text-fg/95">
                  “{profile.tagline}”
                </p>
                <div className="mt-6">
                  <RotatingRoles />
                </div>
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Button onClick={() => scrollToId('projects')}>Explore My Work</Button>
                  <Button variant="ghost" icon={false} onClick={() => scrollToId('contact')}>
                    Get in Touch
                  </Button>
                </div>
              </div>
            </div>

            <div
              ref={cue}
              className="mt-9 flex items-center gap-3 border-t border-line/60 pt-4 font-mono text-[10px] tracking-[0.2em] text-muted/80 uppercase"
            >
              <ArrowDown size={12} className="animate-float-slow" aria-hidden />
              Scroll to enter
              <span className="ml-auto hidden items-center gap-2 sm:flex">
                <span className="h-px w-16 bg-line" />
                The camera moves with you
              </span>
            </div>
          </div>
        </div>

        {/* Seamless hand-off into the next section */}
        <div
          ref={veil}
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_58%_42%,color-mix(in_oklab,var(--cyan)_9%,var(--bg))_0%,var(--bg)_62%)] opacity-0"
        />
      </div>
    </section>
  )
}
