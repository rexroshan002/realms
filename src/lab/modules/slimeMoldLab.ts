/* ==========================================================================
   MODULE 18 — PHYSARUM POLYCEPHALUM SLIME MOLD CHEMOTAXIS & NETWORK SOLVER
   Authentic Jeff Jones multi-agent slime mold simulation: thousands of
   autonomous agents sample left/center/right pheromone trails, steer toward
   gradients, deposit trail, and spontaneously route optimal transport networks
   connecting user-placed Nutrient Food Nodes while avoiding UV Repellents!
   ========================================================================== */

export type SlimePresetId = 'tokyo-rail' | 'mycelium' | 'neural-ring' | 'spiral-colony' | 'star-hub';
export type SlimeToolId = 'food' | 'repellent' | 'spores';
export type SlimePaletteId = 'physarum-gold' | 'biolum-cyan' | 'mycelium-violet' | 'agar-crimson';

export interface SlimeMoldSettings {
  preset: SlimePresetId;
  tool: SlimeToolId;
  palette: SlimePaletteId;
  agentCount: number; // 1800..9000
  sensorAngleDeg: number; // 12..72 deg
  sensorDist: number; // 4..20 px
  turnSpeedDeg: number; // 12..75 deg
  decayRate: number; // 0.88..0.985
  moveSpeed: number; // 0.6..2.2
}

export interface BioNode {
  x: number; // normalized 0..1
  y: number;
  kind: 'food' | 'repellent';
  radius: number;
}

export interface SlimeMoldState {
  nx: number;
  ny: number;
  trail: Float32Array;
  trailNext: Float32Array;
  ax: Float32Array;
  ay: Float32Array;
  aa: Float32Array; // heading angle
  count: number;
  nodes: BioNode[];
  offscreen: HTMLCanvasElement | null;
  imgData: ImageData | null;
}

export const SLIME_PRESETS: readonly { id: SlimePresetId; label: string; desc: string }[] = [
  { id: 'tokyo-rail', label: 'Tokyo Transit', desc: 'Mimics the famous Tokyo metro optimization experiment with peripheral food hubs.' },
  { id: 'mycelium', label: 'Mycelium Web', desc: 'Organic forest-floor fungal network bridging scattered nutrient clusters.' },
  { id: 'neural-ring', label: 'Neural Cortex', desc: 'Circular synaptic nodes linked by emergent branching axons.' },
  { id: 'spiral-colony', label: 'Spiral Colony', desc: 'Outward chemotaxis spiral foraging from a central spore colony.' },
  { id: 'star-hub', label: 'UV Obstacle Maze', desc: 'Food hubs separated by UV light repellents forcing smart detours.' },
];

export const SLIME_PALETTES: readonly { id: SlimePaletteId; label: string }[] = [
  { id: 'physarum-gold', label: 'Physarum Gold' },
  { id: 'biolum-cyan', label: 'Biolum Cyan' },
  { id: 'mycelium-violet', label: 'Spore Violet' },
  { id: 'agar-crimson', label: 'Agar Amber' },
];

export function createDefaultSlimeSettings(): SlimeMoldSettings {
  return {
    preset: 'tokyo-rail',
    tool: 'food',
    palette: 'physarum-gold',
    agentCount: 4800,
    sensorAngleDeg: 32,
    sensorDist: 9,
    turnSpeedDeg: 36,
    decayRate: 0.945,
    moveSpeed: 1.25,
  };
}

function makePresetNodes(preset: SlimePresetId): BioNode[] {
  if (preset === 'tokyo-rail') {
    const nodes: BioNode[] = [{ x: 0.5, y: 0.5, kind: 'food', radius: 6 }];
    const ring = 8;
    for (let i = 0; i < ring; i += 1) {
      const a = (i / ring) * Math.PI * 2 + 0.2;
      const rx = 0.29 + (i % 2) * 0.06;
      const ry = 0.27 + ((i + 1) % 2) * 0.07;
      nodes.push({ x: 0.5 + Math.cos(a) * rx, y: 0.5 + Math.sin(a) * ry, kind: 'food', radius: 5 });
    }
    return nodes;
  }
  if (preset === 'neural-ring') {
    const nodes: BioNode[] = [];
    for (let i = 0; i < 10; i += 1) {
      const a = (i / 10) * Math.PI * 2;
      nodes.push({ x: 0.5 + Math.cos(a) * 0.32, y: 0.5 + Math.sin(a) * 0.34, kind: 'food', radius: 4.5 });
    }
    return nodes;
  }
  if (preset === 'star-hub') {
    return [
      { x: 0.18, y: 0.5, kind: 'food', radius: 6 },
      { x: 0.82, y: 0.5, kind: 'food', radius: 6 },
      { x: 0.5, y: 0.18, kind: 'food', radius: 5.5 },
      { x: 0.5, y: 0.82, kind: 'food', radius: 5.5 },
      { x: 0.5, y: 0.5, kind: 'repellent', radius: 13 },
      { x: 0.35, y: 0.36, kind: 'repellent', radius: 8 },
      { x: 0.65, y: 0.64, kind: 'repellent', radius: 8 },
    ];
  }
  if (preset === 'spiral-colony') {
    const nodes: BioNode[] = [];
    for (let i = 0; i < 7; i += 1) {
      const a = i * 1.15;
      const r = 0.08 + i * 0.048;
      nodes.push({ x: 0.5 + Math.cos(a) * r, y: 0.5 + Math.sin(a) * r, kind: 'food', radius: 4.5 });
    }
    return nodes;
  }
  // Mycelium web
  return [
    { x: 0.22, y: 0.28, kind: 'food', radius: 5.5 },
    { x: 0.78, y: 0.25, kind: 'food', radius: 5.5 },
    { x: 0.48, y: 0.45, kind: 'food', radius: 6 },
    { x: 0.26, y: 0.74, kind: 'food', radius: 5.5 },
    { x: 0.72, y: 0.72, kind: 'food', radius: 5.5 },
  ];
}

export function createSlimeMoldState(
  settings: SlimeMoldSettings,
  nx = 216,
  ny = 136,
): SlimeMoldState {
  const count = Math.max(1000, Math.min(10000, Math.round(settings.agentCount)));
  const ax = new Float32Array(count);
  const ay = new Float32Array(count);
  const aa = new Float32Array(count);
  const nodes = makePresetNodes(settings.preset);

  let s = 4219;
  const rng = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };

  for (let i = 0; i < count; i += 1) {
    if (settings.preset === 'spiral-colony') {
      const r = Math.sqrt(rng()) * Math.min(nx, ny) * 0.22;
      const a = rng() * Math.PI * 2;
      ax[i] = nx * 0.5 + Math.cos(a) * r;
      ay[i] = ny * 0.5 + Math.sin(a) * r;
      aa[i] = a;
    } else {
      const ang = rng() * Math.PI * 2;
      const rad = Math.sqrt(rng()) * Math.min(nx, ny) * 0.44;
      ax[i] = nx * 0.5 + Math.cos(ang) * rad;
      ay[i] = ny * 0.5 + Math.sin(ang) * rad;
      aa[i] = ang + Math.PI; // inward-foraging start
    }
  }

  const state: SlimeMoldState = {
    nx,
    ny,
    trail: new Float32Array(nx * ny),
    trailNext: new Float32Array(nx * ny),
    ax,
    ay,
    aa,
    count,
    nodes,
    offscreen: null,
    imgData: null,
  };

  // Pre-run 48 steps so living golden vascular veins appear immediately!
  for (let i = 0; i < 48; i += 1) {
    stepSlimeMold(state, settings);
  }
  return state;
}

export function applySlimeTool(
  state: SlimeMoldState,
  normX: number,
  normY: number,
  tool: SlimeToolId,
): void {
  if (tool === 'spores') {
    const cx = normX * state.nx;
    const cy = normY * state.ny;
    const batch = Math.min(350, state.count);
    const offset = Math.floor(Math.random() * Math.max(1, state.count - batch));
    for (let i = 0; i < batch; i += 1) {
      const idx = offset + i;
      const a = (i / batch) * Math.PI * 2;
      state.ax[idx] = Math.max(2, Math.min(state.nx - 3, cx + Math.cos(a) * 3));
      state.ay[idx] = Math.max(2, Math.min(state.ny - 3, cy + Math.sin(a) * 3));
      state.aa[idx] = a;
    }
    return;
  }

  state.nodes.push({
    x: Math.max(0.06, Math.min(0.94, normX)),
    y: Math.max(0.08, Math.min(0.92, normY)),
    kind: tool,
    radius: tool === 'food' ? 5.5 : 10,
  });
  if (state.nodes.length > 26) state.nodes.shift();
}

export function stepSlimeMold(
  state: SlimeMoldState,
  settings: SlimeMoldSettings,
): { activeNodes: number; meanTrail: number } {
  const { nx, ny, trail, trailNext, ax, ay, aa, count, nodes } = state;
  const sensorAng = (settings.sensorAngleDeg * Math.PI) / 180;
  const turnSpeed = (settings.turnSpeedDeg * Math.PI) / 180;
  const sensorDist = settings.sensorDist;
  const speed = settings.moveSpeed;

  // Deposit pheromone beacon from Food Nodes & negative chemical from UV Repellents
  for (let n = 0; n < nodes.length; n += 1) {
    const node = nodes[n];
    const cx = Math.floor(node.x * nx);
    const cy = Math.floor(node.y * ny);
    const r = Math.ceil(node.radius);
    for (let j = -r; j <= r; j += 1) {
      for (let i = -r; i <= r; i += 1) {
        if (i * i + j * j > r * r) continue;
        const gx = cx + i;
        const gy = cy + j;
        if (gx <= 0 || gx >= nx - 1 || gy <= 0 || gy >= ny - 1) continue;
        const idx = gy * nx + gx;
        if (node.kind === 'food') {
          trail[idx] = Math.min(1.5, trail[idx] + 0.45);
        } else {
          trail[idx] = -0.8;
        }
      }
    }
  }

  const sample = (x: number, y: number): number => {
    const gx = Math.max(0, Math.min(nx - 1, x | 0));
    const gy = Math.max(0, Math.min(ny - 1, y | 0));
    return trail[gy * nx + gx];
  };

  // Sense -> Steer -> Move -> Deposit
  for (let i = 0; i < count; i += 1) {
    let x = ax[i];
    let y = ay[i];
    let a = aa[i];

    const fVal = sample(x + Math.cos(a) * sensorDist, y + Math.sin(a) * sensorDist);
    const lVal = sample(x + Math.cos(a - sensorAng) * sensorDist, y + Math.sin(a - sensorAng) * sensorDist);
    const rVal = sample(x + Math.cos(a + sensorAng) * sensorDist, y + Math.sin(a + sensorAng) * sensorDist);

    if (fVal < 0) {
      // Photophobic turn away from UV light repellent!
      a += (lVal > rVal ? -1 : 1) * turnSpeed * 1.9;
    } else if (fVal >= lVal && fVal >= rVal) {
      // keep heading
    } else if (fVal < lVal && fVal < rVal) {
      a += ((i & 1) === 0 ? 1 : -1) * turnSpeed;
    } else if (lVal > rVal) {
      a -= turnSpeed;
    } else if (rVal > lVal) {
      a += turnSpeed;
    }

    let nxPos = x + Math.cos(a) * speed;
    let nyPos = y + Math.sin(a) * speed;

    if (nxPos < 1 || nxPos >= nx - 2) {
      a = Math.PI - a;
      nxPos = Math.max(1, Math.min(nx - 2.1, nxPos));
    }
    if (nyPos < 1 || nyPos >= ny - 2) {
      a = -a;
      nyPos = Math.max(1, Math.min(ny - 2.1, nyPos));
    }

    ax[i] = nxPos;
    ay[i] = nyPos;
    aa[i] = a;

    const idx = (nyPos | 0) * nx + (nxPos | 0);
    if (trail[idx] >= 0) {
      trail[idx] = Math.min(1.4, trail[idx] + 0.19);
    }
  }

  // 3x3 Box Diffusion & Evaporation Pass
  const decay = settings.decayRate;
  let sum = 0;
  for (let y = 1; y < ny - 1; y += 1) {
    const row = y * nx;
    for (let x = 1; x < nx - 1; x += 1) {
      const idx = row + x;
      const avg =
        (trail[idx - nx - 1] +
          trail[idx - nx] +
          trail[idx - nx + 1] +
          trail[idx - 1] +
          trail[idx] +
          trail[idx + 1] +
          trail[idx + nx - 1] +
          trail[idx + nx] +
          trail[idx + nx + 1]) *
        0.111111;
      const val = avg < 0 ? 0 : avg * decay;
      trailNext[idx] = val;
      sum += val;
    }
  }
  state.trail = trailNext;
  state.trailNext = trail;

  return { activeNodes: nodes.length, meanTrail: sum / Math.max(1, nx * ny) };
}

export function renderSlimeMoldLab(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  state: SlimeMoldState,
  settings: SlimeMoldSettings,
): void {
  const { nx, ny, trail, nodes } = state;
  if (!state.offscreen && typeof document !== 'undefined') {
    state.offscreen = document.createElement('canvas');
    state.offscreen.width = nx;
    state.offscreen.height = ny;
    const octx = state.offscreen.getContext('2d');
    if (octx) state.imgData = octx.createImageData(nx, ny);
  }
  if (!state.offscreen || !state.imgData) return;

  const data = state.imgData.data;
  for (let i = 0; i < nx * ny; i += 1) {
    const v = Math.min(1, Math.max(0, trail[i] * 1.25));
    const v2 = Math.pow(v, 0.72);
    const vHot = Math.pow(v, 2.2);
    let r = 8;
    let g = 8;
    let b = 9;

    if (settings.palette === 'physarum-gold') {
      r = 9 + v2 * 228 + vHot * 24;
      g = 8 + v2 * 168 + vHot * 72;
      b = 7 + v2 * 34 + vHot * 135;
    } else if (settings.palette === 'biolum-cyan') {
      r = 6 + v2 * 24 + vHot * 190;
      g = 10 + v2 * 198 + vHot * 52;
      b = 14 + v2 * 188 + vHot * 62;
    } else if (settings.palette === 'mycelium-violet') {
      r = 9 + v2 * 165 + vHot * 88;
      g = 7 + v2 * 82 + vHot * 155;
      b = 14 + v2 * 226 + vHot * 26;
    } else {
      r = 12 + v2 * 238 + vHot * 16;
      g = 7 + v2 * 86 + vHot * 150;
      b = 8 + v2 * 44 + vHot * 110;
    }

    const p = i * 4;
    data[p] = Math.min(255, r | 0);
    data[p + 1] = Math.min(255, g | 0);
    data[p + 2] = Math.min(255, b | 0);
    data[p + 3] = 255;
  }

  const octx = state.offscreen.getContext('2d');
  if (octx) octx.putImageData(state.imgData, 0, 0);

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(state.offscreen, 0, 0, w, h);
  ctx.restore();

  // Render Nutrient Food Oats & UV Repellent rings crisply on top
  for (let i = 0; i < nodes.length; i += 1) {
    const n = nodes[i];
    const px = n.x * w;
    const py = n.y * h;
    if (n.kind === 'food') {
      ctx.fillStyle = 'rgba(255, 240, 194, 0.92)';
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(230, 145, 56, 0.78)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(px, py, 9.5, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      const rr = (n.radius / ny) * h;
      const g = ctx.createRadialGradient(px, py, 2, px, py, rr);
      g.addColorStop(0, 'rgba(139, 92, 246, 0.36)');
      g.addColorStop(1, 'rgba(139, 92, 246, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, rr, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(167, 139, 250, 0.65)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(px, py, rr, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
}
