import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

import { makeFabricTexture, segmentTransform, type Vec3 } from './geometry'

const HOODIE = '#0f1216'
const HOODIE_DARK = '#08090c'
const CHAIR = '#0e1217'
const METAL = '#2a333d'

function HoodieMaterial({ color = HOODIE, roughness = 0.93 }: { color?: string; roughness?: number }) {
  const bump = useMemo(() => makeFabricTexture(), [])
  return (
    <meshStandardMaterial
      color={color}
      roughness={roughness}
      metalness={0.04}
      bumpMap={bump}
      bumpScale={0.01}
    />
  )
}

/** Capsule stretched between two points. */
function Bone({ a, b, radius, color = HOODIE_DARK }: { a: Vec3; b: Vec3; radius: number; color?: string }) {
  const { position, quaternion, length } = useMemo(() => segmentTransform(a, b), [a, b])
  return (
    <mesh position={position} quaternion={quaternion} castShadow>
      <capsuleGeometry args={[radius, Math.max(0.001, length - radius * 2), 6, 14]} />
      <meshStandardMaterial color={color} roughness={0.72} metalness={0.14} />
    </mesh>
  )
}

/**
 * One sleeve from shoulder to keyboard. The arm is a single tapered form —
 * cleaner to read from behind than a stack of jointed capsules.
 */
function Arm({ side }: { side: 1 | -1 }) {
  const hand = useRef<THREE.Group>(null)
  const shoulder: Vec3 = [0.2 * side, 1.13, 0.7]
  const wrist: Vec3 = [0.195 * side, 0.795, 0.36]
  const segment = useMemo(() => segmentTransform(shoulder, wrist), [])
  const cuff = useMemo(() => {
    const start = new THREE.Vector3(...shoulder)
    const end = new THREE.Vector3(...wrist)
    return start.lerp(end, 0.84)
  }, [side])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const tap = Math.sin(t * 6.6 + side * 1.6)
    if (!hand.current) return
    hand.current.position.y = wrist[1] + tap * 0.012
    hand.current.rotation.z = tap * 0.05 * side
  })

  return (
    <group>
      <mesh position={segment.position} quaternion={segment.quaternion} castShadow>
        <capsuleGeometry args={[0.056, Math.max(0.001, segment.length - 0.112), 8, 18]} />
        <HoodieMaterial roughness={0.9} />
      </mesh>

      {/* Cuff */}
      <mesh position={cuff} quaternion={segment.quaternion}>
        <cylinderGeometry args={[0.058, 0.058, 0.03, 16]} />
        <meshStandardMaterial color={HOODIE_DARK} roughness={0.88} />
      </mesh>

      <group ref={hand} position={wrist} rotation={[0.32, 0.08 * side, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.072, 0.03, 0.088]} />
          <meshStandardMaterial color="#101318" roughness={0.9} />
        </mesh>
        <mesh position={[-0.024 * side, 0.002, 0.05]} rotation={[0, 0.12 * side, 0]} castShadow>
          <boxGeometry args={[0.026, 0.022, 0.05]} />
          <meshStandardMaterial color="#0d1014" roughness={0.9} />
        </mesh>
      </group>
    </group>
  )
}

/**
 * The anonymous coder: hood up, seated facing the monitor at -Z, with the
 * camera permanently behind at +Z. No face geometry exists at all.
 */
export function Character() {
  const torso = useRef<THREE.Group>(null)
  const head = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (torso.current) {
      torso.current.scale.y = 1 + Math.sin(t * 1.5) * 0.007
      torso.current.rotation.z = Math.sin(t * 0.7) * 0.007
    }
    if (head.current) {
      head.current.rotation.y = Math.sin(t * 0.9) * 0.045 + Math.sin(t * 2.2) * 0.01
      head.current.rotation.x = 0.05 + Math.sin(t * 1.2) * 0.015
    }
  })

  return (
    <group>
      {/* Chair — low back, so the hoodie stays the focus */}
      <group position={[0, 0, 0.82]}>
        <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.5, 0.075, 0.48]} />
          <meshStandardMaterial color={CHAIR} roughness={0.9} metalness={0.06} />
        </mesh>
        <mesh position={[0, 0.72, 0.24]} rotation={[-0.16, 0, 0]} castShadow>
          <boxGeometry args={[0.45, 0.44, 0.075]} />
          <meshStandardMaterial color={CHAIR} roughness={0.9} metalness={0.06} />
        </mesh>
        <mesh position={[0, 0.95, 0.27]} rotation={[-0.16, 0, 0]} castShadow>
          <boxGeometry args={[0.4, 0.055, 0.06]} />
          <meshStandardMaterial color="#12171d" roughness={0.85} metalness={0.08} />
        </mesh>

        <Bone a={[0, 0.18, 0]} b={[0, 0.44, 0]} radius={0.03} color={METAL} />
        <mesh position={[0, 0.19, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.085, 0.05, 16]} />
          <meshStandardMaterial color={METAL} roughness={0.45} metalness={0.6} />
        </mesh>
        {[0, 1, 2, 3, 4].map((index) => {
          const angle = (index / 5) * Math.PI * 2
          return (
            <Bone
              key={index}
              a={[0, 0.16, 0]}
              b={[Math.cos(angle) * 0.22, 0.05, Math.sin(angle) * 0.22]}
              radius={0.021}
              color={METAL}
            />
          )
        })}
      </group>

      {/* Legs under the desk */}
      <Bone a={[-0.09, 0.57, 0.84]} b={[-0.12, 0.52, 0.44]} radius={0.07} color="#0d1014" />
      <Bone a={[0.09, 0.57, 0.84]} b={[0.12, 0.52, 0.44]} radius={0.07} color="#0d1014" />
      <Bone a={[-0.12, 0.52, 0.44]} b={[-0.135, 0.12, 0.34]} radius={0.055} color="#0d1014" />
      <Bone a={[0.12, 0.52, 0.44]} b={[0.135, 0.12, 0.34]} radius={0.055} color="#0d1014" />

      {/* Hips */}
      <mesh position={[0, 0.58, 0.76]} scale={[1.04, 0.8, 0.9]} castShadow>
        <sphereGeometry args={[0.155, 26, 18]} />
        <meshStandardMaterial color={HOODIE_DARK} roughness={0.94} />
      </mesh>

      {/* Torso — a rounded capsule reads as a hoodie rather than a ball */}
      <group ref={torso} position={[0, 0.97, 0.72]}>
        <mesh scale={[1.12, 1.0, 0.72]} castShadow receiveShadow>
          <capsuleGeometry args={[0.205, 0.33, 12, 28]} />
          <HoodieMaterial color={HOODIE} />
        </mesh>

        {/* Hood bunched behind the neck */}
        <mesh position={[0, 0.26, 0.1]} scale={[0.95, 0.6, 0.68]} castShadow>
          <sphereGeometry args={[0.16, 26, 20]} />
          <HoodieMaterial color={HOODIE_DARK} roughness={0.96} />
        </mesh>

        {/* Hood collar */}
        <mesh position={[0, 0.3, 0]} rotation={[Math.PI / 2 - 0.12, 0, 0]}>
          <torusGeometry args={[0.11, 0.034, 10, 26]} />
          <HoodieMaterial color={HOODIE_DARK} roughness={0.96} />
        </mesh>

        {/* Drawstrings */}
        <mesh position={[-0.04, 0.16, -0.13]} rotation={[0.18, 0, 0.05]}>
          <cylinderGeometry args={[0.005, 0.005, 0.15, 6]} />
          <meshStandardMaterial color="#3a3f46" roughness={0.9} />
        </mesh>
        <mesh position={[0.05, 0.17, -0.13]} rotation={[0.18, 0, -0.05]}>
          <cylinderGeometry args={[0.005, 0.005, 0.13, 6]} />
          <meshStandardMaterial color="#3a3f46" roughness={0.9} />
        </mesh>

        {/* Sleeve joins */}
        <mesh position={[-0.2, 0.16, -0.02]} castShadow>
          <sphereGeometry args={[0.082, 22, 16]} />
          <HoodieMaterial color={HOODIE} />
        </mesh>
        <mesh position={[0.2, 0.16, -0.02]} castShadow>
          <sphereGeometry args={[0.082, 22, 16]} />
          <HoodieMaterial color={HOODIE} />
        </mesh>
      </group>

      {/* Head — entirely hooded, facing away */}
      <group ref={head} position={[0, 1.31, 0.74]}>
        <mesh position={[0, 0.09, 0]} scale={[0.92, 1.04, 0.96]} castShadow>
          <sphereGeometry args={[0.11, 28, 22]} />
          <HoodieMaterial color={HOODIE} roughness={0.95} />
        </mesh>
        <mesh position={[0, 0.075, -0.02]} scale={[0.98, 1.02, 0.96]}>
          <sphereGeometry args={[0.103, 24, 18]} />
          <meshStandardMaterial color="#07080a" roughness={1} />
        </mesh>
      </group>

      <Arm side={1} />
      <Arm side={-1} />
    </group>
  )
}
