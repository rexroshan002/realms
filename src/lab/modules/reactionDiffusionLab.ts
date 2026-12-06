/* ==========================================================================
   MODULE 16 — REAL-TIME GRAY-SCOTT REACTION-DIFFUSION PDE LAB
   ∂u/∂t = Du ∇²u - u v² + F(1 - u)
   ∂v/∂t = Dv ∇²v + u v² - (F + k)v
   Includes 9-point Laplacian stencil, 3D surface bump-shading, 6 biological
   morphogenesis presets, and interactive activator/inhibitor Petri seeding.
   ========================================================================== */

export type RdPresetId = 'coral' | 'mitosis' | 'fingerprint' | 'leopard' | 'solitons' | 'chaos';
export type RdPaletteId = 'biolum' | 'obsidian-gold' | 'microscope' | 'arctic' | 'infrared';
export type RdBrushMode = 'seed-v' | 'erase-u';

export interface ReactionDiffusionSettings {
  preset: RdPresetId;
  palette: RdPaletteId;
  brushMode: RdBrushMode;
  feed: number; // F: 0.010..0.085
  kill: number; // k: 0.042..0.072
  du: number; // 0.6..1.2
  dv: number; // 0.25..0.65
  iterationsPerFrame: number; // 4..18
  embossLight: number; // 0..1.5
  brushRadius: number; // 3..14
}

export interface ReactionDiffusionState {
  nx: number;
  ny: number;
  u: Float32Array;
  v: Float32Array;
  uNext: Float32Array;
  vNext: Float32Array;
  stepsRun: number;
  offscreen: HTMLCanvasElement | null;
  imgData: ImageData | null;
}

export const RD_PRESETS: readonly {
  id: RdPresetId;
  label: string;
  feed: number;
  kill: number;
  desc: string;
}[] = [
  { id: 'coral', label: 'Brain Coral', feed: 0.0545, kill: 0.062, desc: 'Branching labyrinth ridges resembling marine brain coral.' },
  { id: 'mitosis', label: 'Cell Mitosis', feed: 0.0367, kill: 0.0649, desc: 'Self-replicating spots that grow, pinch, and divide like living cells.' },
  { id: 'fingerprint', label: 'Zebra Stripes', feed: 0.035, kill: 0.060, desc: 'Parallel Turing stripes that weave into dermal fingerprints.' },
  { id: 'leopard', label: 'Leopard Spots', feed: 0.025, kill: 0.060, desc: 'Hexagonally spaced biological pigmentation rosettes.' },
  { id: 'solitons', label: 'Soliton Waves', feed: 0.014, kill: 0.054, desc: 'Traveling chemical pulse fronts colliding across the dish.' },
  { id: 'chaos', label: 'Turing Chaos', feed: 0.026, kill: 0.051, desc: 'Perpetually boiling spatiotemporal chemical turbulence.' },
];

export const RD_PALETTES: readonly { id: RdPaletteId; label: string }[] = [
  { id: 'biolum', label: 'Biolum Teal' },
  { id: 'obsidian-gold', label: 'Obsidian Gold' },
  { id: 'microscope', label: 'Cell Stain' },
  { id: 'arctic', label: 'Arctic Relief' },
  { id: 'infrared', label: 'Thermal IR' },
];

export function createDefaultRdSettings(): ReactionDiffusionSettings {
  return {
    preset: 'coral',
    palette: 'biolum',
    brushMode: 'seed-v',
    feed: 0.0545,
    kill: 0.062,
    du: 1.0,
    dv: 0.5,
    iterationsPerFrame: 12,
    embossLight: 0.85,
    brushRadius: 6,
  };
}

export function seedReactionDish(
  state: ReactionDiffusionState,
  pattern: 'center-cluster' | 'scatter' | 'ring' = 'center-cluster',
): void {
  const { nx, ny, u, v } = state;
  u.fill(1.0);
  v.fill(0.0);
  state.stepsRun = 0;

  const paintOrganicBlob = (cx: number, cy: number, rad: number, tilt: number, seedId: number) => {
    const cosT = Math.cos(tilt);
    const sinT = Math.sin(tilt);
    for (let j = -rad - 2; j <= rad + 2; j += 1) {
      for (let i = -rad - 2; i <= rad + 2; i += 1) {
        // Asymmetric squashed lobe to break rotational symmetry into labyrinth ridges
        const rx = i * cosT - j * sinT;
        const ry = (i * sinT + j * cosT) * 1.45;
        const distSq = rx * rx + ry * ry;
        const wobble = Math.sin(Math.atan2(ry, rx) * 3 + seedId) * 0.24 + 1;
        if (distSq > rad * rad * wobble * wobble) continue;
        const x = (cx + i + nx) % nx;
        const y = (cy + j + ny) % ny;
        const idx = y * nx + x;
        const hash = Math.abs(Math.sin(x * 12.9898 + y * 78.233 + seedId * 37.719) * 43758.5453) % 1;
        u[idx] = 0.48 + hash * 0.08;
        v[idx] = 0.24 + hash * 0.26;
      }
    }
  };

  if (pattern === 'ring') {
    const cx = Math.floor(nx * 0.5);
    const cy = Math.floor(ny * 0.5);
    const rr = Math.floor(Math.min(nx, ny) * 0.28);
    for (let k = 0; k < 16; k += 1) {
      const a = (k / 16) * Math.PI * 2;
      paintOrganicBlob(
        Math.round(cx + Math.cos(a) * rr),
        Math.round(cy + Math.sin(a) * rr),
        4,
        a + 0.5,
        k + 1,
      );
    }
  } else if (pattern === 'scatter') {
    for (let k = 0; k < 22; k += 1) {
      const sx = Math.floor(((k * 67 + 19) % 86 + 7) * 0.01 * nx);
      const sy = Math.floor(((k * 43 + 13) % 82 + 9) * 0.01 * ny);
      paintOrganicBlob(sx, sy, 4, k * 1.1, k + 11);
    }
  } else {
    const cx = Math.floor(nx * 0.5);
    const cy = Math.floor(ny * 0.5);
    paintOrganicBlob(cx, cy, 8, 0.35, 1);
    const offsets: [number, number, number, number][] = [
      [-36, -18, 6, 0.8],
      [36, 16, 6, -0.6],
      [20, -24, 5, 1.3],
      [-24, 22, 5, -1.1],
      [-52, 6, 5, 0.4],
      [52, -8, 5, 2.1],
      [0, -30, 5, 0.1],
      [2, 29, 5, -0.3],
      [-16, -7, 5, 1.7],
      [17, 8, 5, -1.5],
      [-40, 26, 4, 0.9],
      [40, -25, 4, -0.9],
      [-56, -26, 4, 1.2],
      [56, 24, 4, -1.2],
    ];
    offsets.forEach(([ox, oy, rad, tilt], idx) => {
      paintOrganicBlob(cx + ox, cy + oy, rad, tilt, idx + 2);
    });
  }
}

export function createReactionDiffusionState(
  settings: ReactionDiffusionSettings,
  nx = 160,
  ny = 104,
): ReactionDiffusionState {
  const n = nx * ny;
  const state: ReactionDiffusionState = {
    nx,
    ny,
    u: new Float32Array(n),
    v: new Float32Array(n),
    uNext: new Float32Array(n),
    vNext: new Float32Array(n),
    stepsRun: 0,
    offscreen: null,
    imgData: null,
  };
  seedReactionDish(state, 'center-cluster');
  // Pre-warm 950 PDE iterations at standard Gray-Scott diffusion so lush coral labyrinth blooms on frame 1
  stepReactionDiffusion(state, settings, 950);
  return state;
}

export function paintReactionDish(
  state: ReactionDiffusionState,
  normX: number,
  normY: number,
  settings: ReactionDiffusionSettings,
): void {
  const { nx, ny, u, v } = state;
  const cx = Math.floor(normX * nx);
  const cy = Math.floor(normY * ny);
  const rad = Math.max(2, Math.round(settings.brushRadius));
  for (let j = -rad; j <= rad; j += 1) {
    for (let i = -rad; i <= rad; i += 1) {
      if (i * i + j * j > rad * rad) continue;
      const x = (cx + i + nx) % nx;
      const y = (cy + j + ny) % ny;
      const idx = y * nx + x;
      if (settings.brushMode === 'seed-v') {
        u[idx] = 0.5;
        v[idx] = 0.35;
      } else {
        u[idx] = 1.0;
        v[idx] = 0.0;
      }
    }
  }
}

export function stepReactionDiffusion(
  state: ReactionDiffusionState,
  settings: ReactionDiffusionSettings,
  overrideSteps?: number,
): { meanV: number; stepsRun: number } {
  const { nx, ny } = state;
  const F = settings.feed;
  const k = settings.kill;
  // Standard Karl Sims Gray-Scott diffusion scaling for 9-point isotropic Laplacian (stable up to Du < 1.25)
  const Du = Math.min(1.08, settings.du * 0.96);
  const Dv = Math.min(0.56, settings.dv * 0.96);
  const iters =
    typeof overrideSteps === 'number'
      ? Math.max(1, Math.min(2400, Math.round(overrideSteps)))
      : Math.max(1, Math.min(40, Math.round(settings.iterationsPerFrame)));

  for (let step = 0; step < iters; step += 1) {
    const u = state.u;
    const v = state.v;
    const uN = state.uNext;
    const vN = state.vNext;

    for (let y = 0; y < ny; y += 1) {
      const ym = y === 0 ? ny - 1 : y - 1;
      const yp = y === ny - 1 ? 0 : y + 1;
      const row = y * nx;
      const rowM = ym * nx;
      const rowP = yp * nx;

      for (let x = 0; x < nx; x += 1) {
        const xm = x === 0 ? nx - 1 : x - 1;
        const xp = x === nx - 1 ? 0 : x + 1;
        const idx = row + x;
        const uc = u[idx];
        const vc = v[idx];

        // 9-point isotropic Laplacian stencil (weights: 0.2 orthogonal, 0.05 diagonal, -1 center)
        const lapU =
          0.2 * (u[row + xm] + u[row + xp] + u[rowM + x] + u[rowP + x]) +
          0.05 * (u[rowM + xm] + u[rowM + xp] + u[rowP + xm] + u[rowP + xp]) -
          uc;
        const lapV =
          0.2 * (v[row + xm] + v[row + xp] + v[rowM + x] + v[rowP + x]) +
          0.05 * (v[rowM + xm] + v[rowM + xp] + v[rowP + xm] + v[rowP + xp]) -
          vc;

        const uvv = uc * vc * vc;
        let nu = uc + (Du * lapU - uvv + F * (1.0 - uc));
        let nv = vc + (Dv * lapV + uvv - (F + k) * vc);
        if (nu < 0) nu = 0;
        else if (nu > 1) nu = 1;
        if (nv < 0) nv = 0;
        else if (nv > 1) nv = 1;
        uN[idx] = nu;
        vN[idx] = nv;
      }
    }

    // Swap ping-pong buffers
    state.u = uN;
    state.v = vN;
    state.uNext = u;
    state.vNext = v;
    state.stepsRun += 1;
  }

  let sumV = 0;
  for (let i = 0; i < state.v.length; i += 4) sumV += state.v[i];
  return { meanV: sumV / Math.max(1, state.v.length / 4), stepsRun: state.stepsRun };
}

export function renderReactionDiffusionLab(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  state: ReactionDiffusionState,
  settings: ReactionDiffusionSettings,
): void {
  const { nx, ny, v } = state;
  if (!state.offscreen && typeof document !== 'undefined') {
    state.offscreen = document.createElement('canvas');
    state.offscreen.width = nx;
    state.offscreen.height = ny;
    const octx = state.offscreen.getContext('2d');
    if (octx) state.imgData = octx.createImageData(nx, ny);
  }
  if (!state.offscreen || !state.imgData) return;

  const data = state.imgData.data;
  const emboss = settings.embossLight;

  for (let y = 0; y < ny; y += 1) {
    const yp = y === ny - 1 ? 0 : y + 1;
    const ym = y === 0 ? ny - 1 : y - 1;
    const row = y * nx;
    for (let x = 0; x < nx; x += 1) {
      const xp = x === nx - 1 ? 0 : x + 1;
      const xm = x === 0 ? nx - 1 : x - 1;
      const idx = row + x;
      const val = Math.min(1, v[idx] * 2.35);

      // Compute directional bump shading from chemical concentration gradient!
      const gx = v[row + xp] - v[row + xm];
      const gy = v[yp * nx + x] - v[ym * nx + x];
      const shade = 1 + (gx * -0.7 + gy * -0.7) * 5.2 * emboss;

      let r = 0;
      let g = 0;
      let b = 0;

      if (settings.palette === 'biolum') {
        r = 10 + val * 32 + Math.pow(val, 2.4) * 205;
        g = 12 + val * 185 + Math.pow(val, 1.8) * 60;
        b = 16 + val * 175 + Math.pow(val, 2.2) * 55;
      } else if (settings.palette === 'obsidian-gold') {
        r = 12 + val * 228 + Math.pow(val, 3) * 25;
        g = 10 + val * 145 + Math.pow(val, 2) * 58;
        b = 8 + val * 42 + Math.pow(val, 3) * 105;
      } else if (settings.palette === 'microscope') {
        r = 242 - val * 175;
        g = 238 - val * 200;
        b = 230 - val * 85;
      } else if (settings.palette === 'arctic') {
        r = 14 + val * 185;
        g = 24 + val * 212;
        b = 42 + val * 210;
      } else {
        // Infrared heatmap
        r = 16 + Math.min(1, val * 1.6) * 238;
        g = 6 + Math.pow(val, 1.5) * 215;
        b = 26 + (val < 0.4 ? val * 240 : Math.max(0, (val - 0.65) * 280));
      }

      const p = idx * 4;
      data[p] = Math.max(0, Math.min(255, (r * shade) | 0));
      data[p + 1] = Math.max(0, Math.min(255, (g * shade) | 0));
      data[p + 2] = Math.max(0, Math.min(255, (b * shade) | 0));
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
