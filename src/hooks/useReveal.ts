import type { RefObject } from 'react'

import { gsap, useGSAP } from '@/lib/gsap'

/**
 * Animates every [data-reveal] element inside the scope once it enters view.
 * Elements keep their natural visibility if motion is reduced.
 */
export function useReveal(scope: RefObject<HTMLElement | null>, enabled = true) {
  useGSAP(
    () => {
      if (!enabled || !scope.current) return
      document.documentElement.classList.add('js-reveal')

      const items = gsap.utils.toArray<HTMLElement>('[data-reveal]', scope.current)
      items.forEach((item) => {
        gsap.fromTo(
          item,
          { opacity: 0, y: 26 },
          {
            opacity: 1,
            y: 0,
            duration: 0.95,
            ease: 'power3.out',
            delay: Number(item.dataset.delay ?? 0),
            scrollTrigger: { trigger: item, start: 'top 90%', once: true },
          },
        )
      })
    },
    { scope, dependencies: [enabled] },
  )
}
