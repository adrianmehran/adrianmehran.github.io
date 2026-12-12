const dialog = document.querySelector("#exhibition");
const open = document.querySelector("[data-exhibit-open]");
const close = dialog.querySelector(".gallery__close");
const skip = dialog.querySelector(".gallery__heading button");
const original = dialog.querySelector(".gallery__text");
const art = dialog.querySelector("img");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let frame;
let preview;

function finish() {
  cancelAnimationFrame(frame);
  preview?.remove();
  preview = null;
  original.classList.remove("sr-only");
  if (document.activeElement === skip) close.focus({ preventScroll: true });
  skip.hidden = true;
}

function typeReflection() {
  // Keep the entire submitted text available to screen readers throughout.
  preview = original.cloneNode(true);
  preview.setAttribute("aria-hidden", "true");
  let length = 0;
  const lines = Array.from(preview.children, paragraph => {
    const text = paragraph.textContent;
    const start = length;
    length += text.length;
    const visible = document.createTextNode("");
    const rest = document.createElement("span");
    rest.style.visibility = "hidden";
    rest.textContent = text;
    paragraph.replaceChildren(visible, rest);
    return { text, start, visible, rest };
  });
  original.after(preview);
  original.classList.add("sr-only");
  skip.hidden = false;
  const startTime = performance.now() + 850;
  function tick(now) {
    const count = Math.floor((now - startTime) * length / 5600);
    if (count >= length) return finish();
    for (const line of lines) {
      const n = Math.min(count - line.start, line.text.length);
      if (n <= line.visible.length) continue;
      line.visible.data = line.text.slice(0, n);
      line.rest.textContent = line.text.slice(n);
    }
    frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
}

open.hidden = false;
open.addEventListener("click", async () => {
  dialog.showModal();
  dialog.scrollTop = 0;
  await art.decode().catch(() => {});
  if (!dialog.open || dialog.classList.contains("lit")) return;
  dialog.classList.add("lit");
  if (!reduced.matches) typeReflection();
});
skip.addEventListener("click", finish);
reduced.addEventListener("change", finish);
close.addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener("close", () => {
  finish();
  dialog.classList.remove("lit");
});
