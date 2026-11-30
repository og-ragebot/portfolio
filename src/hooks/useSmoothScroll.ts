import { useEffect } from 'react'
import Lenis from 'lenis'

import { gsap, ScrollTrigger } from '@/lib/gsap'
import { setLenis } from '@/lib/scroll'

/**
 * One animation loop for both Lenis and ScrollTrigger, with full cleanup.
 * The ticker feeds Lenis raw milliseconds, and Lenis' scroll event is the only
 * thing allowed to advance ScrollTrigger — so scrub timelines, sticky pins and
 * the 3D camera all read the same, already-smoothed scroll position.
 *
 * Disabled entirely when the visitor asks for reduced motion.
 */
export function useSmoothScroll(enabled: boolean) {
  useEffect(() => {
    if (!enabled) {
      setLenis(null)
      return
    }

    ScrollTrigger.config({ ignoreMobileResize: true })

    const lenis = new Lenis({
      autoRaf: false,
      lerp: 0.082,
      wheelMultiplier: 1,
      touchMultiplier: 1.35,
      smoothWheel: true,
      syncTouch: false,
      anchors: false,
    })

    setLenis(lenis)

    const onScroll = () => ScrollTrigger.update()
    lenis.on('scroll', onScroll)

    // Lenis expects milliseconds; the GSAP ticker reports seconds.
    const raf = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)

    // Fonts and the 3D scene settle after first paint; refresh once they do.
    const refresh = () => ScrollTrigger.refresh()
    const refreshTimer = window.setTimeout(refresh, 320)
    const observer = new ResizeObserver(refresh)
    observer.observe(document.body)

    window.addEventListener('load', refresh)

    return () => {
      window.clearTimeout(refreshTimer)
      window.removeEventListener('load', refresh)
      observer.disconnect()
      lenis.off('scroll', onScroll)
      gsap.ticker.remove(raf)
      gsap.ticker.lagSmoothing(500, 33)
      setLenis(null)
      lenis.destroy()
    }
  }, [enabled])
}
