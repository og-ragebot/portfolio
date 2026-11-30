import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'

import { prefersReducedMotion } from '@/lib/motion'
import { sceneState, type SceneMode } from '@/lib/sceneState'
import { Effects } from './Effects'
import { Workstation, type Quality } from './Workstation'

class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch() {
    // WebGL can fail on constrained devices; the DOM fallback takes over.
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function hasWebGL() {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      window.WebGLRenderingContext && (canvas.getContext('webgl2') ?? canvas.getContext('webgl')),
    )
  } catch {
    return false
  }
}

/** Shown whenever WebGL is unavailable — the page stays fully usable. */
export function SceneFallback({ compact = false }: { compact?: boolean }) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#070b10]">
      <div className="grid-lines absolute inset-0 opacity-40" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_60%_35%,rgba(103,213,232,0.18),transparent_65%)]" />
      <div className="absolute inset-0 flex items-center justify-center px-6">
        <div className="w-full max-w-md translate-y-6 rounded-xl border border-white/10 bg-[#0d1218]/90 p-4 font-mono text-[11px] leading-relaxed text-[#929eaa] shadow-2xl">
          <div className="mb-3 flex gap-1.5">
            <span className="size-2 rounded-full bg-[#e07a86]" />
            <span className="size-2 rounded-full bg-[#e4b86a]" />
            <span className="size-2 rounded-full bg-[#9ad6b2]" />
            <span className="ml-2 text-[#55616f]">rajmahal/app/concierge.py</span>
          </div>
          <pre className="whitespace-pre-wrap">
            <span className="text-[#b8a0e8]">class</span> <span className="text-[#67d5e8]">Concierge</span>:
            {'\n  '}
            <span className="text-[#55616f]">"""Prices a stay and holds the suite."""</span>
            {'\n\n  '}
            <span className="text-[#b8a0e8]">def</span> <span className="text-[#67d5e8]">quote</span>(self, suite, nights:{' '}
            <span className="text-[#b8a0e8]">int</span>):
            {'\n    '}rate = suite.nightly * SEASON[season]
            {'\n    '}
            <span className="text-[#b8a0e8]">return</span> rate * nights
            {'\n'}
            <span className="inline-block h-3 w-1.5 translate-y-0.5 animate-blink bg-[#67d5e8]" />
          </pre>
        </div>
      </div>
      {!compact && (
        <p className="absolute bottom-6 left-1/2 -translate-x-1/2 font-mono text-[10px] tracking-[0.18em] text-white/40 uppercase">
          WebGL unavailable · static scene
        </p>
      )}
    </div>
  )
}

interface WorkstationCanvasProps {
  mode?: SceneMode
  quality?: Quality
  className?: string
  label?: string
}

export function WorkstationCanvas({
  mode = 'hero',
  quality = 'full',
  className,
  label = 'A developer in a black hoodie typing at a 3D workstation',
}: WorkstationCanvasProps) {
  const [webgl, setWebgl] = useState<boolean | null>(null)
  const [inView, setInView] = useState(false)
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setWebgl(hasWebGL())
    sceneState.reducedMotion = prefersReducedMotion()
  }, [])

  useEffect(() => {
    const element = host.current
    if (!element) return
    const observer = new IntersectionObserver(
      (entries) => setInView(entries.some((entry) => entry.isIntersecting)),
      { rootMargin: '160px 0px' },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const onPointer = (event: PointerEvent) => {
      sceneState.pointerX = (event.clientX / window.innerWidth) * 2 - 1
      sceneState.pointerY = (event.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onPointer, { passive: true })
    return () => window.removeEventListener('pointermove', onPointer)
  }, [])

  return (
    <div ref={host} className={className} role="img" aria-label={label}>
      {webgl === false ? (
        <SceneFallback compact={mode === 'contact'} />
      ) : webgl ? (
        <SceneBoundary fallback={<SceneFallback compact={mode === 'contact'} />}>
          <Canvas
            shadows={quality === 'full' ? { type: THREE.PCFShadowMap } : false}
            frameloop={inView ? 'always' : 'demand'}
            dpr={quality === 'full' ? [1.25, 2] : [1, 1.5]}
            gl={{ antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false }}
            camera={{ fov: 33, position: [2.24, 1.82, 3.66], near: 0.1, far: 45 }}
            onCreated={({ gl }) => {
              gl.toneMapping = THREE.ACESFilmicToneMapping
              gl.toneMappingExposure = 1.04
            }}
          >
            <Suspense fallback={null}>
              <Workstation mode={mode} quality={quality} />
            </Suspense>
            <Effects quality={quality} />
          </Canvas>
        </SceneBoundary>
      ) : null}
    </div>
  )
}
