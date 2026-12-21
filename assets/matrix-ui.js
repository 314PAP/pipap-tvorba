const MATRIX_CHARS = "01<>[]{}/\\#$π";
const TARGET_SELECTOR = ".site-nav a, .filter-button, .primary-link, .secondary-link, .copy-button";
const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointerQuery = window.matchMedia("(pointer: fine)");

const activeAnimations = new WeakMap();

function scrambleElement(el) {
  if (motionQuery.matches) return;
  if (!el || el.childElementCount > 0) return;

  const original = el.dataset.matrixText ?? el.textContent;
  if (!original || original.trim().length < 2) return;
  el.dataset.matrixText = original;

  const prevId = activeAnimations.get(el);
  if (prevId) window.cancelAnimationFrame(prevId);

  const start = performance.now();
  const duration = 240;

  function step(now) {
    if (motionQuery.matches) {
      el.textContent = original;
      activeAnimations.delete(el);
      return;
    }

    const progress = Math.min((now - start) / duration, 1);
    const revealedCount = Math.floor(progress * original.length);
    let out = "";

    for (let i = 0; i < original.length; i++) {
      const ch = original[i];
      if (ch === " " || i < revealedCount) {
        out += ch;
      } else {
        out += MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)];
      }
    }

    el.textContent = out;

    if (progress < 1) {
      activeAnimations.set(el, window.requestAnimationFrame(step));
    } else {
      el.textContent = original;
      activeAnimations.delete(el);
    }
  }

  activeAnimations.set(el, window.requestAnimationFrame(step));
}

document.addEventListener("pointerenter", (event) => {
  if (!finePointerQuery.matches) return;
  const target = event.target instanceof Element ? event.target.closest(TARGET_SELECTOR) : null;
  if (target) scrambleElement(target);
}, true);

document.addEventListener("focusin", (event) => {
  const target = event.target instanceof Element ? event.target.closest(TARGET_SELECTOR) : null;
  if (target) scrambleElement(target);
}, true);
