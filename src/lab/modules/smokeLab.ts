/* ==========================================================================
   MODULE 14 — EULERIAN NAVIER-STOKES SMOKE & AERODYNAMIC WIND TUNNEL
   Real Jos Stam Stable Fluids solver: semi-Lagrangian velocity advection,
   Gauss-Seidel pressure projection, curl vorticity confinement, buoyancy,
   and Kármán vortex shedding around interactive wind-tunnel obstacles.
   ========================================================================== */

export type SmokeFlowMode = 'incense' | 'cylinder-tunnel' | 'airfoil-tunnel' | 'dual-jets';
export type SmokeVisualMode = 'silver-incense' | 'torch-ember' | 'cyan-vapor' | 'vorticity-schlieren';

export interface SmokeSettings {
  flowMode: SmokeFlowMode;
  visualMode: SmokeVisualMode;
  vorticity: number; // 0..16 curl confinement
  buoyancy: number; // 0..2.2 upward thermal lift
  dissipation: number; // 0.965..0.996
  windSpeed: number; // 0.3..2.2
  obstacleScale: number; // 0.5..1.6
  airfoilAngle: number; // -24..24 degrees
}

export interface SmokeSimState {
  nx: number;
  ny: number;
  u: Float32Array;
  v: Float32Array;
  uPrev: Float32Array;
  vPrev: Float32Array;
  dens: Float32Array;
  densPrev: Float32Array;
  densB: Float32Array;
  densBPrev: Float32Array;
  curl: Float32Array;
  solid: Uint8Array;
  obsX: number; // normalized 0..1
  obsY: number; // normalized 0..1
  time: number;
  offscreen: HTMLCanvasElement | null;
  imgData: ImageData | null;
}

export function createDefaultSmokeSettings(): SmokeSettings {
  return {
    flowMode: 'cylinder-tunnel',
    visualMode: 'silver-incense',
    vorticity: 8.5,
    buoyancy: 0.75,
    dissipation: 0.988,
    windSpeed: 1.15,
    obstacleScale: 1.0,
    airfoilAngle: 12,
  };
}

export function createSmokeState(nx = 112, ny = 70, prewarm = true): SmokeSimState {
  const n = nx * ny;
  const state: SmokeSimState = {
    nx,
    ny,
    u: new Float32Array(n),
    v: new Float32Array(n),
    uPrev: new Float32Array(n),
    vPrev: new Float32Array(n),
    dens: new Float32Array(n),
    densPrev: new Float32Array(n),
    densB: new Float32Array(n),
    densBPrev: new Float32Array(n),
    curl: new Float32Array(n),
    solid: new Uint8Array(n),
    obsX: 0.3,
    obsY: 0.5,
    time: 0,
    offscreen: null,
    imgData: null,
  };
  if (prewarm) {
    const def = createDefaultSmokeSettings();
    state.u.fill(2.4 * def.windSpeed);
    for (let k = 0; k < 64; k += 1) {
      stepSmokePhysics(state, 0.025, def);
    }
  }
  return state;
}

function rebuildObstacleMask(state: SmokeSimState, settings: SmokeSettings): void {
  const { nx, ny, solid, obsX, obsY } = state;
  solid.fill(0);
  if (settings.flowMode !== 'cylinder-tunnel' && settings.flowMode !== 'airfoil-tunnel') return;

  const cx = obsX * nx;
  const cy = obsY * ny;
  if (settings.flowMode === 'cylinder-tunnel') {
    const r = ny * 0.115 * settings.obstacleScale;
    const r2 = r * r;
    for (let j = 1; j < ny - 1; j += 1) {
      for (let i = 1; i < nx - 1; i += 1) {
        const dx = i - cx;
        const dy = j - cy;
        if (dx * dx + dy * dy <= r2) {
          solid[j * nx + i] = 1;
        }
      }
    }
  } else {
    // Symmetric NACA-like cambered airfoil obstacle
    const rad = (-settings.airfoilAngle * Math.PI) / 180;
    const cosA = Math.cos(rad);
    const sinA = Math.sin(rad);
    const halfChord = ny * 0.24 * settings.obstacleScale;
    const maxThick = ny * 0.068 * settings.obstacleScale;
    for (let j = 1; j < ny - 1; j += 1) {
      for (let i = 1; i < nx - 1; i += 1) {
        const dx = i - cx;
        const dy = j - cy;
        const lx = dx * cosA - dy * sinA;
        const ly = dx * sinA + dy * cosA;
        const s = (lx + halfChord) / (2 * halfChord); // 0 at leading edge, 1 at trailing edge
        if (s >= 0 && s <= 1) {
          const halfT = maxThick * (2.6 * Math.sqrt(s) - 1.26 * s - 1.34 * s * s);
          const camber = Math.sin(s * Math.PI) * maxThick * 0.35;
          if (Math.abs(ly - camber) <= Math.max(0.6, halfT)) {
            solid[j * nx + i] = 1;
          }
        }
      }
    }
  }
}

export function injectSmokeImpulse(
  state: SmokeSimState,
  nxPos: number,
  nyPos: number,
  dvx: number,
  dvy: number,
  amount = 1.8,
  channel: 'a' | 'b' = 'a',
): void {
  const { nx, ny } = state;
  const cx = Math.floor(nxPos * nx);
  const cy = Math.floor(nyPos * ny);
  const rad = 4;
  for (let j = -rad; j <= rad; j += 1) {
    for (let i = -rad; i <= rad; i += 1) {
      const gx = cx + i;
      const gy = cy + j;
      if (gx <= 1 || gx >= nx - 2 || gy <= 1 || gy >= ny - 2) continue;
      const d2 = i * i + j * j;
      if (d2 > rad * rad) continue;
      const w = 1 - Math.sqrt(d2) / (rad + 0.5);
      const idx = gy * nx + gx;
      if (state.solid[idx]) continue;
      state.u[idx] += dvx * w;
      state.v[idx] += dvy * w;
      if (channel === 'a') state.dens[idx] = Math.min(3.5, state.dens[idx] + amount * w);
      else state.densB[idx] = Math.min(3.5, state.densB[idx] + amount * w);
    }
  }
}

export function triggerSmokeVortexBurst(state: SmokeSimState): void {
  const cx = 0.5;
  const cy = 0.52;
  for (let k = 0; k < 8; k += 1) {
    const a = (k / 8) * Math.PI * 2;
    const rx = cx + Math.cos(a) * 0.08;
    const ry = cy + Math.sin(a) * 0.1;
    // Tangential swirling ring impulse
    injectSmokeImpulse(
      state,
      rx,
      ry,
      Math.cos(a + 0.65) * 4.5,
      Math.sin(a + 0.65) * 4.5,
      2.6,
      k % 2 === 0 ? 'a' : 'b',
    );
  }
}

function advectField(
  nx: number,
  ny: number,
  dst: Float32Array,
  src: Float32Array,
  u: Float32Array,
  v: Float32Array,
  solid: Uint8Array,
  dt: number,
  dissipation: number,
): void {
  const maxX = nx - 1.001;
  const maxY = ny - 1.001;
  for (let j = 1; j < ny - 1; j += 1) {
    const row = j * nx;
    for (let i = 1; i < nx - 1; i += 1) {
      const idx = row + i;
      if (solid[idx]) {
        dst[idx] = 0;
        continue;
      }
      let x = i - dt * u[idx] * 24;
      let y = j - dt * v[idx] * 24;
      if (x < 0.5) x = 0.5;
      else if (x > maxX) x = maxX;
      if (y < 0.5) y = 0.5;
      else if (y > maxY) y = maxY;

      const i0 = x | 0;
      const j0 = y | 0;
      const s1 = x - i0;
      const s0 = 1 - s1;
      const t1 = y - j0;
      const t0 = 1 - t1;
      const r0 = j0 * nx + i0;
      const r1 = r0 + nx;
      dst[idx] =
        (s0 * (t0 * src[r0] + t1 * src[r1]) + s1 * (t0 * src[r0 + 1] + t1 * src[r1 + 1])) *
        dissipation;
    }
  }
}

function projectVelocity(state: SmokeSimState, isWindTunnel: boolean): void {
  const { nx, ny, u, v, uPrev: p, vPrev: div, solid } = state;
  p.fill(0);

  if (isWindTunnel) {
    // Open outflow on right boundary so wind-tunnel flow sweeps smoothly across the entire chamber
    for (let j = 1; j < ny - 1; j += 1) {
      const row = j * nx;
      u[row + nx - 1] = u[row + nx - 2];
      v[row + nx - 1] = v[row + nx - 2];
    }
  }

  for (let j = 1; j < ny - 1; j += 1) {
    const row = j * nx;
    for (let i = 1; i < nx - 1; i += 1) {
      const idx = row + i;
      if (solid[idx]) {
        div[idx] = 0;
        u[idx] = 0;
        v[idx] = 0;
        continue;
      }
      div[idx] = -0.5 * (u[idx + 1] - u[idx - 1] + v[idx + nx] - v[idx - nx]);
    }
  }

  // Gauss-Seidel pressure solver (10 iterations keeps 60fps silky)
  for (let iter = 0; iter < 10; iter += 1) {
    for (let j = 1; j < ny - 1; j += 1) {
      const row = j * nx;
      for (let i = 1; i < nx - 1; i += 1) {
        const idx = row + i;
        if (solid[idx]) continue;
        p[idx] = (div[idx] + p[idx - 1] + p[idx + 1] + p[idx - nx] + p[idx + nx]) * 0.25;
      }
      if (isWindTunnel) {
        p[row + nx - 1] = 0; // Atmospheric zero-pressure exit
      }
    }
  }

  for (let j = 1; j < ny - 1; j += 1) {
    const row = j * nx;
    for (let i = 1; i < nx - 1; i += 1) {
      const idx = row + i;
      if (solid[idx]) {
        u[idx] = 0;
        v[idx] = 0;
        continue;
      }
      u[idx] -= 0.5 * (p[idx + 1] - p[idx - 1]);
      v[idx] -= 0.5 * (p[idx + nx] - p[idx - nx]);
    }
    if (isWindTunnel) {
      u[row + nx - 1] = u[row + nx - 2];
      v[row + nx - 1] = v[row + nx - 2];
    }
  }
}

export function stepSmokePhysics(
  state: SmokeSimState,
  dt: number,
  settings: SmokeSettings,
): { peakVelocity: number; totalDensity: number } {
  const stepDt = Math.min(0.035, Math.max(0.008, dt));
  state.time += stepDt;
  rebuildObstacleMask(state, settings);

  const { nx, ny, u, v, dens, densB, curl, solid } = state;
  const isWindTunnel =
    settings.flowMode === 'cylinder-tunnel' || settings.flowMode === 'airfoil-tunnel';

  // Continuous emitters per aerodynamic flow mode
  if (isWindTunnel) {
    const inflow = 2.65 * settings.windSpeed;
    for (let j = 3; j < ny - 3; j += 1) {
      for (let col = 1; col <= 3; col += 1) {
        const idx = j * nx + col;
        u[idx] = inflow;
        v[idx] = Math.sin(state.time * 3.4 + j * 0.25) * 0.22;
      }
      const emitIdx = j * nx + 2;
      // Crisp alternating wind-tunnel smoke streamlines!
      const band = (j - 4) % 8;
      if (band <= 2) {
        if (Math.floor((j - 4) / 8) % 2 === 0) dens[emitIdx] = 2.2;
        else densB[emitIdx] = 2.05;
      }
    }
  } else if (settings.flowMode === 'incense') {
    const sway = Math.sin(state.time * 1.45) * 0.05;
    injectSmokeImpulse(state, 0.5 + sway, 0.88, Math.cos(state.time * 1.9) * 0.35, -1.95 * settings.windSpeed, 2.1, 'a');
    injectSmokeImpulse(state, 0.5 - sway * 0.6, 0.88, -Math.cos(state.time * 1.5) * 0.22, -1.65 * settings.windSpeed, 1.35, 'b');
  } else {
    // Dual colliding opposing thermal jets
    const w = Math.sin(state.time * 2.1) * 0.07;
    injectSmokeImpulse(state, 0.14, 0.5 + w, 3.6 * settings.windSpeed, Math.cos(state.time * 1.7) * 0.45, 2.1, 'a');
    injectSmokeImpulse(state, 0.86, 0.5 - w, -3.6 * settings.windSpeed, -Math.cos(state.time * 1.7) * 0.45, 2.1, 'b');
  }

  // Thermal buoyancy lift
  if (settings.buoyancy > 0.01 && settings.flowMode === 'incense') {
    for (let i = 0; i < nx * ny; i += 1) {
      if (solid[i]) continue;
      v[i] -= (dens[i] + densB[i]) * settings.buoyancy * stepDt * 1.1;
    }
  }

  // Curl & Vorticity Confinement (creates realistic rolling tendrils!)
  for (let j = 1; j < ny - 1; j += 1) {
    const row = j * nx;
    for (let i = 1; i < nx - 1; i += 1) {
      const idx = row + i;
      curl[idx] = 0.5 * (v[idx + 1] - v[idx - 1] - (u[idx + nx] - u[idx - nx]));
    }
  }

  if (settings.vorticity > 0.05) {
    const vortStrength = settings.vorticity * stepDt * 0.32;
    for (let j = 2; j < ny - 2; j += 1) {
      const row = j * nx;
      for (let i = 2; i < nx - 2; i += 1) {
        const idx = row + i;
        if (solid[idx]) continue;
        const dwDx = Math.abs(curl[idx + 1]) - Math.abs(curl[idx - 1]);
        const dwDy = Math.abs(curl[idx + nx]) - Math.abs(curl[idx - nx]);
        const len = Math.hypot(dwDx, dwDy) + 1e-5;
        const nxv = dwDx / len;
        const nyv = dwDy / len;
        u[idx] += nyv * curl[idx] * vortStrength;
        v[idx] -= nxv * curl[idx] * vortStrength;
      }
    }
  }

  projectVelocity(state, isWindTunnel);

  state.uPrev.set(u);
  state.vPrev.set(v);
  advectField(nx, ny, u, state.uPrev, state.uPrev, state.vPrev, solid, stepDt, 0.996);
  advectField(nx, ny, v, state.vPrev, state.uPrev, state.vPrev, solid, stepDt, 0.996);
  projectVelocity(state, isWindTunnel);

  state.densPrev.set(dens);
  state.densBPrev.set(densB);
  advectField(nx, ny, dens, state.densPrev, u, v, solid, stepDt, settings.dissipation);
  advectField(nx, ny, densB, state.densBPrev, u, v, solid, stepDt, settings.dissipation);

  let peakVelocity = 0;
  let totalDensity = 0;
  for (let i = 0; i < nx * ny; i += 4) {
    const spd = Math.hypot(u[i], v[i]);
    if (spd > peakVelocity) peakVelocity = spd;
    totalDensity += dens[i] + densB[i];
  }
  return { peakVelocity, totalDensity };
}

export function renderSmokeLab(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  state: SmokeSimState,
  settings: SmokeSettings,
): void {
  const { nx, ny, dens, densB, curl, solid } = state;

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
    const p = i * 4;
    if (solid[i]) {
      data[p] = 36;
      data[p + 1] = 34;
      data[p + 2] = 38;
      data[p + 3] = 255;
      continue;
    }

    const a = Math.min(1, dens[i] * 0.72);
    const b = Math.min(1, densB[i] * 0.72);
    const total = Math.min(1, a + b);
    let r = 8;
    let g = 8;
    let bl = 10;

    if (settings.visualMode === 'silver-incense') {
      r = 9 + a * 228 + b * 204;
      g = 8 + a * 222 + b * 142;
      bl = 9 + a * 218 + b * 76;
    } else if (settings.visualMode === 'torch-ember') {
      r = 10 + a * 245 + b * 110;
      g = 6 + a * 128 + b * 185;
      bl = 6 + a * 34 + b * 220;
    } else if (settings.visualMode === 'cyan-vapor') {
      r = 6 + a * 36 + b * 170;
      g = 11 + a * 214 + b * 100;
      bl = 16 + a * 205 + b * 245;
    } else {
      // Schlieren Vorticity curl visualization (blue = CCW spin, amber/red = CW spin)
      const c = Math.max(-1, Math.min(1, curl[i] * 2.2));
      const pos = Math.max(0, c);
      const neg = Math.max(0, -c);
      r = 8 + pos * 245 + total * 55;
      g = 9 + (pos * 130 + neg * 190) + total * 45;
      bl = 14 + neg * 250 + total * 45;
    }

    data[p] = Math.min(255, r | 0);
    data[p + 1] = Math.min(255, g | 0);
    data[p + 2] = Math.min(255, bl | 0);
    data[p + 3] = 255;
  }

  const octx = state.offscreen.getContext('2d');
  if (octx) octx.putImageData(state.imgData, 0, 0);

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(state.offscreen, 0, 0, w, h);
  ctx.restore();

  // Crisp wind-tunnel obstacle vector outline so the airfoil/cylinder reads like an engineering lab!
  if (settings.flowMode === 'cylinder-tunnel' || settings.flowMode === 'airfoil-tunnel') {
    const cx = state.obsX * w;
    const cy = state.obsY * h;
    ctx.save();
    ctx.strokeStyle = 'rgba(230, 145, 56, 0.82)';
    ctx.fillStyle = 'rgba(18, 16, 15, 0.92)';
    ctx.lineWidth = 1.6;
    if (settings.flowMode === 'cylinder-tunnel') {
      const r = h * 0.115 * settings.obstacleScale;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      const rad = (-settings.airfoilAngle * Math.PI) / 180;
      const halfChord = h * 0.24 * settings.obstacleScale;
      const maxThick = h * 0.068 * settings.obstacleScale;
      ctx.translate(cx, cy);
      ctx.rotate(-rad);
      ctx.beginPath();
      for (let k = 0; k <= 24; k += 1) {
        const s = k / 24;
        const lx = -halfChord + s * 2 * halfChord;
        const halfT = maxThick * (2.6 * Math.sqrt(s) - 1.26 * s - 1.34 * s * s);
        const camber = Math.sin(s * Math.PI) * maxThick * 0.35;
        if (k === 0) ctx.moveTo(lx, camber - halfT);
        else ctx.lineTo(lx, camber - halfT);
      }
      for (let k = 24; k >= 0; k -= 1) {
        const s = k / 24;
        const lx = -halfChord + s * 2 * halfChord;
        const halfT = maxThick * (2.6 * Math.sqrt(s) - 1.26 * s - 1.34 * s * s);
        const camber = Math.sin(s * Math.PI) * maxThick * 0.35;
        ctx.lineTo(lx, camber + halfT);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }
}
