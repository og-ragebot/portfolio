import { Bloom, ChromaticAberration, DepthOfField, EffectComposer, Noise, Vignette } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import { Vector2 } from 'three'

const LENS_OFFSET = new Vector2(0.00055, 0.0009)

/**
 * The finishing pass over the workstation. Bloom lets the monitor spill into
 * the room, a shallow depth of field separates the coder from the back wall,
 * and a whisper of chromatic aberration + grain keeps it feeling photographed
 * rather than rendered.
 */
export function Effects({ quality }: { quality: 'full' | 'lite' }) {
  const rich = quality === 'full'

  return (
    <EffectComposer multisampling={rich ? 4 : 0} enableNormalPass={false}>
      {rich && (
        <DepthOfField
          focusDistance={0.082}
          focalLength={0.06}
          bokehScale={2.4}
          resolutionScale={0.7}
        />
      )}
      <Bloom
        intensity={rich ? 0.42 : 0.3}
        luminanceThreshold={0.66}
        luminanceSmoothing={0.26}
        mipmapBlur
        radius={0.45}
      />
      <ChromaticAberration
        offset={LENS_OFFSET}
        radialModulation
        modulationOffset={0.4}
        blendFunction={BlendFunction.NORMAL}
      />
      <Noise premultiply opacity={0.022} blendFunction={BlendFunction.SOFT_LIGHT} />
      <Vignette offset={0.26} darkness={0.72} eskil={false} />
    </EffectComposer>
  )
}
