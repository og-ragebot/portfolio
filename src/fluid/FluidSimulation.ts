import {
  ADVECTION_FRAGMENT,
  BASE_VERTEX,
  CLEAR_FRAGMENT,
  CURL_FRAGMENT,
  DISPLAY_FRAGMENT,
  DIVERGENCE_FRAGMENT,
  GRADIENT_SUBTRACT_FRAGMENT,
  PRESSURE_FRAGMENT,
  SPLAT_FRAGMENT,
  VORTICITY_FRAGMENT,
} from './shaders'

type Program = {
  program: WebGLProgram
  uniforms: Record<string, WebGLUniformLocation | null>
}

type FBO = {
  texture: WebGLTexture
  fbo: WebGLFramebuffer
  width: number
  height: number
  texelX: number
  texelY: number
  attach: (unit: number) => void
}

type DoubleFBO = {
  read: FBO
  write: FBO
  swap: () => void
}

const SPLAT_COLOURS: [number, number, number][] = [
  [0.1, 0.52, 1.0], // electric cyan
  [0.52, 0.28, 1.0], // lavender
  [0.18, 0.95, 0.62], // mint
  [1.0, 0.58, 0.16], // amber, used sparingly
]

export interface FluidOptions {
  /** Grid cells used for velocity/pressure. Higher = finer swirls. */
  simResolution: number
  /** Dye resolution. Higher = crisper wispy filaments. */
  dyeResolution: number
  pressureIterations: number
  curl: number
}

export class FluidSimulation {
  private gl: WebGL2RenderingContext
  private canvas: HTMLCanvasElement
  private options: FluidOptions

  private velocity!: DoubleFBO
  private dye!: DoubleFBO
  private pressure!: DoubleFBO
  private divergence!: FBO
  private curlFbo!: FBO

  private clearProgram!: Program
  private splatProgram!: Program
  private advectionProgram!: Program
  private divergenceProgram!: Program
  private curlProgram!: Program
  private vorticityProgram!: Program
  private pressureProgram!: Program
  private gradientProgram!: Program
  private displayProgram!: Program

  private vao: WebGLVertexArrayObject | null = null
  private disposed = false
  private time = 0
  private emissionAccumulator = 0
  private emissionIndex = 0

  /** pointer target in uv space, plus the last emitted position */
  private pointer = { x: 0.5, y: 0.5 }
  private lastPointer = { x: 0.5, y: 0.5 }
  private hasPointer = false

  constructor(canvas: HTMLCanvasElement, options: FluidOptions) {
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
      premultipliedAlpha: false,
      preserveDrawingBuffer: false,
    })

    if (!gl) throw new Error('WebGL2 unavailable')
    if (!gl.getExtension('EXT_color_buffer_float')) throw new Error('Float render targets unavailable')

    this.gl = gl
    this.canvas = canvas
    this.options = options

    this.vao = gl.createVertexArray()
    const buffer = gl.createBuffer()
    gl.bindVertexArray(this.vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    gl.bindVertexArray(null)

    this.buildPrograms()
    this.resize(this.canvas.width, this.canvas.height)

    gl.disable(gl.BLEND)
    gl.disable(gl.DEPTH_TEST)
  }

  /* ------------------------------------------------------------ programs */

  private compile(type: number, source: string) {
    const gl = this.gl
    const shader = gl.createShader(type)
    if (!shader) throw new Error('Shader allocation failed')
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(shader)
      gl.deleteShader(shader)
      throw new Error(`Shader compile error: ${log}`)
    }
    return shader
  }

  private createProgram(vertexSource: string, fragmentSource: string): Program {
    const gl = this.gl
    const program = gl.createProgram()
    if (!program) throw new Error('Program allocation failed')
    const vertex = this.compile(gl.VERTEX_SHADER, vertexSource)
    const fragment = this.compile(gl.FRAGMENT_SHADER, fragmentSource)
    gl.attachShader(program, vertex)
    gl.attachShader(program, fragment)
    gl.bindAttribLocation(program, 0, 'position')
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(`Program link error: ${gl.getProgramInfoLog(program)}`)
    }
    gl.deleteShader(vertex)
    gl.deleteShader(fragment)

    const uniforms: Record<string, WebGLUniformLocation | null> = {}
    const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number
    for (let index = 0; index < count; index++) {
      const info = gl.getActiveUniform(program, index)
      if (info) uniforms[info.name] = gl.getUniformLocation(program, info.name)
    }
    return { program, uniforms }
  }

  private buildPrograms() {
    this.clearProgram = this.createProgram(BASE_VERTEX, CLEAR_FRAGMENT)
    this.splatProgram = this.createProgram(BASE_VERTEX, SPLAT_FRAGMENT)
    this.advectionProgram = this.createProgram(BASE_VERTEX, ADVECTION_FRAGMENT)
    this.divergenceProgram = this.createProgram(BASE_VERTEX, DIVERGENCE_FRAGMENT)
    this.curlProgram = this.createProgram(BASE_VERTEX, CURL_FRAGMENT)
    this.vorticityProgram = this.createProgram(BASE_VERTEX, VORTICITY_FRAGMENT)
    this.pressureProgram = this.createProgram(BASE_VERTEX, PRESSURE_FRAGMENT)
    this.gradientProgram = this.createProgram(BASE_VERTEX, GRADIENT_SUBTRACT_FRAGMENT)
    this.displayProgram = this.createProgram(BASE_VERTEX, DISPLAY_FRAGMENT)
  }

  /* --------------------------------------------------------------- targets */

  private createFBO(width: number, height: number, filter: number): FBO {
    const gl = this.gl
    const texture = gl.createTexture()
    const fbo = gl.createFramebuffer()
    if (!texture || !fbo) throw new Error('Framebuffer allocation failed')

    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, width, height, 0, gl.RGBA, gl.HALF_FLOAT, null)

    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
    gl.viewport(0, 0, width, height)
    gl.clearColor(0, 0, 0, 1)
    gl.clear(gl.COLOR_BUFFER_BIT)

    return {
      texture,
      fbo,
      width,
      height,
      texelX: 1 / width,
      texelY: 1 / height,
      attach(unit: number) {
        gl.activeTexture(gl.TEXTURE0 + unit)
        gl.bindTexture(gl.TEXTURE_2D, texture)
      },
    }
  }

  private createDoubleFBO(width: number, height: number, filter: number): DoubleFBO {
    let first = this.createFBO(width, height, filter)
    let second = this.createFBO(width, height, filter)
    return {
      get read() {
        return first
      },
      get write() {
        return second
      },
      swap() {
        const temporary = first
        first = second
        second = temporary
      },
    }
  }

  private destroyFBO(target: FBO) {
    this.gl.deleteTexture(target.texture)
    this.gl.deleteFramebuffer(target.fbo)
  }

  private destroyDouble(target: DoubleFBO) {
    this.destroyFBO(target.read)
    this.destroyFBO(target.write)
  }

  resize(width: number, height: number) {
    if (this.disposed) return
    const gl = this.gl
    const ratio = width / Math.max(1, height)
    const simHeight = this.options.simResolution
    const simWidth = Math.max(8, Math.round(simHeight * ratio))
    const dyeHeight = Math.max(16, Math.round(this.options.dyeResolution))
    const dyeWidth = Math.max(16, Math.round(dyeHeight * ratio))

    if (this.velocity) this.destroyDouble(this.velocity)
    if (this.dye) this.destroyDouble(this.dye)
    if (this.pressure) this.destroyDouble(this.pressure)
    if (this.divergence) this.destroyFBO(this.divergence)
    if (this.curlFbo) this.destroyFBO(this.curlFbo)

    this.velocity = this.createDoubleFBO(simWidth, simHeight, gl.LINEAR)
    this.dye = this.createDoubleFBO(dyeWidth, dyeHeight, gl.LINEAR)
    this.pressure = this.createDoubleFBO(simWidth, simHeight, gl.NEAREST)
    this.divergence = this.createFBO(simWidth, simHeight, gl.NEAREST)
    this.curlFbo = this.createFBO(simWidth, simHeight, gl.NEAREST)

    this.canvas.width = Math.max(2, Math.round(width))
    this.canvas.height = Math.max(2, Math.round(height))
  }

  /* ---------------------------------------------------------------- draws */

  private blit(target: FBO | null) {
    const gl = this.gl
    if (target) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo)
      gl.viewport(0, 0, target.width, target.height)
    } else {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.viewport(0, 0, this.canvas.width, this.canvas.height)
    }
    gl.bindVertexArray(this.vao)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  private use(program: Program) {
    this.gl.useProgram(program.program)
    return program.uniforms
  }

  private splat(x: number, y: number, dx: number, dy: number, colour: [number, number, number], radius = 0.0016) {
    if (this.disposed) return
    const gl = this.gl
    const aspect = this.canvas.width / Math.max(1, this.canvas.height)

    this.velocity.read.attach(0)
    const velocityUniforms = this.use(this.splatProgram)
    gl.uniform1i(velocityUniforms.uTarget, 0)
    gl.uniform1f(velocityUniforms.uAspect, aspect)
    gl.uniform2f(velocityUniforms.uPoint, x, y)
    gl.uniform3f(velocityUniforms.uColor, dx, dy, 0)
    gl.uniform1f(velocityUniforms.uRadius, radius)
    this.blit(this.velocity.write)
    this.velocity.swap()

    // Dye gets a slightly larger footprint so the plume has a soft body.
    this.dye.read.attach(0)
    const dyeUniforms = this.use(this.splatProgram)
    gl.uniform1i(dyeUniforms.uTarget, 0)
    gl.uniform1f(dyeUniforms.uAspect, aspect)
    gl.uniform2f(dyeUniforms.uPoint, x, y)
    gl.uniform3f(dyeUniforms.uColor, colour[0] * 0.9, colour[1] * 0.9, colour[2] * 0.9)
    gl.uniform1f(dyeUniforms.uRadius, radius * 2.4)
    this.blit(this.dye.write)
    this.dye.swap()
  }

  /** Public splat used by pointer + scroll impulses. */
  impulse(x: number, y: number, dx: number, dy: number, colour?: [number, number, number]) {
    const tint = colour ?? SPLAT_COLOURS[Math.floor(Math.random() * SPLAT_COLOURS.length)]
    this.splat(x, y, dx * 1.5, dy * 1.5, tint)
  }

  setPointer(x: number, y: number) {
    this.pointer.x = x
    this.pointer.y = y
    this.hasPointer = true
  }

  /** Idle life: slow plumes so the liquid never freezes between gestures. */
  private emitAmbient(dt: number) {
    this.emissionAccumulator += dt
    if (this.emissionAccumulator < 0.16) return
    this.emissionAccumulator = 0

    this.emissionIndex += 1
    const t = this.time
    const x = 0.5 + Math.sin(t * 0.31) * 0.24 + Math.sin(t * 0.73 + 1.4) * 0.1
    const y = 0.5 + Math.cos(t * 0.27) * 0.2 + Math.cos(t * 0.61) * 0.08
    const colour = SPLAT_COLOURS[this.emissionIndex % SPLAT_COLOURS.length]
    const strength = 0.6
    this.splat(
      x,
      y,
      Math.cos(t * 0.9) * strength + Math.sin(t * 1.7) * 0.2,
      Math.sin(t * 0.7) * strength + Math.cos(t * 1.3) * 0.2,
      [colour[0] * 0.5, colour[1] * 0.5, colour[2] * 0.5],
      0.00095,
    )

    // A second, cooler plume on the opposite side keeps the field layered
    // instead of drifting as a single blob.
    const secondary = SPLAT_COLOURS[(this.emissionIndex + 2) % SPLAT_COLOURS.length]
    this.splat(
      1 - x,
      0.34 + (1 - y) * 0.3,
      Math.cos(t * 0.6 + 2.1) * 0.32,
      Math.sin(t * 0.8 + 1.1) * 0.32,
      [secondary[0] * 0.26, secondary[1] * 0.26, secondary[2] * 0.26],
      0.0008,
    )
  }

  step(dt: number) {
    if (this.disposed) return
    const gl = this.gl
    const clamped = Math.min(dt, 1 / 30)
    this.time += clamped

    if (this.hasPointer) {
      const dx = (this.pointer.x - this.lastPointer.x) * 1.8
      const dy = (this.pointer.y - this.lastPointer.y) * 1.8
      const distance = Math.hypot(dx, dy)
      if (distance > 0.0006) {
        const velocity = Math.min(distance, 0.14) / 0.14
        this.impulse(
          this.pointer.x,
          this.pointer.y,
          dx / distance * velocity * 1.6,
          dy / distance * velocity * 1.6,
        )
      }
      this.lastPointer.x = this.pointer.x
      this.lastPointer.y = this.pointer.y
    }

    this.emitAmbient(clamped)

    const velocity = this.velocity
    const dye = this.dye
    const curl = this.curlFbo
    const divergence = this.divergence
    const pressure = this.pressure

    // 1. vorticity confinement — keeps the swirls tight and organic
    velocity.read.attach(0)
    let uniforms = this.use(this.curlProgram)
    gl.uniform1i(uniforms.uVelocity, 0)
    gl.uniform2f(uniforms.uTexel, velocity.read.texelX, velocity.read.texelY)
    this.blit(curl)

    velocity.read.attach(0)
    curl.attach(1)
    uniforms = this.use(this.vorticityProgram)
    gl.uniform1i(uniforms.uVelocity, 0)
    gl.uniform1i(uniforms.uCurl, 1)
    gl.uniform2f(uniforms.uTexel, velocity.read.texelX, velocity.read.texelY)
    gl.uniform1f(uniforms.uCurlStrength, this.options.curl)
    gl.uniform1f(uniforms.uDt, clamped)
    this.blit(velocity.write)
    velocity.swap()

    // 2. divergence
    velocity.read.attach(0)
    uniforms = this.use(this.divergenceProgram)
    gl.uniform1i(uniforms.uVelocity, 0)
    gl.uniform2f(uniforms.uTexel, velocity.read.texelX, velocity.read.texelY)
    this.blit(divergence)

    // 3. pressure solve
    const clearUniforms = this.use(this.clearProgram)
    pressure.read.attach(0)
    gl.uniform1i(clearUniforms.uTexture, 0)
    gl.uniform1f(clearUniforms.uValue, 0.8)
    this.blit(pressure.write)
    pressure.swap()

    const pressureUniforms = this.use(this.pressureProgram)
    gl.uniform2f(pressureUniforms.uTexel, velocity.read.texelX, velocity.read.texelY)
    gl.uniform1i(pressureUniforms.uDivergence, 1)
    divergence.attach(1)
    for (let iteration = 0; iteration < this.options.pressureIterations; iteration++) {
      pressure.read.attach(0)
      gl.uniform1i(pressureUniforms.uPressure, 0)
      this.blit(pressure.write)
      pressure.swap()
    }

    // 4. subtract the gradient to make the field incompressible
    velocity.read.attach(0)
    pressure.read.attach(1)
    uniforms = this.use(this.gradientProgram)
    gl.uniform1i(uniforms.uPressure, 1)
    gl.uniform1i(uniforms.uVelocity, 0)
    gl.uniform2f(uniforms.uTexel, velocity.read.texelX, velocity.read.texelY)
    this.blit(velocity.write)
    velocity.swap()

    // 5. advect velocity, then dye through it
    velocity.read.attach(0)
    uniforms = this.use(this.advectionProgram)
    gl.uniform1i(uniforms.uVelocity, 0)
    gl.uniform1i(uniforms.uSource, 0)
    gl.uniform1f(uniforms.uDt, clamped)
    gl.uniform1f(uniforms.uDissipation, 0.3)
    this.blit(velocity.write)
    velocity.swap()

    velocity.read.attach(0)
    dye.read.attach(1)
    uniforms = this.use(this.advectionProgram)
    gl.uniform1i(uniforms.uVelocity, 0)
    gl.uniform1i(uniforms.uSource, 1)
    gl.uniform1f(uniforms.uDt, clamped)
    gl.uniform1f(uniforms.uDissipation, 0.185)
    this.blit(dye.write)
    dye.swap()
  }

  render(options: { reveal: number; intensity: number; progress: number }) {
    if (this.disposed) return
    const gl = this.gl
    const uniforms = this.use(this.displayProgram)

    this.dye.read.attach(0)
    this.velocity.read.attach(1)
    gl.uniform1i(uniforms.uDye, 0)
    gl.uniform1i(uniforms.uVelocity, 1)
    gl.uniform2f(uniforms.uResolution, this.canvas.width, this.canvas.height)
    gl.uniform2f(uniforms.uPointer, this.pointer.x, this.pointer.y)
    gl.uniform1f(uniforms.uTime, this.time)
    gl.uniform1f(uniforms.uIntensity, options.intensity)
    gl.uniform1f(uniforms.uReveal, options.reveal)
    gl.uniform1f(uniforms.uProgress, options.progress)
    this.blit(null)
  }

  dispose() {
    if (this.disposed) return
    this.disposed = true
    const gl = this.gl
    this.destroyDouble(this.velocity)
    this.destroyDouble(this.dye)
    this.destroyDouble(this.pressure)
    this.destroyFBO(this.divergence)
    this.destroyFBO(this.curlFbo)
    for (const program of [
      this.clearProgram,
      this.splatProgram,
      this.advectionProgram,
      this.divergenceProgram,
      this.curlProgram,
      this.vorticityProgram,
      this.pressureProgram,
      this.gradientProgram,
      this.displayProgram,
    ]) {
      gl.deleteProgram(program.program)
    }
    if (this.vao) gl.deleteVertexArray(this.vao)
    // Deliberately no WEBGL_lose_context here: React StrictMode mounts the
    // effect twice on the same canvas, and a lost context cannot be revived.
  }
}
