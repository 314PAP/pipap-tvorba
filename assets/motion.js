if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const cards = [...document.querySelectorAll(".story:not([hidden]), .project-row:not([hidden])")]
    .filter((card) => !card.closest("details:not([open])"))
    .slice(0, 8);

  if (cards.length) {
    try {
      const { animate, stagger } = await import("https://cdn.jsdelivr.net/npm/motion@12.23.24/+esm");
      animate(cards, {
        opacity: [0.55, 1],
        y: [12, 0],
        filter: ["blur(3px)", "blur(0px)"]
      }, {
        delay: stagger(0.055),
        duration: 0.48,
        ease: [0.16, 1, 0.3, 1]
      });
    } catch (error) {
      console.error("Motion library could not be loaded", error);
    }
  }
}
