// Fluid shader passes extracted from Philip Nisevich's liquid-cursor-reveal (MIT).

// https://github.com/philipnisevich/liquid-cursor-reveal/blob/main/main.js

// Upstream main.js Git blob: b6a444fc95e68c4fb825a391dfd2206bbbc4cd96. See liquid-cursor-reveal.LICENSE.txt.

export const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const ADVECT_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uVelocity;
  uniform sampler2D uSource;
  uniform vec2 texelSize;     // velocity grid texel
  uniform float dt;
  uniform float dissipation;
  uniform float bfecc;      // 1 = full BFECC correction, 0 = plain semi-Lagrangian

  void main() {
    vec2 vel = texture2D(uVelocity, vUv).xy;
    vec2 coord = vUv - dt * vel * texelSize;
    vec4 forward = texture2D(uSource, coord);

    // BFECC: advect the result back and correct with the error.
    vec4 back = texture2D(uSource, vUv + dt * vel * texelSize);
    vec4 src = texture2D(uSource, vUv);
    vec4 corrected = forward + 0.5 * (src - back);

    // clamp to the 4-neighborhood of the source to stay stable
    vec2 t = texelSize;
    vec4 n0 = texture2D(uSource, vUv + vec2(-t.x, 0.0));
    vec4 n1 = texture2D(uSource, vUv + vec2( t.x, 0.0));
    vec4 n2 = texture2D(uSource, vUv + vec2(0.0, -t.y));
    vec4 n3 = texture2D(uSource, vUv + vec2(0.0,  t.y));
    vec4 mn = min(min(n0, n1), min(n2, n3));
    vec4 mx = max(max(n0, n1), max(n2, n3));
    corrected = clamp(corrected, mn - 0.5, mx + 0.5);

    gl_FragColor = dissipation * mix(forward, corrected, bfecc);
  }
`;

export const SPLAT_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uTarget;
  uniform float aspectRatio;
  uniform vec3 color;
  uniform vec2 point;
  uniform float radius;
  uniform float dyeLimit; // Bound dye buildup without capping signed velocity.

  void main() {
    vec2 p = vUv - point;
    p.x *= aspectRatio;
    vec3 splat = exp(-dot(p, p) / radius) * color;
    vec4 base = texture2D(uTarget, vUv);
    vec3 field = base.xyz + splat;
    gl_FragColor = vec4(dyeLimit > 0.0 ? min(field, vec3(dyeLimit)) : field, 1.0);
  }
`;

export const DIVERGENCE_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uVelocity;
  uniform vec2 texelSize;

  void main() {
    float L = texture2D(uVelocity, vUv - vec2(texelSize.x, 0.0)).x;
    float R = texture2D(uVelocity, vUv + vec2(texelSize.x, 0.0)).x;
    float T = texture2D(uVelocity, vUv + vec2(0.0, texelSize.y)).y;
    float B = texture2D(uVelocity, vUv - vec2(0.0, texelSize.y)).y;
    vec2 C = texture2D(uVelocity, vUv).xy;
    if (vUv.x - texelSize.x < 0.0) { L = -C.x; }
    if (vUv.x + texelSize.x > 1.0) { R = -C.x; }
    if (vUv.y - texelSize.y < 0.0) { B = -C.y; }
    if (vUv.y + texelSize.y > 1.0) { T = -C.y; }
    float div = 0.5 * (R - L + T - B);
    gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
  }
`;

export const PRESSURE_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uPressure;
  uniform sampler2D uDivergence;
  uniform vec2 texelSize;

  void main() {
    float L = texture2D(uPressure, vUv - vec2(texelSize.x, 0.0)).x;
    float R = texture2D(uPressure, vUv + vec2(texelSize.x, 0.0)).x;
    float T = texture2D(uPressure, vUv + vec2(0.0, texelSize.y)).x;
    float B = texture2D(uPressure, vUv - vec2(0.0, texelSize.y)).x;
    float divergence = texture2D(uDivergence, vUv).x;
    float pressure = (L + R + T + B - divergence) * 0.25;
    gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
  }
`;

export const GRADIENT_SUBTRACT_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uPressure;
  uniform sampler2D uVelocity;
  uniform vec2 texelSize;

  void main() {
    float L = texture2D(uPressure, vUv - vec2(texelSize.x, 0.0)).x;
    float R = texture2D(uPressure, vUv + vec2(texelSize.x, 0.0)).x;
    float T = texture2D(uPressure, vUv + vec2(0.0, texelSize.y)).x;
    float B = texture2D(uPressure, vUv - vec2(0.0, texelSize.y)).x;
    vec2 velocity = texture2D(uVelocity, vUv).xy - 0.5 * vec2(R - L, T - B);
    gl_FragColor = vec4(velocity, 0.0, 1.0);
  }
`;
