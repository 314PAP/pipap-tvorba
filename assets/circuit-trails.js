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
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float sdSegment(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p - a;
    vec2 ba = b - a;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-5), 0.0, 1.0);
    return length(pa - ba * h);
  }

  float sdBox(vec2 p, vec2 b) {
    vec2 d = abs(p) - b;
    return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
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

  float edgeBit(vec2 cell, vec2 dir, float threshold) {
    // Canonical edge coordinate shared by adjacent cells
    vec2 key = cell * 2.0 + dir;
    return step(threshold, hash21(key));
  }

  // Evaluates traces, vias, and IC pads for a single cell (id) at local coords (uv)
  void evalPcbCell(vec2 id, vec2 uv, float edgeThreshold, inout float dTrace, inout float dVia, inout float dChip, inout float dHole) {
    float h = hash21(id + 11.7);
    float connE = edgeBit(id, vec2( 1.0,  0.0), edgeThreshold);
    float connW = edgeBit(id, vec2(-1.0,  0.0), edgeThreshold);
    float connN = edgeBit(id, vec2( 0.0,  1.0), edgeThreshold);
    float connS = edgeBit(id, vec2( 0.0, -1.0), edgeThreshold);
    float count = connE + connW + connN + connS;

    if (count < 0.5) {
      // Occasional isolated solder pad or micro-via
      if (h > 0.72) {
        float r = length(uv);
        dVia = min(dVia, abs(r - 0.065));
        dHole = min(dHole, r - 0.04);
      }
    } else if (count < 1.5) {
      // Single trace ending cleanly in a solder pad
      vec2 dir = vec2(connE - connW, connN - connS);
      dTrace = min(dTrace, sdSegment(uv, dir * 0.5, dir * 0.08));
      float r = length(uv);
      dVia = min(dVia, abs(r - 0.08));
      dHole = min(dHole, r - 0.048);
    } else if (count < 2.5) {
      if (connE * connW > 0.5) {
        dTrace = min(dTrace, sdSegment(uv, vec2(-0.5, 0.0), vec2(0.5, 0.0)));
        if (h > 0.84) {
          float r = length(uv);
          dVia = min(dVia, abs(r - 0.065));
          dHole = min(dHole, r - 0.036);
        }
      } else if (connN * connS > 0.5) {
        dTrace = min(dTrace, sdSegment(uv, vec2(0.0, -0.5), vec2(0.0, 0.5)));
        if (h > 0.84) {
          float r = length(uv);
          dVia = min(dVia, abs(r - 0.065));
          dHole = min(dHole, r - 0.036);
        }
      } else {
        // Clean 45-degree chamfered PCB bend
        vec2 pA = vec2(connE - connW, 0.0);
        vec2 pB = vec2(0.0, connN - connS);
        vec2 c1 = pA * 0.24;
        vec2 c2 = pB * 0.24;
        dTrace = min(dTrace, sdSegment(uv, pA * 0.5, c1));
        dTrace = min(dTrace, sdSegment(uv, c1, c2));
        dTrace = min(dTrace, sdSegment(uv, c2, pB * 0.5));
      }
    } else if (count < 3.5) {
      // T-junction: straight bus + 45-degree or perpendicular branch with compact via
      if (connE > 0.5) dTrace = min(dTrace, sdSegment(uv, vec2(0.5, 0.0), vec2(0.075, 0.0)));
      if (connW > 0.5) dTrace = min(dTrace, sdSegment(uv, vec2(-0.5, 0.0), vec2(-0.075, 0.0)));
      if (connN > 0.5) dTrace = min(dTrace, sdSegment(uv, vec2(0.0, 0.5), vec2(0.0, 0.075)));
      if (connS > 0.5) dTrace = min(dTrace, sdSegment(uv, vec2(0.0, -0.5), vec2(0.0, -0.075)));
      float r = length(uv);
      dVia = min(dVia, abs(r - 0.075));
      dHole = min(dHole, r - 0.042);
    } else {
      // 4-way hub: either an IC chip package or a precision via hub
      if (h > 0.45) {
        if (connE > 0.5) dTrace = min(dTrace, sdSegment(uv, vec2(0.5, 0.0), vec2(0.16, 0.0)));
        if (connW > 0.5) dTrace = min(dTrace, sdSegment(uv, vec2(-0.5, 0.0), vec2(-0.16, 0.0)));
        if (connN > 0.5) dTrace = min(dTrace, sdSegment(uv, vec2(0.0, 0.5), vec2(0.0, 0.16)));
        if (connS > 0.5) dTrace = min(dTrace, sdSegment(uv, vec2(0.0, -0.5), vec2(0.0, -0.16)));
        float box = sdBox(uv, vec2(0.16));
        dChip = min(dChip, abs(box));
        dHole = min(dHole, box - 0.01);
        // Pin-1 orientation dot
        dVia = min(dVia, length(uv - vec2(-0.09, 0.09)) - 0.018);
      } else {
        dTrace = min(dTrace, sdSegment(uv, vec2(-0.5, 0.0), vec2(-0.08, 0.0)));
        dTrace = min(dTrace, sdSegment(uv, vec2(0.08, 0.0), vec2(0.5, 0.0)));
        dTrace = min(dTrace, sdSegment(uv, vec2(0.0, -0.5), vec2(0.0, -0.08)));
        dTrace = min(dTrace, sdSegment(uv, vec2(0.0, 0.08), vec2(0.0, 0.5)));
        float r = length(uv);
        dVia = min(dVia, abs(r - 0.08));
        dHole = min(dHole, r - 0.045);
      }
    }
  }

  // Seamless 3x3 neighborhood PCB layer: vec4(trace, via+chip, flow, drillMask)
  vec4 pcbLayer(vec2 fragPx, float cellSize, float lineWidth, float edgeThreshold) {
    vec2 g = fragPx / cellSize;
    vec2 id = floor(g);
    vec2 uv = fract(g) - 0.5;

    float dTrace = 10.0;
    float dVia   = 10.0;
    float dChip  = 10.0;
    float dHole  = 10.0;

    for (int oy = -1; oy <= 1; oy++) {
      for (int ox = -1; ox <= 1; ox++) {
        vec2 offset = vec2(float(ox), float(oy));
        evalPcbCell(id + offset, uv - offset, edgeThreshold, dTrace, dVia, dChip, dHole);
      }
    }

    float traceSharp = 1.0 - smoothstep(lineWidth, lineWidth + 0.018, dTrace);
    float traceGlow  = 1.0 - smoothstep(lineWidth, lineWidth + 0.085, dTrace);
    float viaSharp   = 1.0 - smoothstep(0.014, 0.032, dVia);
    float chipSharp  = 1.0 - smoothstep(0.012, 0.028, dChip);

    float trace = clamp(traceSharp + traceGlow * 0.34, 0.0, 1.35);
    float pads  = clamp(viaSharp + chipSharp * 0.9, 0.0, 1.25);
    float drill = 1.0 - smoothstep(-0.008, 0.008, dHole);
    float flow  = (g.x + g.y) * 0.32;
    return vec4(trace, pads, flow, drill);
  }

  void main() {
    vec2 fragPx = gl_FragCoord.xy;
    vec2 aspectUv = fragPx / max(uResolution.x, uResolution.y);

    // Obsidian base matching uploaded Pi logo
    vec3 col = vec3(0.012, 0.012, 0.028);

    vec4 pcbMain = pcbLayer(fragPx, 72.0, 0.021, 0.44);
    vec4 pcbSub  = pcbLayer(fragPx + vec2(18.0, 18.0), 36.0, 0.015, 0.54);

    // Subtle PCB fiberglass solder-mask weave
    float weave = (sin(fragPx.x * 0.35) * sin(fragPx.y * 0.35)) * 0.5 + 0.5;
    col += vec3(0.003, 0.008, 0.012) * weave;

    float timeAnim = uReducedMotion > 0.5 ? 0.0 : uTime;
    float colorIdx = aspectUv.x * 0.72 + aspectUv.y * 0.48 + timeAnim * 0.055;
    vec3 neonColor = piPalette(colorIdx);
    vec3 subColor  = piPalette(colorIdx + 0.36);

    // Flowing animated energy packets (continuous across cell boundaries)
    float packet1   = fract(pcbMain.z - timeAnim * 0.42);
    float pulseMain = smoothstep(0.68, 0.96, packet1) * smoothstep(1.0, 0.94, packet1);

    float packet2   = fract((fragPx.x - fragPx.y) / 110.0 + timeAnim * 0.48);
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
    float mainDrill = pcbMain.w;
    float subTrace  = pcbSub.x * 0.34;
    float subVia    = pcbSub.y * 0.28;

    vec3 circuitCol = vec3(0.0);
    circuitCol += subColor  * subTrace  * (0.18 * reveal);
    circuitCol += subColor  * subVia    * (0.28 * reveal);
    // Darken inner layer inside main IC packages & via drill holes
    circuitCol *= (1.0 - mainDrill * 0.85);
    circuitCol += neonColor * mainTrace * (0.42 * reveal);
    circuitCol += neonColor * mainVia   * (0.78 * reveal);

    // Bright flowing energy pulses (pure neon without white washout)
    circuitCol += mix(neonColor, piPalette(colorIdx + 0.14), 0.38) * 1.45 * mainTrace * pulseMain * (1.45 * reveal + 0.08);
    circuitCol += mix(subColor, piPalette(colorIdx + 0.52), 0.38) * 1.10 * subTrace  * pulseSub  * (0.55 * reveal + 0.02);

    // Subtle cursor core glow
    circuitCol += neonColor * cursorCore * 0.05;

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
