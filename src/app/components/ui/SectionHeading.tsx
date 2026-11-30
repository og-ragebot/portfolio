import type { ReactNode } from 'react'

export function SectionHeading({
  index,
  eyebrow,
  title,
  lede,
  className = '',
}: {
  index: string
  eyebrow: string
  title: ReactNode
  lede?: ReactNode
  className?: string
}) {
  return (
    <header className={`max-w-3xl ${className}`}>
      <div className="mb-7 flex items-center gap-4" data-reveal>
        <span className="font-mono text-[11px] text-cyan">{index}</span>
        <span className="h-px w-10 bg-line" />
        <span className="eyebrow">{eyebrow}</span>
      </div>
      <h2 className="display text-[clamp(2.6rem,6.4vw,5.2rem)] text-fg text-balance" data-reveal>
        {title}
      </h2>
      {lede && (
        <p className="copy mt-7 max-w-xl text-[1.05rem]" data-reveal data-delay="0.08">
          {lede}
        </p>
      )}
    </header>
  )
}
