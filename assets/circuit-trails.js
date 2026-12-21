const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
const svgNamespace = "http://www.w3.org/2000/svg";

if (finePointer.matches) {
  const canvas = document.createElement("canvas");
  canvas.className = "circuit-trails";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);

  const context = canvas.getContext("2d");
  if (!context) console.error("Circuit trails are unavailable because canvas could not be initialized.");

  const board = document.createElementNS(svgNamespace, "svg");
  board.classList.add("circuit-board-reveal");
  board.setAttribute("aria-hidden", "true");
  board.setAttribute("preserveAspectRatio", "none");
  board.style.clipPath = "inset(50% 50% 50% 50%)";
  document.body.append(board);

  const motionLibrary = import("https://cdn.jsdelivr.net/npm/motion@12.23.24/+esm")
    .then(({ animate, stagger }) => ({ animate, stagger }))
    .catch((error) => {
      console.error("Circuit board motion library could not be loaded.", error);
      return null;
    });

  const trails = [];
  const trailLifetime = 2300;
  const maxTrails = 30;
  const colors = ["#00d000", "#0080d0", "#f07000", "#f0e000"];
  let width = 0;
  let height = 0;
  let pixelRatio = 1;
  let animationFrame = 0;
  let lastPoint = null;
  let drawPaths = [];
  let energyPaths = [];
  let components = [];
  let activeAnimations = [];
  let exitTimer = 0;
  let revealSequence = 0;

  function resizeCanvas() {
    pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context?.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    trails.length = 0;
    lastPoint = null;
  }

  function makeSvgElement(name, attributes = {}) {
    const element = document.createElementNS(svgNamespace, name);
    for (const [attribute, value] of Object.entries(attributes)) {
      element.setAttribute(attribute, value);
    }
    return element;
  }

  function pathData(points) {
    return points.map(([x, y], index) => `${index ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  }

  function addTrace(points, color) {
    const data = pathData(points);
    const glow = makeSvgElement("path", {
      d: data,
      fill: "none",
      stroke: color,
      "stroke-opacity": "0.08",
      "stroke-width": "8",
      "stroke-linecap": "square",
      "vector-effect": "non-scaling-stroke"
    });
    const trace = makeSvgElement("path", {
      d: data,
      fill: "none",
      stroke: color,
      "stroke-opacity": "0.62",
      "stroke-width": "1.3",
      "stroke-linecap": "square",
      "stroke-linejoin": "round",
      "vector-effect": "non-scaling-stroke"
    });
    const energy = makeSvgElement("path", {
      d: data,
      fill: "none",
      stroke: "#c4ffc0",
      "stroke-opacity": "0.9",
      "stroke-width": "1.2",
      "stroke-dasharray": "2 38",
      "vector-effect": "non-scaling-stroke"
    });
    drawPaths.push(glow, trace);
    energyPaths.push(energy);
    board.append(glow, trace, energy);
  }

  function addComponent(x, y, color) {
    const group = makeSvgElement("g", { opacity: "0" });
    group.append(
      makeSvgElement("rect", {
        x: x - 22,
        y: y - 14,
        width: 44,
        height: 28,
        rx: 2,
        fill: "#030704",
        "fill-opacity": "0.82",
        stroke: color,
        "stroke-width": "1.3"
      }),
      makeSvgElement("rect", {
        x: x - 8,
        y: y - 5,
        width: 16,
        height: 10,
        rx: 1,
        fill: "none",
        stroke: color,
        "stroke-width": "1"
      })
    );

    for (const pin of [-8, 0, 8]) {
      group.append(
        makeSvgElement("path", {
          d: `M${x - 22} ${y + pin}h-7 M${x + 22} ${y + pin}h7`,
          fill: "none",
          stroke: color,
          "stroke-width": "1.2"
        })
      );
    }

    components.push(group);
    board.append(group);
  }

  function buildBoard() {
    cancelBoardReveal();
    board.replaceChildren();
    board.setAttribute("viewBox", `0 0 ${width} ${height}`);
    drawPaths = [];
    energyPaths = [];
    components = [];

    const rowOffsets = [0.018, -0.02, 0.022, -0.018];
    const rows = [0.18, 0.4, 0.62, 0.84];
    rows.forEach((fraction, index) => {
      const y = height * fraction;
      const jog = height * rowOffsets[index];
      addTrace([
        [0, y],
        [width * 0.16, y],
        [width * 0.16, y + jog],
        [width * 0.39, y + jog],
        [width * 0.39, y],
        [width * 0.64, y],
        [width * 0.64, y - jog],
        [width * 0.84, y - jog],
        [width * 0.84, y],
        [width, y]
      ], colors[index % colors.length]);
    });

    const columns = [0.18, 0.39, 0.61, 0.82];
    columns.forEach((fraction, index) => {
      const x = width * fraction;
      const jog = width * (index % 2 ? -0.014 : 0.014);
      addTrace([
        [x, 0],
        [x, height * 0.18],
        [x + jog, height * 0.18],
        [x + jog, height * 0.42],
        [x, height * 0.42],
        [x, height * 0.66],
        [x - jog, height * 0.66],
        [x - jog, height * 0.82],
        [x, height * 0.82],
        [x, height]
      ], colors[(index + 1) % colors.length]);
    });

    for (let index = 0; index < 4; index++) {
      const x = width * (0.12 + index * 0.23);
      const y = height * (0.26 + (index % 2) * 0.34);
      const direction = index % 2 ? 1 : -1;
      addTrace([
        [x, y],
        [x, y + direction * height * 0.08],
        [Math.min(width, x + width * 0.06), y + direction * height * 0.08]
      ], colors[(index + 2) % colors.length]);
    }

    [
      [0.22, 0.23],
      [0.72, 0.25],
      [0.39, 0.73],
      [0.82, 0.77]
    ].forEach(([x, y], index) => {
      addComponent(width * x, height * y, colors[index % colors.length]);
    });
  }

  function drawTrail(trail, now) {
    const opacity = Math.max(0, 1 - (now - trail.createdAt) / trailLifetime);
    for (const route of trail.routes) {
      context.beginPath();
      context.moveTo(route.points[0][0], route.points[0][1]);
      for (let index = 1; index < route.points.length; index++) {
        context.lineTo(route.points[index][0], route.points[index][1]);
      }
      context.strokeStyle = route.color.replace("ALPHA", (opacity * route.opacity).toFixed(3));
      context.lineWidth = 1.8;
      context.lineJoin = "round";
      context.lineCap = "round";
      context.shadowColor = route.color.replace("ALPHA", (opacity * 0.8).toFixed(3));
      context.shadowBlur = 8 * opacity;
      context.stroke();
      context.setLineDash([2, 15]);
      context.lineDashOffset = -now * 0.035;
      context.strokeStyle = `rgba(190, 255, 190, ${opacity * route.opacity})`;
      context.lineWidth = 1.2;
      context.stroke();
      context.setLineDash([]);
      context.shadowBlur = 0;
    }
  }

  function render(now) {
    animationFrame = 0;
    if (!context) return;
    context.clearRect(0, 0, width, height);

    for (let index = trails.length - 1; index >= 0; index--) {
      const trail = trails[index];
      if (now - trail.createdAt >= trailLifetime) {
        trails.splice(index, 1);
      } else {
        drawTrail(trail, now);
      }
    }
    if (trails.length) animationFrame = window.requestAnimationFrame(render);
  }

  function requestRender() {
    if (context && !animationFrame) animationFrame = window.requestAnimationFrame(render);
  }

  function stopBoardAnimations() {
    window.clearTimeout(exitTimer);
    exitTimer = 0;
    for (const animation of activeAnimations) animation.stop();
    activeAnimations = [];
  }

  function cancelBoardReveal() {
    revealSequence++;
    stopBoardAnimations();
    board.style.opacity = "0";
    board.style.clipPath = "inset(50% 50% 50% 50%)";
  }

  function startExit(sequence, motion, collapsedClip) {
    if (sequence !== revealSequence) return;
    stopBoardAnimations();

    const retract = motion.animate(drawPaths, {
      pathLength: [1, 0]
    }, {
      duration: 0.72,
      delay: motion.stagger(0.012),
      ease: [0.7, 0, 0.84, 0]
    });
    const fade = motion.animate(energyPaths, {
      opacity: [0.9, 0]
    }, {
      duration: 0.45,
      ease: "easeIn"
    });
    const shrink = motion.animate(board, {
      clipPath: ["inset(0% 0% 0% 0%)", collapsedClip],
      opacity: [1, 0]
    }, {
      duration: 0.82,
      ease: [0.7, 0, 0.84, 0],
      onComplete: () => {
        if (sequence !== revealSequence) return;
        board.style.clipPath = collapsedClip;
      }
    });
    activeAnimations = [retract, fade, shrink];
  }

  function revealBoard(event) {
    if (motionPreference.matches || document.hidden || event.detail === 0) return;
    const sequence = ++revealSequence;
    stopBoardAnimations();

    const x = Math.min(Math.max(event.clientX, 0), width);
    const y = Math.min(Math.max(event.clientY, 0), height);
    const collapsedClip = `inset(${(y / height) * 100}% ${((width - x) / width) * 100}% ${((height - y) / height) * 100}% ${(x / width) * 100}%)`;
    const fullClip = "inset(0% 0% 0% 0%)";
    board.style.clipPath = collapsedClip;
    board.style.opacity = "0";

    motionLibrary.then((motion) => {
      if (!motion || sequence !== revealSequence || motionPreference.matches || document.hidden) return;

      const expand = motion.animate(board, {
        clipPath: [collapsedClip, fullClip],
        opacity: [0, 1]
      }, {
        duration: 1.3,
        ease: [0.16, 1, 0.3, 1]
      });
      const draw = motion.animate(drawPaths, {
        pathLength: [0, 1]
      }, {
        duration: 1.1,
        delay: motion.stagger(0.018),
        ease: [0.16, 1, 0.3, 1]
      });
      const showEnergy = motion.animate(energyPaths, {
        opacity: [0, 0.9]
      }, {
        duration: 0.4,
        delay: motion.stagger(0.025),
        ease: "easeOut"
      });
      const showComponents = motion.animate(components, {
        opacity: [0, 0.92]
      }, {
        duration: 0.42,
        delay: motion.stagger(0.09),
        ease: "easeOut"
      });
      const energyFlow = motion.animate(energyPaths, {
        strokeDashoffset: [0, -47]
      }, {
        duration: 1.2,
        ease: "linear",
        repeat: Infinity
      });

      activeAnimations = [expand, draw, showEnergy, showComponents, energyFlow];
      exitTimer = window.setTimeout(() => {
        startExit(sequence, motion, collapsedClip);
      }, 2100);
    }).catch((error) => {
      if (sequence === revealSequence) {
        board.style.opacity = "0";
        console.error("Circuit board reveal failed.", error);
      }
    });
  }

  function addTrail(event) {
    if (motionPreference.matches || document.hidden || event.pointerType !== "mouse") return;
    if (lastPoint && Math.hypot(event.clientX - lastPoint.x, event.clientY - lastPoint.y) < 22) return;

    const direction = event.movementX < 0 ? -1 : 1;
    const side = Math.random() < 0.5 ? -1 : 1;
    const x = event.clientX;
    const y = event.clientY;
    const bendX = x + direction * 18;
    const bendY = y + side * (34 + Math.random() * 42);
    const length = 76 + Math.random() * 62;

    trails.push({
      createdAt: performance.now(),
      routes: [
        {
          color: "rgba(0, 208, 0, ALPHA)",
          opacity: 0.9,
          points: [[x, y], [bendX, y], [bendX, bendY], [x + direction * length, bendY]]
        },
        {
          color: "rgba(0, 128, 208, ALPHA)",
          opacity: 0.68,
          points: [[x + direction * 38, y], [x + direction * 38, y - side * 22], [x + direction * 76, y - side * 22]]
        }
      ]
    });
    if (trails.length > maxTrails) trails.shift();
    lastPoint = { x, y };
    requestRender();
  }

  resizeCanvas();
  buildBoard();
  window.addEventListener("resize", () => {
    resizeCanvas();
    buildBoard();
  }, { passive: true });
  window.addEventListener("pointermove", addTrail, { passive: true });
  window.addEventListener("click", revealBoard, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) return;
    trails.length = 0;
    lastPoint = null;
    cancelBoardReveal();
    if (animationFrame) window.cancelAnimationFrame(animationFrame);
    animationFrame = 0;
    context?.clearRect(0, 0, width, height);
  });
  motionPreference.addEventListener("change", (event) => {
    if (!event.matches) return;
    trails.length = 0;
    lastPoint = null;
    cancelBoardReveal();
    if (animationFrame) window.cancelAnimationFrame(animationFrame);
    animationFrame = 0;
    context?.clearRect(0, 0, width, height);
  });
}
