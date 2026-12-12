import { getStroke } from "./assets/vendor/perfect-freehand-1.2.3.mjs";

const hero = document.querySelector(".hero");
const overlay = document.querySelector("#portrait-reveal");
const toggle = document.querySelector(".portrait-reveal__touch");

if (hero && overlay && toggle) {
  const artUrl = new URL("./img/brain-atlas.webp", import.meta.url);
  const preload = new Image();
  preload.onload = () => {
    overlay.querySelector("[data-brain-art]").setAttribute("href", artUrl.href);
    bindReveal(hero, overlay, toggle, preload);
  };
  preload.src = artUrl.href;
}

function bindReveal(hero, overlay, toggle, artwork) {
  const portrait = overlay.previousElementSibling;
  const touchTarget = toggle;
  const lens = overlay.querySelector("[data-liquid-lens]");
  const tail = overlay.querySelector("[data-liquid-tail]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const { width, height } = overlay.viewBox.baseVal;

  // Coordinates use the unchanged photograph's pixel space at every viewport.
  const head = { x: 968, y: 222, rx: 310, ry: 210 };
  const trailDuration = 150;
  const trailLength = 224;
  const strokeOptions = {
    size: 206,
    thinning: 0.85,
    smoothing: 0.76,
    streamline: 0.18,
    simulatePressure: false,
    start: { taper: 70 },
    last: true,
  };

  let samples = [];
  let pendingPointer = null;
  let center = head;
  let hovered = false;
  let pinned = false;
  let stationary = false;
  let opacity = 0;
  let animation = 0;
  let previousFrame = 0;
  let fluid = null;
  let startedFluid = false;
  let touch = null;

  function prepareFluid() {
    if (startedFluid || reducedMotion.matches) return;
    startedFluid = true;
    import("./portrait-fluid.mjs").then(({ createFluidReveal }) => {
      fluid = createFluidReveal(overlay, artwork, () => {
        fluid = null;
        schedule();
      });
      if (fluid && hovered && !pinned && !reducedMotion.matches) {
        fluid.move({ ...center, time: performance.now() }, null);
        schedule();
      }
    }).catch(() => {
      // The SVG reveal also works when WebGL or the fluid module is unavailable.
      fluid = null;
    });
  }

  function drawLens(x, y, rx, ry, angle = 0) {
    lens.setAttribute("cx", x);
    lens.setAttribute("cy", y);
    lens.setAttribute("rx", rx);
    lens.setAttribute("ry", ry);
    if (angle) lens.setAttribute("transform", `rotate(${angle} ${x} ${y})`);
    else lens.removeAttribute("transform");
  }

  function drawMovingLens(time) {
    const recent = samples.find((point) => point !== center && time - point.time < 72);
    if (!recent) {
      drawLens(center.x, center.y, 109, 101);
      return;
    }

    const dx = center.x - recent.x;
    const dy = center.y - recent.y;
    const stretch = Math.min(20, Math.hypot(dx, dy) * 0.19) * (1 - (time - recent.time) / 72);
    const angle = Math.atan2(dy, dx) * 180 / Math.PI;
    drawLens(center.x, center.y, 109 + stretch, 101 - stretch * 0.3, angle);
  }

  function samplePointer(time) {
    const box = portrait.getBoundingClientRect();
    const point = {
      x: (pendingPointer.x - box.left) * width / box.width,
      y: (pendingPointer.y - box.top) * height / box.height,
      time,
    };
    pendingPointer = null;

    const headDistance = Math.hypot((point.x - head.x) / head.rx, (point.y - head.y) / head.ry);
    if (headDistance > 1 || !Number.isFinite(headDistance)) {
      hovered = false;
      return;
    }

    const distance = Math.hypot(point.x - center.x, point.y - center.y);
    const previous = hovered && distance <= trailLength && time - center.time < 190 ? center : null;
    if (!previous) {
      samples = [];
    }
    hovered = true;
    center = point;

    if (!reducedMotion.matches) {
      prepareFluid();
      if (fluid) {
        fluid.move(point, previous);
        return;
      }
      const last = samples.at(-1);
      if (!last || Math.hypot(point.x - last.x, point.y - last.y) >= 5) {
        samples.push(point);
      }
    }
  }

  function drawTail(time) {
    const points = [];
    let remaining = trailLength;
    let next = center;
    for (let i = samples.length - 1; i >= 0; i--) {
      const point = samples[i];
      remaining -= Math.hypot(point.x - next.x, point.y - next.y);
      if (remaining < 0 || time - point.time > trailDuration) break;
      const freshness = 1 - (time - point.time) / trailDuration;
      points.unshift([point.x, point.y, 0.14 + freshness * 0.86]);
      next = point;
    }

    if (points.length < 2) {
      tail.removeAttribute("d");
      return points.length;
    }
    points.push([center.x, center.y, 1]);
    tail.setAttribute("d", outlinePath(getStroke(points, strokeOptions)));
    return points.length;
  }

  function paint(time) {
    animation = 0;
    const delta = previousFrame ? Math.min(time - previousFrame, 48) : 16;
    previousFrame = time;
    if (pendingPointer && !pinned) samplePointer(time);

    if (fluid && !pinned && !reducedMotion.matches && (hovered || !stationary || opacity === 0)) {
      stationary = false;
      opacity = 0;
      overlay.style.opacity = 0;
      if (fluid.paint(time)) schedule();
      else previousFrame = 0;
      return;
    }

    const visible = pinned || hovered;
    const target = visible ? 1 : 0;
    if (visible) stationary = pinned || reducedMotion.matches;
    const response = visible ? 34 : 15;
    opacity = reducedMotion.matches ? target : target + (opacity - target) * Math.exp(-response * delta / 1000);
    if (Math.abs(opacity - target) < 0.01) opacity = target;
    overlay.style.opacity = opacity;

    let trailing = false;
    if (opacity > 0) {
      if (stationary) {
        // The fixed reveal covers the entire atlas, including the brainstem.
        drawLens(head.x, head.y + 9, 306, 215);
        tail.removeAttribute("d");
      } else {
        samples = samples.filter((point) => time - point.time <= trailDuration);
        drawMovingLens(time);
        trailing = drawTail(time) > 2;
      }
    } else {
      tail.removeAttribute("d");
    }

    if (opacity !== target || trailing) schedule();
    else previousFrame = 0;
  }

  function schedule() {
    if (!animation) animation = window.requestAnimationFrame(paint);
  }

  function leave() {
    hovered = false;
    pendingPointer = null;
    if (!pinned && opacity > 0) schedule();
  }

  function setPinned(value) {
    pinned = value;
    hovered = false;
    pendingPointer = null;
    samples = [];
    fluid?.reset();
    toggle.setAttribute("aria-pressed", String(value));
    schedule();
  }

  function followTouch(event) {
    if (event.pointerId !== touch?.id) return false;
    if (touch.dragged) return true;

    const dx = Math.abs(event.clientX - touch.x);
    const dy = Math.abs(event.clientY - touch.y);
    if (Math.hypot(dx, dy) < 8) return false;
    if (dy > dx) {
      touch = null;
      return false;
    }
    touch.dragged = true;
    return true;
  }

  if (touchTarget) {
    Object.assign(touchTarget.style, {
      left: `${100 * (head.x - head.rx) / width}%`,
      top: `${100 * (head.y - head.ry) / height}%`,
      width: `${200 * head.rx / width}%`,
      height: `${200 * head.ry / height}%`,
    });
    touchTarget.hidden = false;
    touchTarget.addEventListener("pointerdown", (event) => {
      if (event.pointerType !== "touch" || !event.isPrimary) return;
      leave();
      touch = { id: event.pointerId, x: event.clientX, y: event.clientY, dragged: false };
    });
    touchTarget.addEventListener("pointerup", (event) => {
      if (event.pointerId !== touch?.id) return;
      const { dragged } = touch;
      touch = null;
      if (!dragged) setPinned(!pinned);
      else requestAnimationFrame(() => { if (!touch) leave(); });
    });
  }

  hero.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch" && (!followTouch(event) || reducedMotion.matches)) return;
    if (pinned) return;
    pendingPointer = { x: event.clientX, y: event.clientY };
    schedule();
  }, { passive: true });
  hero.addEventListener("pointerleave", leave);
  hero.addEventListener("pointercancel", (event) => {
    if (event.pointerId === touch?.id) touch = null;
    leave();
  });
  window.addEventListener("scroll", leave, { passive: true });
  window.addEventListener("resize", leave);
  window.addEventListener("blur", () => {
    touch = null;
    leave();
  });
  reducedMotion.addEventListener("change", () => {
    fluid?.reset();
    schedule();
  });
  toggle.addEventListener("click", (event) => {
    if (event.detail === 0) setPinned(!pinned);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && pinned) setPinned(false);
  });
  toggle.hidden = false;
}

function outlinePath(points) {
  if (!points.length) return "";
  const rounded = (num) => num.toFixed(1);
  const curves = points.map(([x, y], i) => {
    const [nextX, nextY] = points[(i + 1) % points.length];
    return `Q${rounded(x)},${rounded(y)} ${rounded((x + nextX) / 2)},${rounded((y + nextY) / 2)}`;
  });
  const [firstX, firstY] = points[0];
  const [lastX, lastY] = points.at(-1);
  return `M${rounded((firstX + lastX) / 2)},${rounded((firstY + lastY) / 2)}${curves.join("")}Z`;
}
