import { useSyncExternalStore } from 'react'

/**
 * Single source for the motion preference. Full motion is the default; the
 * switch in the nav (and the first-visit notice) can turn it off, and the
 * choice is remembered. `?motion=off` (or `reduce`) overrides it for one load,
 * `?motion=full` forces the cinematic path back on.
 */

export type MotionMode = 'full' | 'off'

const STORAGE_KEY = 'kn-motion'
const listeners = new Set<() => void>()

function fromQuery(): MotionMode | null {
  if (typeof window === 'undefined') return null
  const override = new URLSearchParams(window.location.search).get('motion')
  if (override === 'full') return 'full'
  if (override === 'off' || override === 'reduce') return 'off'
  return null
}

function readStored(): MotionMode {
  if (typeof window === 'undefined') return 'full'
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'off' ? 'off' : 'full'
  } catch {
    return 'full'
  }
}

let current: MotionMode = fromQuery() ?? readStored()

function apply(mode: MotionMode) {
  if (typeof document === 'undefined') return
  // Read by the reduced-motion stylesheet at the end of styles.css.
  document.documentElement.dataset.motion = mode
}

apply(current)

function emit() {
  listeners.forEach((listener) => listener())
}

export function getMotion(): MotionMode {
  return current
}

/** `true` when animations are switched off. */
export function prefersReducedMotion() {
  return current === 'off'
}

export function setMotion(mode: MotionMode) {
  if (mode === current) return
  current = mode
  apply(mode)
  try {
    window.localStorage.setItem(STORAGE_KEY, mode)
  } catch {
    /* storage can be unavailable; the choice still applies for this session */
  }
  emit()
  // Scenes and scroll triggers are built at mount, so a reload is the only way
  // to apply a mid-session change cleanly.
  window.location.reload()
}

export function toggleMotion() {
  setMotion(current === 'full' ? 'off' : 'full')
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useMotionMode(): MotionMode {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => 'full' as MotionMode,
  )
}
