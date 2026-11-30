import { setMotion, useMotionMode } from '@/lib/motion'

/**
 * The site-wide animation switch. Full motion is the default; this turns the
 * whole motion layer on or off and remembers the choice.
 */
export function MotionSwitch({ compact = false }: { compact?: boolean }) {
  const on = useMotionMode() === 'full'

  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={`Animations ${on ? 'on' : 'off'}`}
      title={on ? 'Turn animations off' : 'Turn animations on'}
      onClick={() => setMotion(on ? 'off' : 'full')}
      className="group inline-flex items-center gap-2 rounded-full border border-line/80 px-2.5 py-1.5 text-[11px] text-muted transition-colors duration-300 hover:border-line hover:text-fg"
    >
      <span
        aria-hidden
        className={`relative h-3.5 w-6 rounded-full transition-colors duration-300 ${
          on ? 'bg-cyan/70' : 'bg-line'
        }`}
      >
        <span
          className={`absolute top-0.5 size-2.5 rounded-full bg-bg transition-transform duration-300 ${
            on ? 'translate-x-3' : 'translate-x-0.5'
          }`}
        />
      </span>
      <span className={compact ? 'sr-only' : undefined}>Animations {on ? 'on' : 'off'}</span>
    </button>
  )
}
