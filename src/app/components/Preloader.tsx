import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'

import { prefersReducedMotion } from '@/lib/motion'

export function Preloader() {
  const [done, setDone] = useState(true)
  const [count, setCount] = useState(0)
  const { pathname } = useLocation()

  useEffect(() => {
    const reduced = prefersReducedMotion()
    const seen = sessionStorage.getItem('kn-intro') === '1'
    // The achievements page is a fast, static-feeling page: no intro curtain.
    if (reduced || seen || pathname === '/achievements') {
      setDone(true)
      return
    }

    setDone(false)
    sessionStorage.setItem('kn-intro', '1')
    const started = performance.now()
    let frame = 0

    const tick = (now: number) => {
      const progress = Math.min(1, (now - started) / 1150)
      setCount(Math.round(progress * 100))
      if (progress < 1) frame = requestAnimationFrame(tick)
      else window.setTimeout(() => setDone(true), 260)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [pathname])

  return (
    <div
      aria-hidden
      className={`fixed inset-0 z-[200] flex flex-col justify-between bg-[#070b10] px-6 py-8 transition-opacity duration-700 sm:px-10 ${
        done ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.22em] text-[#55616f] uppercase">
        <span>Krishna Naithani</span>
        <span>Portfolio / 2026</span>
      </div>
      <div className="flex items-end justify-between">
        <span className="display text-[clamp(4rem,18vw,12rem)] text-[#e6edf3]">KN</span>
        <span className="font-mono text-sm text-[#67d5e8] tabular-nums">
          {String(count).padStart(3, '0')}
        </span>
      </div>
      <div className="h-px w-full overflow-hidden bg-[#1c2530]">
        <div
          className="h-full bg-[#67d5e8] transition-[width] duration-100 ease-out"
          style={{ width: `${count}%` }}
        />
      </div>
    </div>
  )
}
