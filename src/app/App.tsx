import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router'

import { useReducedMotion } from '@/hooks/useTheme'
import { useSmoothScroll } from '@/hooks/useSmoothScroll'
import { ScrollTrigger } from '@/lib/gsap'
import { Footer } from './components/Footer'
import { Nav } from './components/Nav'
import { Preloader } from './components/Preloader'
import { CustomCursor } from './components/ui/CustomCursor'
import { MotionNotice } from './components/ui/MotionNotice'
import { Home } from './pages/Home'
import { ProjectPage } from './pages/Project'

// The achievements page is plain DOM + CSS, so it is split out of the homepage
// bundle and only parsed when the route is actually visited.
const AchievementsPage = lazy(() =>
  import('./pages/Achievements').then((module) => ({ default: module.AchievementsPage })),
)

function RouteEffects() {
  const { pathname } = useLocation()
  const reduced = useReducedMotion()
  const onHome = pathname === '/'

  // The homepage (and project pages) run Lenis. The achievements page is
  // deliberately native-scrolling: no scroll hijacking, no ScrollTrigger work.
  useSmoothScroll(!reduced && onHome)

  useEffect(() => {
    window.scrollTo(0, 0)
    if (!onHome) return
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 450)
    return () => window.clearTimeout(id)
  }, [onHome, pathname])

  return null
}

export function App() {
  return (
    <BrowserRouter>
      <RouteEffects />
      <Preloader />
      <CustomCursor />
      <Nav />
      <MotionNotice />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route
          path="/achievements"
          element={
            <Suspense fallback={<div className="min-h-svh" />}>
              <AchievementsPage />
            </Suspense>
          }
        />
        <Route path="/projects/:slug" element={<ProjectPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer />
    </BrowserRouter>
  )
}
