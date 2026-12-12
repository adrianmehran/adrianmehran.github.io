const motionAllowed = window.matchMedia("(any-hover: hover) and (prefers-reduced-motion: no-preference)");

for (const link of document.querySelectorAll(".hero__magnet")) {
  function reset() {
    link.classList.remove("is-attracted");
    link.style.removeProperty("--magnet-x");
    link.style.removeProperty("--magnet-y");
  }

  link.addEventListener("pointermove", (event) => {
    if (!motionAllowed.matches || event.pointerType === "touch") return;

    // Measure the fixed link, while its visual surface follows the pointer.
    const box = link.getBoundingClientRect();
    const x = event.clientX - (box.left + box.width / 2);
    const y = event.clientY - (box.top + box.height / 2);
    link.classList.add("is-attracted");
    link.style.setProperty("--magnet-x", `${Math.max(-11, Math.min(11, x * 0.22))}px`);
    link.style.setProperty("--magnet-y", `${Math.max(-7, Math.min(7, y * 0.3))}px`);
  }, { passive: true });

  link.addEventListener("pointerleave", reset);
  link.addEventListener("pointercancel", reset);
  window.addEventListener("blur", reset);
  window.addEventListener("scroll", reset, { passive: true });
  motionAllowed.addEventListener("change", reset);
}
