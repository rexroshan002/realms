/* ==========================================================================
   MODULE 17 — 2D SHALLOW-WATER WAVE EQUATION & DOUBLE-SLIT OPTICS TANK
   Real finite-difference wave PDE h_{t+1} = 2h_t - h_{t-1} + c² ∇²h_t with
   Snell's Law optical refraction over procedural submerged beds, surface-normal
   specular highlights, Kelvin wakes, and Young's Double-Slit barrier physics!
   ========================================================================== */

export type RippleExperimentMode = 'pond' | 'rain' | 'double-slit' | 'dual-oscillator';
export type RippleBedId = 'pebbles' | 'pool-tiles' | 'obsidian-mirror' | 'koi-mosaic';

export interface WaterRipplesSettings {
  mode: RippleExperimentMode;
  bed: RippleBedId;
  damping: number; // 0.94..0.994
  waveSpeed: number; // 0.15..0.48
  refraction: number; // 1.0..12.0 optical distortion
  rainRate: number; // 0..2.0
  oscFrequency: number; // 1.5..7.5 Hz
  dropStrength: number; // 0.6..2.5
}

export interface WaterRipplesState {
  nx: number;
  ny: number;
  curr: Float32Array;
  prev: Float32Array;
  next: Float32Array;
  wall: Uint8Array;
  bedRgb: Uint8ClampedArray;
  bedKey: string;
  time: number;
  rainAccum: number;
  offscreen: HTMLCanvasElement | null;
  imgData: ImageData | null;
}

export function createDefaultWaterRipplesSettings(): WaterRipplesSettings {
  return {
    mode: 'pond',
    bed: 'pool-tiles',
    damping: 0.985,
    waveSpeed: 0.36,
    refraction: 6.5,
    rainRate: 0.85,
    oscFrequency: 3.8,
    dropStrength: 1.5,
  };
}

function buildBedPixels(nx: number, ny: number, bed: RippleBedId): Uint8ClampedArray {
  const rgb = new Uint8ClampedArray(nx * ny * 3);
  for (let y = 0; y < ny; y += 1) {
    for (let x = 0; x < nx; x += 1) {
      const i = (y * nx + x) * 3;
      const u = x / nx;
      const v = y / ny;
      let r = 12;
      let g = 24;
      let b = 34;

      if (bed === 'pool-tiles') {
        const gx = x % 14 === 0 || y % 14 === 0;
        const checker = ((Math.floor(x / 14) + Math.floor(y / 14)) % 2) === 0;
        const depthShade = 0.82 + 0.18 * (1 - Math.hypot(u - 0.5, v - 0.5));
        if (gx) {
          r = 16 * depthShade;
          g = 72 * depthShade;
          b = 98 * depthShade;
        } else {
          r = (checker ? 18 : 26) * depthShade;
          g = (checker ? 102 : 118) * depthShade;
          b = (checker ? 136 : 154) * depthShade;
        }
      } else if (bed === 'pebbles') {
        const n1 = Math.sin(x * 0.42 + Math.cos(y * 0.31) * 2.1);
        const n2 = Math.cos(y * 0.48 - Math.sin(x * 0.27) * 1.9);
        const stone = 0.5 + 0.5 * (n1 * n2);
        r = 26 + stone * 64;
        g = 36 + stone * 58;
        b = 34 + stone * 46;
      } else if (bed === 'koi-mosaic') {
        const dx = u - 0.5;
        const dy = v - 0.5;
        const dist = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const ring = Math.sin(dist * 34) * 0.5 + 0.5;
        const petal = Math.sin(ang * 8) * 0.5 + 0.5;
        r = 18 + ring * 135 * petal + (1 - dist) * 42;
        g = 32 + (1 - ring) * 95 + 24;
        b = 46 + (1 - petal) * 85;
      } else {
        // Obsidian mirror with subtle copper grid lines
        const grid = x % 16 === 0 || y % 16 === 0;
        r = grid ? 44 : 11;
        g = grid ? 36 : 13;
        b = grid ? 28 : 17;
      }

      rgb[i] = Math.max(0, Math.min(255, r | 0));
      rgb[i + 1] = Math.max(0, Math.min(255, g | 0));
      rgb[i + 2] = Math.max(0, Math.min(255, b | 0));
    }
  }
  return rgb;
}

function updateBarrierWall(state: WaterRipplesState, mode: RippleExperimentMode): void {
  const { nx, ny, wall } = state;
  wall.fill(0);
  if (mode !== 'double-slit') return;

  const wallX = Math.floor(nx * 0.38);
  const slit1Y = Math.floor(ny * 0.37);
  const slit2Y = Math.floor(ny * 0.63);
  const slitHalf = Math.max(3, Math.floor(ny * 0.045));

  for (let y = 1; y < ny - 1; y += 1) {
    const inSlit1 = Math.abs(y - slit1Y) <= slitHalf;
    const inSlit2 = Math.abs(y - slit2Y) <= slitHalf;
    if (!inSlit1 && !inSlit2) {
      wall[y * nx + wallX] = 1;
      wall[y * nx + wallX + 1] = 1;
    }
  }
}

export function dropWaterRipple(
  state: WaterRipplesState,
  normX: number,
  normY: number,
  strength = 1.5,
  radius = 4,
): void {
  const { nx, ny, curr, wall } = state;
  const cx = Math.floor(normX * nx);
  const cy = Math.floor(normY * ny);
  for (let j = -radius; j <= radius; j += 1) {
    for (let i = -radius; i <= radius; i += 1) {
      const gx = cx + i;
      const gy = cy + j;
      if (gx <= 1 || gx >= nx - 2 || gy <= 1 || gy >= ny - 2) continue;
      const d = Math.hypot(i, j);
      if (d > radius) continue;
      const idx = gy * nx + gx;
      if (wall[idx]) continue;
      const bell = Math.cos((d / radius) * Math.PI * 0.5);
      curr[idx] = Math.max(-3.5, Math.min(3.5, curr[idx] + bell * strength));
    }
  }
}

export function createWaterRipplesState(
  settings: WaterRipplesSettings,
  nx = 176,
  ny = 112,
): WaterRipplesState {
  const n = nx * ny;
  const state: WaterRipplesState = {
    nx,
    ny,
    curr: new Float32Array(n),
    prev: new Float32Array(n),
    next: new Float32Array(n),
    wall: new Uint8Array(n),
    bedRgb: buildBedPixels(nx, ny, settings.bed),
    bedKey: settings.bed,
    time: 0,
    rainAccum: 0,
    offscreen: null,
    imgData: null,
  };
  updateBarrierWall(state, settings.mode);
  // Seed two intersecting starter ripples so surface caustics shine immediately
  dropWaterRipple(state, 0.38, 0.46, 1.8, 5);
  dropWaterRipple(state, 0.62, 0.54, 1.6, 5);
  for (let i = 0; i < 16; i += 1) {
    stepWaterRipples(state, 0.016, settings);
  }
  return state;
}

export function stepWaterRipples(
  state: WaterRipplesState,
  dt: number,
  settings: WaterRipplesSettings,
): { waveEnergy: number } {
  const stepDt = Math.min(0.035, Math.max(0.008, dt));
  state.time += stepDt;
  updateBarrierWall(state, settings.mode);

  const { nx, ny } = state;

  if (settings.mode === 'rain') {
    state.rainAccum += stepDt * settings.rainRate * 4.5;
    while (state.rainAccum >= 1) {
      state.rainAccum -= 1;
      dropWaterRipple(
        state,
        0.08 + Math.random() * 0.84,
        0.1 + Math.random() * 0.8,
        settings.dropStrength * (0.65 + Math.random() * 0.65),
        3,
      );
    }
  } else if (settings.mode === 'double-slit') {
    // Plane-wave emitter on left tank edge drives Young's double-slit diffraction!
    const waveVal = Math.sin(state.time * settings.oscFrequency * Math.PI * 2) * 0.95;
    for (let y = 4; y < ny - 4; y += 1) {
      state.curr[y * nx + 5] = waveVal;
    }
  } else if (settings.mode === 'dual-oscillator') {
    const val = Math.sin(state.time * settings.oscFrequency * Math.PI * 2) * 1.15;
    const x1 = Math.floor(nx * 0.34);
    const x2 = Math.floor(nx * 0.66);
    const cy = Math.floor(ny * 0.5);
    state.curr[cy * nx + x1] = val;
    state.curr[cy * nx + x2] = val;
  }

  const c2 = Math.min(0.48, settings.waveSpeed * settings.waveSpeed * 2.1);
  const damp = settings.damping;
  const substeps = 2;

  for (let s = 0; s < substeps; s += 1) {
    const { curr, prev, next, wall } = state;
    for (let y = 1; y < ny - 1; y += 1) {
      const row = y * nx;
      for (let x = 1; x < nx - 1; x += 1) {
        const idx = row + x;
        if (wall[idx]) {
          next[idx] = 0;
          continue;
        }
        const lap = curr[idx - 1] + curr[idx + 1] + curr[idx - nx] + curr[idx + nx] - 4 * curr[idx];
        let hNext = (2 * curr[idx] - prev[idx] + c2 * lap) * damp;
        if (hNext > 3.5) hNext = 3.5;
        else if (hNext < -3.5) hNext = -3.5;
        next[idx] = hNext;
      }
    }
    state.prev = curr;
    state.curr = next;
    state.next = prev;
  }

  let energy = 0;
  for (let i = 0; i < state.curr.length; i += 8) {
    energy += Math.abs(state.curr[i]);
  }
  return { waveEnergy: energy / Math.max(1, state.curr.length / 8) };
}

export function renderWaterRipplesLab(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  state: WaterRipplesState,
  settings: WaterRipplesSettings,
): void {
  const { nx, ny, curr, wall } = state;
  if (state.bedKey !== settings.bed) {
    state.bedRgb = buildBedPixels(nx, ny, settings.bed);
    state.bedKey = settings.bed;
  }
  if (!state.offscreen && typeof document !== 'undefined') {
    state.offscreen = document.createElement('canvas');
    state.offscreen.width = nx;
    state.offscreen.height = ny;
    const octx = state.offscreen.getContext('2d');
    if (octx) state.imgData = octx.createImageData(nx, ny);
  }
  if (!state.offscreen || !state.imgData) return;

  const data = state.imgData.data;
  const bed = state.bedRgb;
  const refract = settings.refraction;

  for (let y = 0; y < ny; y += 1) {
    const ym = y > 0 ? y - 1 : 0;
    const yp = y < ny - 1 ? y + 1 : ny - 1;
    const row = y * nx;
    for (let x = 0; x < nx; x += 1) {
      const idx = row + x;
      const p = idx * 4;
      if (wall[idx]) {
        // Metallic anodized physics tank barrier wall
        data[p] = 212;
        data[p + 1] = 140;
        data[p + 2] = 68;
        data[p + 3] = 255;
        continue;
      }
      const xm = x > 0 ? x - 1 : 0;
      const xp = x < nx - 1 ? x + 1 : nx - 1;
      const dx = curr[row + xp] - curr[row + xm];
      const dy = curr[yp * nx + x] - curr[ym * nx + x];

      // Snell's Law offset into submerged bed
      const sx = Math.max(0, Math.min(nx - 1, Math.round(x + dx * refract)));
      const sy = Math.max(0, Math.min(ny - 1, Math.round(y + dy * refract)));
      const bi = (sy * nx + sx) * 3;

      // Specular sunlight reflection + caustic compression brightening
      const spec = Math.max(0, -dx * 0.72 - dy * 0.72);
      const specPow = Math.pow(Math.min(1.4, spec * 1.65), 2.2) * 195;
      const caustic = Math.max(-0.28, (dx + dy) * 0.45);
      const waveTint = curr[idx] * 26;

      data[p] = Math.max(0, Math.min(255, (bed[bi] * (1 + caustic) + specPow * 0.88 + waveTint * 0.25) | 0));
      data[p + 1] = Math.max(0, Math.min(255, (bed[bi + 1] * (1 + caustic) + specPow * 0.96 + waveTint * 0.8) | 0));
      data[p + 2] = Math.max(0, Math.min(255, (bed[bi + 2] * (1 + caustic) + specPow + waveTint) | 0));
      data[p + 3] = 255;
    }
  }

  const octx = state.offscreen.getContext('2d');
  if (octx) octx.putImageData(state.imgData, 0, 0);

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(state.offscreen, 0, 0, w, h);
  ctx.restore();
}
