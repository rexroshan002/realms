export type MatrixCharset = 'katakana' | 'binary-hex' | 'cyber' | 'custom';

export interface MatrixTheme {
  id: string;
  name: string;
  lead: string;
  body: string;
  dim: string;
  glitch: string;
}

export const MATRIX_THEMES: readonly MatrixTheme[] = [
  {
    id: 'phosphor-green',
    name: 'Phosphor Matrix',
    lead: '#f0fdf4',
    body: '#22c55e',
    dim: '#14532d',
    glitch: '#4ade80',
  },
  {
    id: 'abyssal-teal',
    name: 'Network Teal',
    lead: '#f0fdfa',
    body: '#14b8a6',
    dim: '#115e59',
    glitch: '#f59e0b',
  },
  {
    id: 'amber-terminal',
    name: 'Amber Mainframe',
    lead: '#fffbeb',
    body: '#f59e0b',
    dim: '#78350f',
    glitch: '#2dd4bf',
  },
  {
    id: 'crimson-breach',
    name: 'Red Breach',
    lead: '#fef2f2',
    body: '#ef4444',
    dim: '#7f1d1d',
    glitch: '#38bdf8',
  },
] as const;

export interface MatrixSettings {
  themeId: string;
  charset: MatrixCharset;
  customText: string;
  speed: number; // 0.3 .. 2.5
  density: number; // 0.6 .. 1.9
  glitchIntensity: number; // 0 .. 1.0
  decryptRadius: number; // 60 .. 220
}

export interface MatrixStream {
  col: number;
  y: number;
  speed: number;
  length: number;
  depth: number; // 0.55 .. 1.0 (parallax font size & brightness)
  seed: number;
}

export interface EmpPulse {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
}

export interface MatrixSimState {
  streams: MatrixStream[];
  pulses: EmpPulse[];
  tick: number;
  decryptedCount: number;
  needsClear: boolean;
}

const CHARSETS: Record<Exclude<MatrixCharset, 'custom'>, string> = {
  katakana:
    'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789',
  'binary-hex': '0101010110010110ABCDEF0123456789',
  cyber: '∑∆Ω≡≠∞§¥£¢¤#@%&*0123456789XYZ',
};

export function createDefaultMatrixSettings(): MatrixSettings {
  return {
    themeId: 'phosphor-green',
    charset: 'katakana',
    customText: 'REALMS_ACCESS_GRANTED_0x4F',
    speed: 1.05,
    density: 1.1,
    glitchIntensity: 0.35,
    decryptRadius: 130,
  };
}

export function getMatrixTheme(id: string): MatrixTheme {
  return MATRIX_THEMES.find((t) => t.id === id) ?? MATRIX_THEMES[0];
}

export function pickMatrixGlyph(settings: MatrixSettings, index: number): string {
  if (settings.charset === 'custom') {
    const clean = settings.customText.trim() || 'REALMS';
    return clean[Math.abs(index) % clean.length];
  }
  const pool = CHARSETS[settings.charset];
  return pool[Math.abs(index) % pool.length];
}

export function createMatrixSimState(width: number, height: number): MatrixSimState {
  const cols = Math.max(24, Math.floor(width / 15));
  const streams: MatrixStream[] = Array.from({ length: cols }, (_, col) => {
    const depth = col % 3 === 0 ? 1.0 : col % 3 === 1 ? 0.82 : 0.62;
    return {
      col,
      y: Math.random() * height,
      speed: (90 + Math.random() * 145) * depth,
      length: 11 + Math.floor(Math.random() * 18),
      depth,
      seed: Math.floor(Math.random() * 9999),
    };
  });
  return {
    streams,
    pulses: [],
    tick: 0,
    decryptedCount: 0,
    needsClear: true,
  };
}

export function triggerMatrixEmp(state: MatrixSimState, x: number, y: number, width: number): void {
  state.pulses.push({
    x,
    y,
    r: 10,
    maxR: width * 0.78,
    alpha: 1,
  });
}

export function stepAndRenderMatrix(
  ctx: CanvasRenderingContext2D,
  state: MatrixSimState,
  width: number,
  height: number,
  dt: number,
  settings: MatrixSettings,
  pointer: { x: number; y: number; active: boolean },
): void {
  const step = Math.min(0.05, Math.max(0.008, dt));
  state.tick += step * 18 * settings.speed;

  const theme = getMatrixTheme(settings.themeId);
  const colSpacing = Math.max(10, Math.round(16 / Math.max(0.6, settings.density)));
  const desiredCols = Math.ceil(width / colSpacing);

  while (state.streams.length < desiredCols) {
    const col = state.streams.length;
    const depth = col % 3 === 0 ? 1.0 : col % 3 === 1 ? 0.82 : 0.62;
    state.streams.push({
      col,
      y: -Math.random() * height,
      speed: (90 + Math.random() * 145) * depth,
      length: 11 + Math.floor(Math.random() * 18),
      depth,
      seed: Math.floor(Math.random() * 9999),
    });
  }

  // Smooth phosphor fade trail
  ctx.fillStyle = state.needsClear ? '#040705' : 'rgba(4, 7, 5, 0.24)';
  ctx.fillRect(0, 0, width, height);
  state.needsClear = false;

  // Advance EMP shockwave rings
  for (let i = state.pulses.length - 1; i >= 0; i -= 1) {
    const p = state.pulses[i];
    p.r += step * 520;
    p.alpha = Math.max(0, 1 - p.r / p.maxR);
    if (p.alpha <= 0.01) {
      state.pulses.splice(i, 1);
      continue;
    }
    ctx.strokeStyle = theme.glitch;
    ctx.globalAlpha = p.alpha * 0.65;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  let decryptedThisFrame = 0;

  for (let i = 0; i < desiredCols; i += 1) {
    const s = state.streams[i];
    s.y += s.speed * settings.speed * step;
    if (s.y - s.length * 16 > height + 24) {
      s.y = -Math.random() * 120;
      s.seed = Math.floor(Math.random() * 9999);
    }

    const px = i * colSpacing + 4;
    const fontSize = Math.max(10, Math.round(colSpacing * 0.94 * s.depth));
    ctx.font = `500 ${fontSize}px "IBM Plex Mono", monospace`;

    for (let k = 0; k < s.length; k += 1) {
      const gy = s.y - k * (fontSize + 2);
      if (gy < -fontSize || gy > height + fontSize) continue;

      const distToPtr = pointer.active ? Math.hypot(px - pointer.x, gy - pointer.y) : 9999;
      const inLens = distToPtr < settings.decryptRadius;

      let hitPulse = false;
      for (const p of state.pulses) {
        const d = Math.hypot(px - p.x, gy - p.y);
        if (Math.abs(d - p.r) < 30) {
          hitPulse = true;
          break;
        }
      }

      const glyphIdx =
        settings.charset === 'custom'
          ? s.length - 1 - k
          : s.seed + k * 17 + Math.floor(state.tick * 0.4);
      const ch = pickMatrixGlyph(settings, glyphIdx);

      const fade = Math.max(0.12, 1 - k / s.length);
      if (inLens || hitPulse) {
        decryptedThisFrame += 1;
        ctx.fillStyle = hitPulse ? theme.glitch : theme.lead;
        ctx.globalAlpha = 0.96;
        ctx.fillText(ch, px, gy);
      } else if (k === 0) {
        ctx.fillStyle = theme.lead;
        ctx.globalAlpha = Math.min(1, 0.96 * s.depth);
        ctx.fillText(ch, px, gy);
      } else {
        ctx.fillStyle = k < 5 ? theme.body : theme.dim;
        ctx.globalAlpha = Math.min(0.92, fade * (0.45 + s.depth * 0.55));
        ctx.fillText(ch, px, gy);
      }
    }
  }
  ctx.globalAlpha = 1;
  state.decryptedCount = decryptedThisFrame;

  // Subtle CRT scanline & occasional glitch band
  if (settings.glitchIntensity > 0.04) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
    for (let y = 0; y < height; y += 4) {
      ctx.fillRect(0, y, width, 1);
    }
    if (Math.sin(state.tick * 2.1) * Math.cos(state.tick * 0.7) > 0.88 - settings.glitchIntensity * 0.45) {
      const tearY = ((Math.sin(state.tick * 9.3) * 0.5 + 0.5) * height) | 0;
      ctx.fillStyle = `${theme.glitch}22`;
      ctx.fillRect(0, tearY, width, 6 + Math.round(settings.glitchIntensity * 14));
    }
  }

  // Subtle cursor focus ring
  if (pointer.active) {
    ctx.strokeStyle = `${theme.body}66`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(pointer.x, pointer.y, settings.decryptRadius, 0, Math.PI * 2);
    ctx.stroke();
  }
}
