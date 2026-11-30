import * as THREE from 'three'

/** Subtle woven-fabric bump map, generated so no texture downloads are needed. */
export function makeFabricTexture(size = 256) {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const image = ctx.createImageData(size, size)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const weave = Math.sin(x * 0.9) * Math.cos(y * 0.9) * 10
      const noise = (Math.random() - 0.5) * 26
      const value = Math.max(0, Math.min(255, 128 + weave + noise))
      const index = (y * size + x) * 4
      image.data[index] = value
      image.data[index + 1] = value
      image.data[index + 2] = value
      image.data[index + 3] = 255
    }
  }
  ctx.putImageData(image, 0, 0)

  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(7, 7)
  return texture
}

/** Soft radial falloff used for screen bloom and wall glow. */
export function makeGlowTexture(inner = 'rgba(120, 220, 240, 0.55)', size = 256) {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  gradient.addColorStop(0, inner)
  gradient.addColorStop(0.45, 'rgba(103, 213, 232, 0.12)')
  gradient.addColorStop(1, 'rgba(103, 213, 232, 0)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, size, size)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

const UP = new THREE.Vector3(0, 1, 0)
const scratchDirection = new THREE.Vector3()

export type Vec3 = [number, number, number]

/** Position + rotation + length for a capsule stretched between two points. */
export function segmentTransform(a: Vec3, b: Vec3) {
  const start = new THREE.Vector3(...a)
  const end = new THREE.Vector3(...b)
  const direction = scratchDirection.subVectors(end, start)
  const length = direction.length()
  const midpoint = start.clone().add(end).multiplyScalar(0.5)
  const quaternion = new THREE.Quaternion().setFromUnitVectors(UP, direction.clone().normalize())
  return { position: midpoint.toArray() as Vec3, quaternion, length }
}
