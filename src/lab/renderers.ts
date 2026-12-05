import type { ChapterStyleId } from '../data/chapters';
import type { LabPalette } from './config';

export interface PointerState {
  x: number;
  y: number;
  active: boolean;
  pulse: number;
}

export interface RenderContext {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  time: number;
  dt: number;
  intensity: number;
  speed: number;
  density: number;
  palette: LabPalette;
  pointer: PointerState;
}

interface Boid {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface FireworkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

interface InkBlob {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  usePrimary: boolean;
}

interface Star {
  x: number;
  y: number;
  z: number;
}

interface SlimeAgent {
  x: number;
  y: number;
  angle: number;
}

interface RippleWave {
  x: number;
  y: number;
  r: number;
  maxR: number;
  color: string;
}

export interface LabSimulationState {
  style: ChapterStyleId;
  matrixDrops: number[];
  boids: Boid[];
  fireworks: FireworkParticle[];
  fireworkTimer: number;
  inkBlobs: InkBlob[];
  stars: Star[];
  slimeAgents: SlimeAgent[];
  ripples: RippleWave[];
  rippleTimer: number;
  smokePuffs: { x: number; y: number; r: number; vy: number; phase: number }[];
  voronoiSites: { x: number; y: number; vx: number; vy: number }[];
  spiroAngle: number;
  needsClear: boolean;
}

const MATRIX_GLYPHS = 'アイウエオカキクケコサシスセソタチツテト0123456789ABCDEF∑∆Ω';

export function createSimulationState(
  style: ChapterStyleId,
  width: number,
  height: number,
): LabSimulationState {
  const cols = Math.max(16, Math.floor(width / 18));
  const matrixDrops = Array.from({ length: cols }, () => Math.random() * (height / 18));

  const boids: Boid[] = Array.from({ length: 110 }, () => {
    const a = Math.random() * Math.PI * 2;
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      vx: Math.cos(a) * 1.8,
      vy: Math.sin(a) * 1.8,
    };
  });

  const inkBlobs: InkBlob[] = Array.from({ length: 70 }, (_, i) => ({
    x: width * 0.5 + (Math.random() - 0.5) * width * 0.45,
    y: height * 0.5 + (Math.random() - 0.5) * height * 0.45,
    vx: (Math.random() - 0.5) * 0.9,
    vy: (Math.random() - 0.5) * 0.9,
    r: 18 + Math.random() * 44,
    phase: Math.random() * Math.PI * 2,
    usePrimary: i % 3 === 0,
  }));

  const stars: Star[] = Array.from({ length: 280 }, () => ({
    x: (Math.random() - 0.5) * width * 1.8,
    y: (Math.random() - 0.5) * height * 1.8,
    z: Math.random() * width,
  }));

  const slimeAgents: SlimeAgent[] = Array.from({ length: 240 }, () => ({
    x: width * 0.5 + (Math.random() - 0.5) * 120,
    y: height * 0.5 + (Math.random() - 0.5) * 120,
    angle: Math.random() * Math.PI * 2,
  }));

  const smokePuffs = Array.from({ length: 48 }, () => ({
    x: width * (0.25 + Math.random() * 0.5),
    y: height * (0.2 + Math.random() * 0.9),
    r: 35 + Math.random() * 68,
    vy: 0.35 + Math.random() * 0.85,
    phase: Math.random() * Math.PI * 2,
  }));

  const voronoiSites = Array.from({ length: 28 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 1.1,
    vy: (Math.random() - 0.5) * 1.1,
  }));

  return {
    style,
    matrixDrops,
    boids,
    fireworks: [],
    fireworkTimer: 0,
    inkBlobs,
    stars,
    slimeAgents,
    ripples: [
      { x: width * 0.38, y: height * 0.5, r: 10, maxR: Math.max(width, height) * 0.55, color: '#19c4b0' },
      { x: width * 0.62, y: height * 0.52, r: 65, maxR: Math.max(width, height) * 0.55, color: '#e69138' },
    ],
    rippleTimer: 0,
    smokePuffs,
    voronoiSites,
    spiroAngle: 0,
    needsClear: true,
  };
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function renderLabFrame(state: LabSimulationState, rc: RenderContext): void {
  const { ctx, width, height, time, dt, intensity, speed, density, palette, pointer } = rc;
  const step = Math.min(0.05, Math.max(0.008, dt)) * speed;

  if (state.needsClear) {
    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, width, height);
    state.needsClear = false;
  }

  switch (state.style) {
    case 'ink': {
      ctx.fillStyle = hexToRgba(palette.bg, 0.08);
      ctx.fillRect(0, 0, width, height);
      const count = Math.max(12, Math.floor(state.inkBlobs.length * Math.min(1, density * 0.65)));
      for (let i = 0; i < count; i += 1) {
        const b = state.inkBlobs[i];
        const angle =
          Math.sin(b.x * 0.006 + time * 0.55) * Math.PI +
          Math.cos(b.y * 0.006 - time * 0.45) * Math.PI;
        b.vx += Math.cos(angle) * 0.14 * intensity;
        b.vy += Math.sin(angle) * 0.14 * intensity;
        if (pointer.active) {
          const dx = pointer.x - b.x;
          const dy = pointer.y - b.y;
          const dist = Math.hypot(dx, dy) + 1;
          if (dist < 190) {
            b.vx += (dx / dist) * 0.35;
            b.vy += (dy / dist) * 0.35;
          }
        }
        b.vx *= 0.94;
        b.vy *= 0.94;
        b.x = (b.x + b.vx * 2.2 * speed + width) % width;
        b.y = (b.y + b.vy * 2.2 * speed + height) % height;

        const r = b.r * (0.65 + intensity * 0.45);
        const grad = ctx.createRadialGradient(b.x, b.y, 1, b.x, b.y, r);
        const tint = b.usePrimary ? palette.primary : palette.accent;
        grad.addColorStop(0, hexToRgba(tint, 0.24));
        grad.addColorStop(0.5, hexToRgba(palette.secondary, 0.07));
        grad.addColorStop(1, hexToRgba(palette.bg, 0));
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(b.x, b.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'matrix-rain': {
      ctx.fillStyle = hexToRgba(palette.bg, 0.14);
      ctx.fillRect(0, 0, width, height);
      const cell = Math.max(12, Math.round(22 / Math.max(0.55, density * 0.85)));
      const cols = Math.ceil(width / cell);
      while (state.matrixDrops.length < cols) {
        state.matrixDrops.push(Math.random() * (height / cell));
      }
      ctx.font = `500 ${cell - 2}px "IBM Plex Mono", monospace`;
      for (let i = 0; i < cols; i += 1) {
        const ch = MATRIX_GLYPHS[Math.floor((time * 12 + i * 7 + state.matrixDrops[i]) % MATRIX_GLYPHS.length)];
        const x = i * cell;
        const y = state.matrixDrops[i] * cell;
        ctx.fillStyle = i % 7 === 0 ? palette.primary : palette.secondary;
        ctx.globalAlpha = Math.min(1, 0.55 + intensity * 0.35);
        ctx.fillText(ch, x, y);
        ctx.fillStyle = palette.accent;
        ctx.globalAlpha = 0.95;
        ctx.fillText(ch, x, y);
        ctx.globalAlpha = 1;

        const boost = pointer.active && Math.abs(pointer.x - x) < 55 ? 2.2 : 1;
        state.matrixDrops[i] += step * 16 * boost;
        if (y > height && Math.random() > 0.965) {
          state.matrixDrops[i] = 0;
        }
      }
      break;
    }

    case 'chrome': {
      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, width, height);
      const ribbons = Math.max(6, Math.round(11 * density));
      for (let r = 0; r < ribbons; r += 1) {
        const frac = r / ribbons;
        ctx.beginPath();
        for (let x = 0; x <= width; x += 14) {
          const ptrOffset = pointer.active
            ? Math.exp(-Math.pow((x - pointer.x) / 140, 2)) * (pointer.y - height * 0.5) * 0.25
            : 0;
          const y =
            height * (0.15 + frac * 0.7) +
            Math.sin(x * 0.008 + time * (1.2 + frac) + r) * 38 * intensity +
            Math.cos(x * 0.015 - time * 0.9 + r * 0.6) * 18 * intensity +
            ptrOffset;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        const grad = ctx.createLinearGradient(0, 0, width, height);
        grad.addColorStop(0, palette.muted);
        grad.addColorStop(0.28, palette.primary);
        grad.addColorStop(0.5, palette.accent);
        grad.addColorStop(0.74, palette.secondary);
        grad.addColorStop(1, palette.muted);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 3 + Math.sin(time + r) * 1.5;
        ctx.stroke();
      }
      break;
    }

    case 'wireframe': {
      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, width, height);
      const cx = width * 0.5;
      const cy = height * 0.48;
      const rotY = time * 0.55 + (pointer.active ? (pointer.x - cx) * 0.004 : 0);
      const rotX = time * 0.35 + (pointer.active ? (pointer.y - cy) * 0.004 : 0);

      // Perspective floor grid
      ctx.strokeStyle = hexToRgba(palette.secondary, 0.22);
      ctx.lineWidth = 1;
      for (let i = -8; i <= 8; i += 1) {
        ctx.beginPath();
        ctx.moveTo(cx + i * 26, cy + 75);
        ctx.lineTo(cx + i * 115, height);
        ctx.stroke();
      }
      for (let r = 0; r < 7; r += 1) {
        const y = cy + 75 + Math.pow(r / 6, 1.7) * (height - cy - 75);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Rotating 3D hypercube / nested polyhedron
      const layers = Math.max(1, Math.min(3, Math.round(density * 1.5)));
      const verts: [number, number, number][] = [
        [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
        [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
      ];
      const edges: [number, number][] = [
        [0, 1], [1, 2], [2, 3], [3, 0],
        [4, 5], [5, 6], [6, 7], [7, 4],
        [0, 4], [1, 5], [2, 6], [3, 7],
      ];
      for (let l = 0; l < layers; l += 1) {
        const scale = (Math.min(width, height) * 0.24) * (1 - l * 0.28) * (0.7 + intensity * 0.3);
        const projected = verts.map(([x, y, z]) => {
          const rx = x * Math.cos(rotY + l * 0.4) - z * Math.sin(rotY + l * 0.4);
          const rz1 = x * Math.sin(rotY + l * 0.4) + z * Math.cos(rotY + l * 0.4);
          const ry = y * Math.cos(rotX) - rz1 * Math.sin(rotX);
          const rz = y * Math.sin(rotX) + rz1 * Math.cos(rotX);
          const fov = 3.8 / (3.8 - rz * 0.65);
          return [cx + rx * scale * fov, cy - 18 + ry * scale * fov];
        });
        ctx.strokeStyle = l === 0 ? palette.primary : l === 1 ? palette.secondary : palette.accent;
        ctx.lineWidth = l === 0 ? 1.6 : 1.1;
        for (const [a, b] of edges) {
          ctx.beginPath();
          ctx.moveTo(projected[a][0], projected[a][1]);
          ctx.lineTo(projected[b][0], projected[b][1]);
          ctx.stroke();
        }
      }
      break;
    }

    case 'stained-glass': {
      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, width, height);
      const cols = Math.max(4, Math.round(7 * Math.sqrt(density)));
      const rows = Math.max(3, Math.round(5 * Math.sqrt(density)));
      const cw = width / cols;
      const ch = height / rows;
      const pts: { x: number; y: number }[][] = [];
      for (let r = 0; r <= rows; r += 1) {
        const row: { x: number; y: number }[] = [];
        for (let c = 0; c <= cols; c += 1) {
          const edge = r === 0 || r === rows || c === 0 || c === cols;
          const jx = edge ? 0 : Math.sin(time * 0.7 + r * 2.1 + c * 1.7) * cw * 0.28 * intensity;
          const jy = edge ? 0 : Math.cos(time * 0.6 + c * 2.3 + r * 1.4) * ch * 0.28 * intensity;
          row.push({ x: c * cw + jx, y: r * ch + jy });
        }
        pts.push(row);
      }
      const colors = [palette.primary, palette.secondary, palette.muted, palette.accent];
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const p00 = pts[r][c];
          const p10 = pts[r][c + 1];
          const p01 = pts[r + 1][c];
          const p11 = pts[r + 1][c + 1];
          const light = 0.22 + 0.38 * (0.5 + 0.5 * Math.sin(time + r + c));
          ctx.fillStyle = hexToRgba(colors[(r + c) % colors.length], light);
          ctx.strokeStyle = palette.bg;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(p00.x, p00.y);
          ctx.lineTo(p10.x, p10.y);
          ctx.lineTo(p11.x, p11.y);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = hexToRgba(colors[(r * 2 + c + 1) % colors.length], light * 0.8);
          ctx.beginPath();
          ctx.moveTo(p00.x, p00.y);
          ctx.lineTo(p11.x, p11.y);
          ctx.lineTo(p01.x, p01.y);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }
      break;
    }

    case 'boids': {
      ctx.fillStyle = hexToRgba(palette.bg, 0.22);
      ctx.fillRect(0, 0, width, height);
      const activeCount = Math.max(20, Math.min(state.boids.length, Math.round(70 * density)));
      const maxSpeed = 3.2 * speed;
      for (let i = 0; i < activeCount; i += 1) {
        const b = state.boids[i];
        let alignX = 0;
        let alignY = 0;
        let cohX = 0;
        let cohY = 0;
        let sepX = 0;
        let sepY = 0;
        let neighbors = 0;
        for (let j = 0; j < activeCount; j += 1) {
          if (i === j) continue;
          const o = state.boids[j];
          const dx = o.x - b.x;
          const dy = o.y - b.y;
          const d = Math.hypot(dx, dy);
          if (d < 68 && d > 0.1) {
            alignX += o.vx;
            alignY += o.vy;
            cohX += o.x;
            cohY += o.y;
            neighbors += 1;
            if (d < 24) {
              sepX -= dx / d;
              sepY -= dy / d;
            }
          }
        }
        if (neighbors > 0) {
          b.vx += ((alignX / neighbors) * 0.05 + (cohX / neighbors - b.x) * 0.0018 + sepX * 0.18) * intensity;
          b.vy += ((alignY / neighbors) * 0.05 + (cohY / neighbors - b.y) * 0.0018 + sepY * 0.18) * intensity;
        }
        if (pointer.active) {
          b.vx += (pointer.x - b.x) * 0.0012;
          b.vy += (pointer.y - b.y) * 0.0012;
        }
        const mag = Math.hypot(b.vx, b.vy) || 1;
        b.vx = (b.vx / mag) * Math.min(maxSpeed, Math.max(1.2, mag));
        b.vy = (b.vy / mag) * Math.min(maxSpeed, Math.max(1.2, mag));
        b.x = (b.x + b.vx + width) % width;
        b.y = (b.y + b.vy + height) % height;

        const angle = Math.atan2(b.vy, b.vx);
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(angle);
        ctx.fillStyle = i % 5 === 0 ? palette.primary : i % 3 === 0 ? palette.accent : palette.secondary;
        ctx.beginPath();
        ctx.moveTo(8, 0);
        ctx.lineTo(-5, -3.5);
        ctx.lineTo(-2.5, 0);
        ctx.lineTo(-5, 3.5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      break;
    }

    case 'aurora': {
      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, width, height);
      const bands = Math.max(3, Math.round(5 * density));
      for (let b = 0; b < bands; b += 1) {
        const yBase = height * (0.28 + (b / bands) * 0.44);
        const color = b % 3 === 0 ? palette.secondary : b % 3 === 1 ? palette.primary : palette.accent;
        const grad = ctx.createLinearGradient(0, yBase - 110, 0, yBase + 110);
        grad.addColorStop(0, hexToRgba(color, 0));
        grad.addColorStop(0.45, hexToRgba(color, Math.min(0.7, 0.28 * intensity)));
        grad.addColorStop(1, hexToRgba(color, 0));
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, height);
        for (let x = 0; x <= width; x += 16) {
          const wave =
            Math.sin(x * 0.005 + time * (0.65 + b * 0.12) + b) * 58 * intensity +
            Math.cos(x * 0.011 - time * 0.45 + b * 1.4) * 28;
          ctx.lineTo(x, yBase + wave);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }

    case 'low-poly': {
      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, width, height);
      const cols = Math.max(5, Math.round(8 * Math.sqrt(density)));
      const rows = Math.max(4, Math.round(5 * Math.sqrt(density)));
      const cw = width / cols;
      const ch = height / rows;
      const lx = pointer.active ? pointer.x : width * (0.5 + Math.cos(time * 0.6) * 0.35);
      const ly = pointer.active ? pointer.y : height * (0.5 + Math.sin(time * 0.5) * 0.25);

      const grid: { x: number; y: number }[][] = [];
      for (let r = 0; r <= rows; r += 1) {
        const row: { x: number; y: number }[] = [];
        for (let c = 0; c <= cols; c += 1) {
          const isEdge = r === 0 || r === rows || c === 0 || c === cols;
          row.push({
            x: c * cw + (isEdge ? 0 : Math.sin(time * 0.8 + r * 1.9 + c * 1.1) * cw * 0.24 * intensity),
            y: r * ch + (isEdge ? 0 : Math.cos(time * 0.7 + c * 1.7 + r * 1.3) * ch * 0.24 * intensity),
          });
        }
        grid.push(row);
      }

      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const tris = [
            [grid[r][c], grid[r][c + 1], grid[r + 1][c + 1]],
            [grid[r][c], grid[r + 1][c + 1], grid[r + 1][c]],
          ];
          tris.forEach((tri, ti) => {
            const mx = (tri[0].x + tri[1].x + tri[2].x) / 3;
            const my = (tri[0].y + tri[1].y + tri[2].y) / 3;
            const d = Math.hypot(mx - lx, my - ly);
            const lit = Math.max(0.06, 1 - d / (Math.max(width, height) * 0.62));
            ctx.fillStyle = hexToRgba(ti === 0 ? palette.primary : palette.secondary, lit * 0.55);
            ctx.strokeStyle = hexToRgba(palette.accent, 0.14 + lit * 0.25);
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(tri[0].x, tri[0].y);
            ctx.lineTo(tri[1].x, tri[1].y);
            ctx.lineTo(tri[2].x, tri[2].y);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          });
        }
      }
      break;
    }

    case 'origami': {
      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, width, height);
      const cols = Math.max(4, Math.round(7 * Math.sqrt(density)));
      const rows = Math.max(3, Math.round(5 * Math.sqrt(density)));
      const cw = width / cols;
      const ch = height / rows;
      const fold = Math.sin(time * 0.9) * 18 * intensity;
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const x = c * cw;
          const y = r * ch;
          const zig = (r % 2 === 0 ? 1 : -1) * fold;
          const shade = (c + r) % 2 === 0 ? 0.34 : 0.16;
          ctx.fillStyle = hexToRgba((c + r) % 3 === 0 ? palette.primary : palette.muted, shade);
          ctx.strokeStyle = hexToRgba(palette.accent, 0.22);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x + zig, y);
          ctx.lineTo(x + cw + zig, y + ch * 0.22);
          ctx.lineTo(x + cw - zig, y + ch);
          ctx.lineTo(x - zig, y + ch * 0.78);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }
      break;
    }

    case 'voronoi': {
      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, width, height);
      const siteCount = Math.max(8, Math.min(state.voronoiSites.length, Math.round(18 * density)));
      for (let i = 0; i < siteCount; i += 1) {
        const s = state.voronoiSites[i];
        s.x += s.vx * speed * 1.4;
        s.y += s.vy * speed * 1.4;
        if (s.x < 16 || s.x > width - 16) s.vx *= -1;
        if (s.y < 16 || s.y > height - 16) s.vy *= -1;
      }
      for (let i = 0; i < siteCount; i += 1) {
        const a = state.voronoiSites[i];
        for (let j = i + 1; j < siteCount; j += 1) {
          const b = state.voronoiSites[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 185 * (0.7 + intensity * 0.3)) {
            const mx = (a.x + b.x) / 2;
            const my = (a.y + b.y) / 2;
            const nx = -(b.y - a.y) * 0.44;
            const ny = (b.x - a.x) * 0.44;
            ctx.strokeStyle = hexToRgba(palette.secondary, 0.16);
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();

            ctx.strokeStyle = hexToRgba(palette.primary, Math.max(0.15, 0.85 - d / 210));
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            ctx.moveTo(mx - nx, my - ny);
            ctx.lineTo(mx + nx, my + ny);
            ctx.stroke();
          }
        }
        ctx.fillStyle = palette.accent;
        ctx.beginPath();
        ctx.arc(a.x, a.y, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'kaleidoscope': {
      ctx.fillStyle = hexToRgba(palette.bg, 0.18);
      ctx.fillRect(0, 0, width, height);
      const cx = width * 0.5;
      const cy = height * 0.5;
      const segments = Math.max(6, Math.round(10 * density));
      const maxR = Math.min(width, height) * 0.44;
      for (let s = 0; s < segments; s += 1) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((s / segments) * Math.PI * 2 + time * 0.25);
        if (s % 2 === 1) ctx.scale(1, -1);
        const r1 = maxR * (0.38 + 0.22 * Math.sin(time * 1.1));
        const r2 = maxR * (0.78 + 0.14 * Math.cos(time * 0.85));
        ctx.strokeStyle = s % 2 === 0 ? palette.primary : palette.secondary;
        ctx.lineWidth = 1.3 * intensity;
        ctx.beginPath();
        ctx.moveTo(18, 0);
        ctx.quadraticCurveTo(r1, 46 * intensity, r2, 16);
        ctx.quadraticCurveTo(r1 * 0.7, -36 * intensity, 18, 0);
        ctx.stroke();
        ctx.fillStyle = hexToRgba(palette.accent, 0.45);
        ctx.beginPath();
        ctx.arc(r2 * 0.85, 8, 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }

    case 'spirograph': {
      ctx.fillStyle = hexToRgba(palette.bg, 0.045);
      ctx.fillRect(0, 0, width, height);
      const cx = width * 0.5;
      const cy = height * 0.5;
      const R = Math.min(width, height) * 0.32;
      const r = R * (0.24 + 0.08 * Math.sin(intensity));
      const d = R * (0.45 + 0.28 * intensity);
      const subSteps = Math.max(8, Math.round(16 * density));
      ctx.beginPath();
      for (let i = 0; i <= subSteps; i += 1) {
        const t = state.spiroAngle + i * 0.045 * speed;
        const x = cx + (R - r) * Math.cos(t) + d * Math.cos(((R - r) / r) * t);
        const y = cy + (R - r) * Math.sin(t) - d * Math.sin(((R - r) / r) * t);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      state.spiroAngle += subSteps * 0.045 * speed;
      ctx.strokeStyle = hexToRgba(palette.primary, 0.82);
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Secondary counter-phase ring
      ctx.beginPath();
      for (let i = 0; i <= subSteps; i += 1) {
        const t = -state.spiroAngle * 0.75 + i * 0.04 * speed;
        const x = cx + (R * 0.7 - r * 0.6) * Math.cos(t) + d * 0.55 * Math.cos(((R - r) / r) * t);
        const y = cy + (R * 0.7 - r * 0.6) * Math.sin(t) - d * 0.55 * Math.sin(((R - r) / r) * t);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = hexToRgba(palette.secondary, 0.62);
      ctx.lineWidth = 1;
      ctx.stroke();
      break;
    }

    case 'fireworks': {
      ctx.fillStyle = hexToRgba(palette.bg, 0.16);
      ctx.fillRect(0, 0, width, height);
      state.fireworkTimer -= step;
      if (state.fireworkTimer <= 0 || pointer.pulse > 0.5) {
        const bx = pointer.pulse > 0.5 ? pointer.x : width * (0.2 + Math.random() * 0.6);
        const by = pointer.pulse > 0.5 ? pointer.y : height * (0.2 + Math.random() * 0.48);
        const count = Math.round(38 * density);
        const burstColor = Math.random() > 0.5 ? palette.primary : palette.secondary;
        for (let i = 0; i < count; i += 1) {
          const a = (i / count) * Math.PI * 2 + Math.random() * 0.18;
          const vel = (1.6 + Math.random() * 3.2) * intensity;
          state.fireworks.push({
            x: bx,
            y: by,
            vx: Math.cos(a) * vel,
            vy: Math.sin(a) * vel,
            life: 1,
            maxLife: 0.7 + Math.random() * 0.65,
            color: i % 5 === 0 ? palette.accent : burstColor,
          });
        }
        state.fireworkTimer = Math.max(0.35, 1.15 / Math.max(0.4, density));
      }
      for (let i = state.fireworks.length - 1; i >= 0; i -= 1) {
        const p = state.fireworks[i];
        p.x += p.vx * speed * 1.4;
        p.y += p.vy * speed * 1.4;
        p.vy += 0.045 * speed;
        p.vx *= 0.985;
        p.life -= step / p.maxLife;
        if (p.life <= 0) {
          state.fireworks.splice(i, 1);
          continue;
        }
        ctx.fillStyle = hexToRgba(p.color, Math.max(0, p.life));
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.4 + p.life * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'smoke': {
      ctx.fillStyle = hexToRgba(palette.bg, 0.12);
      ctx.fillRect(0, 0, width, height);
      const count = Math.max(12, Math.min(state.smokePuffs.length, Math.round(32 * density)));
      for (let i = 0; i < count; i += 1) {
        const p = state.smokePuffs[i];
        p.y -= p.vy * speed * 1.8;
        p.x += Math.sin(time * 0.8 + p.phase) * 0.9 * intensity;
        if (p.y < -p.r) {
          p.y = height + p.r * 0.5;
          p.x = pointer.active ? pointer.x + (Math.random() - 0.5) * 90 : width * (0.28 + Math.random() * 0.44);
        }
        const grad = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.r * (0.7 + intensity * 0.35));
        const col = i % 4 === 0 ? palette.primary : palette.accent;
        grad.addColorStop(0, hexToRgba(col, 0.12));
        grad.addColorStop(0.6, hexToRgba(palette.muted, 0.05));
        grad.addColorStop(1, hexToRgba(palette.bg, 0));
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'isometric-city': {
      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, width, height);
      const gridN = Math.max(4, Math.min(8, Math.round(5.5 * Math.sqrt(density))));
      const tileW = Math.min(width, height) / (gridN * 2.1);
      const tileH = tileW * 0.52;
      const originX = width * 0.5;
      const originY = height * 0.38;
      for (let gy = 0; gy < gridN; gy += 1) {
        for (let gx = 0; gx < gridN; gx += 1) {
          const cx = originX + (gx - gy) * tileW;
          const cy = originY + (gx + gy) * tileH;
          const wave = Math.sin(time * 1.4 + gx * 0.85 + gy * 0.7) * 0.5 + 0.5;
          const h = (26 + wave * 95) * intensity;
          const ty = cy - h;
          const accent = (gx + gy) % 3 === 0 ? palette.primary : palette.secondary;

          // Top
          ctx.fillStyle = hexToRgba(palette.accent, 0.14);
          ctx.strokeStyle = hexToRgba(accent, 0.6);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(cx, ty - tileH);
          ctx.lineTo(cx + tileW, ty);
          ctx.lineTo(cx, ty + tileH);
          ctx.lineTo(cx - tileW, ty);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Left
          ctx.fillStyle = hexToRgba(palette.muted, 0.45);
          ctx.beginPath();
          ctx.moveTo(cx - tileW, ty);
          ctx.lineTo(cx, ty + tileH);
          ctx.lineTo(cx, cy + tileH);
          ctx.lineTo(cx - tileW, cy);
          ctx.closePath();
          ctx.fill();

          // Right
          ctx.fillStyle = hexToRgba(accent, 0.18);
          ctx.beginPath();
          ctx.moveTo(cx + tileW, ty);
          ctx.lineTo(cx, ty + tileH);
          ctx.lineTo(cx, cy + tileH);
          ctx.lineTo(cx + tileW, cy);
          ctx.closePath();
          ctx.fill();
        }
      }
      break;
    }

    case 'reaction-diffusion': {
      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, width, height);
      const cell = Math.max(12, Math.round(20 / Math.max(0.65, Math.sqrt(density))));
      const cols = Math.ceil(width / cell);
      const rows = Math.ceil(height / cell);
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const x = c * cell + cell * 0.5;
          const y = r * cell + cell * 0.5;
          const v =
            Math.sin(x * 0.032 + Math.cos(y * 0.028 + time * 0.8) * 2.1 * intensity) +
            Math.cos(y * 0.034 - Math.sin(x * 0.025 - time * 0.7) * 2.1 * intensity);
          if (v > 0.25) {
            const rad = Math.min(cell * 0.48, (v - 0.2) * cell * 0.26);
            ctx.fillStyle = v > 1.05 ? palette.primary : palette.secondary;
            ctx.globalAlpha = Math.min(0.85, (v - 0.2) * 0.48);
            ctx.beginPath();
            ctx.arc(x, y, rad, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.globalAlpha = 1;
      break;
    }

    case 'water-ripples': {
      ctx.fillStyle = hexToRgba(palette.bg, 0.2);
      ctx.fillRect(0, 0, width, height);
      state.rippleTimer -= step;
      if (state.rippleTimer <= 0 || pointer.pulse > 0.5) {
        state.ripples.push({
          x: pointer.pulse > 0.5 ? pointer.x : width * (0.2 + Math.random() * 0.6),
          y: pointer.pulse > 0.5 ? pointer.y : height * (0.2 + Math.random() * 0.6),
          r: 4,
          maxR: Math.max(width, height) * (0.4 + 0.2 * intensity),
          color: Math.random() > 0.5 ? palette.secondary : palette.primary,
        });
        state.rippleTimer = Math.max(0.3, 1.0 / Math.max(0.4, density));
      }
      for (let i = state.ripples.length - 1; i >= 0; i -= 1) {
        const w = state.ripples[i];
        w.r += step * 115;
        const alpha = Math.max(0, 1 - w.r / w.maxR);
        if (alpha <= 0) {
          state.ripples.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = hexToRgba(w.color, alpha * 0.85);
        ctx.lineWidth = 1.6 * intensity;
        ctx.beginPath();
        ctx.ellipse(w.x, w.y, w.r, w.r * 0.62, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }

    case 'slime-mold': {
      ctx.fillStyle = hexToRgba(palette.bg, 0.055);
      ctx.fillRect(0, 0, width, height);
      const count = Math.max(40, Math.min(state.slimeAgents.length, Math.round(145 * density)));
      const attractX = pointer.active ? pointer.x : width * (0.5 + Math.cos(time * 0.4) * 0.25);
      const attractY = pointer.active ? pointer.y : height * (0.5 + Math.sin(time * 0.5) * 0.22);
      for (let i = 0; i < count; i += 1) {
        const a = state.slimeAgents[i];
        const targetAngle = Math.atan2(attractY - a.y, attractX - a.x);
        const turn = Math.sin(targetAngle - a.angle) * 0.07 * intensity;
        a.angle += turn + (Math.sin(a.x * 0.02 + a.y * 0.02 + time) * 0.22);
        const nx = a.x + Math.cos(a.angle) * 2.2 * speed;
        const ny = a.y + Math.sin(a.angle) * 2.2 * speed;
        ctx.strokeStyle = hexToRgba(i % 4 === 0 ? palette.secondary : palette.primary, 0.55);
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(nx, ny);
        ctx.stroke();
        a.x = (nx + width) % width;
        a.y = (ny + height) % height;
      }
      break;
    }

    case 'starfield-warp': {
      ctx.fillStyle = hexToRgba(palette.bg, 0.26);
      ctx.fillRect(0, 0, width, height);
      const cx = pointer.active ? width * 0.5 + (pointer.x - width * 0.5) * 0.22 : width * 0.5;
      const cy = pointer.active ? height * 0.5 + (pointer.y - height * 0.5) * 0.22 : height * 0.5;
      const count = Math.max(60, Math.min(state.stars.length, Math.round(180 * density)));
      const zSpeed = 420 * speed * (0.7 + intensity * 0.5);
      for (let i = 0; i < count; i += 1) {
        const s = state.stars[i];
        const prevZ = s.z;
        s.z -= step * zSpeed;
        if (s.z <= 2) {
          s.x = (Math.random() - 0.5) * width * 1.8;
          s.y = (Math.random() - 0.5) * height * 1.8;
          s.z = width;
          continue;
        }
        const sx = cx + (s.x / s.z) * width * 0.45;
        const sy = cy + (s.y / s.z) * height * 0.45;
        const px = cx + (s.x / prevZ) * width * 0.45;
        const py = cy + (s.y / prevZ) * height * 0.45;
        ctx.strokeStyle = i % 6 === 0 ? palette.primary : i % 4 === 0 ? palette.secondary : palette.accent;
        ctx.lineWidth = Math.max(0.6, (1 - s.z / width) * 2.2);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(sx, sy);
        ctx.stroke();
      }
      break;
    }

    case 'infinite-tunnel':
    default: {
      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, width, height);
      const cx = pointer.active ? width * 0.5 + (pointer.x - width * 0.5) * 0.16 : width * 0.5;
      const cy = pointer.active ? height * 0.5 + (pointer.y - height * 0.5) * 0.16 : height * 0.5;
      const rings = Math.max(10, Math.round(18 * density));
      for (let i = 0; i < rings; i += 1) {
        const z = ((i / rings + time * 0.24 * speed) % 1);
        const scale = Math.pow(z, 2.2);
        const rw = width * 1.15 * scale;
        const rh = height * 1.15 * scale;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(z * Math.PI * 0.65 * intensity + time * 0.2);
        ctx.strokeStyle = hexToRgba(i % 2 === 0 ? palette.primary : palette.secondary, Math.min(0.9, z * 1.1));
        ctx.lineWidth = Math.max(0.7, z * 2.4);
        ctx.strokeRect(-rw / 2, -rh / 2, rw, rh);
        ctx.restore();
      }
      break;
    }
  }
}
