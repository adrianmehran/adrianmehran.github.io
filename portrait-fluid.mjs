import * as THREE from "./assets/vendor/three-r160.module.mjs";
import {
  VERT, ADVECT_FRAG, SPLAT_FRAG, DIVERGENCE_FRAG, PRESSURE_FRAG, GRADIENT_SUBTRACT_FRAG,
} from "./assets/vendor/liquid-cursor-shaders.mjs";

// The fluid is local to the head and uses the same coordinates as the SVG reveal.
const region = { x: 620, y: 12, width: 680, height: 468 };
const settings = {
  velocityGrid: 112,
  dyeGrid: 256,
  pressureIterations: 12,
  advection: 0.9,
  velocityDecay: 0.9,
  dyeDecay: 0.94,
  mouseForce: 425,
  maximumImpulse: 38,
  brushRadius: 0.0135,
  pigment: 0.66,
  settleTime: 580,
};

const REVEAL_FRAG = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D artwork;
  uniform sampler2D density;
  uniform float seconds;

  void main() {
    // Break up the otherwise uniform edge left by a perfectly straight sweep.
    vec2 p = vUv * vec2(1.45, 1.0);
    vec2 ripple = vec2(
      sin(dot(p, vec2(13.0, -22.0)) + seconds * 6.0),
      sin(dot(p, vec2(26.0, 9.0)) - seconds * 5.0)
    );
    ripple += 0.4 * vec2(
      sin(dot(p, vec2(43.0, 31.0)) - seconds * 3.0),
      sin(dot(p, vec2(60.0, -19.0)) + seconds * 4.0)
    );
    float dye = texture2D(density, vUv + ripple * vec2(0.026, 0.035)).r;
    float mask = smoothstep(0.205, 0.231, dye);
    float edge = mask * (1.0 - smoothstep(0.235, 0.268, dye));
    vec4 plate = texture2D(artwork, vUv);
    vec3 surface = mix(plate.rgb, vec3(0.80, 0.90, 0.96), edge * 0.42);
    gl_FragColor = vec4(surface, plate.a * mask);
  }
`;

export function createFluidReveal(overlay, artwork, onContextLost) {
  const image = overlay.querySelector("[data-brain-art]");
  const plate = drawPlate(overlay.querySelector("#portrait-scalp path"), image, artwork);
  if (!plate) return null;

  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    premultipliedAlpha: false,
    powerPreference: "low-power",
  });
  if (!gl?.getExtension("EXT_color_buffer_float")) return null;

  const renderer = new THREE.WebGLRenderer({ canvas, context: gl, alpha: true });
  // Keep the page's photograph in the DOM. Only this small transparent layer is composited.
  canvas.className = "portrait-fluid";
  canvas.setAttribute("aria-hidden", "true");
  canvas.hidden = true;
  const photo = overlay.viewBox.baseVal;
  Object.assign(canvas.style, {
    left: `${100 * region.x / photo.width}%`,
    top: `${100 * region.y / photo.height}%`,
    width: `${100 * region.width / photo.width}%`,
    height: `${100 * region.height / photo.height}%`,
  });
  renderer.setSize(region.width, region.height, false);
  renderer.setClearColor(0, 0);
  renderer.autoClear = false;

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  const triangle = new THREE.Mesh(geometry);
  triangle.frustumCulled = false;
  const scene = new THREE.Scene();
  scene.add(triangle);

  function blit(material, target) {
    triangle.material = material;
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
  }

  function buffer(size, filter = THREE.LinearFilter) {
    return new THREE.WebGLRenderTarget(size, size, {
      minFilter: filter,
      magFilter: filter,
      type: THREE.HalfFloatType,
      depthBuffer: false,
      stencilBuffer: false,
    });
  }

  function pair(size, filter) {
    return {
      read: buffer(size, filter),
      write: buffer(size, filter),
      swap() {
        const previous = this.read;
        this.read = this.write;
        this.write = previous;
      },
    };
  }

  function pass(fragmentShader, values) {
    const uniforms = Object.fromEntries(Object.entries(values).map(([name, value]) => [name, { value }]));
    return new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader,
      uniforms,
      depthTest: false,
      depthWrite: false,
      blending: THREE.NoBlending,
    });
  }

  const simTexel = new THREE.Vector2(1 / settings.velocityGrid, 1 / settings.velocityGrid);
  const dyeTexel = new THREE.Vector2(1 / settings.dyeGrid, 1 / settings.dyeGrid);
  const velocity = pair(settings.velocityGrid);
  const dye = pair(settings.dyeGrid);
  const pressure = pair(settings.velocityGrid, THREE.NearestFilter);
  const divergence = buffer(settings.velocityGrid, THREE.NearestFilter);
  const stamp = pass(SPLAT_FRAG, {
    uTarget: null,
    aspectRatio: region.width / region.height,
    color: new THREE.Vector3(),
    point: new THREE.Vector2(),
    radius: settings.brushRadius,
    dyeLimit: 0,
  });
  const advect = pass(ADVECT_FRAG, {
    uVelocity: null, uSource: null, texelSize: simTexel, dt: 0, dissipation: 1, bfecc: 0,
  });
  const divergencePass = pass(DIVERGENCE_FRAG, { uVelocity: null, texelSize: simTexel });
  const solvePressure = pass(PRESSURE_FRAG, {
    uPressure: null, uDivergence: divergence.texture, texelSize: simTexel,
  });
  const project = pass(GRADIENT_SUBTRACT_FRAG, { uVelocity: null, uPressure: null, texelSize: simTexel });
  const reveal = pass(REVEAL_FRAG, { artwork: new THREE.CanvasTexture(plate), density: null, seconds: 0 });
  let lastStroke = null;
  let lastFrame = 0;
  let stroke = null;

  function clearBuffer(target) {
    renderer.setRenderTarget(target);
    renderer.clear(true, false, false);
  }

  function reset() {
    lastStroke = null;
    lastFrame = 0;
    stroke = null;
    canvas.hidden = true;
  }

  function clearFields() {
    for (const target of [velocity.read, velocity.write, dye.read, dye.write]) clearBuffer(target);
    renderer.setRenderTarget(null);
  }

  renderer.setRenderTarget(dye.read);
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
    renderer.dispose();
    return null;
  }

  function inject(point, previous) {
    const toX = (point.x - region.x) / region.width;
    const toY = 1 - (point.y - region.y) / region.height;
    const dx = previous ? (point.x - previous.x) / region.width : 0;
    const dy = previous ? (previous.y - point.y) / region.height : 0;
    const impulse = Math.hypot(dx, dy) * settings.mouseForce;
    const force = settings.mouseForce * Math.min(1, settings.maximumImpulse / (impulse || 1));
    const stamps = Math.min(3, Math.max(1, Math.ceil(Math.hypot(dx, dy) / 0.079)));
    const uniforms = stamp.uniforms;

    uniforms.point.value.set(toX, toY);
    uniforms.uTarget.value = velocity.read.texture;
    uniforms.color.value.set(dx * force, dy * force, 0);
    uniforms.dyeLimit.value = 0;
    blit(stamp, velocity.write);
    velocity.swap();

    // Interpolate locally so fast cursor movement leaves one continuous wake.
    uniforms.color.value.setScalar(settings.pigment / Math.sqrt(stamps));
    uniforms.dyeLimit.value = 0.94;
    for (let i = 1; i <= stamps; i++) {
      const gap = 1 - i / stamps;
      uniforms.point.value.set(toX - dx * gap, toY - dy * gap);
      uniforms.uTarget.value = dye.read.texture;
      blit(stamp, dye.write);
      dye.swap();
    }
  }

  function transport(field, texel, decay, elapsed) {
    const uniforms = advect.uniforms;
    uniforms.texelSize.value = texel;
    uniforms.uVelocity.value = velocity.read.texture;
    uniforms.uSource.value = field.read.texture;
    uniforms.dt.value = settings.advection * elapsed;
    uniforms.dissipation.value = Math.pow(decay, elapsed);
    blit(advect, field.write);
    field.swap();
  }

  function step(elapsed) {
    transport(velocity, simTexel, settings.velocityDecay, elapsed);
    transport(dye, dyeTexel, settings.dyeDecay, elapsed);

    divergencePass.uniforms.uVelocity.value = velocity.read.texture;
    blit(divergencePass, divergence);
    clearBuffer(pressure.read);
    for (let i = 0; i < settings.pressureIterations; i++) {
      solvePressure.uniforms.uPressure.value = pressure.read.texture;
      blit(solvePressure, pressure.write);
      pressure.swap();
    }

    project.uniforms.uVelocity.value = velocity.read.texture;
    project.uniforms.uPressure.value = pressure.read.texture;
    blit(project, velocity.write);
    velocity.swap();
  }

  canvas.addEventListener("webglcontextlost", () => {
    reset();
    canvas.remove();
    renderer.dispose();
    onContextLost();
  }, { once: true });
  overlay.before(canvas);

  return {
    move(point, previous) {
      if (lastStroke === null) clearFields();
      lastStroke = point.time;
      stroke = { point, previous };
    },
    paint(time) {
      if (lastStroke === null) return false;
      if (time - lastStroke > settings.settleTime) {
        reset();
        return false;
      }

      if (stroke) {
        inject(stroke.point, stroke.previous);
        stroke = null;
      }

      const elapsed = lastFrame ? Math.min((time - lastFrame) / (1000 / 60), 2) : 1;
      lastFrame = time;
      step(elapsed);
      reveal.uniforms.density.value = dye.read.texture;
      reveal.uniforms.seconds.value = time / 1000;
      blit(reveal, null);
      canvas.hidden = false;
      return true;
    },
    reset,
  };
}

function drawPlate(outline, image, artwork) {
  const canvas = document.createElement("canvas");
  canvas.width = region.width;
  canvas.height = region.height;
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.translate(-region.x, -region.y);
  context.clip(new Path2D(outline.getAttribute("d")));
  context.fillStyle = "rgba(25, 43, 62, 0.48)";
  context.fillRect(region.x, region.y, region.width, region.height);
  context.globalAlpha = 0.89;
  const dimensions = ["x", "y", "width", "height"].map((attribute) => Number(image.getAttribute(attribute)));
  context.drawImage(artwork, ...dimensions);
  return canvas;
}
