import { useCallback, useEffect, useState } from 'react'
import { useLocation } from 'react-router'

import { setMotion } from '@/lib/motion'
import { MotionSwitch } from './MotionSwitch'

const SEEN_KEY = 'kn-motion-notice'

/**
 * First-visit notice on the homepage: the site is animation-heavy, so offer a
 * one-click way to turn the motion layer off. Shown once per browser.
 */
export function MotionNotice() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)

  const dismiss = useCallback(() => {
    setOpen(false)
    try {
      window.localStorage.setItem(SEEN_KEY, '1')
    } catch {
      /* nothing to do */
    }
  }, [])

  useEffect(() => {
    if (pathname !== '/') return

    let seen = false
    try {
      seen = window.localStorage.getItem(SEEN_KEY) === '1'
    } catch {
      /* storage unavailable: still show it, dismissal just will not persist */
    }
    if (seen) return

    const id = window.setTimeout(() => setOpen(true), 1100)
    return () => window.clearTimeout(id)
  }, [pathname])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismiss()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, dismiss])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[120] flex items-end justify-center p-4 sm:items-center">
      <button
        type="button"
        aria-label="Dismiss animation notice"
        onClick={dismiss}
        className="absolute inset-0 cursor-default bg-bg/80 backdrop-blur-sm"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="motion-notice-title"
        className="relative w-full max-w-md rounded-2xl border border-line bg-surface/95 p-5 shadow-[0_40px_120px_-50px_rgba(0,0,0,0.95)] sm:p-6"
      >
        <p className="eyebrow">Motion settings</p>
        <h2 id="motion-notice-title" className="display mt-2 text-[1.45rem] leading-tight text-fg">
          This site runs on animation.
        </h2>
        <p className="mt-2 text-[13px] leading-relaxed text-muted">
          The 3D workstation, scroll reveals and transitions are all GPU work. If the page feels
          laggy, or you are on a low-power device, turn animations off — every word and image stays
          exactly where it is.
        </p>

        <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-line/70 bg-bg/60 px-3 py-2.5">
          <span className="text-[12px] text-fg">Animations</span>
          <MotionSwitch />
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={dismiss}
            className="text-[12px] text-muted transition-colors duration-300 hover:text-fg"
          >
            Keep them on
          </button>
          <button
            type="button"
            onClick={() => {
              dismiss()
              setMotion('off')
            }}
            className="rounded-full bg-fg px-4 py-2 text-[12px] font-medium text-bg transition-colors duration-300 hover:bg-cyan hover:text-[#061015]"
          >
            Turn animations off
          </button>
        </div>
      </div>
    </div>
  )
}
