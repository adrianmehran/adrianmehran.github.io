export function showBrainLoader(photo, pending, progress) {
  const panel = document.createElement("div");
  panel.className = "brain-loading";
  panel.setAttribute("role", "progressbar");
  panel.setAttribute("aria-label", document.documentElement.lang === "fr" ? "Chargement du portrait" : "Loading portrait");
  panel.innerHTML = `
    <div class="brain-loading__curtain"></div>
    <div class="brain-loading__brain" aria-hidden="true">
      <img src="img/brain-atlas.webp" alt="">
      <div class="brain-loading__fill"></div>
    </div>
    <span class="brain-loading__percent" aria-hidden="true"></span>
  `;
  document.body.append(panel);

  const brain = panel.querySelector(".brain-loading__brain");
  const percent = panel.querySelector(".brain-loading__percent");
  const abort = new AbortController();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let model;
  let finished = false;
  let frame = 0;
  let level = 0;
  let lastCount = -1;

  function draw() {
    const target = progress();
    level += (target - level) * .16;
    if (Math.abs(level - target) < .003) level = target;
    const count = Math.round(level * 100);
    if (count !== lastCount) {
      lastCount = count;
      percent.textContent = `${count}%`;
      panel.setAttribute("aria-valuenow", count);
      panel.style.setProperty("--fill-level", `${count}%`);
    }
    model?.draw(level, performance.now());
    if (!finished || level < target) frame = requestAnimationFrame(draw);
  }

  async function finish(ready) {
    if (finished) return;
    finished = true;
    clearTimeout(deadline);
    cancelAnimationFrame(frame);
    if (ready) {
      level = 1;
      draw();
    }
    const hero = photo.closest(".hero");
    const image = photo.getBoundingClientRect();
    const x = image.left + image.width * (968 / 1931);
    const y = image.top + image.height * (222 / 1509);
    const land = ready && photo.naturalWidth && !reduced.matches && !hero.classList.contains("is-diving")
      && scrollY <= 50 && y > 0 && y < innerHeight;
    panel.classList.add("is-leaving");

    if (land) {
      const box = brain.getBoundingClientRect();
      const dx = x - box.left - box.width / 2;
      const dy = y - box.top - box.height / 2;
      const scale = image.width * (430 / 1931) / box.width;
      const flight = brain.animate([
        { transform: "translate3d(0,0,0) scale(1)", opacity: 1 },
        { transform: `translate3d(${dx}px,${dy}px,0) scale(${scale})`, opacity: .94, offset: .86 },
        { transform: `translate3d(${dx}px,${dy}px,0) scale(${scale})`, opacity: 0 },
      ], { duration: 720, easing: "cubic-bezier(.58,.04,.32,1)", fill: "forwards" });
      flight.finished.then(() => {
        if (hero.classList.contains("is-diving")) return;
        const plate = hero.querySelector(".hero__brain-dive");
        plate.animate([{ opacity: .8 }, { opacity: .75, offset: .3 }, { opacity: 0 }], 640);
      }).catch(() => {});
      await flight.finished.catch(() => {});
    } else {
      await panel.animate([{ opacity: 1 }, { opacity: 0 }], { duration: reduced.matches ? 1 : 220, fill: "forwards" }).finished.catch(() => {});
    }

    abort.abort();
    model?.dispose();
    panel.remove();
  }

  const deadline = setTimeout(() => finish(false), 5000);
  pending.then(finish);
  createModel(brain, abort.signal).then((view) => {
    if (finished) view?.dispose();
    else model = view;
  }).catch(() => {});
  draw();
}

async function createModel(container, signal) {
  if (!("DecompressionStream" in window)) return null;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
  if (!context) return null;

  const [THREE, response] = await Promise.all([
    import("./assets/vendor/three-r160.module.mjs"),
    fetch(new URL("./assets/cortex-fsaverage5.bin.gz", import.meta.url), { signal, priority: "low" }),
  ]);
  if (!response.ok || !response.body || signal.aborted) return null;
  const bytes = await new Response(response.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  if (signal.aborted) return null;

  const header = new DataView(bytes);
  const coordinateCount = header.getUint32(0, true);
  const indexCount = header.getUint32(4, true);
  const packed = new Int16Array(bytes, 8, coordinateCount);
  const positions = Float32Array.from(packed, (value) => value / 64);
  const indices = new Uint16Array(bytes, 8 + coordinateCount * 2, indexCount);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setIndex(new THREE.BufferAttribute(indices, 1));
  geometry.center();
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox;

  const fillHeight = { value: min.y };
  const material = new THREE.MeshStandardMaterial({ color: 0xb9cbd4, roughness: .48, side: THREE.DoubleSide });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.fillHeight = fillHeight;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 cortexPoint;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\ncortexPoint = position;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 cortexPoint;\nuniform float fillHeight;")
      .replace("#include <color_fragment>", `#include <color_fragment>
        float waterline = fillHeight + 1.1 * sin(cortexPoint.x * .09 + cortexPoint.z * .065);
        float submerged = 1.0 - smoothstep(waterline - 1.35, waterline + 1.35, cortexPoint.y);
        diffuseColor.rgb *= mix(vec3(.25, .31, .40), vec3(.73, 1.05, 1.19), submerged);
        diffuseColor.rgb += vec3(.16, .37, .44) * (1.0 - smoothstep(.3, 2.8, abs(cortexPoint.y - waterline)));
      `);
  };
  const mesh = new THREE.Mesh(geometry, material);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-116, 116, 84, -84, 1, 1500);
  camera.position.z = 370;
  const key = new THREE.DirectionalLight(0xfff0e2, 2.75);
  key.position.set(-110, 150, 210);
  const rim = new THREE.DirectionalLight(0x9bc8fb, 2);
  rim.position.set(65, 75, -100);
  scene.add(mesh, key, rim, new THREE.HemisphereLight(0xd0e3ff, 0x4d5574, 1.6));

  const renderer = new THREE.WebGLRenderer({ canvas, context });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(144, 104, false);
  context.canvas.addEventListener("webglcontextlost", () => container.classList.remove("has-mesh"), { once: true });
  container.append(canvas);
  container.classList.add("has-mesh");
  const start = performance.now();

  return {
    draw(level, now) {
      if (context.isContextLost()) return;
      fillHeight.value = min.y - 2 + (max.y - min.y + 4) * level;
      mesh.rotation.set(.12, -.46 * (1 - level) + .11 * Math.sin((now - start) * .0016), -.075);
      renderer.render(scene, camera);
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
