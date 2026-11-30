import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'

import { useMotionMode } from '@/lib/motion'

export type Theme = 'dark' | 'light'

const STORAGE_KEY = 'kn-theme'
const listeners = new Set<() => void>()

function readStored(): Theme {
  if (typeof window === 'undefined') return 'dark'
  const stored = window.localStorage.getItem(STORAGE_KEY)
  return stored === 'light' ? 'light' : 'dark'
}

let current: Theme = readStored()

function apply(theme: Theme) {
  if (typeof document === 'undefined') return
  document.documentElement.dataset.theme = theme
}

function emit() {
  listeners.forEach((listener) => listener())
}

export function setTheme(theme: Theme) {
  current = theme
  apply(theme)
  try {
    window.localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    /* storage can be unavailable; the theme still applies for this session */
  }
  emit()
}

export function toggleTheme() {
  setTheme(current === 'dark' ? 'light' : 'dark')
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useTheme() {
  const theme = useSyncExternalStore(
    subscribe,
    () => current,
    () => 'dark' as Theme,
  )

  useEffect(() => {
    apply(theme)
  }, [theme])

  return {
    theme,
    isDark: theme === 'dark',
    setTheme,
    toggle: useCallback(() => toggleTheme(), []),
  }
}

export function useReducedMotion() {
  return useMotionMode() === 'off'
}

/** True on pointer-driven screens wide enough for the full 3D treatment. */
export function useRichScene() {
  const [rich, setRich] = useState(false)

  useEffect(() => {
    const query = window.matchMedia('(min-width: 900px) and (pointer: fine)')
    const update = () => setRich(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  return rich
}
