/* ==========================================================================
   MODULE 11 — OPTICAL KALEIDOSCOPE & MIRROR PRISM CHAMBER
   Real dihedral D_n symmetry folding, gravity-tumbled glass gems,
   live mirror brushwork, and any-image prism sampler.
   ========================================================================== */

export type KaleidoSourceMode = 'gems' | 'paint' | 'image';
export type KaleidoMirrorMode = 'star' | 'hex-tile' | 'prism';
export type KaleidoPresetId = 'stained-gems' | 'botanical' | 'nebula-prism' | 'gold-oil';

export interface KaleidoSettings {
  sourceMode: KaleidoSourceMode;
  mirrorMode: KaleidoMirrorMode;
  preset: KaleidoPresetId;
  segments: number; // 4..24 even mirror folds
  rotationSpeed: number; // -1.5..1.5
  zoom: number; // 0.6..2.2
  dispersion: number; // 0..1 chromatic prism fringe
  tumbleGravity: number; // 0..2
  brushSize: number; // 4..32
  showMirrorLines: boolean;
}

export interface KaleidoGem {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  rot: number;
  vrot: number;
  sides: number;
  hue: number;
  sat: number;
  light: number;
  alpha: number;
}

export interface KaleidoStroke {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  size: number;
  color: string;
}

export interface KaleidoSimState {
  gems: KaleidoGem[];
  strokes: KaleidoStroke[];
  barrelAngle: number;
  chamberCanvas: HTMLCanvasElement | null;
  customImage: HTMLImageElement | null;
  customImageName: string;
  tumblePulse: number;
}

export const KALEIDO_PRESETS: readonly {
  id: KaleidoPresetId;
  label: string;
  hues: readonly number[];
  bg: string;
}[] = [
  { id: 'stained-gems', label: 'Stained Gems', hues: [32, 174, 275, 345, 48], bg: '#09070b' },
  { id: 'botanical', label: 'Botanical Glass', hues: [142, 168, 86, 44, 194], bg: '#060c09' },
  { id: 'nebula-prism', label: 'Nebula Prism', hues: [262, 196, 318, 224, 172], bg: '#070610' },
  { id: 'gold-oil', label: 'Liquid Gold Oil', hues: [36, 46, 22, 180, 12], bg: '#0c0805' },
];

export function createDefaultKaleidoSettings(): KaleidoSettings {
  return {
    sourceMode: 'gems',
    mirrorMode: 'star',
    preset: 'stained-gems',
    segments: 12,
    rotationSpeed: 0.35,
    zoom: 1.05,
    dispersion: 0.35,
    tumbleGravity: 0.85,
    brushSize: 12,
    showMirrorLines: false,
  };
}

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function createKaleidoGems(preset: KaleidoPresetId, count = 46): KaleidoGem[] {
  const meta = KALEIDO_PRESETS.find((p) => p.id === preset) ?? KALEIDO_PRESETS[0];
  const rand = seededRand(preset.length * 9173 + count * 31);
  const gems: KaleidoGem[] = [];
  for (let i = 0; i < count; i += 1) {
    const angle = rand() * Math.PI * 2;
    const dist = 0.08 + Math.sqrt(rand()) * 0.82;
    const baseHue = meta.hues[i % meta.hues.length];
    gems.push({
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist,
      vx: (rand() - 0.5) * 0.14,
      vy: (rand() - 0.5) * 0.14,
      r: 0.045 + rand() * 0.125,
      rot: rand() * Math.PI * 2,
      vrot: (rand() - 0.5) * 1.4,
      sides: i % 5 === 0 ? 0 : 3 + (i % 5), // 0 = circle bead, 3-7 = faceted crystal
      hue: (baseHue + (rand() - 0.5) * 24 + 360) % 360,
      sat: 68 + rand() * 28,
      light: 44 + rand() * 28,
      alpha: 0.62 + rand() * 0.34,
    });
  }
  return gems;
}

export function createKaleidoState(preset: KaleidoPresetId = 'stained-gems'): KaleidoSimState {
  return {
    gems: createKaleidoGems(preset),
    strokes: [],
    barrelAngle: 0,
    chamberCanvas: null,
    customImage: null,
    customImageName: '',
    tumblePulse: 0,
  };
}

export function tumbleKaleidoBarrel(state: KaleidoSimState, strength = 1.0): void {
  state.tumblePulse = Math.min(2.0, state.tumblePulse + strength);
  for (let i = 0; i < state.gems.length; i += 1) {
    const g = state.gems[i];
    const ang = (i * 2.39996 + state.barrelAngle * 3.1) % (Math.PI * 2);
    const kick = (0.35 + (i % 7) * 0.08) * strength;
    g.vx += Math.cos(ang) * kick;
    g.vy += Math.sin(ang) * kick - 0.25 * strength;
    g.vrot += ((i % 2 === 0 ? 1 : -1) * 2.4) * strength;
  }
}

export function addKaleidoStroke(
  state: KaleidoSimState,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  settings: KaleidoSettings,
): void {
  const meta = KALEIDO_PRESETS.find((p) => p.id === settings.preset) ?? KALEIDO_PRESETS[0];
  const hue = meta.hues[state.strokes.length % meta.hues.length] + Math.sin(state.barrelAngle * 2) * 18;
  state.strokes.push({
    x0,
    y0,
    x1,
    y1,
    size: settings.brushSize,
    color: `hsl(${Math.round((hue + 360) % 360)}, 86%, 62%)`,
  });
  if (state.strokes.length > 420) {
    state.strokes.splice(0, state.strokes.length - 420);
  }
}

export function stepKaleidoPhysics(
  state: KaleidoSimState,
  dt: number,
  settings: KaleidoSettings,
): void {
  const stepDt = Math.min(0.04, Math.max(0.004, dt));
  state.barrelAngle += stepDt * settings.rotationSpeed * 0.65;
  state.tumblePulse = Math.max(0, state.tumblePulse - stepDt * 1.4);

  // Gravity vector rotates relative to barrel so glass beads cascade naturally as barrel turns
  const gx = Math.sin(state.barrelAngle) * 0.36 * settings.tumbleGravity;
  const gy = Math.cos(state.barrelAngle) * 0.36 * settings.tumbleGravity;

  for (let i = 0; i < state.gems.length; i += 1) {
    const g = state.gems[i];
    g.vx = (g.vx + gx * stepDt) * (1 - 0.55 * stepDt);
    g.vy = (g.vy + gy * stepDt) * (1 - 0.55 * stepDt);
    g.x += g.vx * stepDt;
    g.y += g.vy * stepDt;
    g.rot += g.vrot * stepDt;
    g.vrot *= 1 - 0.45 * stepDt;

    const dist = Math.hypot(g.x, g.y);
    const maxR = 0.92 - g.r * 0.5;
    if (dist > maxR && dist > 1e-5) {
      const nx = g.x / dist;
      const ny = g.y / dist;
      g.x = nx * maxR;
      g.y = ny * maxR;
      const dot = g.vx * nx + g.vy * ny;
      if (dot > 0) {
        g.vx -= 1.65 * dot * nx;
        g.vy -= 1.65 * dot * ny;
        g.vrot += (g.vx * ny - g.vy * nx) * 2.2;
      }
    }
  }
}

/** Pure dihedral reflection angle helper (unit-tested). */
export function foldDihedralAngle(angle: number, segments: number): {
  wedgeIndex: number;
  mirrored: boolean;
  localAngle: number;
} {
  const n = Math.max(4, Math.round(segments));
  const slice = (Math.PI * 2) / n;
  const norm = ((angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  const wedgeIndex = Math.floor(norm / slice);
  const offset = norm - wedgeIndex * slice;
  const mirrored = wedgeIndex % 2 === 1;
  const localAngle = mirrored ? slice - offset : offset;
  return { wedgeIndex, mirrored, localAngle };
}

function drawSourceChamber(
  chamberCtx: CanvasRenderingContext2D,
  size: number,
  state: KaleidoSimState,
  settings: KaleidoSettings,
): void {
  const meta = KALEIDO_PRESETS.find((p) => p.id === settings.preset) ?? KALEIDO_PRESETS[0];
  chamberCtx.fillStyle = meta.bg;
  chamberCtx.fillRect(0, 0, size, size);

  const half = size * 0.5;

  if (settings.sourceMode === 'image' && state.customImage && state.customImage.complete) {
    chamberCtx.save();
    chamberCtx.translate(half, half);
    chamberCtx.rotate(state.barrelAngle * 0.7);
    const img = state.customImage;
    const scale = (size * settings.zoom) / Math.max(1, Math.min(img.naturalWidth, img.naturalHeight));
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    chamberCtx.drawImage(img, -dw * 0.5, -dh * 0.5, dw, dh);
    chamberCtx.restore();
    return;
  }

  // Subtle translucent backdrop light rings inside optical chamber
  const bgGrad = chamberCtx.createRadialGradient(half, half, size * 0.04, half, half, half);
  bgGrad.addColorStop(0, `hsla(${meta.hues[0]}, 75%, 52%, 0.28)`);
  bgGrad.addColorStop(0.55, `hsla(${meta.hues[1]}, 72%, 40%, 0.16)`);
  bgGrad.addColorStop(1, 'rgba(6, 5, 8, 0.92)');
  chamberCtx.fillStyle = bgGrad;
  chamberCtx.fillRect(0, 0, size, size);

  if (settings.sourceMode === 'gems' || (settings.sourceMode === 'image' && !state.customImage)) {
    for (let i = 0; i < state.gems.length; i += 1) {
      const g = state.gems[i];
      const gx = half + g.x * half * settings.zoom;
      const gy = half + g.y * half * settings.zoom;
      const gr = g.r * half * (0.72 + settings.zoom * 0.35);

      chamberCtx.save();
      chamberCtx.translate(gx, gy);
      chamberCtx.rotate(g.rot);

      const grad = chamberCtx.createRadialGradient(-gr * 0.25, -gr * 0.25, gr * 0.1, 0, 0, gr);
      grad.addColorStop(0, `hsla(${g.hue}, ${g.sat}%, ${Math.min(92, g.light + 28)}%, ${g.alpha})`);
      grad.addColorStop(0.65, `hsla(${g.hue}, ${g.sat}%, ${g.light}%, ${g.alpha * 0.9})`);
      grad.addColorStop(1, `hsla(${(g.hue + 28) % 360}, ${g.sat}%, ${Math.max(18, g.light - 22)}%, ${g.alpha * 0.45})`);

      chamberCtx.beginPath();
      if (g.sides === 0) {
        chamberCtx.arc(0, 0, gr, 0, Math.PI * 2);
      } else {
        for (let k = 0; k < g.sides; k += 1) {
          const a = (k / g.sides) * Math.PI * 2;
          const px = Math.cos(a) * gr;
          const py = Math.sin(a) * gr;
          if (k === 0) chamberCtx.moveTo(px, py);
          else chamberCtx.lineTo(px, py);
        }
        chamberCtx.closePath();
      }
      chamberCtx.fillStyle = grad;
      chamberCtx.fill();
      chamberCtx.strokeStyle = `hsla(${g.hue}, 95%, 86%, 0.55)`;
      chamberCtx.lineWidth = 1.25;
      chamberCtx.stroke();
      chamberCtx.restore();
    }
  }

  // Painted strokes (always visible in paint mode, or layered on top in gem mode if user drew)
  if (state.strokes.length > 0) {
    chamberCtx.lineCap = 'round';
    chamberCtx.lineJoin = 'round';
    for (let i = 0; i < state.strokes.length; i += 1) {
      const st = state.strokes[i];
      chamberCtx.strokeStyle = st.color;
      chamberCtx.lineWidth = st.size * (size / 360);
      chamberCtx.beginPath();
      chamberCtx.moveTo(st.x0 * size, st.y0 * size);
      chamberCtx.lineTo(st.x1 * size, st.y1 * size);
      chamberCtx.stroke();
    }
  } else if (settings.sourceMode === 'paint') {
    // Seed a delicate starter calligraphy ring so Paint mode never looks dead before first drag
    chamberCtx.strokeStyle = `hsla(${meta.hues[0]}, 85%, 64%, 0.65)`;
    chamberCtx.lineWidth = 4;
    chamberCtx.beginPath();
    chamberCtx.arc(half * 1.18, half * 0.86, size * 0.14, 0, Math.PI * 1.5);
    chamberCtx.stroke();
    chamberCtx.strokeStyle = `hsla(${meta.hues[1]}, 85%, 60%, 0.65)`;
    chamberCtx.beginPath();
    chamberCtx.arc(half * 0.9, half * 1.12, size * 0.1, 0, Math.PI * 2);
    chamberCtx.stroke();
  }
}

export function renderKaleidoLab(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  state: KaleidoSimState,
  settings: KaleidoSettings,
): void {
  const chamberSize = 360;
  if (!state.chamberCanvas && typeof document !== 'undefined') {
    state.chamberCanvas = document.createElement('canvas');
    state.chamberCanvas.width = chamberSize;
    state.chamberCanvas.height = chamberSize;
  }

  const meta = KALEIDO_PRESETS.find((p) => p.id === settings.preset) ?? KALEIDO_PRESETS[0];
  ctx.fillStyle = '#070607';
  ctx.fillRect(0, 0, w, h);

  if (!state.chamberCanvas) return;
  const cCtx = state.chamberCanvas.getContext('2d');
  if (!cCtx) return;

  drawSourceChamber(cCtx, chamberSize, state, settings);

  const cx = w * 0.5;
  const cy = h * 0.5;
  const radius = Math.min(w, h) * 0.455;
  const segments = Math.max(4, Math.min(24, settings.segments - (settings.segments % 2)));
  const slice = (Math.PI * 2) / segments;

  const drawRosette = (
    originX: number,
    originY: number,
    rad: number,
    rotOffset: number,
    alpha = 1,
  ) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(originX, originY, rad, 0, Math.PI * 2);
    ctx.clip();

    for (let i = 0; i < segments; i += 1) {
      ctx.save();
      ctx.translate(originX, originY);
      ctx.rotate(i * slice + rotOffset);

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, rad * 1.04, -0.008, slice + 0.008);
      ctx.closePath();
      ctx.clip();

      if (i % 2 === 1) {
        ctx.scale(1, -1);
        ctx.rotate(-slice);
      }

      const drawScale = (rad / (chamberSize * 0.5)) * 1.08;
      ctx.drawImage(
        state.chamberCanvas!,
        -chamberSize * 0.5 * drawScale,
        -chamberSize * 0.5 * drawScale,
        chamberSize * drawScale,
        chamberSize * drawScale,
      );

      // Subtle glass mirror seam glint
      if (settings.showMirrorLines) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(rad, 0);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  };

  if (settings.mirrorMode === 'hex-tile') {
    // 3-mirror tiled mandala lattice across full viewport!
    const tileR = radius * 0.52;
    const dx = tileR * 1.72;
    const dy = tileR * 1.48;
    for (let row = -2; row <= 2; row += 1) {
      for (let col = -2; col <= 2; col += 1) {
        const ox = cx + col * dx + (row % 2 === 0 ? 0 : dx * 0.5);
        const oy = cy + row * dy;
        if (ox + tileR < 0 || ox - tileR > w || oy + tileR < 0 || oy - tileR > h) continue;
        drawRosette(ox, oy, tileR, state.barrelAngle * 0.25 + (row + col) * 0.15, 0.94);
      }
    }
  } else {
    // Primary optical scope aperture
    drawRosette(cx, cy, radius, state.barrelAngle * 0.22, 1);

    // Chromatic prism fringe dispersion layer
    if (settings.dispersion > 0.05) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const shift = settings.dispersion * 0.06;
      drawRosette(cx, cy, radius * 1.01, state.barrelAngle * 0.22 + shift, settings.dispersion * 0.28);
      ctx.restore();
    }

    // Secondary prism refraction ring when in Prism mode
    if (settings.mirrorMode === 'prism') {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      drawRosette(cx, cy, radius * 0.58, -state.barrelAngle * 0.45, 0.42);
      ctx.restore();
    }
  }

  // Precision brass & obsidian optical eyepiece bezel
  if (settings.mirrorMode !== 'hex-tile') {
    const bezelGrad = ctx.createRadialGradient(cx, cy, radius * 0.92, cx, cy, radius * 1.12);
    bezelGrad.addColorStop(0, 'rgba(0,0,0,0)');
    bezelGrad.addColorStop(0.55, 'rgba(6,5,5,0.65)');
    bezelGrad.addColorStop(0.82, 'rgba(230,145,56,0.22)');
    bezelGrad.addColorStop(1, 'rgba(7,6,7,0.98)');
    ctx.fillStyle = bezelGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(230, 145, 56, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Degree Vernier ticks around optical barrel
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.lineWidth = 1;
    for (let t = 0; t < 36; t += 1) {
      const a = (t / 36) * Math.PI * 2 + state.barrelAngle * 0.22;
      const inner = radius + 4;
      const outer = radius + (t % 3 === 0 ? 11 : 7);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
      ctx.lineTo(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer);
      ctx.stroke();
    }
  }

  // Subtle preset indicator in corner of scope (no heavy badge)
  ctx.fillStyle = 'rgba(245, 242, 237, 0.35)';
  ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText(`D${segments} SYMMETRY · ${meta.label.toUpperCase()}`, 18, h - 18);
}
