/**
 * GLSL for the liquid layer. Velocities are stored in UV units per second so
 * the simulation is resolution independent: the same splat looks identical at
 * 96 or 256 cells and the dye pass can render at a much higher resolution.
 */

export const BASE_VERTEX = /* glsl */ `#version 300 es
precision highp float;
layout(location = 0) in vec2 position;
out vec2 vUv;
void main() {
  vUv = position * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`

export const CLEAR_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTexture;
uniform float uValue;
out vec4 fragColor;
void main() {
  fragColor = uValue * texture(uTexture, vUv);
}
`

export const SPLAT_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTarget;
uniform float uAspect;
uniform vec3 uColor;
uniform vec2 uPoint;
uniform float uRadius;
out vec4 fragColor;
void main() {
  vec2 p = vUv - uPoint;
  p.x *= uAspect;
  vec3 splat = exp(-dot(p, p) / uRadius) * uColor;
  vec3 base = texture(uTarget, vUv).xyz;
  fragColor = vec4(base + splat, 1.0);
}
`

export const ADVECTION_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform float uDt;
uniform float uDissipation;
out vec4 fragColor;
void main() {
  vec2 velocity = texture(uVelocity, vUv).xy;
  vec2 coord = vUv - velocity * uDt;
  vec4 result = texture(uSource, coord);
  // Implicit decay keeps dye alive for seconds instead of frames.
  fragColor = result / (1.0 + uDissipation * uDt);
}
`

export const DIVERGENCE_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uVelocity;
uniform vec2 uTexel;
out vec4 fragColor;
void main() {
  float L = texture(uVelocity, vUv - vec2(uTexel.x, 0.0)).x;
  float R = texture(uVelocity, vUv + vec2(uTexel.x, 0.0)).x;
  float B = texture(uVelocity, vUv - vec2(0.0, uTexel.y)).y;
  float T = texture(uVelocity, vUv + vec2(0.0, uTexel.y)).y;
  float divergence = 0.5 * (R - L + T - B);
  fragColor = vec4(divergence, 0.0, 0.0, 1.0);
}
`

export const CURL_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uVelocity;
uniform vec2 uTexel;
out vec4 fragColor;
void main() {
  float L = texture(uVelocity, vUv - vec2(uTexel.x, 0.0)).y;
  float R = texture(uVelocity, vUv + vec2(uTexel.x, 0.0)).y;
  float B = texture(uVelocity, vUv - vec2(0.0, uTexel.y)).x;
  float T = texture(uVelocity, vUv + vec2(0.0, uTexel.y)).x;
  float curl = R - L - T + B;
  fragColor = vec4(curl * 0.5, 0.0, 0.0, 1.0);
}
`

export const VORTICITY_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform vec2 uTexel;
uniform float uCurlStrength;
uniform float uDt;
out vec4 fragColor;
void main() {
  float L = texture(uCurl, vUv - vec2(uTexel.x, 0.0)).x;
  float R = texture(uCurl, vUv + vec2(uTexel.x, 0.0)).x;
  float B = texture(uCurl, vUv - vec2(0.0, uTexel.y)).x;
  float T = texture(uCurl, vUv + vec2(0.0, uTexel.y)).x;
  float C = texture(uCurl, vUv).x;

  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 0.0001;
  force *= uCurlStrength * C;
  force.y *= -1.0;

  vec2 velocity = texture(uVelocity, vUv).xy;
  velocity += force * uDt;
  velocity = clamp(velocity, vec2(-1200.0), vec2(1200.0));
  fragColor = vec4(velocity, 0.0, 1.0);
}
`

export const PRESSURE_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
uniform vec2 uTexel;
out vec4 fragColor;
void main() {
  float L = texture(uPressure, vUv - vec2(uTexel.x, 0.0)).x;
  float R = texture(uPressure, vUv + vec2(uTexel.x, 0.0)).x;
  float B = texture(uPressure, vUv - vec2(0.0, uTexel.y)).x;
  float T = texture(uPressure, vUv + vec2(0.0, uTexel.y)).x;
  float divergence = texture(uDivergence, vUv).x;
  float pressure = (L + R + B + T - divergence) * 0.25;
  fragColor = vec4(pressure, 0.0, 0.0, 1.0);
}
`

export const GRADIENT_SUBTRACT_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
uniform vec2 uTexel;
out vec4 fragColor;
void main() {
  float L = texture(uPressure, vUv - vec2(uTexel.x, 0.0)).x;
  float R = texture(uPressure, vUv + vec2(uTexel.x, 0.0)).x;
  float B = texture(uPressure, vUv - vec2(0.0, uTexel.y)).x;
  float T = texture(uPressure, vUv + vec2(0.0, uTexel.y)).x;
  vec2 velocity = texture(uVelocity, vUv).xy;
  velocity -= vec2(R - L, T - B) * 0.5;
  fragColor = vec4(velocity, 0.0, 1.0);
}
`

export const DISPLAY_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;

uniform sampler2D uDye;
uniform sampler2D uVelocity;
uniform vec2 uResolution;
uniform vec2 uPointer;
uniform float uTime;
uniform float uIntensity;
uniform float uReveal;
uniform float uProgress;

out vec4 fragColor;

float luminance(vec3 color) {
  return dot(color, vec3(0.2126, 0.7152, 0.0722));
}

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec2 uv = vUv;
  vec2 velocity = texture(uVelocity, uv).xy;
  vec2 offset = velocity * 0.0065;

  // Chromatic refraction: each channel samples the dye at a slightly
  // different offset, so the liquid edge splits into spectral fringes.
  float r = texture(uDye, uv + offset * 1.12).r;
  float g = texture(uDye, uv + offset).g;
  float b = texture(uDye, uv + offset * 0.86).b;

  // Second, wider pass: a soft body colour under the sharp dye.
  vec3 wide = texture(uDye, uv - offset * 2.2).rgb * 0.24;

  vec3 dye = vec3(r, g, b) + wide;
  float density = max(dye.r, max(dye.g, dye.b));

  // Push chroma back up: additive dye tends toward white as it piles up.
  vec3 dyeLum = vec3(luminance(dye));
  dye = max(mix(dyeLum, dye, 1.65), 0.0);

  vec2 texel = 1.6 / uResolution;
  float dx = luminance(texture(uDye, uv + vec2(texel.x, 0.0)).rgb)
           - luminance(texture(uDye, uv - vec2(texel.x, 0.0)).rgb);
  float dy = luminance(texture(uDye, uv + vec2(0.0, texel.y)).rgb)
           - luminance(texture(uDye, uv - vec2(0.0, texel.y)).rgb);

  vec3 normal = normalize(vec3(-dx * 34.0, -dy * 34.0, 1.0));
  vec3 lightDir = normalize(vec3(-0.42, 0.52, 0.74));
  float diffuse = clamp(dot(normal, lightDir), 0.0, 1.0);
  float spec = pow(clamp(dot(reflect(-lightDir, normal), vec3(0.0, 0.0, 1.0)), 0.0, 1.0), 24.0);
  float edge = clamp(length(vec2(dx, dy)) * 26.0, 0.0, 1.0);

  // Palette lift: the dye colours are linear-ish, so overlaying a cool
  // ambient sheen keeps the shadows from turning flat black.
  vec3 sheen = mix(vec3(0.035, 0.10, 0.16), vec3(0.12, 0.07, 0.20), smoothstep(0.0, 1.0, uv.y + uv.x * 0.35));
  vec3 color = dye * (0.62 + diffuse * 1.15);
  color += spec * vec3(0.5, 0.78, 1.0) * (0.1 + density * 0.55);
  color += sheen * density * 0.45;
  color += edge * vec3(0.1, 0.42, 0.52) * 0.32;

  // Deep room behind the ink.
  float vignette = smoothstep(1.28, 0.24, length((uv - 0.5) * vec2(1.12, 1.0)));
  vec3 background = mix(vec3(0.008, 0.016, 0.026), vec3(0.028, 0.052, 0.078), vignette);
  background += vec3(0.012, 0.05, 0.075) * uProgress;

  // Pointer aura — a faint warm-cool bloom that follows the cursor.
  vec2 pointerDelta = (uv - uPointer) * vec2(uResolution.x / uResolution.y, 1.0);
  background += vec3(0.06, 0.18, 0.22) * exp(-dot(pointerDelta, pointerDelta) * 5.0) * 0.22;

  vec3 finalColor = background + color * uIntensity;
  finalColor = finalColor / (finalColor + vec3(0.9)); // soft filmic roll-off
  finalColor = pow(finalColor, vec3(0.92));

  // Grain + vignette keep the large flat areas from banding.
  float grain = hash(uv * uResolution + uTime * 60.0) - 0.5;
  finalColor += grain * 0.026;
  finalColor *= smoothstep(1.45, 0.32, length((uv - 0.5) * vec2(1.05, 1.0)));

  fragColor = vec4(finalColor * uReveal, 1.0);
}
`
