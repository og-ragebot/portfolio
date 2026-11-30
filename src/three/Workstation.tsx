import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { Environment, Lightformer, MeshReflectorMaterial, RoundedBox } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

import { sceneState, type SceneMode } from '@/lib/sceneState'
import { Character } from './Character'
import { makeFabricTexture, makeGlowTexture, segmentTransform, type Vec3 } from './geometry'
import { createScreenTexture, type ScreenMode } from './screenTexture'

export type Quality = 'full' | 'lite'

const WOOD = '#241c19'
const METAL_DARK = '#1b232c'

/* ---------------------------------------------------------------- screens */

function Screen({ mode, width, height }: { mode: ScreenMode; width: number; height: number }) {
  const screen = useMemo(() => createScreenTexture(mode), [mode])

  useEffect(() => () => screen.dispose(), [screen])
  useFrame(({ clock }) => screen.update(clock.elapsedTime * 1000))

  return (
    <mesh position={[0, 0, 0.018]}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={screen.texture} toneMapped={false} />
    </mesh>
  )
}

function Monitor({ mode }: { mode: SceneMode }) {
  const glow = useMemo(() => makeGlowTexture('rgba(120, 214, 235, 0.4)'), [])
  useEffect(() => () => glow.dispose(), [glow])

  return (
    <group position={[0, 1.19, -0.29]}>
      <RoundedBox args={[1.52, 0.645, 0.032]} radius={0.014} smoothness={4} castShadow>
        <meshStandardMaterial color="#080b0f" roughness={0.42} metalness={0.5} />
      </RoundedBox>
      <Screen mode={mode === 'contact' ? 'contact' : 'hero'} width={1.462} height={0.575} />

      {/* Soft halo around the panel */}
      <mesh position={[0, 0, -0.045]} scale={[2.5, 1.9, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          map={glow}
          transparent
          opacity={0.5}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Bezel lip */}
      <mesh position={[0, -0.335, 0.005]}>
        <boxGeometry args={[1.3, 0.018, 0.05]} />
        <meshStandardMaterial color="#0c1116" roughness={0.4} metalness={0.6} />
      </mesh>

      {/* Stand */}
      <mesh position={[0, -0.42, -0.01]} castShadow>
        <cylinderGeometry args={[0.032, 0.042, 0.2, 16]} />
        <meshStandardMaterial color="#1a222b" roughness={0.35} metalness={0.75} />
      </mesh>
      <RoundedBox args={[0.4, 0.018, 0.22]} radius={0.008} smoothness={3} position={[0, -0.522, 0.01]} castShadow>
        <meshStandardMaterial color="#151d25" roughness={0.35} metalness={0.7} />
      </RoundedBox>
    </group>
  )
}

function SecondaryMonitor() {
  return (
    <group position={[1.06, 1.2, -0.06]} rotation={[0, -0.42, 0]}>
      <RoundedBox args={[0.46, 0.66, 0.026]} radius={0.012} smoothness={4} castShadow>
        <meshStandardMaterial color="#080b0f" roughness={0.45} metalness={0.5} />
      </RoundedBox>
      <Screen mode="code" width={0.418} height={0.6} />
      <mesh position={[0, -0.42, 0]} castShadow>
        <cylinderGeometry args={[0.022, 0.028, 0.2, 14]} />
        <meshStandardMaterial color="#1a222b" roughness={0.35} metalness={0.75} />
      </mesh>
      <mesh position={[0, -0.52, 0.06]} castShadow>
        <boxGeometry args={[0.26, 0.016, 0.16]} />
        <meshStandardMaterial color="#151d25" roughness={0.4} metalness={0.7} />
      </mesh>
    </group>
  )
}

/* --------------------------------------------------------------- keyboard */

function Keyboard() {
  const keys = useRef<THREE.InstancedMesh>(null)

  useLayoutEffect(() => {
    const mesh = keys.current
    if (!mesh) return
    const rows = 4
    const columns = 15
    const spacing = 0.044
    const dummy = new THREE.Object3D()
    const colour = new THREE.Color()
    let index = 0

    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const offset = row === 0 ? 0 : 0.008
        dummy.position.set((column - (columns - 1) / 2) * spacing + offset, 0.013, -0.075 + row * 0.041)
        dummy.updateMatrix()
        mesh.setMatrixAt(index, dummy.matrix)
        colour.setHSL(0.53 + (column / columns) * 0.17, 0.5, 0.24 + Math.sin(column * 0.7 + row) * 0.03)
        mesh.setColorAt(index, colour)
        index += 1
      }
    }
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }, [])

  return (
    <group position={[0, 0.778, 0.36]}>
      <RoundedBox args={[0.76, 0.024, 0.25]} radius={0.01} smoothness={3} castShadow receiveShadow>
        <meshStandardMaterial color="#0d1218" roughness={0.55} metalness={0.35} />
      </RoundedBox>
      <instancedMesh ref={keys} args={[undefined, undefined, 60]} position={[0, 0, 0]} castShadow>
        <boxGeometry args={[0.035, 0.012, 0.035]} />
        <meshStandardMaterial roughness={0.5} metalness={0.2} emissive="#4bb4c9" emissiveIntensity={0.22} />
      </instancedMesh>
    </group>
  )
}

/* ------------------------------------------------------------------ props */

function Mug() {
  return (
    <group position={[-0.58, 0.79, 0.29]}>
      <mesh position={[0, 0.048, 0]} castShadow>
        <cylinderGeometry args={[0.047, 0.042, 0.096, 20, 1, true]} />
        <meshStandardMaterial color="#c9cfd6" roughness={0.55} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.006, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.042, 0.042, 0.006, 20]} />
        <meshStandardMaterial color="#aeb5bd" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.09, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.036, 0.045, 20]} />
        <meshStandardMaterial color="#221a15" roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0.056, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.026, 0.007, 8, 18, Math.PI * 1.2]} />
        <meshStandardMaterial color="#c9cfd6" roughness={0.55} />
      </mesh>
    </group>
  )
}

function Headphones() {
  return (
    <group position={[-1.09, 0.778, 0.16]}>
      <mesh position={[0, 0.008, 0]}>
        <cylinderGeometry args={[0.07, 0.075, 0.014, 20]} />
        <meshStandardMaterial color={METAL_DARK} roughness={0.4} metalness={0.7} />
      </mesh>
      <mesh position={[0, 0.11, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.2, 12]} />
        <meshStandardMaterial color={METAL_DARK} roughness={0.35} metalness={0.75} />
      </mesh>
      <group position={[0, 0.24, 0]} rotation={[0, 0, 0.1]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <torusGeometry args={[0.085, 0.014, 8, 22, Math.PI]} />
          <meshStandardMaterial color="#0f141a" roughness={0.65} metalness={0.2} />
        </mesh>
        <mesh position={[-0.085, -0.02, 0]} rotation={[0, 0, 0.1]} castShadow>
          <cylinderGeometry args={[0.038, 0.038, 0.03, 18]} />
          <meshStandardMaterial color="#0d1116" roughness={0.7} />
        </mesh>
        <mesh position={[0.085, -0.02, 0]} rotation={[0, 0, -0.1]} castShadow>
          <cylinderGeometry args={[0.038, 0.038, 0.03, 18]} />
          <meshStandardMaterial color="#0d1116" roughness={0.7} />
        </mesh>
      </group>
    </group>
  )
}

function DeskLamp() {
  const armA: Vec3 = [0, 0.12, 0]
  const armB: Vec3 = [0.05, 0.4, 0.12]
  const armC: Vec3 = [-0.14, 0.5, 0.34]
  const a = useMemo(() => segmentTransform(armA, armB), [])
  const b = useMemo(() => segmentTransform(armB, armC), [])

  return (
    <group position={[-1.02, 0.778, -0.2]}>
      <mesh>
        <cylinderGeometry args={[0.075, 0.085, 0.018, 22]} />
        <meshStandardMaterial color={METAL_DARK} roughness={0.4} metalness={0.7} />
      </mesh>
      <mesh position={a.position} quaternion={a.quaternion} castShadow>
        <cylinderGeometry args={[0.011, 0.011, a.length, 10]} />
        <meshStandardMaterial color="#2c3742" roughness={0.35} metalness={0.8} />
      </mesh>
      <mesh position={b.position} quaternion={b.quaternion} castShadow>
        <cylinderGeometry args={[0.01, 0.01, b.length, 10]} />
        <meshStandardMaterial color="#2c3742" roughness={0.35} metalness={0.8} />
      </mesh>
      <group position={[-0.2, 0.52, 0.38]} rotation={[0.55, 0, 0.35]}>
        <mesh castShadow>
          <coneGeometry args={[0.085, 0.11, 20, 1, true]} />
          <meshStandardMaterial color="#161d24" roughness={0.45} metalness={0.55} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, -0.05, 0]}>
          <circleGeometry args={[0.075, 20]} />
          <meshStandardMaterial color="#ffe6bb" emissive="#e4b86a" emissiveIntensity={1.3} />
        </mesh>
        <pointLight position={[0, -0.12, 0]} intensity={2.2} distance={2.2} color="#f0c98a" decay={2} />
      </group>
    </group>
  )
}

function DeskClutter() {
  return (
    <group>
      {/* Mousepad */}
      <RoundedBox args={[0.5, 0.005, 0.3]} radius={0.02} smoothness={3} position={[0.56, 0.769, 0.31]} rotation={[0, 0.08, 0]}>
        <meshStandardMaterial color="#10161d" roughness={0.95} />
      </RoundedBox>
      {/* Mouse */}
      <mesh position={[0.6, 0.79, 0.3]} scale={[1, 0.55, 1.3]} rotation={[0, 0.2, 0]} castShadow>
        <sphereGeometry args={[0.045, 22, 16]} />
        <meshStandardMaterial color="#0e1319" roughness={0.4} metalness={0.3} />
      </mesh>
      <mesh position={[0.6, 0.812, 0.3]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.004, 0.03]} />
        <meshBasicMaterial color="#67d5e8" toneMapped={false} />
      </mesh>
      {/* Books */}
      <group position={[-0.72, 0.765, -0.26]} rotation={[0, 0.22, 0]}>
        <mesh position={[0, 0.018, 0]} castShadow>
          <boxGeometry args={[0.26, 0.035, 0.18]} />
          <meshStandardMaterial color="#2c2119" roughness={0.85} />
        </mesh>
        <mesh position={[0.01, 0.05, 0]} castShadow>
          <boxGeometry args={[0.24, 0.03, 0.17]} />
          <meshStandardMaterial color="#3b2f26" roughness={0.85} />
        </mesh>
        <mesh position={[-0.01, 0.078, 0]} castShadow>
          <boxGeometry args={[0.2, 0.024, 0.15]} />
          <meshStandardMaterial color="#7a1f2b" roughness={0.8} />
        </mesh>
      </group>
      {/* Speaker */}
      <RoundedBox args={[0.13, 0.2, 0.11]} radius={0.014} smoothness={3} position={[1.16, 0.866, -0.26]} rotation={[0, -0.32, 0]} castShadow>
        <meshStandardMaterial color="#12181f" roughness={0.7} />
      </RoundedBox>
      <mesh position={[1.155, 0.85, -0.2]} rotation={[-0.32, 0, 0]}>
        <circleGeometry args={[0.036, 20]} />
        <meshStandardMaterial color="#0a0e12" roughness={0.9} />
      </mesh>
    </group>
  )
}

/* ------------------------------------------------------------------ scene */

function Desk() {
  const fabric = useMemo(() => makeFabricTexture(128), [])
  useEffect(() => () => fabric.dispose(), [fabric])

  return (
    <group>
      <RoundedBox args={[2.75, 0.055, 0.98]} radius={0.014} smoothness={4} position={[0, 0.738, 0]} receiveShadow castShadow>
        <meshPhysicalMaterial
          color={WOOD}
          roughness={0.52}
          metalness={0.08}
          clearcoat={0.45}
          clearcoatRoughness={0.5}
          bumpMap={fabric}
          bumpScale={0.006}
        />
      </RoundedBox>
      {/* Legs */}
      <mesh position={[-1.24, 0.36, 0]} castShadow>
        <boxGeometry args={[0.05, 0.72, 0.82]} />
        <meshStandardMaterial color="#131a21" roughness={0.45} metalness={0.55} />
      </mesh>
      <mesh position={[1.24, 0.36, 0]} castShadow>
        <boxGeometry args={[0.05, 0.72, 0.82]} />
        <meshStandardMaterial color="#131a21" roughness={0.45} metalness={0.55} />
      </mesh>
      {/* Back rail */}
      <mesh position={[0, 0.66, -0.4]}>
        <boxGeometry args={[2.4, 0.09, 0.035]} />
        <meshStandardMaterial color="#121920" roughness={0.5} metalness={0.5} />
      </mesh>
    </group>
  )
}

function Room({ rich }: { rich: boolean }) {
  const glow = useMemo(() => makeGlowTexture('rgba(80, 170, 195, 0.3)'), [])
  useEffect(() => () => glow.dispose(), [glow])

  return (
    <group>
      <mesh position={[0, 2.6, -3.1]} receiveShadow>
        <planeGeometry args={[16, 8]} />
        <meshStandardMaterial color="#0a0f15" roughness={0.98} metalness={0.05} />
      </mesh>
      <mesh position={[4.6, 2.4, 0.4]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[10, 6]} />
        <meshStandardMaterial color="#080d12" roughness={0.98} />
      </mesh>

      {/* Wall glow behind the desk */}
      <mesh position={[0, 1.55, -2.95]} scale={[6.4, 3.6, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={glow} transparent opacity={0.55} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>

      {rich ? (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.6]} receiveShadow>
          <planeGeometry args={[17, 15]} />
          <MeshReflectorMaterial
            color="#0a0e13"
            blur={[240, 90]}
            resolution={512}
            mixBlur={1}
            mixStrength={7}
            roughness={0.88}
            depthScale={1.1}
            minDepthThreshold={0.35}
            maxDepthThreshold={1.4}
            metalness={0.45}
            mirror={0.35}
          />
        </mesh>
      ) : (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.6]} receiveShadow>
          <planeGeometry args={[17, 15]} />
          <meshStandardMaterial color="#0a0e13" roughness={0.55} metalness={0.35} />
        </mesh>
      )}

      {/* Rug under the chair */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 1.1]} receiveShadow>
        <planeGeometry args={[2.4, 1.9]} />
        <meshStandardMaterial color="#111a22" roughness={1} />
      </mesh>
    </group>
  )
}

function Dust() {
  const geometry = useMemo(() => {
    const buffer = new THREE.BufferGeometry()
    const count = 120
    const positions = new Float32Array(count * 3)
    for (let index = 0; index < count; index++) {
      positions[index * 3] = (Math.random() - 0.5) * 7
      positions[index * 3 + 1] = Math.random() * 2.8 + 0.2
      positions[index * 3 + 2] = (Math.random() - 0.5) * 5
    }
    buffer.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return buffer
  }, [])

  const points = useRef<THREE.Points>(null)
  useFrame(({ clock }) => {
    if (points.current) points.current.rotation.y = clock.elapsedTime * 0.008
  })

  return (
    <points ref={points} geometry={geometry}>
      <pointsMaterial
        size={0.011}
        color="#9fd8e6"
        transparent
        opacity={0.4}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

/* ----------------------------------------------------------------- camera */

/*
 * The hero camera is a spline, not a two-point dolly: a lateral sweep to the
 * right of the desk, a slow descent toward eye level, then a press into the
 * monitor. Each waypoint also moves the look-at target toward the code, so the
 * framing tightens while the character stays in three-quarter silhouette.
 */
const HERO_PATH = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(2.24, 1.82, 3.66),
    new THREE.Vector3(2.12, 1.72, 3.06),
    new THREE.Vector3(1.52, 1.55, 2.48),
    new THREE.Vector3(0.84, 1.4, 1.98),
    new THREE.Vector3(0.48, 1.31, 1.6),
  ],
  false,
  'catmullrom',
  0.42,
)

const HERO_LOOK = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(0, 1.02, 0.12),
    new THREE.Vector3(0.09, 1.05, 0.04),
    new THREE.Vector3(0.14, 1.09, -0.04),
    new THREE.Vector3(0.06, 1.13, -0.2),
    new THREE.Vector3(0.02, 1.15, -0.3),
  ],
  false,
  'catmullrom',
  0.42,
)

const CONTACT_FAR = {
  position: new THREE.Vector3(2.15, 1.68, 4.2),
  target: new THREE.Vector3(0, 1.04, 0.15),
  fov: 33,
}

const smoothstep = (value: number) => value * value * (3 - 2 * value)

function CameraRig({ mode }: { mode: SceneMode }) {
  const camera = useThree((state) => state.camera)
  const gl = useThree((state) => state.gl)
  const scene = useThree((state) => state.scene)
  const width = useThree((state) => state.size.width)
  const portrait = width < 720
  const position = useMemo(() => new THREE.Vector3(), [])
  const target = useMemo(() => new THREE.Vector3(), [])
  const sampledPosition = useMemo(() => new THREE.Vector3(), [])
  const sampledTarget = useMemo(() => new THREE.Vector3(), [])
  const pointer = useRef(new THREE.Vector2())
  const roll = useRef(0)

  useFrame((_, delta) => {
    const step = Math.min(delta, 0.05)
    pointer.current.x += (sceneState.pointerX - pointer.current.x) * Math.min(1, step * 3.2)
    pointer.current.y += (sceneState.pointerY - pointer.current.y) * Math.min(1, step * 3.2)

    const rawProgress = THREE.MathUtils.clamp(sceneState.heroProgress, 0, 1)
    const progress = smoothstep(rawProgress)

    const fovTarget = (mode === 'hero' ? 33 - progress * 6 : CONTACT_FAR.fov) + (portrait ? 5 : 0)

    let rollTarget = 0

    if (sceneState.reducedMotion) {
      position.copy(mode === 'hero' ? HERO_PATH.getPoint(0, sampledPosition) : CONTACT_FAR.position)
      target.copy(mode === 'hero' ? HERO_LOOK.getPoint(0, sampledTarget) : CONTACT_FAR.target)
    } else if (mode === 'hero') {
      HERO_PATH.getPoint(progress, sampledPosition)
      HERO_LOOK.getPoint(progress, sampledTarget)
      position.copy(sampledPosition)
      target.copy(sampledTarget)

      // Restrained parallax that relaxes as the camera commits to the screen.
      const freedom = 1 - progress * 0.62
      position.x += pointer.current.x * 0.18 * freedom
      position.y -= pointer.current.y * 0.1 * freedom
      target.x += pointer.current.x * 0.055 * freedom
      target.y -= pointer.current.y * 0.03 * freedom

      // A breath of handheld tilt through the middle of the move.
      rollTarget = Math.sin(progress * Math.PI) * 0.016 + pointer.current.x * 0.005
    } else {
      const pull = smoothstep(THREE.MathUtils.clamp(sceneState.contactProgress, 0, 1))
      position.copy(CONTACT_FAR.position)
      position.z += pull * 0.5
      position.y += pull * 0.08
      position.x += pointer.current.x * 0.1
      position.y -= pointer.current.y * 0.06
      target.copy(CONTACT_FAR.target)
      rollTarget = pointer.current.x * 0.004
    }

    // Portrait screens need a wider, higher shot so the desk clears the type.
    if (portrait) {
      position.z += mode === 'hero' ? 1.15 : 0.75
      position.y += 0.22
      target.y -= 0.1
    }

    const damping = 1 - Math.exp(-step * 3.4)
    camera.position.lerp(position, damping)

    const perspective = camera as THREE.PerspectiveCamera
    if (Math.abs(perspective.fov - fovTarget) > 0.01) {
      perspective.fov += (fovTarget - perspective.fov) * damping
      perspective.updateProjectionMatrix()
    }

    // The camera is clamped behind the character; it can never swing around.
    camera.position.z = Math.max(camera.position.z, 1.05)
    camera.lookAt(target)

    roll.current += (rollTarget - roll.current) * damping
    camera.rotateZ(roll.current)

    // Scroll-linked cinematography: the room darkens and the fog closes in as
    // the visitor reaches the monitor, focusing attention on the code.
    if (!sceneState.reducedMotion) {
      const exposure = 1.04 + progress * 0.1
      gl.toneMappingExposure += (exposure - gl.toneMappingExposure) * damping

      const fog = scene.fog
      if (fog && 'near' in fog && 'far' in fog) {
        const near = 8 - progress * 2.8
        const far = 20 - progress * 6.5
        fog.near += (near - fog.near) * damping
        fog.far += (far - fog.far) * damping
      }
    }
  })

  return null
}

/* --------------------------------------------------------------- assembly */

export function Workstation({ mode, quality }: { mode: SceneMode; quality: Quality }) {
  const rich = quality === 'full'

  return (
    <>
      <color attach="background" args={['#070b10']} />
      <fog attach="fog" args={['#070b10', 8, 20]} />

      <CameraRig mode={mode} />

      <ambientLight intensity={0.4} color="#a9bdd6" />
      <directionalLight
        position={[2.6, 4, 3.4]}
        intensity={2.05}
        color="#e8f1ff"
        castShadow={rich}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0006}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
      />
      <pointLight position={[-1.7, 1.9, 1.6]} intensity={11} distance={6} decay={2} color="#67d5e8" />
      <pointLight position={[1.9, 1.6, 0.3]} intensity={7} distance={5} decay={2} color="#b8a0e8" />
      {/* Monitor spill stays tight to the screen so the hoodie keeps its silhouette */}
      <pointLight position={[0, 1.22, -0.06]} intensity={2.6} distance={1.9} decay={2} color="#9fd8e6" />
      <pointLight position={[0.5, 1.72, 2.35]} intensity={6} distance={4} decay={2} color="#a8e6ff" />
      <pointLight position={[-1.35, 1.5, 1.5]} intensity={4} distance={3.2} decay={2} color="#b8a0e8" />

      <Suspense fallback={null}>
        <Environment resolution={128} frames={1}>
          <Lightformer form="rect" intensity={2.4} color="#a9dff0" scale={[7, 3, 1]} position={[-4, 4, 3]} rotation={[0, -0.4, 0]} />
          <Lightformer form="rect" intensity={1.5} color="#b8a0e8" scale={[5, 2, 1]} position={[4, 3, -1]} rotation={[0, 0.7, 0]} />
          <Lightformer form="circle" intensity={1.1} color="#9ad6b2" scale={[3, 3, 1]} position={[0, -2.4, 4]} rotation={[-1.2, 0, 0]} />
        </Environment>
      </Suspense>

      <Room rich={rich} />
      <Desk />
      <Monitor mode={mode} />
      <SecondaryMonitor />
      <Keyboard />
      <DeskClutter />
      <Mug />
      <Headphones />
      <DeskLamp />
      <Character />
      <Dust />
    </>
  )
}
