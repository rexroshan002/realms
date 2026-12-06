/* ==========================================================================
   MODULE 12 — PRECISION MECHANICAL SPIROGRAPH & GUILLOCHÉ LATHE
   Hypotrochoid / Epitrochoid math with live meshing brass gear visualization,
   multi-pen engraving, layered rosette stamping, and exact LCM period solver.
   ========================================================================== */

export type SpiroCurveType = 'hypotrochoid' | 'epitrochoid';
export type SpiroInkStyle = 'gold-leaf' | 'banknote' | 'spectral' | 'blueprint';
export type SpiroPresetId = 'watchmaker' | 'guilloche' | 'starburst' | 'celestial' | 'lotus' | 'turbine';

export interface SpiroSettings {
  preset: SpiroPresetId;
  curveType: SpiroCurveType;
  ringTeeth: number; // R: 36..144
  gearTeeth: number; // r: 12..84
  penOffset: number; // d ratio 0.15..1.45 of gear radius
  penCount: number; // 1..4 simultaneous styluses
  inkStyle: SpiroInkStyle;
  drawSpeed: number; // 0.3..3.0
  lineWidth: number; // 0.5..2.4
  showGears: boolean;
}

export interface SpiroPoint {
  x: number;
  y: number;
  t: number;
  penIdx: number;
}

export interface SpiroSimState {
  theta: number;
  maxTheta: number;
  trails: SpiroPoint[][];
  bakedLayers: { points: SpiroPoint[][]; inkStyle: SpiroInkStyle; lineWidth: number }[];
  completed: boolean;
  lastKey: string;
}

export const SPIRO_PRESETS: readonly {
  id: SpiroPresetId;
  label: string;
  curveType: SpiroCurveType;
  ringTeeth: number;
  gearTeeth: number;
  penOffset: number;
  penCount: number;
}[] = [
  { id: 'watchmaker', label: 'Watchmaker Rose', curveType: 'hypotrochoid', ringTeeth: 105, gearTeeth: 42, penOffset: 0.78, penCount: 2 },
  { id: 'guilloche', label: 'Banknote Guilloché', curveType: 'hypotrochoid', ringTeeth: 96, gearTeeth: 35, penOffset: 0.62, penCount: 3 },
  { id: 'starburst', label: 'Solar Epitrochoid', curveType: 'epitrochoid', ringTeeth: 72, gearTeeth: 20, penOffset: 0.92, penCount: 2 },
  { id: 'celestial', label: 'Celestial Star', curveType: 'hypotrochoid', ringTeeth: 100, gearTeeth: 40, penOffset: 1.15, penCount: 3 },
  { id: 'lotus', label: 'Petal Rosette', curveType: 'epitrochoid', ringTeeth: 84, gearTeeth: 24, penOffset: 0.74, penCount: 1 },
  { id: 'turbine', label: 'Harmonic Turbine', curveType: 'hypotrochoid', ringTeeth: 120, gearTeeth: 45, penOffset: 0.88, penCount: 4 },
];

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return Math.max(1, x);
}

/** Exact closed-curve angular period (in radians) for integer teeth R and r. */
export function computeSpiroPeriod(ringTeeth: number, gearTeeth: number): number {
  const R = Math.max(12, Math.round(ringTeeth));
  const r = Math.max(6, Math.round(gearTeeth));
  const rotations = r / gcd(R, r);
  return Math.min(rotations, 32) * Math.PI * 2;
}

/** Evaluate exact (x, y) point on hypotrochoid or epitrochoid in normalized [-1, 1] space. */
export function evaluateSpiroPoint(
  theta: number,
  ringTeeth: number,
  gearTeeth: number,
  penOffsetRatio: number,
  curveType: SpiroCurveType,
  phaseShift = 0,
): { x: number; y: number; gearCx: number; gearCy: number; gearSpin: number; scaleR: number; scaleGearR: number } {
  const R = ringTeeth;
  const r = gearTeeth;
  const d = r * penOffsetRatio;
  const maxExtent =
    curveType === 'hypotrochoid'
      ? Math.max(R, Math.abs(R - r) + d)
      : R + r + d;
  const norm = 0.88 / Math.max(1, maxExtent);

  if (curveType === 'hypotrochoid') {
    const diff = R - r;
    const gearCx = diff * Math.cos(theta) * norm;
    const gearCy = diff * Math.sin(theta) * norm;
    const spin = -((diff / r) * theta) + phaseShift;
    const x = gearCx + d * Math.cos(spin) * norm;
    const y = gearCy + d * Math.sin(spin) * norm;
    return { x, y, gearCx, gearCy, gearSpin: spin, scaleR: R * norm, scaleGearR: r * norm };
  }

  const sum = R + r;
  const gearCx = sum * Math.cos(theta) * norm;
  const gearCy = sum * Math.sin(theta) * norm;
  const spin = (sum / r) * theta + phaseShift;
  const x = gearCx - d * Math.cos(spin) * norm;
  const y = gearCy - d * Math.sin(spin) * norm;
  return { x, y, gearCx, gearCy, gearSpin: spin, scaleR: R * norm, scaleGearR: r * norm };
}

export function createDefaultSpiroSettings(): SpiroSettings {
  return {
    preset: 'watchmaker',
    curveType: 'hypotrochoid',
    ringTeeth: 105,
    gearTeeth: 42,
    penOffset: 0.78,
    penCount: 2,
    inkStyle: 'gold-leaf',
    drawSpeed: 1.25,
    lineWidth: 1.2,
    showGears: true,
  };
}

export function createSpiroState(settings: SpiroSettings): SpiroSimState {
  const maxTheta = computeSpiroPeriod(settings.ringTeeth, settings.gearTeeth);
  const trails: SpiroPoint[][] = Array.from({ length: settings.penCount }, () => []);
  const state: SpiroSimState = {
    theta: 0,
    maxTheta,
    trails,
    bakedLayers: [],
    completed: false,
    lastKey: `${settings.curveType}:${settings.ringTeeth}:${settings.gearTeeth}:${settings.penOffset.toFixed(2)}:${settings.penCount}`,
  };
  // Pre-engrave first 28% so initial canvas view is immediately breathtaking and alive
  stepSpiroState(state, 1.4, { ...settings, drawSpeed: 2.2 });
  return state;
}

export function stampSpiroLayer(state: SpiroSimState, settings: SpiroSettings): void {
  if (state.trails.some((t) => t.length > 4)) {
    state.bakedLayers.push({
      points: state.trails.map((arr) => [...arr]),
      inkStyle: settings.inkStyle,
      lineWidth: settings.lineWidth,
    });
    if (state.bakedLayers.length > 6) state.bakedLayers.shift();
  }
  state.theta = 0;
  state.completed = false;
  state.trails = Array.from({ length: settings.penCount }, () => []);
}

export function completeSpiroCurve(state: SpiroSimState, settings: SpiroSettings): void {
  const remaining = Math.max(0, state.maxTheta - state.theta);
  if (remaining <= 0.01) return;
  const steps = Math.min(2600, Math.ceil(remaining / 0.025));
  const dTheta = remaining / Math.max(1, steps);
  for (let s = 0; s <= steps; s += 1) {
    state.theta += dTheta;
    for (let p = 0; p < settings.penCount; p += 1) {
      const phase = (p / settings.penCount) * Math.PI * 2;
      const offsetMul = 1 - p * 0.14;
      const pt = evaluateSpiroPoint(
        state.theta,
        settings.ringTeeth,
        settings.gearTeeth,
        settings.penOffset * offsetMul,
        settings.curveType,
        phase,
      );
      if (!state.trails[p]) state.trails[p] = [];
      state.trails[p].push({ x: pt.x, y: pt.y, t: state.theta, penIdx: p });
    }
  }
  state.completed = true;
}

export function stepSpiroState(
  state: SpiroSimState,
  dt: number,
  settings: SpiroSettings,
): void {
  const key = `${settings.curveType}:${settings.ringTeeth}:${settings.gearTeeth}:${settings.penOffset.toFixed(2)}:${settings.penCount}`;
  if (state.lastKey !== key) {
    state.lastKey = key;
    state.theta = 0;
    state.maxTheta = computeSpiroPeriod(settings.ringTeeth, settings.gearTeeth);
    state.trails = Array.from({ length: settings.penCount }, () => []);
    state.completed = false;
  }

  if (state.completed) return;

  const advance = Math.min(0.65, dt * settings.drawSpeed * 3.8);
  const substeps = Math.max(6, Math.ceil(advance / 0.02));
  const stepAngle = advance / substeps;

  for (let s = 0; s < substeps; s += 1) {
    if (state.theta >= state.maxTheta + 0.04) {
      state.completed = true;
      break;
    }
    state.theta += stepAngle;
    for (let p = 0; p < settings.penCount; p += 1) {
      const phase = (p / settings.penCount) * Math.PI * 2;
      const offsetMul = 1 - p * 0.14;
      const pt = evaluateSpiroPoint(
        state.theta,
        settings.ringTeeth,
        settings.gearTeeth,
        settings.penOffset * offsetMul,
        settings.curveType,
        phase,
      );
      if (!state.trails[p]) state.trails[p] = [];
      state.trails[p].push({ x: pt.x, y: pt.y, t: state.theta, penIdx: p });
      if (state.trails[p].length > 9000) state.trails[p].shift();
    }
  }
}

function getInkStrokeColor(inkStyle: SpiroInkStyle, penIdx: number, tFrac: number): string {
  if (inkStyle === 'gold-leaf') {
    const colors = ['#f0ad4e', '#19c4b0', '#f6d38b', '#d97736'];
    return colors[penIdx % colors.length];
  }
  if (inkStyle === 'banknote') {
    const colors = ['#1e3a2f', '#2b5848', '#8a5a2b', '#1b2b38'];
    return colors[penIdx % colors.length];
  }
  if (inkStyle === 'blueprint') {
    const colors = ['#38bdf8', '#e0f2fe', '#2dd4bf', '#a5f3fc'];
    return colors[penIdx % colors.length];
  }
  const hue = (tFrac * 360 + penIdx * 82) % 360;
  return `hsl(${Math.round(hue)}, 86%, 64%)`;
}

function drawToothedGear(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  teeth: number,
  rot: number,
  stroke: string,
  innerRing = false,
): void {
  const count = Math.min(72, Math.max(12, Math.round(teeth * 0.65)));
  const toothH = Math.max(2.5, Math.min(6, radius * 0.075));
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < count; i += 1) {
    const a0 = (i / count) * Math.PI * 2;
    const a1 = ((i + 0.35) / count) * Math.PI * 2;
    const a2 = ((i + 0.5) / count) * Math.PI * 2;
    const a3 = ((i + 0.85) / count) * Math.PI * 2;
    const rIn = innerRing ? radius - toothH : radius;
    const rOut = innerRing ? radius : radius + toothH;
    const x0 = Math.cos(a0) * rIn;
    const y0 = Math.sin(a0) * rIn;
    if (i === 0) ctx.moveTo(x0, y0);
    else ctx.lineTo(x0, y0);
    ctx.lineTo(Math.cos(a1) * rOut, Math.sin(a1) * rOut);
    ctx.lineTo(Math.cos(a2) * rOut, Math.sin(a2) * rOut);
    ctx.lineTo(Math.cos(a3) * rIn, Math.sin(a3) * rIn);
  }
  ctx.closePath();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.1;
  ctx.stroke();

  // Inner mechanical spokes on rolling gear
  if (!innerRing && radius > 18) {
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.24, 0, Math.PI * 2);
    ctx.stroke();
    for (let s = 0; s < 5; s += 1) {
      const a = (s / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * radius * 0.24, Math.sin(a) * radius * 0.24);
      ctx.lineTo(Math.cos(a) * radius * 0.84, Math.sin(a) * radius * 0.84);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function renderSpiroLab(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  state: SpiroSimState,
  settings: SpiroSettings,
): { completionPct: number; ratioLabel: string } {
  const isLightPaper = settings.inkStyle === 'banknote';
  ctx.fillStyle = isLightPaper ? '#f4efe6' : settings.inkStyle === 'blueprint' ? '#081626' : '#0b0908';
  ctx.fillRect(0, 0, w, h);

  const cx = w * 0.5;
  const cy = h * 0.5;
  const scale = Math.min(w, h) * 0.48;

  // Fine radial guilloché drafting reticle
  ctx.strokeStyle = isLightPaper ? 'rgba(30, 58, 47, 0.08)' : 'rgba(255, 255, 255, 0.05)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - scale, cy);
  ctx.lineTo(cx + scale, cy);
  ctx.moveTo(cx, cy - scale);
  ctx.lineTo(cx, cy + scale);
  ctx.stroke();

  const drawLayer = (trails: SpiroPoint[][], inkStyle: SpiroInkStyle, lw: number, alpha = 1) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = lw;
    for (let p = 0; p < trails.length; p += 1) {
      const pts = trails[p];
      if (pts.length < 2) continue;
      if (inkStyle === 'spectral') {
        const chunk = 28;
        for (let i = 1; i < pts.length; i += chunk) {
          const end = Math.min(pts.length, i + chunk + 1);
          ctx.strokeStyle = getInkStrokeColor(inkStyle, p, i / Math.max(1, pts.length));
          ctx.beginPath();
          ctx.moveTo(cx + pts[i - 1].x * scale, cy + pts[i - 1].y * scale);
          for (let j = i; j < end; j += 1) {
            ctx.lineTo(cx + pts[j].x * scale, cy + pts[j].y * scale);
          }
          ctx.stroke();
        }
      } else {
        ctx.strokeStyle = getInkStrokeColor(inkStyle, p, 0);
        ctx.beginPath();
        ctx.moveTo(cx + pts[0].x * scale, cy + pts[0].y * scale);
        for (let i = 1; i < pts.length; i += 1) {
          ctx.lineTo(cx + pts[i].x * scale, cy + pts[i].y * scale);
        }
        ctx.stroke();
      }
    }
    ctx.restore();
  };

  // Draw previously stamped layers underneath
  for (let i = 0; i < state.bakedLayers.length; i += 1) {
    const layer = state.bakedLayers[i];
    drawLayer(layer.points, layer.inkStyle, layer.lineWidth, 0.58);
  }

  // Draw active engraving layer
  drawLayer(state.trails, settings.inkStyle, settings.lineWidth, 0.96);

  // Live Mechanical Brass Gears + Stylus Arm overlay
  if (settings.showGears) {
    const cur = evaluateSpiroPoint(
      state.theta,
      settings.ringTeeth,
      settings.gearTeeth,
      settings.penOffset,
      settings.curveType,
      0,
    );
    const statorColor = isLightPaper ? 'rgba(30, 58, 47, 0.34)' : 'rgba(230, 145, 56, 0.32)';
    const rotorColor = isLightPaper ? 'rgba(138, 90, 43, 0.55)' : 'rgba(25, 196, 176, 0.52)';

    drawToothedGear(
      ctx,
      cx,
      cy,
      cur.scaleR * scale,
      settings.ringTeeth,
      0,
      statorColor,
      settings.curveType === 'hypotrochoid',
    );
    drawToothedGear(
      ctx,
      cx + cur.gearCx * scale,
      cy + cur.gearCy * scale,
      cur.scaleGearR * scale,
      settings.gearTeeth,
      cur.gearSpin,
      rotorColor,
      false,
    );

    // Draw brass stylus arms to each active pen
    for (let p = 0; p < settings.penCount; p += 1) {
      const phase = (p / settings.penCount) * Math.PI * 2;
      const offsetMul = 1 - p * 0.14;
      const pt = evaluateSpiroPoint(
        state.theta,
        settings.ringTeeth,
        settings.gearTeeth,
        settings.penOffset * offsetMul,
        settings.curveType,
        phase,
      );
      const px = cx + pt.x * scale;
      const py = cy + pt.y * scale;
      ctx.strokeStyle = isLightPaper ? 'rgba(20, 20, 20, 0.45)' : 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx + cur.gearCx * scale, cy + cur.gearCy * scale);
      ctx.lineTo(px, py);
      ctx.stroke();

      ctx.fillStyle = getInkStrokeColor(settings.inkStyle, p, state.theta / Math.max(0.1, state.maxTheta));
      ctx.beginPath();
      ctx.arc(px, py, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const g = gcd(settings.ringTeeth, settings.gearTeeth);
  const completionPct = Math.min(100, Math.round((state.theta / Math.max(0.01, state.maxTheta)) * 100));
  return {
    completionPct,
    ratioLabel: `${settings.ringTeeth / g}:${settings.gearTeeth / g}`,
  };
}
