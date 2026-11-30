import { useEffect, useRef } from 'react'

/** Pulls an element gently toward the pointer while it is hovered. */
export function useMagnetic<T extends HTMLElement>(strength = 10) {
  const ref = useRef<T>(null)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (!window.matchMedia('(pointer: fine)').matches) return

    let frame = 0

    const onMove = (event: PointerEvent) => {
      const rect = element.getBoundingClientRect()
      const x = event.clientX - rect.left - rect.width / 2
      const y = event.clientY - rect.top - rect.height / 2
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        element.style.transform = `translate3d(${(x / rect.width) * strength * 2}px, ${(y / rect.height) * strength}px, 0)`
      })
    }

    const onLeave = () => {
      cancelAnimationFrame(frame)
      element.style.transform = 'translate3d(0,0,0)'
    }

    element.addEventListener('pointermove', onMove)
    element.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(frame)
      element.removeEventListener('pointermove', onMove)
      element.removeEventListener('pointerleave', onLeave)
    }
  }, [strength])

  return ref
}
