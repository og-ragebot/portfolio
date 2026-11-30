import { useEffect, useRef, useState } from 'react'

import { gsap } from '@/lib/gsap'
import { prefersReducedMotion } from '@/lib/motion'
import { FluidSimulation } from '@/fluid/FluidSimulation'

interface FluidFieldProps {
  className?: string
  /** Global scroll progress through the host section, 0..1. */
  getProgress?: () => number
  /** Lower the overall dye brightness for use behind text. */
  intensity?: number
  label?: string
}

type Tier = 'high' | 'medium' | 'low'

function pickTier(): Tier {
  const coarse = window.matchMedia('(pointer: coarse)').matches
  const narrow = window.innerWidth < 760
  const cores = navigator.hardwareConcurrency ?? 4
  if (narrow || coarse) return cores >= 8 ? 'medium' : 'low'
  if (window.innerWidth > 1400 && cores >= 8) return 'high'
  return cores >= 6 ? 'high' : 'medium'
}

const TIERS: Record<Tier, { sim: number; dye: number; iterations: number; curl: number; dpr: number }> = {
  high: { sim: 208, dye: 1280, iterations: 30, curl: 34, dpr: 1.5 },
  medium: { sim: 160, dye: 1024, iterations: 24, curl: 30, dpr: 1.3 },
  low: { sim: 112, dye: 768, iterations: 18, curl: 26, dpr: 1.1 },
}

/**
 * Full-bleed GPU liquid: a stable-fluids solver rendered through a refractive,
 * chromatic display pass. Pointer movement and page scroll both stir the field,
 * and ambient plumes keep it alive when the visitor is still.
 */
export function FluidField({
  className = '',
  getProgress,
  intensity = 1,
  label = 'A slow, iridescent liquid simulation',
}: FluidFieldProps) {
  const host = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [mode, setMode] = useState<'idle' | 'live' | 'fallback'>('idle')
  // Keep the latest progress reader without restarting the simulation.
  const progressReader = useRef(getProgress)
  progressReader.current = getProgress

  useEffect(() => {
    const element = host.current
    const surface = canvas.current
    if (!element || !surface) return

    const reduced = prefersReducedMotion()
    if (reduced) {
      setMode('fallback')
      return
    }

    const tier = TIERS[pickTier()]
    const dpr = Math.min(window.devicePixelRatio || 1, tier.dpr)

    let simulation: FluidSimulation | null = null
    try {
      const rect = element.getBoundingClientRect()
      surface.width = Math.max(2, Math.round(rect.width * dpr))
      surface.height = Math.max(2, Math.round(rect.height * dpr))
      simulation = new FluidSimulation(surface, {
        simResolution: tier.sim,
        dyeResolution: tier.dye,
        pressureIterations: tier.iterations,
        curl: tier.curl,
      })
      setMode('live')
    } catch (error) {
      // Keep the page usable, but leave a trail for diagnostics.
      console.warn('[fluid] falling back to a static field:', error)
      setMode('fallback')
      return
    }

    let inView = true
    let pointerInside = false
    let lastScrollY = window.scrollY
    let scrollEnergy = 0
    let lastScrollAt = 0
    let reveal = 0

    const resize = () => {
      const bounds = element.getBoundingClientRect()
      const width = Math.max(2, Math.round(bounds.width * dpr))
      const height = Math.max(2, Math.round(bounds.height * dpr))
      if (!simulation) return
      if (surface.width !== width || surface.height !== height) {
        simulation.resize(width, height)
      }
    }

    const observer = new ResizeObserver(resize)
    observer.observe(element)

    const intersection = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting)
      },
      { rootMargin: '200px 0px' },
    )
    intersection.observe(element)

    const onPointer = (event: PointerEvent) => {
      const bounds = element.getBoundingClientRect()
      const x = (event.clientX - bounds.left) / Math.max(1, bounds.width)
      const y = 1 - (event.clientY - bounds.top) / Math.max(1, bounds.height)
      pointerInside = x >= 0 && x <= 1 && y >= 0 && y <= 1
      if (pointerInside) simulation?.setPointer(x, y)
    }

    const onLeave = () => {
      pointerInside = false
    }

    const onScroll = () => {
      const now = performance.now()
      const delta = window.scrollY - lastScrollY
      lastScrollY = window.scrollY
      if (now - lastScrollAt < 90) return
      lastScrollAt = now
      scrollEnergy = Math.min(1, Math.abs(delta) / 260)
      if (scrollEnergy < 0.03 || !inView || !simulation) return

      const direction = Math.sign(delta) || 1
      const t = now * 0.001
      const x = 0.5 + Math.sin(t * 0.7) * 0.28
      const y = 0.5 + Math.cos(t * 0.9) * 0.22
      simulation.impulse(
        x,
        y,
        Math.sin(t * 1.3) * 0.18 * scrollEnergy,
        (0.5 + scrollEnergy * 0.5) * direction,
        [0.55, 0.72, 0.98],
      )
    }

    const onVisibility = () => {
      if (document.hidden) return
      // Returning to the tab should not fast-forward the solver.
      reveal = Math.min(reveal, 0.6)
    }

    window.addEventListener('pointermove', onPointer, { passive: true })
    window.addEventListener('pointerleave', onLeave)
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)

    const tick = (_time: number, delta: number) => {
      if (!simulation || !inView || document.hidden) return
      const dt = Math.min(delta / 1000, 1 / 30)
      reveal = Math.min(1, reveal + dt * 0.55)
      simulation.step(dt)
      simulation.render({
        reveal,
        intensity,
        progress: progressReader.current?.() ?? 0,
      })
    }

    gsap.ticker.add(tick)

    return () => {
      gsap.ticker.remove(tick)
      observer.disconnect()
      intersection.disconnect()
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('visibilitychange', onVisibility)
      simulation?.dispose()
      simulation = null
      pointerInside = false
    }
  }, [intensity])

  return (
    <div
      ref={host}
      data-fluid-mode={mode}
      className={`overflow-hidden ${className}`}
      aria-hidden
    >
      <canvas
        ref={canvas}
        className={`absolute inset-0 size-full transition-opacity duration-1000 ${
          mode === 'live' ? 'opacity-100' : 'opacity-0'
        }`}
        role="img"
        aria-label={label}
      />
      {mode !== 'live' && (
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[#05080c]" />
          <div className="absolute top-[18%] left-[8%] size-[58vw] max-w-[760px] rounded-full bg-[radial-gradient(circle,rgba(103,213,232,0.32),transparent_66%)] blur-3xl" />
          <div className="absolute right-[4%] bottom-[6%] size-[52vw] max-w-[700px] rounded-full bg-[radial-gradient(circle,rgba(184,160,232,0.28),transparent_68%)] blur-3xl" />
          <div className="absolute top-[40%] left-[38%] size-[36vw] max-w-[480px] rounded-full bg-[radial-gradient(circle,rgba(154,214,178,0.16),transparent_70%)] blur-3xl" />
        </div>
      )}
    </div>
  )
}
