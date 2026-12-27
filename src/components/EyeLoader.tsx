import { useEffect } from 'react';

declare global {
  interface Window {
    EyeLoader?: {
      replay: () => void;
      skip: () => void;
    };
  }
}

const CFG = {
  speed: 1,
  once: false,
  bg: '#03171f',
  accent: '#f47246',
  cream: '#ffefd5',
};

const SEEN_KEY = 'unit0-eyeloader-seen';
const T_OPEN = 0.5;
const T_LOOK = 1.5;
const T_ZOOM = 3.5;
const T_MORPH = 4.215;
const T_SPARK = 4.935;
const T_DISSOLVE = 6.235;
const RAMP =
  " .`-':,_^=;><+!rc*/z?sLTv)J7(|Fi{C}fI31tlu[neoZ5Yxjya]2ESwqkP6h9d4VpOGbUAKXHm8RD#$Bg0MNWQ%&@";
const INV_074_4 = 1 / Math.pow(0.74, 4);

const GAZE_KEYS: [number, number, number][] = [
  [0, 0, 0],
  [0.12, 0, 0],
  [0.24, -0.42, 0.02],
  [0.4, -0.42, 0.02],
  [0.5, 0.38, -0.04],
  [0.64, 0.38, -0.04],
  [0.74, -0.12, -0.16],
  [0.86, -0.12, -0.16],
  [1, 0, 0],
];

type RGB = [number, number, number];

function hex2rgb(hex: string): RGB {
  let h = String(hex).replace('#', '');
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mix(a: RGB, b: RGB, t: number): RGB {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function rgbStr(c: RGB): string {
  return `rgb(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])})`;
}

function buildRamp(stops: RGB[]): RGB[] {
  const out: RGB[] = [];
  for (let i = 0; i < 16; i++) {
    const p = (i / 15) * (stops.length - 1);
    const lo = Math.floor(p);
    const hi = Math.min(lo + 1, stops.length - 1);
    out.push(mix(stops[lo], stops[hi], p - lo));
  }
  return out;
}

function ease(p: number): number {
  const c = p < 0 ? 0 : p > 1 ? 1 : p;
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function gazeAt(p: number): [number, number] {
  if (p <= 0 || p >= 1) return [0, 0];
  for (let i = 1; i < GAZE_KEYS.length; i++) {
    if (p <= GAZE_KEYS[i][0]) {
      const a = GAZE_KEYS[i - 1];
      const b = GAZE_KEYS[i];
      const f = ease((p - a[0]) / (b[0] - a[0]));
      return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
    }
  }
  return [0, 0];
}

interface Sparkle {
  x: number;
  y: number;
  size: number;
  born: number;
  phase: number;
  f: number;
  burst: boolean;
  burstAt: number;
}

interface DissolveBlock {
  x: number;
  y: number;
  color: string;
  lum: number;
  delay: number;
  cleared: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  size: number;
  color: string;
  glow: boolean;
}

/**
 * UNIT/0 — Robot-Eye ASCII Canvas Loader.
 * Click or press any key to skip; automatically skipped under `prefers-reduced-motion: reduce`.
 */
export function EyeLoader() {
  useEffect(() => {
    const docEl = document.documentElement;
    let reduce = false;
    try {
      reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    } catch {
      /* ignore */
    }
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === '1';
    } catch {
      /* ignore */
    }

    const accent = hex2rgb(CFG.accent);
    const cream = hex2rgb(CFG.cream);
    const bgCol = hex2rgb(CFG.bg);
    const white: RGB = [255, 255, 255];
    const black: RGB = [0, 0, 0];

    const orangeRamp = buildRamp([
      mix(accent, bgCol, 0.8),
      mix(accent, black, 0.38),
      accent,
      mix(accent, white, 0.5),
      white,
    ]);
    const creamRamp = buildRamp([
      mix(accent, bgCol, 0.8),
      mix(cream, bgCol, 0.62),
      cream,
      white,
    ]);

    let activeTeardown: ((manual: boolean) => void) | null = null;
    let activeSkip: (() => void) | null = null;

    const fastPath = () => {
      docEl.classList.add('eye-loaded', 'eye-static');
      document.dispatchEvent(new CustomEvent('eyeloader:done'));
    };

    const boot = () => {
      const prevOverflow = docEl.style.overflow;

      const styleEl = document.createElement('style');
      styleEl.textContent = `html::after{content:"";position:fixed;inset:0;background:${CFG.bg};z-index:2147483646;pointer-events:none}`;
      (document.head || docEl).appendChild(styleEl);
      docEl.style.overflow = 'hidden';

      const canvas = document.createElement('canvas');
      canvas.setAttribute('aria-hidden', 'true');
      canvas.style.cssText =
        'position:fixed;inset:0;z-index:2147483647;display:block;pointer-events:auto;background:transparent;';
      docEl.appendChild(canvas);

      const frame = document.createElement('canvas');
      const rem = document.createElement('canvas');
      let vctx = canvas.getContext('2d')!;
      let fctx = frame.getContext('2d')!;
      let rctx = rem.getContext('2d')!;

      let W = 1;
      let H = 1;
      let DPR = 1;
      let cols = 1;
      let rowsN = 1;
      let cellCount = 1;
      let dust = new Float32Array(1);
      let appear = new Float32Array(1);
      let flick = new Float32Array(1);
      let sparkles: Sparkle[] = [];
      let atlas: HTMLCanvasElement | null = null;
      const atlasCols = RAMP.length;

      let clock = 0;
      let last = 0;
      let raf = 0;
      let dead = false;
      let firstFrame = false;
      let flickClock = 0;

      let dissolving = false;
      let dissolveTime = 0;
      let blocks: DissolveBlock[] = [];
      let particles: Particle[] = [];
      let remaining = 0;
      let maxDist = 1;
      let loadedClass = false;

      const state = {
        t: 0,
        gazeX: 0,
        gazeY: 0,
        openness: 0.04,
        topEdge: 0,
        m: 0,
        spark: 0,
        zoom: 1,
      };
      const out = { on: false, ramp: 0, pos: 0, b: 0 };

      const buildAtlas = () => {
        atlas = document.createElement('canvas');
        atlas.width = atlasCols * 8 * DPR;
        atlas.height = 32 * 12 * DPR;
        const a = atlas.getContext('2d')!;
        a.scale(DPR, DPR);
        a.font = '600 11px ui-monospace, Menlo, Consolas, monospace';
        a.textAlign = 'center';
        a.textBaseline = 'middle';
        for (let row = 0; row < 32; row++) {
          const ramp = row < 16 ? orangeRamp : creamRamp;
          a.fillStyle = rgbStr(ramp[row % 16]);
          for (let c = 0; c < atlasCols; c++) {
            const ch = RAMP.charAt(c);
            if (ch === ' ') continue;
            a.fillText(ch, c * 8 + 4, row * 12 + 6);
          }
        }
      };

      const buildGrid = () => {
        cols = Math.max(1, Math.ceil(W / 8));
        rowsN = Math.max(1, Math.ceil(H / 12));
        cellCount = cols * rowsN;
        dust = new Float32Array(cellCount);
        appear = new Float32Array(cellCount);
        flick = new Float32Array(cellCount);
        for (let row = 0; row < rowsN; row++) {
          for (let col = 0; col < cols; col++) {
            const i = row * cols + col;
            if (Math.random() < 0.55) dust[i] = 0.03 + Math.random() * 0.1;
            appear[i] = Math.random() * 0.33 + (row / rowsN) * 0.12;
          }
        }
      };

      const buildSparkles = () => {
        sparkles = [];
        const count = Math.max(12, Math.round((W * H) / 8000));
        for (let i = 0; i < count; i++) {
          sparkles.push({
            x: Math.random() * W,
            y: Math.random() * H,
            size: 7 + 48 * Math.pow(Math.random(), 3.2),
            born: Math.random() * 0.75 * 1.3,
            phase: Math.random() * Math.PI * 2,
            f: 2 + Math.random() * 3,
            burst: false,
            burstAt: 0.08 + Math.random() * 0.6,
          });
        }
      };

      const resize = () => {
        W = Math.max(1, window.innerWidth);
        H = Math.max(1, window.innerHeight);
        const ndpr = Math.min(window.devicePixelRatio || 1, 2);
        const dprChanged = ndpr !== DPR;
        DPR = ndpr;

        canvas.width = Math.round(W * DPR);
        canvas.height = Math.round(H * DPR);
        canvas.style.width = `${W}px`;
        canvas.style.height = `${H}px`;
        frame.width = canvas.width;
        frame.height = canvas.height;
        rem.width = canvas.width;
        rem.height = canvas.height;

        vctx = canvas.getContext('2d')!;
        fctx = frame.getContext('2d')!;
        rctx = rem.getContext('2d')!;
        vctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        fctx.setTransform(DPR, 0, 0, DPR, 0, 0);

        if (!atlas || dprChanged) buildAtlas();
        buildGrid();
        buildSparkles();
      };

      const eyeSample = (x: number, y: number, st: typeof state, o: typeof out) => {
        o.on = false;
        const ax = x < 0 ? -x : x;
        const y2 = y * y;
        const q = ax * ax * ax * ax + y2 * y2 * INV_074_4;
        if (q >= 1) return;

        const dome = 1 - 0.32 * q * q;
        const light = 1 - 0.12 * y;
        const seam = Math.abs(ax - 0.74) < 0.012 ? 0.45 : 1;
        const outline = q > 0.92 ? 0.55 : 1;
        const hb = 0.95 * dome * light * seam * outline * (1 - st.m);
        o.on = true;
        o.ramp = 1;
        o.pos = 0.6 + 0.2 * dome;
        o.b = hb < 0 ? 0 : hb;

        const by = y < 0 ? -y : y;
        if (Math.abs(ax - 0.82) < 0.075 && Math.abs(by - 0.47) < 0.075) {
          const bx = ax - 0.82;
          const byy = by - 0.47;
          const bd = Math.sqrt(bx * bx + byy * byy);
          if (bd < 0.055) {
            o.ramp = 1;
            if (bd < 0.025) {
              o.pos = 0.9;
              o.b = 0.85 * (1 - st.m);
            } else {
              o.pos = 0.25;
              o.b = 0.2 * (1 - st.m);
            }
          }
        }

        const r = Math.sqrt(x * x + y * y);
        if (r < 0.67) {
          if (r >= 0.6) {
            o.ramp = 0;
            o.pos = 0.08;
            o.b = 0.22 * (1 - st.m);
          } else {
            const rim = Math.exp(-Math.pow((r - 0.6) / 0.03, 2));
            let sb = (0.13 + 0.45 * rim) * (1 - st.m);
            if (y > st.topEdge) sb *= 1 - 0.5 * Math.exp(-(y - st.topEdge) / 0.1);
            o.ramp = 0;
            o.pos = 0.12 + 0.3 * rim;
            o.b = sb;

            const ix = x - st.gazeX * 0.5;
            const iy = y - st.gazeY * 0.5;
            const ir = Math.sqrt(ix * ix + iy * iy);
            if (ir < 0.47) {
              const rr = ir / 0.47;
              if (st.m > 0.001) {
                const p = 2 - 1.5 * st.m;
                const R = 0.47 * (1 - 0.06 * st.m) * (1 + 0.015 * Math.sin(9 * st.t));
                const ddx = ix < 0 ? -ix : ix;
                const ddy = iy < 0 ? -iy : iy;
                if (Math.pow(ddx, p) + Math.pow(ddy, p) < Math.pow(R, p)) {
                  o.ramp = 0;
                  o.pos = 0.46 + 0.16 * (1 - rr) + 0.12 * st.spark;
                  o.b = 0.62 + 0.35 * (1 - rr) + 0.3 * st.spark;
                }
              } else {
                const rings = 0.5 + 0.5 * Math.cos(rr * 9 * Math.PI);
                const ang = Math.atan2(iy, ix);
                const fibres =
                  0.5 * Math.sin(ang * 24 + 1.7) +
                  0.3 * Math.sin(ang * 48 + 0.6) +
                  0.2 * Math.sin(ang * 96 + 2.1);
                const coll = 0.25 * Math.exp(-Math.pow((rr - 0.6) / 0.06, 2));
                const limbal = rr > 0.9 ? 0.55 : 1;
                const nearPupil = rr < 0.5 ? 0.9 : 1;
                const ilight = 1 + 0.15 * (iy / 0.47);
                const shadow =
                  y > st.topEdge ? 0.55 * Math.exp(-(y - st.topEdge) / 0.12) : 0;
                const ib =
                  (0.74 + 0.22 * rings + 0.12 * fibres + coll) *
                  limbal *
                  nearPupil *
                  ilight *
                  (1 - shadow);
                o.ramp = 0;
                o.pos = 0.58 + 0.2 * (1 - rr) + 0.08 * rings;
                o.b = ib;

                const pr = 0.39 * (1 + 0.05 * Math.sin(st.t * 1.6));
                if (rr < pr) {
                  o.b = 0.02;
                  o.pos = 0.02;
                }

                const cxp = ix / 0.47;
                const cyp = iy / 0.47;
                const wx = cxp + 0.36;
                const wy = cyp + 0.36;
                if (
                  Math.abs(wx) < 0.14 &&
                  Math.abs(wy) < 0.14 &&
                  !(Math.abs(wx) < 0.022 || Math.abs(wy) < 0.022)
                ) {
                  o.ramp = 1;
                  o.pos = 1;
                  o.b = 1;
                }
                const dx2 = cxp - 0.3;
                const dy2 = cyp - 0.28;
                if (dx2 * dx2 + dy2 * dy2 < 0.0036) {
                  o.ramp = 1;
                  o.pos = 1;
                  o.b = 1;
                }
              }
            }
          }
        }

        const topE = st.topEdge;
        const botE = 0.5 * st.openness;
        const inSocket = r < 0.6;
        let plate = false;
        let edge = 0;
        if (y < topE) {
          edge = topE;
          plate = inSocket || (y > topE - 0.17 && ax < 0.64);
        } else if (y > botE) {
          edge = botE;
          plate = inSocket || (y < botE + 0.17 && ax < 0.64);
        }
        if (plate) {
          const dist = Math.abs(y - edge);
          const groove = Math.floor(dist / 0.042) % 2 === 0 ? 1 : 0.72;
          const endDark = 1 - 0.3 * Math.pow(ax / 0.64, 4);
          let pb = 0.95 * groove * endDark;
          let ppos = 0.56;
          if (dist < 0.025) {
            pb += 0.25;
            ppos += 0.15;
          }
          o.ramp = 0;
          o.pos = ppos;
          o.b = pb * (1 - st.m);
        }
      };

      const drawScene = (t: number) => {
        state.t = t;
        let gazeX = 0;
        let gazeY = 0;
        let openness = 0.04;
        if (t > T_OPEN) openness = 0.04 + 0.96 * ease((t - T_OPEN) / 1.0);
        if (t >= T_LOOK) {
          const lookP = clamp01((t - T_LOOK) / 2.0);
          const gaze = gazeAt(lookP);
          gazeX = gaze[0];
          gazeY = gaze[1];
          if (t >= 2.4 && t < 2.64) {
            openness *= 1 - 0.97 * Math.sin((Math.PI * (t - 2.4)) / 0.24);
          }
        }
        const zoom = t > T_ZOOM ? 1 + 0.9 * ease((t - T_ZOOM) / 1.3) : 1;
        const m = t > T_MORPH ? ease((t - T_MORPH) / 1.2) : 0;
        const spark = t > T_SPARK ? clamp01((t - T_SPARK) / 1.3) : 0;
        const topLift = 0.06 * Math.max(0, -gazeY);

        state.gazeX = gazeX;
        state.gazeY = gazeY;
        state.openness = openness;
        state.topEdge = -(0.5 + topLift) * openness;
        state.m = m;
        state.spark = spark;
        state.zoom = zoom;

        fctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        fctx.globalAlpha = 1;
        fctx.shadowBlur = 0;
        fctx.fillStyle = CFG.bg;
        fctx.fillRect(0, 0, W, H);

        const unit = Math.min(W * 0.37, H * 0.6) * zoom;
        const cx = W / 2;
        const cy = H / 2;
        const bloom = t >= T_SPARK;

        for (let row = 0; row < rowsN; row++) {
          const py = (row + 0.5) * 12;
          const ey = (py - cy) / unit;
          const eyeRow = ey > -0.78 && ey < 0.78;
          const idxRow = row * cols;
          for (let col = 0; col < cols; col++) {
            const i = idxRow + col;
            let b = 0;
            let ramp = 1;
            let pos = 0.05;
            let feature = false;

            if (eyeRow) {
              const ex = ((col + 0.5) * 8 - cx) / unit;
              if (ex > -1.02 && ex < 1.02) {
                eyeSample(ex, ey, state, out);
                if (out.on && out.b > 0.01) {
                  feature = true;
                  b = out.b;
                  ramp = out.ramp;
                  pos = out.pos;
                }
              }
            }
            if (!feature) {
              const d = dust[i];
              if (d > 0) {
                b = bloom ? d * 0.5 : d;
                ramp = 1;
                pos = 0.05;
              }
            }
            if (!feature || m < 0.9) b += flick[i];
            if (row & 1) b *= 0.84;
            if (b <= 0) continue;
            if (b > 1) b = 1;

            const fade = (t - appear[i]) / 0.15;
            if (fade <= 0) continue;

            const ci = Math.round(b * (atlasCols - 1));
            if (!ci || !atlas) continue;
            const step16 = Math.round(clamp01(pos) * 15);
            const arow = ramp * 16 + step16;

            fctx.globalAlpha = Math.min(fade, 1) * (0.3 + 0.7 * b);
            fctx.drawImage(
              atlas,
              ci * 8 * DPR,
              arow * 12 * DPR,
              8 * DPR,
              12 * DPR,
              col * 8,
              row * 12,
              8,
              12
            );
          }
        }

        if (t >= T_SPARK) {
          fctx.textAlign = 'center';
          fctx.textBaseline = 'middle';
          for (let si = 0; si < sparkles.length; si++) {
            const s = sparkles[si];
            const age = t - (T_SPARK + s.born);
            if (age < 0) continue;
            const tw = 0.65 + 0.35 * Math.sin(age * s.f * Math.PI * 2 + s.phase);
            const fad = Math.min(age / 0.25, 1);
            const size = s.size * (0.75 + 0.25 * tw);
            const ct = Math.min(age / 0.9, 1);
            const colr = rgbStr(mix(accent, [255, 185, 176], ct));

            fctx.save();
            fctx.globalAlpha = fad * tw * (0.8 + 0.2 * spark);
            fctx.fillStyle = colr;
            fctx.shadowColor = colr;
            fctx.shadowBlur = 4 + 0.35 * s.size;
            fctx.font = `${size}px system-ui, "Segoe UI Symbol", sans-serif`;
            fctx.fillText('✦', s.x, s.y);
            fctx.restore();
          }
        }

        if (t >= T_MORPH) {
          const pp = clamp01((t - T_MORPH) / (T_DISSOLVE - T_MORPH));
          const pa = Math.min((t - T_MORPH) / 0.2, 1);
          const trackW = Math.min(260, W * 0.5);
          fctx.save();
          fctx.globalAlpha = pa;
          fctx.fillStyle = rgbStr(orangeRamp[0]);
          fctx.fillRect(16, H - 42, trackW, 4);
          fctx.fillStyle = CFG.accent;
          fctx.fillRect(16, H - 42, trackW * pp, 4);
          fctx.restore();
        }

        fctx.globalAlpha = 1;
      };

      const updateFlicker = (dt: number) => {
        flickClock += dt;
        if (flickClock < 1 / 12) return;
        flickClock = 0;
        for (let i = 0; i < cellCount; i++) {
          flick[i] = (Math.random() * 2 - 1) * 0.08;
        }
      };

      const startDissolve = () => {
        dissolving = true;
        canvas.style.pointerEvents = 'none';
        drawScene(T_DISSOLVE - 0.001);

        rctx.setTransform(1, 0, 0, 1, 0, 0);
        rctx.clearRect(0, 0, rem.width, rem.height);
        rctx.drawImage(frame, 0, 0);

        const data = rctx.getImageData(0, 0, rem.width, rem.height).data;
        const seeds = sparkles.map((s) => ({ x: s.x, y: s.y, size: s.size }));
        const zoomUnit = Math.min(W * 0.37, H * 0.6) * 1.9;
        seeds.push({ x: W / 2, y: H / 2, size: zoomUnit * 0.47 * 2.2 });

        blocks = [];
        remaining = 0;
        maxDist = 1;
        const step = 12;
        const nx = Math.ceil(W / step);
        const ny = Math.ceil(H / step);

        const distFor = (bx: number, by: number) => {
          let best = Infinity;
          for (const s of seeds) {
            const dd = Math.hypot(bx - s.x, by - s.y);
            const v = Math.max(0, dd - 1.2 * s.size) / (1 + s.size / 30);
            if (v < best) best = v;
          }
          return best === Infinity ? 0 : best;
        };

        const raw: Array<{ x: number; y: number; d: number }> = [];
        for (let gy = 0; gy < ny; gy++) {
          for (let gx = 0; gx < nx; gx++) {
            const bx = gx * step;
            const by2 = gy * step;
            const d = distFor(bx + 6, by2 + 6);
            raw.push({ x: bx, y: by2, d });
            if (d > maxDist) maxDist = d;
          }
        }

        for (const blk of raw) {
          const px = Math.max(0, Math.min(rem.width - 1, Math.round((blk.x + 6) * DPR)));
          const py = Math.max(0, Math.min(rem.height - 1, Math.round((blk.y + 6) * DPR)));
          let rr = 0;
          let gg = 0;
          let bb = 0;
          let samples = 0;
          for (let oy = -3; oy <= 3; oy += 6) {
            for (let ox = -3; ox <= 3; ox += 6) {
              const sx = Math.max(0, Math.min(rem.width - 1, px + ox));
              const sy = Math.max(0, Math.min(rem.height - 1, py + oy));
              const so = (sy * rem.width + sx) * 4;
              rr += data[so];
              gg += data[so + 1];
              bb += data[so + 2];
              samples++;
            }
          }
          rr /= samples;
          gg /= samples;
          bb /= samples;
          const lum = (0.2126 * rr + 0.7152 * gg + 0.0722 * bb) / 255;
          const delay = (0.72 * (blk.d / maxDist) + 0.15 * Math.random()) * 1.3;
          blocks.push({
            x: blk.x,
            y: blk.y,
            color: `rgb(${Math.round(rr)},${Math.round(gg)},${Math.round(bb)})`,
            lum,
            delay,
            cleared: false,
          });
          remaining++;
        }
        dissolveTime = 0;
        particles = [];
      };

      const burstSparkle = (s: Sparkle) => {
        const n = 6 + Math.floor(s.size / 5);
        for (let i = 0; i < n; i++) {
          const a = Math.random() * Math.PI * 2;
          const sp = 30 + Math.random() * 140;
          particles.push({
            x: s.x,
            y: s.y,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp - 60,
            age: 0,
            life: 0.6 + Math.random() * 0.5,
            size: 2 + Math.random() * 3,
            color: Math.random() < 0.5 ? '#ffffff' : '#ff9f95',
            glow: true,
          });
        }
      };

      const stepDissolve = (dt: number) => {
        dissolveTime += dt;
        const dv = dissolveTime;

        for (const blk of blocks) {
          if (blk.cleared || blk.delay > dv) continue;
          rctx.clearRect(blk.x * DPR, blk.y * DPR, 12 * DPR, 12 * DPR);
          blk.cleared = true;
          remaining--;

          if (blk.lum > 0.32) {
            const split = blk.lum > 0.62;
            const parts = split ? 4 : 1;
            const sz = split ? 6 : 12;
            for (let p = 0; p < parts; p++) {
              const oxp = split ? (p % 2) * 6 : 0;
              const oyp = split ? Math.floor(p / 2) * 6 : 0;
              particles.push({
                x: blk.x + oxp,
                y: blk.y + oyp,
                vx: (Math.random() * 2 - 1) * 140,
                vy: -60 - Math.random() * 220,
                age: 0,
                life: 1,
                size: sz,
                color: blk.color,
                glow: false,
              });
            }
          }
        }

        for (const s of sparkles) {
          if (!s.burst && dv >= s.burstAt) {
            s.burst = true;
            burstSparkle(s);
          }
        }

        for (let pi = particles.length - 1; pi >= 0; pi--) {
          const pt = particles[pi];
          pt.age += dt;
          if (pt.age >= pt.life) {
            particles.splice(pi, 1);
            continue;
          }
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.vy += 900 * dt;
        }

        const dp = clamp01(dv / 1.3);
        vctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        vctx.clearRect(0, 0, W, H);
        vctx.drawImage(rem, 0, 0, W, H);

        if (dp < 0.6) {
          for (let g = 0; g < 3; g++) {
            const bh = 6 + Math.random() * 26;
            const by = Math.random() * (H - bh);
            const shift = (Math.random() * 2 - 1) * 50;
            vctx.drawImage(rem, 0, by * DPR, W * DPR, bh * DPR, shift, by, W, bh);
          }
        }

        for (const pp of particles) {
          const a = 1 - pp.age / pp.life;
          if (a <= 0) continue;
          vctx.globalAlpha = a;
          vctx.fillStyle = pp.color;
          if (pp.glow) {
            vctx.shadowColor = pp.color;
            vctx.shadowBlur = 8;
          } else {
            vctx.shadowBlur = 0;
          }
          vctx.fillRect(pp.x, pp.y, pp.size, pp.size);
        }
        vctx.globalAlpha = 1;
        vctx.shadowBlur = 0;

        if (!loadedClass && dp >= 0.25) {
          loadedClass = true;
          docEl.classList.add('eye-loaded');
        }

        if (dp >= 1 && remaining <= 0 && particles.length === 0) {
          teardown(false);
        }
      };

      const tick = (now: number) => {
        if (dead) return;
        if (!last) last = now;
        let dt = (now - last) / 1000;
        last = now;
        if (!(dt > 0)) dt = 0;
        if (dt > 0.1) dt = 0.1;
        const step = dt * CFG.speed;
        clock += step;

        if (clock < T_DISSOLVE) {
          updateFlicker(step);
          drawScene(clock);
          vctx.setTransform(DPR, 0, 0, DPR, 0, 0);
          vctx.clearRect(0, 0, W, H);
          vctx.drawImage(frame, 0, 0, W, H);
          if (!firstFrame) {
            firstFrame = true;
            styleEl.remove();
          }
        } else {
          if (!dissolving) startDissolve();
          stepDissolve(step);
        }
        raf = requestAnimationFrame(tick);
      };

      const skip = () => {
        if (dissolving || dead) return;
        clock = T_DISSOLVE - 0.001;
        last = performance.now();
      };

      const onResize = () => {
        if (!dissolving && !dead) resize();
      };

      const teardown = (manual: boolean) => {
        if (dead) return;
        dead = true;
        cancelAnimationFrame(raf);
        window.removeEventListener('resize', onResize);
        window.removeEventListener('pointerdown', skip, true);
        window.removeEventListener('keydown', skip, true);
        canvas.remove();
        frame.width = 0;
        frame.height = 0;
        rem.width = 0;
        rem.height = 0;
        atlas = null;
        styleEl.remove();
        docEl.style.overflow = prevOverflow;
        activeTeardown = null;
        activeSkip = null;
        if (!manual) {
          try {
            sessionStorage.setItem(SEEN_KEY, '1');
          } catch {
            /* ignore */
          }
          document.dispatchEvent(new CustomEvent('eyeloader:done'));
        }
      };

      activeTeardown = teardown;
      activeSkip = skip;

      window.addEventListener('resize', onResize);
      window.addEventListener('pointerdown', skip, true);
      window.addEventListener('keydown', skip, true);

      resize();

      let started = false;
      const begin = () => {
        if (started || dead) return;
        started = true;
        last = 0;
        raf = requestAnimationFrame(tick);
      };

      if (document.fonts?.ready) {
        const timer = window.setTimeout(begin, 300);
        document.fonts.ready
          .then(() => {
            clearTimeout(timer);
            begin();
          })
          .catch(() => {
            clearTimeout(timer);
            begin();
          });
      } else {
        window.setTimeout(begin, 300);
      }
    };

    window.EyeLoader = {
      replay: () => {
        activeTeardown?.(true);
        docEl.classList.remove('eye-loaded', 'eye-static');
        try {
          sessionStorage.removeItem(SEEN_KEY);
        } catch {
          /* ignore */
        }
        if (reduce) {
          fastPath();
          return;
        }
        boot();
      },
      skip: () => {
        activeSkip?.();
      },
    };

    if (reduce || (CFG.once && seen)) {
      fastPath();
    } else {
      boot();
    }

    return () => {
      activeTeardown?.(true);
    };
  }, []);

  return null;
}
