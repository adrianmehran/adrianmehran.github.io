const sequence = document.querySelector(".hero-sequence");
const hero = sequence.querySelector(".hero");
const visual = hero.querySelector(".hero__visual");
const photo = visual.querySelector("img");
const art = hero.querySelector("[data-brain-art]");
const view = art.ownerSVGElement.viewBox.baseVal;
const brainWidth = art.width.baseVal.value / view.width;
const brainHeight = art.height.baseVal.value / view.height;
const centerX = art.x.baseVal.value / view.width + brainWidth / 2;
const centerY = art.y.baseVal.value / view.height + brainHeight / 2;
sequence.style.setProperty("--brain-origin", `${centerX * 100}% ${centerY * 100}%`);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");

const clamp = (value) => Math.min(1, Math.max(0, value));
const ease = (start, end, value) => {
  const t = clamp((value - start) / (end - start));
  return t * t * (3 - 2 * t);
};

let frame = 0;
let distance = 1;
let pinTop = 0;
let header = 0;
let previousProgress = 0;
let lastFrameTime = 0;
let wasAtTop = scrollY <= 1;

function measure() {
  if (reduced.matches) {
    sequence.classList.remove("has-dive");
    hero.classList.remove("is-diving", "is-entering");
    hero.removeAttribute("style");
    sequence.style.removeProperty("--dive-background");
    previousProgress = 0;
    return;
  }

  header = document.querySelector(".topbar").offsetHeight;
  distance = Math.round(Math.max(365, Math.min(775, innerHeight * 0.88)));
  pinTop = Math.min(header, innerHeight - hero.offsetHeight);
  sequence.style.setProperty("--pin-top", `${pinTop}px`);
  sequence.style.setProperty("--dive-distance", `${distance}px`);
  sequence.classList.add("has-dive");
  previousProgress = -1;
  schedule();
}

function paint(time) {
  frame = 0;
  wasAtTop = scrollY <= 1;
  if (reduced.matches) return;
  const bounds = sequence.getBoundingClientRect();
  const target = clamp((pinTop - bounds.top) / distance);
  const elapsed = Math.min(32, time - lastFrameTime);
  lastFrameTime = time;

  // Smooth large wheel and swipe steps without delaying jumps to other sections.
  let progress = target;
  if (previousProgress >= 0 && target > 0 && bounds.bottom > innerHeight / 2) {
    const delta = target - previousProgress;
    const step = elapsed / 280;
    if (Math.abs(delta) > step) {
      progress = previousProgress + Math.sign(delta) * step;
      schedule();
    }
  }
  if (progress === previousProgress) return;
  previousProgress = progress;

  const head = visual.getBoundingClientRect();
  const focusX = head.left + head.width * centerX;
  const focusY = head.top + head.height * centerY;
  // Fit the unmasked atlas to the visible hero, even on short or narrow screens.
  const availableHeight = Math.min(innerHeight, pinTop + hero.offsetHeight) - header;
  const availableWidth = hero.clientWidth;
  const fit = .88 * Math.min(
    availableWidth / (head.width * brainWidth),
    availableHeight / (head.height * brainHeight)
  );
  const framing = ease(.04, .56, progress);
  const zoom = .22 * framing + .78 * ease(.29, .80, progress);
  const scale = 1 + (fit - 1) * zoom;
  const x = (availableWidth * .5 - focusX) * framing;
  const y = (header + availableHeight * .5 - focusY) * framing;
  const visualOpacity = 1 - ease(.82, 1, progress);

  hero.classList.toggle("is-diving", progress > 0);
  if (progress > .04) hero.classList.remove("is-entering");
  hero.style.setProperty("--portrait-camera", progress ? `translate3d(${x}px,${y}px,0) scale(${scale})` : "none");
  hero.style.setProperty("--first-line-exit", `${-110 * ease(.02, .21, progress)}%`);
  hero.style.setProperty("--second-line-exit", `${-110 * ease(.07, .27, progress)}%`);
  hero.style.setProperty("--dive-copy", 1 - ease(.1, .32, progress));
  hero.style.setProperty("--dive-visual", visualOpacity);
  hero.style.setProperty("--dive-photo", 1 - ease(.36, .65, progress));
  hero.style.setProperty("--dive-brain", ease(.055, .27, progress));
  sequence.style.setProperty("--dive-background", ease(.37, .65, progress) * visualOpacity);
  hero.style.setProperty("--line-visibility", progress >= .33 ? "hidden" : "visible");
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(paint);
}

const opening = !reduced.matches && scrollY < 40 && (!location.hash || location.hash === "#home");
if (opening) {
  hero.classList.add("is-entering");
  setTimeout(() => hero.classList.remove("is-entering"), 1020);
}

measure();
window.addEventListener("scroll", schedule, { passive: true });
window.addEventListener("resize", () => {
  const keepHomeAtTop = wasAtTop && (!location.hash || location.hash === "#home");
  measure();
  if (keepHomeAtTop) {
    requestAnimationFrame(() => {
      if (scrollY > 1 && (!location.hash || location.hash === "#home")) {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    });
  }
}, { passive: true });
// Defer layout changes until the navbar has finished measuring the page.
new ResizeObserver(() => requestAnimationFrame(measure)).observe(hero);
reduced.addEventListener("change", measure);

const atlas = new Image();
atlas.src = new URL("./img/brain-atlas.webp", import.meta.url).href;
const readiness = [
  photo.decode(),
  atlas.decode(),
  document.fonts.load('900 1em Epilogue'),
  document.fonts.load('500 1em "Instrument Sans"'),
];

let remaining = readiness.length;
let loaded = 0;
const pending = new Promise((resolve) => {
  for (const asset of readiness) {
    asset.then(() => { loaded += 1; }, () => {}).then(() => {
      remaining -= 1;
      if (!remaining) resolve(loaded === readiness.length);
    });
  }
});

// A single pass of the existing brain plate hints at the interactive area.
// On a slow load the loader's landing already serves this purpose.
let loaderStarted = false;
if (opening) {
  const intro = new AbortController();
  const { signal } = intro;
  const target = hero.querySelector(".portrait-reveal__touch");
  const cancel = () => intro.abort();
  for (const event of ["pointerenter", "pointerdown", "focus"]) {
    target.addEventListener(event, cancel, { signal });
  }
  window.addEventListener("scroll", cancel, { passive: true, signal });
  reduced.addEventListener("change", cancel, { signal });

  const entrance = new Promise(resolve => setTimeout(resolve, 1050));
  Promise.all([pending, entrance]).then(async ([ready]) => {
    const bounds = target.getBoundingClientRect();
    if (!ready || loaderStarted || signal.aborted || document.hidden || !bounds.height ||
        bounds.top >= innerHeight || bounds.bottom <= 0 || hero.classList.contains("is-diving")) {
      return cancel();
    }
    const hint = hero.querySelector(".hero__brain-dive").animate([
      { clipPath: "ellipse(0% 0% at 43% 16%)", opacity: 0 },
      { clipPath: "ellipse(9% 9% at 46% 15%)", opacity: .9, offset: .19 },
      { clipPath: "ellipse(18% 16% at 50% 15%)", opacity: 1, offset: .41 },
      { clipPath: "ellipse(18% 16% at 50% 15%)", opacity: 1, offset: .64 },
      { clipPath: "ellipse(8% 8% at 55% 14%)", opacity: .8, offset: .84 },
      { clipPath: "ellipse(0% 0% at 59% 13%)", opacity: 0 }
    ], { duration: 1750, easing: "ease-in-out" });
    signal.addEventListener("abort", () => hint.cancel(), { once: true });
    await hint.finished.catch(() => {});
    cancel();
  });
}

setTimeout(async () => {
  if (!remaining || reduced.matches || scrollY > 50 || document.hidden) return;
  const { showBrainLoader } = await import("./brain-loader.mjs");
  if (remaining && !document.hidden && scrollY <= 50 && !reduced.matches) {
    loaderStarted = true;
    showBrainLoader(photo, pending, () => loaded / readiness.length);
  }
}, 650);
