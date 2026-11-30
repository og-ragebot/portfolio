import { ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'

import { useMagnetic } from '@/hooks/useMagnetic'

type Variant = 'primary' | 'ghost'

interface Actions {
  onClick?: () => void
  href?: string
  external?: boolean
}

export function Button({
  children,
  variant = 'primary',
  icon = true,
  onClick,
  href,
  external,
  className = '',
  type = 'button',
}: Actions & {
  children: ReactNode
  variant?: Variant
  icon?: boolean
  className?: string
  type?: 'button' | 'submit'
}) {
  const ref = useMagnetic<HTMLSpanElement>(7)

  const styles =
    variant === 'primary'
      ? 'bg-fg text-bg hover:bg-cyan hover:text-[#061015]'
      : 'border border-line text-fg hover:border-cyan/60 hover:text-cyan'

  const content = (
    <>
      <span className="relative z-10 flex items-center gap-2.5">
        {children}
        {icon && <ArrowUpRight size={15} strokeWidth={1.8} aria-hidden />}
      </span>
      <span
        aria-hidden
        className="absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/10 to-transparent transition-transform duration-700 group-hover:translate-x-full"
      />
    </>
  )

  const shared = `group relative inline-flex items-center justify-center overflow-hidden rounded-full px-6 py-3 text-[13.5px] font-medium tracking-[-0.01em] transition-[background-color,color,border-color,transform] duration-300 ${styles} ${className}`

  return (
    <span ref={ref} className="inline-block transition-transform duration-300 will-change-transform">
      {href ? (
        <a
          href={href}
          className={shared}
          {...(external ? { target: '_blank', rel: 'noreferrer noopener' } : {})}
        >
          {content}
        </a>
      ) : (
        <button type={type} onClick={onClick} className={shared}>
          {content}
        </button>
      )}
    </span>
  )
}
