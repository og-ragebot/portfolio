import { useEffect, useRef, useState } from 'react'

import { prefersReducedMotion } from '@/lib/motion'

/**
 * A small dot with a trailing ring. Only mounted for fine pointers, and it
 * never captures pointer events, so clicking and selecting text are unaffected.
 */
export function CustomCursor() {
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(false)
  const [label, setLabel] = useState('')

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches
    const reduced = prefersReducedMotion()
    if (!fine || reduced) return

    setActive(true)
    document.documentElement.classList.add('custom-cursor')

    const position = { x: window.innerWidth / 2, y: window.innerHeight / 2 }
    const ringPosition = { ...position }
    let frame = 0

    const onMove = (event: PointerEvent) => {
      position.x = event.clientX
      position.y = event.clientY
      const target = event.target as HTMLElement | null
      const interactive = target?.closest('a, button, input, textarea, label, [data-cursor]')
      const hint = interactive?.getAttribute('data-cursor')
      setLabel(hint ?? '')
      ring.current?.classList.toggle('is-active', Boolean(interactive))
    }

    const onDown = () => ring.current?.classList.add('is-pressed')
    const onUp = () => ring.current?.classList.remove('is-pressed')

    const loop = () => {
      ringPosition.x += (position.x - ringPosition.x) * 0.16
      ringPosition.y += (position.y - ringPosition.y) * 0.16
      if (dot.current) dot.current.style.transform = `translate3d(${position.x}px, ${position.y}px, 0) translate(-50%, -50%)`
      if (ring.current) ring.current.style.transform = `translate3d(${ringPosition.x}px, ${ringPosition.y}px, 0) translate(-50%, -50%)`
      frame = requestAnimationFrame(loop)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    frame = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      document.documentElement.classList.remove('custom-cursor')
    }
  }, [])

  if (!active) return null

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[120] hidden lg:block">
      <div ref={dot} className="absolute size-1.5 rounded-full bg-cyan" />
      <div
        ref={ring}
        className="absolute flex size-8 items-center justify-center rounded-full border border-cyan/50 transition-[width,height,background-color,border-color] duration-300 [&.is-active]:size-12 [&.is-active]:border-cyan/80 [&.is-active]:bg-cyan/10 [&.is-pressed]:size-9"
      >
        {label && (
          <span className="font-mono text-[8px] tracking-[0.12em] text-cyan uppercase">{label}</span>
        )}
      </div>
    </div>
  )
}
