const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const coarsePointer = window.matchMedia("(pointer: coarse)");

const MAX_PULSES = 4;

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform vec2 uResolution;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uMouseActive;
  uniform float uReducedMotion;
  uniform float uIdleScan;
  uniform vec4 uPulses[4];

  float hash21(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  float sdSegment(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p - a;
    vec2 ba = b - a;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-5), 0.0, 1.0);
    return length(pa - ba * h);
  }

  // Exact 5 neon tetromino colors from the uploaded Pi logo
  vec3 piPalette(float t) {
    t = fract(t);
    vec3 pink   = vec3(1.000, 0.122, 0.431); // #ff1f6e
    vec3 orange = vec3(1.000, 0.420, 0.102); // #ff6b1a
    vec3 yellow = vec3(1.000, 0.902, 0.000); // #ffe600
    vec3 green  = vec3(0.000, 0.910, 0.333); // #00e855
    vec3 cyan   = vec3(0.000, 0.659, 1.000); // #00a8ff

    float x = t * 5.0;
    if (x < 1.0) return mix(pink, orange, smoothstep(0.0, 1.0, x));
    if (x < 2.0) return mix(orange, yellow, smoothstep(1.0, 2.0, x));
    if (x < 3.0) return mix(yellow, green, smoothstep(2.0, 3.0, x));
    if (x < 4.0) return mix(green, cyan, smoothstep(3.0, 4.0, x));
    return mix(cyan, pink, smoothstep(4.0, 5.0, x));
  }

  // Returns vec4(traceIntensity, viaRing, flowCoord, cellSeed)
  vec4 pcbLayer(vec2 fragPx, float cellSize, float lineWidth) {
    vec2 g = fragPx / cellSize;
    vec2 id = floor(g);
    vec2 uv = fract(g) - 0.5;

    float h = hash21(id);
    float h2 = hash21(id + 17.31);

    float d = 10.0;
    float via = 10.0;
    float flow = 0.0;

    if (h < 0.24) {
      d = min(d, sdSegment(uv, vec2(-0.5, 0.0), vec2(0.5, 0.0)));
      flow = uv.x + 0.5;
      if (h2 > 0.45) {
        float dir = h2 > 0.72 ? 0.5 : -0.5;
        d = min(d, sdSegment(uv, vec2(0.0, 0.0), vec2(0.0, dir)));
        via = min(via, abs(length(uv) - 0.11));
      }
    } else if (h < 0.48) {
      d = min(d, sdSegment(uv, vec2(0.0, -0.5), vec2(0.0, 0.5)));
      flow = uv.y + 0.5;
      if (h2 > 0.45) {
        float dir = h2 > 0.72 ? 0.5 : -0.5;
        d = min(d, sdSegment(uv, vec2(0.0, 0.0), vec2(dir, 0.0)));
        via = min(via, abs(length(uv) - 0.11));
      }
    } else if (h < 0.70) {
      float sx = h2 > 0.5 ? 1.0 : -1.0;
      float sy = hash21(id + 5.7) > 0.5 ? 1.0 : -1.0;
      vec2 p1 = vec2(-0.5 * sx, 0.0);
      vec2 p2 = vec2(-0.18 * sx, 0.0);
      vec2 p3 = vec2(0.0, 0.18 * sy);
      vec2 p4 = vec2(0.0, 0.5 * sy);
      d = min(d, sdSegment(uv, p1, p2));
      d = min(d, sdSegment(uv, p2, p3));
      d = min(d, sdSegment(uv, p3, p4));
      via = min(via, abs(length(uv - p2) - 0.085));
      flow = (uv.x * sx + uv.y * sy) * 0.5 + 0.5;
    } else if (h < 0.88) {
      d = min(d, sdSegment(uv, vec2(-0.5, -0.18), vec2(0.5, -0.18)));
      d = min(d, sdSegment(uv, vec2(-0.5, 0.18), vec2(0.5, 0.18)));
      via = min(via, abs(length(uv - vec2(0.0, -0.18)) - 0.075));
      via = min(via, abs(length(uv - vec2(0.0, 0.18)) - 0.075));
      flow = uv.x + 0.5 + step(0.0, uv.y) * 0.35;
    } else {
      d = min(d, sdSegment(uv, vec2(-0.5, 0.0), vec2(-0.16, 0.0)));
      d = min(d, sdSegment(uv, vec2(0.16, 0.0), vec2(0.5, 0.0)));
      d = min(d, sdSegment(uv, vec2(0.0, -0.5), vec2(0.0, -0.16)));
      d = min(d, sdSegment(uv, vec2(0.0, 0.16), vec2(0.0, 0.5)));
      vec2 box = abs(uv) - vec2(0.16);
      float boxEdge = abs(length(max(box, 0.0)) + min(max(box.x, box.y), 0.0));
      d = min(d, boxEdge);
      via = min(via, abs(length(uv) - 0.07));
      flow = length(uv) * 1.4;
    }

    float traceSharp = 1.0 - smoothstep(lineWidth, lineWidth + 0.028, d);
    float traceGlow  = 1.0 - smoothstep(lineWidth, lineWidth + 0.16, d);
    float viaSharp   = 1.0 - smoothstep(0.018, 0.045, via);

    float trace = clamp(traceSharp + traceGlow * 0.48, 0.0, 1.45);
    return vec4(trace, viaSharp, flow, h);
  }

  void main() {
    vec2 fragPx = gl_FragCoord.xy;
    vec2 aspectUv = fragPx / max(uResolution.x, uResolution.y);

    // Obsidian base matching uploaded Pi logo
    vec3 col = vec3(0.012, 0.012, 0.028);

    vec4 pcbMain = pcbLayer(fragPx, 64.0, 0.026);
    vec4 pcbSub  = pcbLayer(fragPx + vec2(32.0, 32.0), 32.0, 0.018);

    // Subtle tetromino block inlay grid (homage to Pi logo mosaic)
    vec2 blockId = floor(fragPx / 32.0);
    vec2 blockUv = fract(fragPx / 32.0);
    float blockHash = hash21(blockId + 3.14);
    float blockPad = step(0.12, blockUv.x) * step(blockUv.x, 0.88)
                   * step(0.12, blockUv.y) * step(blockUv.y, 0.88);
    float tetrominoMask = blockPad * smoothstep(0.62, 0.96, blockHash);

    float timeAnim = uReducedMotion > 0.5 ? 0.0 : uTime;
    float colorIdx = aspectUv.x * 0.72 + aspectUv.y * 0.48 + pcbMain.w * 0.25 + timeAnim * 0.055;
    vec3 neonColor = piPalette(colorIdx);
    vec3 subColor  = piPalette(colorIdx + 0.36);

    // Flowing animated energy packets
    float speedMain = 0.55 + pcbMain.w * 0.45;
    float dirMain   = pcbMain.w > 0.5 ? 1.0 : -1.0;
    float packet1   = fract(pcbMain.z * 0.75 + pcbMain.w * 3.1 - timeAnim * speedMain * dirMain);
    float pulseMain = smoothstep(0.66, 0.96, packet1) * smoothstep(1.0, 0.94, packet1);

    float packet2   = fract(pcbSub.z * 0.9 + pcbSub.w * 4.7 + timeAnim * 0.85);
    float pulseSub  = smoothstep(0.76, 0.97, packet2) * smoothstep(1.0, 0.95, packet2);

    // Cursor X-Ray reveal spotlight
    float distMouse = length(fragPx - uMouse);
    float cursorMask = (1.0 - smoothstep(32.0, 290.0, distMouse)) * uMouseActive;
    float cursorCore = (1.0 - smoothstep(0.0, 118.0, distMouse)) * uMouseActive;

    // Subtle idle scanner sweep (great for touch/mobile discovery)
    float sweepPos = fract(uTime * 0.085) * 1.6 - 0.3;
    float sweepCoord = (fragPx.x / max(uResolution.x, 1.0)) * 0.75 + (fragPx.y / max(uResolution.y, 1.0)) * 0.25;
    float idleSweep = (1.0 - smoothstep(0.0, 0.14, abs(sweepCoord - sweepPos))) * uIdleScan * (1.0 - uReducedMotion);

    // Multi-pulse click shockwave ring buffer (up to 4 simultaneous waves)
    float maxDiag = length(uResolution) * 1.05;
    float shockReveal = 0.0;
    vec3 shockRingCol = vec3(0.0);

    for (int i = 0; i < 4; i++) {
      vec4 p = uPulses[i];
      if (p.w > 0.5) {
        float age = p.z;
        float duration = 1.45;
        if (age >= 0.0 && age < duration) {
          float progress = age / duration;
          float waveRadius = pow(progress, 0.78) * maxDiag;
          float d = length(fragPx - p.xy);

          float ringWidth = mix(46.0, 92.0, progress);
          float ring = 1.0 - smoothstep(0.0, ringWidth, abs(d - waveRadius));
          float ringFade = 1.0 - smoothstep(0.55, 1.0, progress);

          float insideWave = 1.0 - smoothstep(waveRadius - 18.0, waveRadius + 10.0, d);
          float trailDecay = exp(-max(waveRadius - d, 0.0) / 520.0) * (1.0 - smoothstep(0.25, 1.0, progress));
          float wake = insideWave * trailDecay * 1.25;

          shockReveal = max(shockReveal, clamp(wake + ring * ringFade * 1.45, 0.0, 1.65));

          vec3 rColor = piPalette(progress * 0.9 + float(i) * 0.2 + aspectUv.x * 0.35);
          shockRingCol += rColor * ring * ringFade * 0.48;
        }
      }
    }

    float baseReveal = 0.048;
    float reveal = clamp(baseReveal + cursorMask * 0.98 + idleSweep * 0.32 + shockReveal, 0.0, 1.55);

    float mainTrace = pcbMain.x;
    float mainVia   = pcbMain.y;
    float subTrace  = pcbSub.x * 0.55;
    float subVia    = pcbSub.y * 0.45;

    vec3 circuitCol = vec3(0.0);
    circuitCol += neonColor * mainTrace * (0.36 * reveal);
    circuitCol += neonColor * mainVia   * (0.74 * reveal);
    circuitCol += subColor  * subTrace  * (0.20 * reveal);
    circuitCol += subColor  * subVia    * (0.38 * reveal);

    // Bright flowing energy pulses
    circuitCol += mix(neonColor, vec3(1.0), 0.72) * mainTrace * pulseMain * (1.55 * reveal + 0.09);
    circuitCol += mix(subColor, vec3(1.0), 0.55)  * subTrace  * pulseSub  * (1.00 * reveal + 0.04);

    // Tetromino block shimmer under cursor / pulse
    circuitCol += neonColor * tetrominoMask * (cursorCore * 0.16 + shockReveal * 0.09);
    circuitCol += neonColor * cursorCore * 0.065;

    // Leading shockwave flare across open board surface
    circuitCol += shockRingCol * (0.28 + mainTrace * 0.98 + mainVia * 0.78);

    // Subtle ambient nebula matching uploaded Pi logo edges
    float ambPink  = exp(-length(vUv - vec2(0.12, 0.92)) * 2.4) * 0.07;
    float ambCyan  = exp(-length(vUv - vec2(0.88, 0.86)) * 2.2) * 0.07;
    float ambGreen = exp(-length(vUv - vec2(0.50, 0.08)) * 2.3) * 0.045;
    col += vec3(1.0, 0.12, 0.43) * ambPink;
    col += vec3(0.0, 0.66, 1.0) * ambCyan;
    col += vec3(0.0, 0.91, 0.33) * ambGreen;

    col += circuitCol;

    vec2 vc = vUv - 0.5;
    float vig = 1.0 - smoothstep(0.44, 0.96, length(vc) * 1.15);
    col *= mix(0.68, 1.0, vig);

    gl_FragColor = vec4(col, 1.0);
  }
`;

async function bootCircuit() {
  const canvas = document.createElement("canvas");
  canvas.id = "circuit-bg";
  canvas.className = "circuit-trails";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);

  let THREE;
  let gsap = null;
  try {
    THREE = await import("https://esm.sh/three@0.171.0");
  } catch (error) {
    console.warn("Three.js CDN could not load; circuit shader disabled.", error);
    return;
  }

  try {
    const gsapMod = await import("https://esm.sh/gsap@3.12.7");
    gsap = gsapMod.gsap || gsapMod.default || null;
  } catch {
    gsap = null;
  }

  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const pointerTarget = { x: width * 0.5, y: height * 0.5 };
  const pointerSmooth = { x: width * 0.5, y: height * 0.5 };
  const pointerActive = { value: 0 };
  let activeTarget = 0;

  const pulses = Array.from({ length: MAX_PULSES }, () => ({
    x: 0,
    y: 0,
    age: 99,
    active: 0
  }));
  let nextPulse = 0;

  const uniforms = {
    uResolution: { value: new THREE.Vector2(width * dpr, height * dpr) },
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2(pointerSmooth.x * dpr, (height - pointerSmooth.y) * dpr) },
    uMouseActive: { value: 0 },
    uReducedMotion: { value: motionPreference.matches ? 1.0 : 0.0 },
    uIdleScan: { value: coarsePointer.matches ? 1.0 : 0.65 },
    uPulses: { value: pulses.map((p) => new THREE.Vector4(p.x, p.y, p.age, p.active)) }
  };

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      powerPreference: "high-performance"
    });
  } catch (error) {
    console.warn("WebGL unavailable for circuit background.", error);
    return;
  }

  renderer.setPixelRatio(dpr);
  renderer.setSize(width, height, false);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const geometry = new THREE.PlaneGeometry(2, 2);
  const material = new THREE.ShaderMaterial({
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    uniforms,
    depthWrite: false,
    depthTest: false
  });
  scene.add(new THREE.Mesh(geometry, material));

  const quickX = gsap ? gsap.quickTo(pointerSmooth, "x", { duration: 0.28, ease: "power3.out" }) : null;
  const quickY = gsap ? gsap.quickTo(pointerSmooth, "y", { duration: 0.28, ease: "power3.out" }) : null;

  function triggerPulse(clientX, clientY) {
    if (motionPreference.matches || document.hidden) return;
    const slot = pulses[nextPulse];
    slot.x = clientX * dpr;
    slot.y = (height - clientY) * dpr;
    slot.age = 0;
    slot.active = 1;
    nextPulse = (nextPulse + 1) % MAX_PULSES;
  }

  function onResize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    uniforms.uResolution.value.set(width * dpr, height * dpr);
  }

  function onPointerMove(event) {
    pointerTarget.x = event.clientX;
    pointerTarget.y = event.clientY;
    if (quickX && quickY) {
      quickX(event.clientX);
      quickY(event.clientY);
    }
    activeTarget = 1;
    if (gsap) {
      gsap.to(pointerActive, { value: 1, duration: 0.35, ease: "power2.out", overwrite: true });
    }
    uniforms.uIdleScan.value = 0.25;
  }

  function onPointerLeave() {
    activeTarget = 0;
    if (gsap) {
      gsap.to(pointerActive, { value: 0, duration: 0.9, ease: "power2.out", overwrite: true });
    }
    uniforms.uIdleScan.value = 0.65;
  }

  function onPointerDown(event) {
    triggerPulse(event.clientX, event.clientY);
  }

  window.addEventListener("resize", onResize, { passive: true });
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  document.addEventListener("mouseleave", onPointerLeave);
  window.addEventListener("pointerdown", onPointerDown, { passive: true });
  motionPreference.addEventListener("change", (event) => {
    uniforms.uReducedMotion.value = event.matches ? 1.0 : 0.0;
  });

  const clock = new THREE.Clock();
  function render() {
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!document.hidden) {
      uniforms.uTime.value += dt;

      if (!gsap) {
        pointerSmooth.x += (pointerTarget.x - pointerSmooth.x) * 0.14;
        pointerSmooth.y += (pointerTarget.y - pointerSmooth.y) * 0.14;
        pointerActive.value += (activeTarget - pointerActive.value) * 0.08;
      }

      uniforms.uMouse.value.set(pointerSmooth.x * dpr, (height - pointerSmooth.y) * dpr);
      uniforms.uMouseActive.value = pointerActive.value;

      for (let i = 0; i < MAX_PULSES; i++) {
        const p = pulses[i];
        if (p.active) {
          p.age += dt;
          if (p.age > 1.55) p.active = 0;
        }
        uniforms.uPulses.value[i].set(p.x, p.y, p.age, p.active);
      }

      renderer.render(scene, camera);
    }
    window.requestAnimationFrame(render);
  }

  window.requestAnimationFrame(render);
}

bootCircuit();
