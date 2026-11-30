import type { Shot } from '@/content/milestones'

export const ASSETS = '/images/achievements'

/**
 * Responsive AVIF/WebP image for the achievements media. Dimensions are always
 * written onto the element so the layout never shifts while images load.
 */
export function Picture({
  shot,
  sizes,
  eager = false,
  className = '',
}: {
  shot: Shot
  sizes: string
  eager?: boolean
  className?: string
}) {
  const small = `${ASSETS}/${shot.name}-560`
  const large = `${ASSETS}/${shot.name}-${shot.full.w}`
  const srcSet = (ext: string) => `${small}.${ext} 560w, ${large}.${ext} ${shot.full.w}w`

  return (
    <picture>
      <source type="image/avif" srcSet={srcSet('avif')} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet('webp')} sizes={sizes} />
      <img
        src={`${large}.webp`}
        width={shot.full.w}
        height={shot.full.h}
        alt={shot.alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className={className}
      />
    </picture>
  )
}
