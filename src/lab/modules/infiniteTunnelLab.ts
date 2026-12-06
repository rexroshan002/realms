/* ==========================================================================
   MODULE 20 — RECURSIVE INFINITE TUNNEL & NON-EUCLIDEAN WORMHOLE SHAFT
   Steerable curved 3D projective megastructure with 5 distinct geometries
   (Brutalist Octagon, Cyber Hex Matrix, Quantum Wormhole, Gothic Archway,
   Triangle Prism), spiral twist, longitudinal ribs, and resonance pulses!
   ========================================================================== */

export type TunnelShapeId = 'octagon' | 'hex-matrix' | 'wormhole' | 'gothic-arch' | 'triangle-prism';
export type TunnelPaletteId = 'obsidian-amber' | 'cyber-teal' | 'violet-abyss' | 'thermal-crimson' | 'monolith-white';

export interface InfiniteTunnelSettings {
  shape: TunnelShapeId;
  palette: TunnelPaletteId;
  speed: number; // -2.5..3.5
  twist: number; // -1.5..1.5 spiral rotation per depth
  curvature: number; // 0..1.5 organic bending ahead
  ringCount: number; // 18..56 depth slices
  fogDepth: number; // 0.3..1.4
  showStruts: boolean;
}

export interface TunnelPulse {
  z: number; // travels from 0.05 -> 1.0 down tunnel
  intensity: number;
}

export interface InfiniteTunnelState {
  travelOffset: number;
  steerX: number;
  steerY: number;
  pulses: TunnelPulse[];
  time: number;
}

export const TUNNEL_SHAPES: readonly { id: TunnelShapeId; label: string; sides: number }[] = [
  { id: 'octagon', label: 'Brutalist Octagon', sides: 8 },
  { id: 'hex-matrix', label: 'Hex Conduit', sides: 6 },
  { id: 'wormhole', label: 'Quantum Wormhole', sides: 24 },
  { id: 'gothic-arch', label: 'Gothic Vault', sides: 16 },
  { id: 'triangle-prism', label: 'Triangle Prism', sides: 3 },
];

export const TUNNEL_PALETTES: readonly {
  id: TunnelPaletteId;
  label: string;
  bg: string;
  primary: [number, number, number];
  secondary: [number, number, number];
}[] = [
  { id: 'obsidian-amber', label: 'Cavern Amber', bg: '#070504', primary: [230, 145, 56], secondary: [25, 196, 176] },
  { id: 'cyber-teal', label: 'Teal Matrix', bg: '#04090c', primary: [25, 196, 176], secondary: [129, 140, 248] },
  { id: 'violet-abyss', label: 'Violet Abyss', bg: '#07050e', primary: [167, 139, 250], secondary: [244, 114, 182] },
  { id: 'thermal-crimson', label: 'Core Reactor', bg: '#0b0405', primary: [249, 115, 22], secondary: [239, 68, 68] },
  { id: 'monolith-white', label: 'Monolith White', bg: '#060607', primary: [244, 244, 245], secondary: [148, 163, 184] },
];

export function createDefaultInfiniteTunnelSettings(): InfiniteTunnelSettings {
  return {
    shape: 'octagon',
    palette: 'obsidian-amber',
    speed: 1.25,
    twist: 0.42,
    curvature: 0.72,
    ringCount: 34,
    fogDepth: 0.85,
    showStruts: true,
  };
}

export function createInfiniteTunnelState(): InfiniteTunnelState {
  return {
    travelOffset: 0,
    steerX: 0,
    steerY: 0,
    pulses: [{ z: 0.28, intensity: 1.0 }],
    time: 0,
  };
}

export function fireTunnelResonancePulse(state: InfiniteTunnelState): void {
  state.pulses.push({ z: 0.04, intensity: 1.25 });
  if (state.pulses.length > 8) state.pulses.shift();
}

/** Pure vertex evaluator for any cross-section shape at normalized angle t in [0, 1]. */
export function evaluateTunnelVertex(
  shape: TunnelShapeId,
  vertexIndex: number,
  vertexCount: number,
  radius: number,
  rotAngle: number,
  depthZ: number,
): { x: number; y: number } {
  const frac = vertexIndex / vertexCount;
  const a = frac * Math.PI * 2 + rotAngle;

  if (shape === 'gothic-arch') {
    // Pointed cathedral arch rib silhouette (flat floor + pointed ogive apex)
    const rawA = frac * Math.PI * 2;
    const cx = Math.cos(rawA);
    const sy = Math.sin(rawA);
    let ax = cx * radius * 0.92;
    let ay = sy * radius;
    if (sy < 0) {
      // Pointed gothic crown at top
      ax *= 1 - Math.abs(sy) * 0.38;
      ay *= 1.18;
    } else if (sy > 0.52) {
      // Grounded stone floor
      ay = radius * 0.56;
    }
    const cosR = Math.cos(rotAngle * 0.35);
    const sinR = Math.sin(rotAngle * 0.35);
    return { x: ax * cosR - ay * sinR, y: ax * sinR + ay * cosR };
  }

  if (shape === 'wormhole') {
    const wave = 1 + 0.14 * Math.sin(a * 5 + depthZ * 10);
    return { x: Math.cos(a) * radius * wave, y: Math.sin(a) * radius * wave };
  }

  return { x: Math.cos(a) * radius, y: Math.sin(a) * radius };
}

export function stepInfiniteTunnel(
  state: InfiniteTunnelState,
  dt: number,
  settings: InfiniteTunnelSettings,
  pointer: { nx: number; ny: number; active: boolean },
): { depthMeters: number; activePulses: number } {
  const stepDt = Math.min(0.045, Math.max(0.006, dt));
  state.time += stepDt;
  state.travelOffset += stepDt * settings.speed * 0.9;

  const targetX = pointer.active ? (pointer.nx - 0.5) * 1.4 : Math.sin(state.time * 0.65) * 0.55;
  const targetY = pointer.active ? (pointer.ny - 0.5) * 1.2 : Math.cos(state.time * 0.52) * 0.42;
  const damp = 1 - Math.exp(-5 * stepDt);
  state.steerX += (targetX - state.steerX) * damp;
  state.steerY += (targetY - state.steerY) * damp;

  for (let i = state.pulses.length - 1; i >= 0; i -= 1) {
    state.pulses[i].z += stepDt * 0.68;
    state.pulses[i].intensity = Math.max(0, state.pulses[i].intensity - stepDt * 0.45);
    if (state.pulses[i].z > 1.05 || state.pulses[i].intensity <= 0.02) {
      state.pulses.splice(i, 1);
    }
  }

  return {
    depthMeters: Math.round(Math.abs(state.travelOffset) * 120),
    activePulses: state.pulses.length,
  };
}

export function renderInfiniteTunnelLab(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  state: InfiniteTunnelState,
  settings: InfiniteTunnelSettings,
): void {
  const pal = TUNNEL_PALETTES.find((p) => p.id === settings.palette) ?? TUNNEL_PALETTES[0];
  const shapeMeta = TUNNEL_SHAPES.find((s) => s.id === settings.shape) ?? TUNNEL_SHAPES[0];

  ctx.fillStyle = pal.bg;
  ctx.fillRect(0, 0, w, h);

  const cx = w * 0.5;
  const cy = h * 0.5;
  const maxRad = Math.hypot(w, h) * 0.64;
  const rings = Math.max(12, Math.min(60, Math.round(settings.ringCount)));
  const sides = shapeMeta.sides;
  const fracOffset = ((state.travelOffset % 1) + 1) % 1;

  // Compute ring center curves from farthest (back) to nearest (front) for proper depth occlusion!
  const ringPts: { x: number; y: number }[][] = [];
  const ringZ: number[] = [];

  for (let i = rings - 1; i >= 0; i -= 1) {
    const rawT = (i + (1 - fracOffset)) / rings; // 0 = near camera, 1 = deep abyss
    const z = Math.max(0.03, rawT);
    const persp = 1 / (z * 3.8 + 0.16);
    const rad = maxRad * persp * 0.24;

    // Non-Euclidean quadratic bend along tunnel axis
    const bendScale = z * z * settings.curvature;
    const ox = cx + (state.steerX * w * 0.46 + Math.sin(z * 5 + state.time) * w * 0.07) * bendScale;
    const oy = cy + (state.steerY * h * 0.46 + Math.cos(z * 4 + state.time * 0.8) * h * 0.07) * bendScale;
    const rot = z * settings.twist * 4.5 + state.time * settings.twist * 0.25;

    const pts: { x: number; y: number }[] = [];
    for (let v = 0; v < sides; v += 1) {
      const p = evaluateTunnelVertex(settings.shape, v, sides, rad, rot, z);
      pts.push({ x: ox + p.x, y: oy + p.y });
    }
    ringPts.push(pts);
    ringZ.push(z);
  }

  // Deep vanishing core portal glow at the farthest ring center
  if (ringPts.length > 0) {
    const farPts = ringPts[0];
    let fx = 0;
    let fy = 0;
    for (let v = 0; v < farPts.length; v += 1) {
      fx += farPts[v].x;
      fy += farPts[v].y;
    }
    fx /= farPts.length;
    fy /= farPts.length;
    const [pr, pg, pb] = pal.secondary;
    const coreGrad = ctx.createRadialGradient(fx, fy, 2, fx, fy, Math.min(w, h) * 0.34);
    coreGrad.addColorStop(0, `rgba(${pr}, ${pg}, ${pb}, 0.52)`);
    coreGrad.addColorStop(0.45, `rgba(${pal.primary[0]}, ${pal.primary[1]}, ${pal.primary[2]}, 0.14)`);
    coreGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = coreGrad;
    ctx.fillRect(0, 0, w, h);
  }

  // Draw longitudinal tunnel struts & structural facet panels back-to-front
  const [r1, g1, b1] = pal.primary;
  const [r2, g2, b2] = pal.secondary;

  for (let idx = 0; idx < ringPts.length; idx += 1) {
    const pts = ringPts[idx];
    const z = ringZ[idx];
    const fog = Math.max(0.05, Math.exp(-z * settings.fogDepth * 2.1));

    // Check if any active resonance pulse ring is sweeping past this depth slice
    let pulseBoost = 0;
    for (let p = 0; p < state.pulses.length; p += 1) {
      const d = Math.abs(state.pulses[p].z - z);
      if (d < 0.085) {
        pulseBoost = Math.max(pulseBoost, (1 - d / 0.085) * state.pulses[p].intensity);
      }
    }

    const mix = 0.5 + 0.5 * Math.sin(z * 11 - state.travelOffset * 4);
    const rr = Math.min(255, Math.round(r1 * (1 - mix) + r2 * mix + pulseBoost * 120));
    const gg = Math.min(255, Math.round(g1 * (1 - mix) + g2 * mix + pulseBoost * 120));
    const bb = Math.min(255, Math.round(b1 * (1 - mix) + b2 * mix + pulseBoost * 120));

    // Connect longitudinal ribs to previous (farther) ring
    if (settings.showStruts && idx > 0) {
      const prev = ringPts[idx - 1];
      ctx.strokeStyle = `rgba(${rr}, ${gg}, ${bb}, ${Math.min(0.85, fog * 0.36 + pulseBoost * 0.35)})`;
      ctx.lineWidth = Math.max(0.6, (1 - z) * 1.45);
      ctx.beginPath();
      const stride = sides > 12 ? 2 : 1;
      for (let v = 0; v < sides; v += stride) {
        ctx.moveTo(prev[v].x, prev[v].y);
        ctx.lineTo(pts[v].x, pts[v].y);
      }
      ctx.stroke();
    }

    // Primary cross-section architectural rib ring
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let v = 1; v < sides; v += 1) {
      ctx.lineTo(pts[v].x, pts[v].y);
    }
    ctx.closePath();

    // Subtle dark architectural wall tint on every alternating rib
    if (idx % 2 === 0) {
      ctx.fillStyle = `rgba(${rr}, ${gg}, ${bb}, ${Math.min(0.16, fog * 0.045 + pulseBoost * 0.09)})`;
      ctx.fill();
    }

    ctx.strokeStyle = `rgba(${rr}, ${gg}, ${bb}, ${Math.min(1, fog * 0.92 + pulseBoost * 0.5)})`;
    ctx.lineWidth = Math.max(0.8, (1 - z) * 2.9 + pulseBoost * 2.4);
    ctx.stroke();
  }
}
