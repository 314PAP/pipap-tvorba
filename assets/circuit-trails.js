const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

if (finePointer.matches) {
  const canvas = document.createElement("canvas");
  canvas.className = "circuit-trails";
  canvas.setAttribute("aria-hidden", "true");

  const context = canvas.getContext("2d");
  if (!context) {
    console.error("Circuit trails are unavailable because canvas could not be initialized.");
  } else {
    document.body.prepend(canvas);

    const trails = [];
    const trailLifetime = 2300;
    const pulseLifetime = 3000;
    const maxTrails = 30;
    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let animationFrame = 0;
    let lastPoint = null;
    let pulse = null;

    function resizeCanvas() {
      pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      trails.length = 0;
      pulse = null;
      lastPoint = null;
    }

    function drawPath(points, color, opacity, now, lineWidth, energy = false) {
      context.beginPath();
      context.moveTo(points[0][0], points[0][1]);
      for (let index = 1; index < points.length; index++) {
        context.lineTo(points[index][0], points[index][1]);
      }

      context.strokeStyle = color.replace("ALPHA", opacity.toFixed(3));
      context.lineWidth = lineWidth;
      context.lineJoin = "round";
      context.lineCap = "round";
      context.shadowColor = color.replace("ALPHA", (opacity * 0.8).toFixed(3));
      context.shadowBlur = energy ? 10 * opacity : 6 * opacity;
      context.stroke();

      if (energy) {
        context.setLineDash([2, 15]);
        context.lineDashOffset = -now * 0.035;
        context.strokeStyle = `rgba(190, 255, 190, ${opacity * 0.9})`;
        context.lineWidth = Math.max(1, lineWidth * 0.8);
        context.stroke();
        context.setLineDash([]);
        context.lineDashOffset = 0;
      }
      context.shadowBlur = 0;
    }

    function drawTrail(trail, now) {
      const progress = (now - trail.createdAt) / trailLifetime;
      const opacity = Math.max(0, 1 - progress);
      for (const route of trail.routes) {
        drawPath(route.points, route.color, opacity * route.opacity, now, 1.8, true);
      }

      context.beginPath();
      context.arc(trail.x, trail.y, 2.5 * opacity, 0, Math.PI * 2);
      context.fillStyle = `rgba(0, 208, 0, ${opacity})`;
      context.shadowColor = `rgba(0, 208, 0, ${opacity})`;
      context.shadowBlur = 12 * opacity;
      context.fill();
      context.shadowBlur = 0;
    }

    function boardRoutes() {
      const extentX = Math.min(width * 0.46, 620);
      const extentY = Math.min(height * 0.43, 360);
      const routes = [];

      for (const horizontal of [-1, 1]) {
        for (const vertical of [-1, 1]) {
          routes.push({
            color: "rgba(0, 208, 0, ALPHA)",
            points: [
              [horizontal * 30, vertical * 9],
              [horizontal * 76, vertical * 9],
              [horizontal * 76, vertical * extentY * 0.52],
              [horizontal * extentX * 0.64, vertical * extentY * 0.52],
              [horizontal * extentX * 0.64, vertical * extentY],
              [horizontal * extentX, vertical * extentY]
            ]
          });
        }
      }

      routes.push(
        {
          color: "rgba(0, 128, 208, ALPHA)",
          points: [[0, -23], [0, -extentY * 0.68], [extentX * 0.28, -extentY * 0.68], [extentX * 0.28, -extentY]]
        },
        {
          color: "rgba(0, 128, 208, ALPHA)",
          points: [[0, 23], [0, extentY * 0.68], [-extentX * 0.28, extentY * 0.68], [-extentX * 0.28, extentY]]
        },
        {
          color: "rgba(240, 112, 0, ALPHA)",
          points: [[-23, 0], [-extentX * 0.72, 0], [-extentX * 0.72, -extentY * 0.24], [-extentX, -extentY * 0.24]]
        },
        {
          color: "rgba(240, 112, 0, ALPHA)",
          points: [[23, 0], [extentX * 0.72, 0], [extentX * 0.72, extentY * 0.24], [extentX, extentY * 0.24]]
        }
      );
      return routes;
    }

    function drawBoard(now) {
      const elapsed = now - pulse.createdAt;
      if (elapsed >= pulseLifetime) {
        pulse = null;
        canvas.classList.remove("circuit-trails--revealing");
        return;
      }

      const expandDuration = 800;
      const holdDuration = 600;
      const contractProgress = Math.max(0, (elapsed - expandDuration - holdDuration) / (pulseLifetime - expandDuration - holdDuration));
      const expansion = Math.min(1, elapsed / expandDuration);
      const easeOut = 1 - (1 - expansion) ** 3;
      const scale = elapsed < expandDuration ? easeOut : 1 - contractProgress ** 1.4;
      const opacity = elapsed < expandDuration + holdDuration
        ? 1
        : Math.max(0, 1 - contractProgress);
      const routes = boardRoutes();

      context.save();
      context.translate(pulse.x, pulse.y);
      context.scale(scale, scale);

      for (const route of routes) {
        drawPath(route.points, route.color, opacity * 0.42, now, 2.1);
        drawPath(route.points, route.color, opacity * 0.92, now, 1.5, true);

        const endpoint = route.points[route.points.length - 1];
        context.beginPath();
        context.arc(endpoint[0], endpoint[1], 3.2, 0, Math.PI * 2);
        context.fillStyle = route.color.replace("ALPHA", opacity.toFixed(3));
        context.shadowColor = route.color.replace("ALPHA", opacity.toFixed(3));
        context.shadowBlur = 12 * opacity;
        context.fill();
      }

      context.shadowBlur = 0;
      context.strokeStyle = `rgba(0, 208, 0, ${opacity})`;
      context.fillStyle = `rgba(3, 7, 4, ${opacity * 0.92})`;
      context.lineWidth = 1.5;
      context.beginPath();
      context.roundRect(-31, -23, 62, 46, 5);
      context.fill();
      context.stroke();

      for (let pin = -1; pin <= 1; pin++) {
        const offset = pin * 12;
        context.beginPath();
        context.moveTo(-31, offset);
        context.lineTo(-38, offset);
        context.moveTo(31, offset);
        context.lineTo(38, offset);
        context.stroke();
      }
      context.strokeStyle = `rgba(0, 128, 208, ${opacity * 0.9})`;
      context.beginPath();
      context.roundRect(-12, -8, 24, 16, 2);
      context.stroke();
      context.beginPath();
      context.arc(0, 0, 2.5, 0, Math.PI * 2);
      context.fillStyle = `rgba(240, 224, 0, ${opacity})`;
      context.fill();
      context.restore();
    }

    function render(now) {
      animationFrame = 0;
      context.clearRect(0, 0, width, height);

      for (let index = trails.length - 1; index >= 0; index--) {
        const trail = trails[index];
        if (now - trail.createdAt >= trailLifetime) {
          trails.splice(index, 1);
        } else {
          drawTrail(trail, now);
        }
      }

      if (pulse) drawBoard(now);
      if (trails.length || pulse) animationFrame = window.requestAnimationFrame(render);
    }

    function requestRender() {
      if (!animationFrame) animationFrame = window.requestAnimationFrame(render);
    }

    function clearTrails() {
      trails.length = 0;
      pulse = null;
      lastPoint = null;
      canvas.classList.remove("circuit-trails--revealing");
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      context.clearRect(0, 0, width, height);
    }

    function addTrail(event) {
      if (motionPreference.matches || document.hidden || event.pointerType !== "mouse") return;
      if (lastPoint && Math.hypot(event.clientX - lastPoint.x, event.clientY - lastPoint.y) < 22) return;

      const direction = event.movementX < 0 ? -1 : 1;
      const side = Math.random() < 0.5 ? -1 : 1;
      const length = 76 + Math.random() * 62;
      const branchLength = 34 + Math.random() * 42;
      const x = event.clientX;
      const y = event.clientY;
      const bendX = x + direction * 18;
      const bendY = y + side * branchLength;

      trails.push({
        createdAt: performance.now(),
        x,
        y,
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
          },
          {
            color: "rgba(240, 224, 0, ALPHA)",
            opacity: 0.58,
            points: [[bendX, bendY], [bendX, bendY + side * 20], [bendX + direction * 30, bendY + side * 20]]
          }
        ]
      });
      if (trails.length > maxTrails) trails.shift();
      lastPoint = { x, y };
      requestRender();
    }

    function revealBoard(event) {
      if (motionPreference.matches || document.hidden || event.detail === 0) return;
      pulse = { x: event.clientX, y: event.clientY, createdAt: performance.now() };
      canvas.classList.add("circuit-trails--revealing");
      requestRender();
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas, { passive: true });
    window.addEventListener("pointermove", addTrail, { passive: true });
    window.addEventListener("click", revealBoard, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) clearTrails();
    });
    motionPreference.addEventListener("change", (event) => {
      if (event.matches) clearTrails();
    });
  }
}
