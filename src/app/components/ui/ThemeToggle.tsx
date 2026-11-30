import { Moon, Sun } from 'lucide-react'

import { useTheme } from '@/hooks/useTheme'

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { isDark, toggle } = useTheme()

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? 'Switch to light studio theme' : 'Switch to midnight theme'}
      aria-pressed={!isDark}
      className={`group relative inline-flex items-center gap-2 rounded-full border border-line/80 bg-surface/40 text-muted transition-colors duration-300 hover:border-cyan/50 hover:text-cyan ${
        compact ? 'size-9 justify-center' : 'h-9 px-3'
      }`}
    >
      <span className="relative flex size-4 items-center justify-center">
        <Sun
          size={15}
          strokeWidth={1.7}
          className={`absolute transition-all duration-500 ${isDark ? 'scale-50 rotate-90 opacity-0' : 'scale-100 rotate-0 opacity-100'}`}
          aria-hidden
        />
        <Moon
          size={14}
          strokeWidth={1.7}
          className={`absolute transition-all duration-500 ${isDark ? 'scale-100 rotate-0 opacity-100' : 'scale-50 -rotate-90 opacity-0'}`}
          aria-hidden
        />
      </span>
      {!compact && (
        <span className="font-mono text-[10px] tracking-[0.16em] uppercase">
          {isDark ? 'Dark' : 'Light'}
        </span>
      )}
    </button>
  )
}
