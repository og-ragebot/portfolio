import { useRef } from 'react'

import { useReveal } from '@/hooks/useReveal'
import { useReducedMotion } from '@/hooks/useTheme'
import { About } from '../components/sections/About'
import { Achievements } from '../components/sections/Achievements'
import { Contact } from '../components/sections/Contact'
import { Hero } from '../components/sections/Hero'
import { Journey } from '../components/sections/Journey'
import { LiquidInterlude } from '../components/sections/LiquidInterlude'
import { Projects } from '../components/sections/Projects'
import { TerminalSection } from '../components/sections/TerminalSection'
import { Toolkit } from '../components/sections/Toolkit'

export function Home() {
  const main = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  useReveal(main, !reduced)

  return (
    <main ref={main}>
      <Hero />
      <About />
      <LiquidInterlude />
      <Projects />
      <Toolkit />
      <Achievements />
      <Journey />
      <TerminalSection />
      <Contact />
    </main>
  )
}
