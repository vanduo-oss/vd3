/**
 * Vanduo Framework — Water Field WebGL engine
 *
 * Clean-room golden-angle harmonic domain-warped fluid shader with a GPU-native
 * concentric ripple ring buffer. Binds live to Vanduo theme tokens
 * (`--vd-color-primary`, `--vd-neutral-*`, `--vd-bg-primary`) and `--vd-water-*`
 * customization variables.
 */

const MAX_RIPPLES = 12;
const RIPPLE_LIFETIME_SEC = 2.4;
const MIN_RIPPLE_INTERVAL_MS = 28;
const MAX_PIXEL_RATIO = 1.5;

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG = `
precision mediump float;

#define GOLDEN_ANGLE 2.39996323
#define MAX_RIPPLES 12

uniform float uTime;
uniform vec2 uResolution;
uniform vec3 uColor1;
uniform vec3 uColor2;
uniform vec3 uColor3;
uniform vec3 uColor4;
uniform vec3 uBase;
uniform float uSpeed;
uniform float uIntensity;
uniform float uGrain;
uniform float uDistort;
uniform float uScale;
uniform float uPrimaryWeight;
uniform float uNeutralWeight;
uniform float uAlpha;
uniform vec4 uRipples[MAX_RIPPLES];

varying vec2 vUv;

mat2 rot2(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c);
}

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float waveHarmonic(vec2 p, float t) {
  float acc = 0.0;
  float amp = 0.52;
  vec2 q = p;
  for (int i = 0; i < 4; i++) {
    float freq = float(i + 1);
    acc += amp * sin(q.x * freq + t * (0.618 + 0.17 * freq)) * cos(q.y * freq - t * (0.382 + 0.13 * freq));
    q = rot2(GOLDEN_ANGLE) * (q * 1.28);
    amp *= 0.618;
  }
  return acc;
}

vec2 computeRippleDisplacement(vec2 uv, float t, out float crest) {
  vec2 disp = vec2(0.0);
  crest = 0.0;
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  for (int i = 0; i < MAX_RIPPLES; i++) {
    vec4 r = uRipples[i];
    if (r.w <= 0.0) continue;
    float age = t - r.z;
    if (age < 0.0 || age > 2.4) continue;
    vec2 diff = uv - r.xy;
    diff.x *= aspect;
    float dist = length(diff);
    float radius = age * 0.42;
    float band = exp(-pow((dist - radius) * 10.5, 2.0));
    float fade = (1.0 - age / 2.4) * r.w;
    float wave = sin((dist - radius) * 34.0) * band * fade;
    vec2 dir = dist > 0.0001 ? normalize(diff) : vec2(0.0);
    disp += dir * wave * 0.045 * uDistort;
    crest += abs(wave) * 0.35;
  }
  return disp;
}

void main() {
  float t = uTime * uSpeed;
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 centered = (vUv - 0.5) * vec2(aspect, 1.0) * (2.2 * uScale);

  float rippleCrest = 0.0;
  vec2 rippleDisp = computeRippleDisplacement(vUv, uTime, rippleCrest);
  vec2 p = centered + rippleDisp * 2.5;

  // Two-stage golden-angle domain warp
  vec2 warpA = vec2(
    waveHarmonic(p + vec2(0.0, t * 0.18), t),
    waveHarmonic(rot2(GOLDEN_ANGLE) * p + vec2(t * 0.14, 1.618), t * 0.85)
  );
  vec2 warpB = vec2(
    waveHarmonic(p + warpA * 1.45 + vec2(2.1, -0.8), t * 0.72),
    waveHarmonic(p - warpA * 1.25 + vec2(-1.3, 2.4), t * 0.91)
  );

  float field = waveHarmonic(p + warpB * 1.6, t * 0.65);
  float band1 = smoothstep(-0.75, 0.75, field + warpA.x * 0.45);
  float band2 = smoothstep(-0.65, 0.65, warpB.y - warpA.y * 0.35);
  float sheen = smoothstep(0.15, 0.88, abs(warpA.x - warpB.y));

  vec3 primaryMix = mix(uColor1, uColor3, band1) * uPrimaryWeight;
  vec3 neutralMix = mix(uColor2, uColor4, band2) * uNeutralWeight;
  vec3 fluid = mix(neutralMix, primaryMix, clamp(0.35 + 0.45 * band1 + 0.25 * sheen, 0.0, 1.0));
  fluid += mix(uColor3, uColor1, sheen) * (sheen * 0.22 + rippleCrest * 0.32) * uPrimaryWeight;
  fluid *= uIntensity;

  float radial = smoothstep(0.08, 0.95, length(vUv - 0.5));
  vec3 color = mix(uBase, fluid, mix(0.88, 0.42, radial * 0.65));

  float grainVal = (hash21(gl_FragCoord.xy + fract(uTime * 17.3)) - 0.5) * 2.0;
  color += grainVal * uGrain;
  color = clamp(color, vec3(0.0), vec3(1.0));

  gl_FragColor = vec4(color, uAlpha);
}
`;

export type Rgb = [number, number, number];

export interface WaterFieldOptions {
  /** When true, draw a static frame with no motion or pointer ripples. */
  reducedMotion?: boolean;
  /** Element whose computed styles supply theme + `--vd-water-*` knobs. */
  styleRoot?: HTMLElement | null;
}

export interface WaterFieldEngine {
  start: () => void;
  stop: () => void;
  destroy: () => void;
  syncThemeColors: (root?: HTMLElement) => void;
  syncKnobs: (root?: HTMLElement) => void;
  onPointer: (clientX: number, clientY: number) => void;
  resize: () => void;
}

interface WaterKnobs {
  speed: number;
  intensity: number;
  grain: number;
  distort: number;
  scale: number;
  primaryWeight: number;
  neutralWeight: number;
  alpha: number;
}

const DEFAULT_KNOBS: WaterKnobs = {
  speed: 1.0,
  intensity: 1.2,
  grain: 0.04,
  distort: 0.42,
  scale: 1.0,
  primaryWeight: 0.9,
  neutralWeight: 1.05,
  alpha: 1,
};

/** @internal exported for unit tests */
export function parseRgbTriplet(value: string | null | undefined): Rgb | null {
  if (!value) return null;
  const parts = value.split(",").map((p) => Number.parseFloat(p.trim()));
  if (parts.length < 3 || parts.some((n) => Number.isNaN(n))) return null;
  return [parts[0] / 255, parts[1] / 255, parts[2] / 255];
}

/** @internal exported for unit tests */
export function parseCssColor(value: string | null | undefined): Rgb | null {
  if (!value) return null;
  const v = value.trim();
  if (v.startsWith("#")) {
    let hex = v.slice(1);
    if (hex.length === 3) {
      hex = hex
        .split("")
        .map((c) => c + c)
        .join("");
    }
    if (hex.length !== 6) return null;
    return [
      Number.parseInt(hex.slice(0, 2), 16) / 255,
      Number.parseInt(hex.slice(2, 4), 16) / 255,
      Number.parseInt(hex.slice(4, 6), 16) / 255,
    ];
  }
  const m = v.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
  if (m) return [Number(m[1]) / 255, Number(m[2]) / 255, Number(m[3]) / 255];
  return parseRgbTriplet(v);
}

/** @internal exported for unit tests */
export function mixRgb(a: Rgb, b: Rgb, t: number): Rgb {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

function readCssNumber(
  styles: CSSStyleDeclaration,
  name: string,
  fallback: number,
): number {
  const raw = styles.getPropertyValue(name).trim();
  if (!raw) return fallback;
  const n = Number.parseFloat(raw);
  return Number.isFinite(n) ? n : fallback;
}

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Shader create failed");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(info || "Shader compile failed");
  }
  return shader;
}

function createProgram(
  gl: WebGLRenderingContext,
  vertSrc: string,
  fragSrc: string,
): WebGLProgram {
  const program = gl.createProgram();
  if (!program) throw new Error("Program create failed");
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(info || "Program link failed");
  }
  return program;
}

/**
 * Create a WebGL Water Field engine on `canvas`.
 * Returns `null` when WebGL is unavailable or shaders fail to compile.
 */
export function createWaterField(
  canvas: HTMLCanvasElement,
  options: WaterFieldOptions = {},
): WaterFieldEngine | null {
  const maybeGl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: false,
    powerPreference: "low-power",
  });
  if (!maybeGl) return null;
  const gl = maybeGl as WebGLRenderingContext;

  const reducedMotion = Boolean(options.reducedMotion);
  let styleRoot: HTMLElement =
    options.styleRoot ??
    (canvas.parentElement as HTMLElement | null) ??
    document.documentElement;

  let program: WebGLProgram;
  try {
    program = createProgram(gl, VERT, FRAG);
  } catch {
    return null;
  }

  const buffer = gl.createBuffer();
  if (!buffer) return null;

  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW,
  );

  const locs = {
    aPos: gl.getAttribLocation(program, "aPos"),
    uTime: gl.getUniformLocation(program, "uTime"),
    uResolution: gl.getUniformLocation(program, "uResolution"),
    uColor1: gl.getUniformLocation(program, "uColor1"),
    uColor2: gl.getUniformLocation(program, "uColor2"),
    uColor3: gl.getUniformLocation(program, "uColor3"),
    uColor4: gl.getUniformLocation(program, "uColor4"),
    uBase: gl.getUniformLocation(program, "uBase"),
    uSpeed: gl.getUniformLocation(program, "uSpeed"),
    uIntensity: gl.getUniformLocation(program, "uIntensity"),
    uGrain: gl.getUniformLocation(program, "uGrain"),
    uDistort: gl.getUniformLocation(program, "uDistort"),
    uScale: gl.getUniformLocation(program, "uScale"),
    uPrimaryWeight: gl.getUniformLocation(program, "uPrimaryWeight"),
    uNeutralWeight: gl.getUniformLocation(program, "uNeutralWeight"),
    uAlpha: gl.getUniformLocation(program, "uAlpha"),
    uRipples: gl.getUniformLocation(program, "uRipples[0]"),
  };

  const colors = {
    primary: [0.0, 0.64, 0.67] as Rgb,
    primarySoft: [0.22, 0.78, 0.8] as Rgb,
    neutralA: [0.15, 0.16, 0.18] as Rgb,
    neutralB: [0.25, 0.27, 0.3] as Rgb,
    base: [0.09, 0.1, 0.11] as Rgb,
  };

  const knobs: WaterKnobs = { ...DEFAULT_KNOBS };
  const ripples = new Float32Array(MAX_RIPPLES * 4);
  let rippleCursor = 0;
  let lastRippleMs = 0;

  let running = false;
  let raf = 0;
  let time = 0;
  let lastTs = 0;
  let width = 0;
  let height = 0;

  function resolveStyleRoot(root?: HTMLElement): HTMLElement {
    if (root) {
      styleRoot = root;
      return root;
    }
    return styleRoot;
  }

  function syncThemeColors(root?: HTMLElement): void {
    const el = resolveStyleRoot(root);
    const themeEl = document.documentElement;
    const styles = getComputedStyle(el);
    const themeStyles = el === themeEl ? styles : getComputedStyle(themeEl);

    const primary =
      parseCssColor(themeStyles.getPropertyValue("--vd-color-primary")) ||
      parseRgbTriplet(themeStyles.getPropertyValue("--vd-color-primary-rgb")) ||
      parseRgbTriplet(styles.getPropertyValue("--vd-color-primary-rgb")) ||
      parseCssColor(styles.getPropertyValue("--vd-color-primary")) ||
      colors.primary;
    const base =
      parseCssColor(themeStyles.getPropertyValue("--vd-bg-primary")) ||
      parseCssColor(styles.getPropertyValue("--vd-bg-primary")) ||
      colors.base;
    const n8 =
      parseCssColor(themeStyles.getPropertyValue("--vd-neutral-8")) ||
      ([0.15, 0.15, 0.15] as Rgb);
    const n6 =
      parseCssColor(themeStyles.getPropertyValue("--vd-neutral-6")) ||
      ([0.32, 0.32, 0.32] as Rgb);
    const n2 =
      parseCssColor(themeStyles.getPropertyValue("--vd-neutral-2")) ||
      ([0.9, 0.9, 0.9] as Rgb);
    const isDark = (themeEl.getAttribute("data-theme") || "dark") === "dark";

    colors.primary = primary;
    colors.primarySoft = mixRgb(primary, base, isDark ? 0.25 : 0.35);
    colors.neutralA = isDark ? mixRgb(n8, base, 0.35) : mixRgb(n2, base, 0.2);
    colors.neutralB = isDark
      ? mixRgb(n6, primary, 0.14)
      : mixRgb(n6, primary, 0.1);
    colors.base = base;
  }

  function syncKnobs(root?: HTMLElement): void {
    const el = resolveStyleRoot(root);
    const styles = getComputedStyle(el);
    knobs.speed = readCssNumber(
      styles,
      "--vd-water-speed",
      DEFAULT_KNOBS.speed,
    );
    knobs.intensity = readCssNumber(
      styles,
      "--vd-water-intensity",
      DEFAULT_KNOBS.intensity,
    );
    knobs.grain = readCssNumber(
      styles,
      "--vd-water-grain",
      DEFAULT_KNOBS.grain,
    );
    knobs.distort = readCssNumber(
      styles,
      "--vd-water-distort",
      DEFAULT_KNOBS.distort,
    );
    knobs.scale = readCssNumber(
      styles,
      "--vd-water-scale",
      DEFAULT_KNOBS.scale,
    );
    knobs.primaryWeight = readCssNumber(
      styles,
      "--vd-water-primary-weight",
      DEFAULT_KNOBS.primaryWeight,
    );
    knobs.neutralWeight = readCssNumber(
      styles,
      "--vd-water-neutral-weight",
      DEFAULT_KNOBS.neutralWeight,
    );
    knobs.alpha = readCssNumber(
      styles,
      "--vd-water-alpha",
      DEFAULT_KNOBS.alpha,
    );
  }

  function resize(): void {
    const parent = canvas.parentElement;
    const cssW = parent?.clientWidth || window.innerWidth || 1;
    const cssH = parent?.clientHeight || window.innerHeight || 1;
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
    const w = Math.max(1, Math.floor(cssW * dpr));
    const h = Math.max(1, Math.floor(cssH * dpr));
    if (w === width && h === height) return;
    width = w;
    height = h;
    canvas.width = w;
    canvas.height = h;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    gl.viewport(0, 0, w, h);
  }

  function draw(delta: number): void {
    if (!reducedMotion) {
      time += delta;
    }
    gl.viewport(0, 0, width, height);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.clearColor(colors.base[0], colors.base[1], colors.base[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(locs.aPos);
    gl.vertexAttribPointer(locs.aPos, 2, gl.FLOAT, false, 0, 0);

    gl.uniform1f(locs.uTime, time);
    gl.uniform2f(locs.uResolution, width, height);
    gl.uniform3f(
      locs.uColor1,
      colors.primary[0],
      colors.primary[1],
      colors.primary[2],
    );
    gl.uniform3f(
      locs.uColor2,
      colors.neutralA[0],
      colors.neutralA[1],
      colors.neutralA[2],
    );
    gl.uniform3f(
      locs.uColor3,
      colors.primarySoft[0],
      colors.primarySoft[1],
      colors.primarySoft[2],
    );
    gl.uniform3f(
      locs.uColor4,
      colors.neutralB[0],
      colors.neutralB[1],
      colors.neutralB[2],
    );
    gl.uniform3f(locs.uBase, colors.base[0], colors.base[1], colors.base[2]);
    gl.uniform1f(locs.uSpeed, reducedMotion ? 0 : knobs.speed);
    gl.uniform1f(locs.uIntensity, knobs.intensity);
    gl.uniform1f(locs.uGrain, knobs.grain);
    gl.uniform1f(locs.uDistort, reducedMotion ? 0 : knobs.distort);
    gl.uniform1f(locs.uScale, knobs.scale);
    gl.uniform1f(locs.uPrimaryWeight, knobs.primaryWeight);
    gl.uniform1f(locs.uNeutralWeight, knobs.neutralWeight);
    gl.uniform1f(locs.uAlpha, knobs.alpha);
    if (locs.uRipples) {
      gl.uniform4fv(locs.uRipples, ripples);
    }

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function tick(ts: number): void {
    if (!running) return;
    if (document.hidden) {
      raf = requestAnimationFrame(tick);
      return;
    }
    const delta = lastTs ? Math.min((ts - lastTs) / 1000, 0.05) : 0.016;
    lastTs = ts;
    resize();
    draw(delta);
    if (!reducedMotion) raf = requestAnimationFrame(tick);
  }

  function start(): void {
    if (running) return;
    running = true;
    lastTs = 0;
    syncThemeColors();
    syncKnobs();
    resize();
    if (reducedMotion) {
      draw(0);
      return;
    }
    raf = requestAnimationFrame(tick);
  }

  function stop(): void {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  function onPointer(clientX: number, clientY: number): void {
    if (!running || reducedMotion) return;
    const now = performance.now();
    if (now - lastRippleMs < MIN_RIPPLE_INTERVAL_MS) return;
    lastRippleMs = now;

    const rect = canvas.getBoundingClientRect();
    const w = rect.width || 1;
    const h = rect.height || 1;
    const u = (clientX - rect.left) / w;
    const v = 1 - (clientY - rect.top) / h;
    if (u < -0.1 || u > 1.1 || v < -0.1 || v > 1.1) return;

    const offset = rippleCursor * 4;
    ripples[offset] = u;
    ripples[offset + 1] = v;
    ripples[offset + 2] = time;
    ripples[offset + 3] = 1.0;
    rippleCursor = (rippleCursor + 1) % MAX_RIPPLES;
  }

  function destroy(): void {
    stop();
    for (let i = 0; i < ripples.length; i += 4) {
      if (time - ripples[i + 2] > RIPPLE_LIFETIME_SEC) ripples[i + 3] = 0;
    }
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
    const lose = gl.getExtension("WEBGL_lose_context");
    if (lose) lose.loseContext();
  }

  syncThemeColors();
  syncKnobs();
  return {
    start,
    stop,
    destroy,
    syncThemeColors,
    syncKnobs,
    onPointer,
    resize,
  };
}
