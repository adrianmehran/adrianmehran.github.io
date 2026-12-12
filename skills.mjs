const reduced = matchMedia("(prefers-reduced-motion: reduce)");

function setupRow(row) {
  const viewport = row.querySelector(".skillWindow");
  const track = row.querySelector(".skillTrack");
  const list = track.firstElementChild;
  const control = row.querySelector(".skillControl");
  const label = control.querySelector("span");
  const speed = row.dataset.direction === "left" ? 22 : -22;
  let period = 0;
  let offset = 0;
  let velocity = speed;
  let drag = null;
  let paused = false;
  let visible = false;
  let frame = 0;
  let previousTime = 0;

  function move(distance) {
    if (!period) return;
    offset = ((offset + distance) % period + period) % period;
    track.style.transform = `translate3d(${-offset}px,0,0)`;
  }

  function tick(now) {
    const dt = Math.min((now - previousTime) / 1000, .05);
    previousTime = now;
    velocity = speed + (velocity - speed) * Math.exp(-5.4 * dt);
    move(velocity * dt);
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    const run = visible && !document.hidden && !paused && !drag && period > 0;
    if (run && !frame) {
      previousTime = performance.now();
      frame = requestAnimationFrame(tick);
    } else if (!run && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }

  // The original list remains accessible. Repeat only enough to cover the seam.
  function measure() {
    const width = reduced.matches ? 0 : list.getBoundingClientRect().width;
    const copies = width ? Math.ceil(viewport.clientWidth / width) : 0;
    while (track.childElementCount > copies + 1) track.lastElementChild.remove();
    while (track.childElementCount < copies + 1) {
      const copy = list.cloneNode(true);
      copy.setAttribute("aria-hidden", "true");
      track.append(copy);
    }
    offset = period ? offset * width / period : 0;
    period = width;
    if (period) move(0);
    else track.style.removeProperty("transform");
    sync();
  }

  function motionMode() {
    row.classList.toggle("is-looping", !reduced.matches);
    control.hidden = reduced.matches;
    if (reduced.matches) {
      viewport.removeAttribute("tabindex");
      drag = null;
    } else viewport.tabIndex = 0;
    measure();
  }

  function pause(value) {
    paused = value;
    velocity = speed;
    control.classList.toggle("is-paused", paused);
    label.dataset.i18n = paused ? "skills.play" : "skills.pause";
    label.textContent = t(label.dataset.i18n);
    sync();
  }

  control.addEventListener("click", () => pause(!paused));
  viewport.addEventListener("keydown", event => {
    if (!period) return;
    if (event.key === " ") pause(!paused);
    else if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      velocity = speed;
      move(Math.min(viewport.clientWidth * .6, 220) * (event.key === "ArrowRight" ? 1 : -1));
    } else return;
    event.preventDefault();
  });

  viewport.addEventListener("pointerdown", event => {
    if (!period || !event.isPrimary || event.button !== 0 || drag) return;
    viewport.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, x: event.clientX, time: event.timeStamp };
    velocity = 0;
    sync();
  });
  viewport.addEventListener("pointermove", event => {
    if (event.pointerId !== drag?.id) return;
    const delta = drag.x - event.clientX;
    const elapsed = Math.max(8, event.timeStamp - drag.time);
    velocity = .45 * velocity + .55 * Math.max(-850, Math.min(850, delta * 1000 / elapsed));
    drag.x = event.clientX;
    drag.time = event.timeStamp;
    move(delta);
  });
  function release(event) {
    if (event.pointerId !== drag?.id) return;
    if (event.type !== "pointerup" || event.timeStamp - drag.time > 90) velocity = 0;
    drag = null;
    sync();
  }
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    viewport.addEventListener(type, release);
  }

  const size = new ResizeObserver(measure);
  size.observe(viewport);
  size.observe(list);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(viewport);
  reduced.addEventListener("change", motionMode);
  document.addEventListener("visibilitychange", sync);
  motionMode();
}

document.querySelectorAll(".skillRow").forEach(setupRow);
