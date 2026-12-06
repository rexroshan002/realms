import { withBasePath } from '../../utils/assetPath';

export type GlassBreakMode =
  | 'spiderweb'
  | 'impact-crater'
  | 'gravity-shatter'
  | 'radial-burst';

export type GlassTemplateId =
  | 'fox-portrait'
  | 'cathedral-rose'
  | 'stained-asset'
  | 'origami-asset'
  | 'custom';

export const GLASS_TEMPLATES: readonly {
  id: Exclude<GlassTemplateId, 'custom'>;
  name: string;
  assetUrl?: string;
}[] = [
  { id: 'fox-portrait', name: 'Stained Glass Fox' },
  { id: 'cathedral-rose', name: 'Cathedral Rose' },
  {
    id: 'stained-asset',
    name: 'Gothic Prism',
    assetUrl: withBasePath('src/assets/images/chapter_05_stained_glass_1796466859783.jpg'),
  },
  {
    id: 'origami-asset',
    name: 'Paper & Light',
    assetUrl: withBasePath('src/assets/images/chapter_09_origami_1796466861095.jpg'),
  },
] as const;

export interface Point2D {
  x: number;
  y: number;
}

export interface GlassShard {
  id: number;
  cx: number;
  cy: number;
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  polygon: Point2D[];
  avgColor: string;
  refractDx: number; // subtle per-pane optical glass refraction offset
  refractDy: number;
  tintAlpha: number; // hand-blown glass thickness variation
  grainAngle: number; // seeded cathedral striation angle
  // Dynamic fracture/shatter state
  ox: number;
  oy: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  detached: boolean;
  detachDelay: number;
  cracked: boolean;
  stressTilt: number;
}

export interface CrackPolyline {
  points: Point2D[];
  width: number;
  isPrimary: boolean;
}

export interface GlassSplinter {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vrot: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface GlassFracture {
  impactX: number;
  impactY: number;
  radius: number;
  progress: number; // 0 -> 1 rapid stress-wave crack growth
  cracks: CrackPolyline[];
}

export interface StainedGlassSettings {
  templateId: GlassTemplateId;
  breakMode: GlassBreakMode;
  paneDensity: number; // 40 .. 160 Voronoi glass panes
  leadWidth: number; // 1.0 .. 5.5 lead came line thickness
  impactForce: number; // 0.4 .. 2.0
  crackBranching: number; // 0.2 .. 1.6 natural crack density & forks
  gravity: number; // 0.3 .. 2.0
}

export interface StainedGlassState {
  width: number;
  height: number;
  shards: GlassShard[];
  fractures: GlassFracture[];
  splinters: GlassSplinter[];
  totalCracks: number;
  detachedCount: number;
  sourceCanvas: HTMLCanvasElement | null;
  sourceLabel: string;
  builtKey: string;
}

export function createDefaultStainedGlassSettings(): StainedGlassSettings {
  return {
    templateId: 'fox-portrait',
    breakMode: 'impact-crater',
    paneDensity: 88,
    leadWidth: 2.8,
    impactForce: 1.15,
    crackBranching: 1.05,
    gravity: 1.0,
  };
}

function createRng(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clipPolygonHalfPlane(
  poly: Point2D[],
  midX: number,
  midY: number,
  nx: number,
  ny: number,
): Point2D[] {
  if (poly.length === 0) return [];
  const out: Point2D[] = [];
  for (let i = 0; i < poly.length; i += 1) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const da = (a.x - midX) * nx + (a.y - midY) * ny;
    const db = (b.x - midX) * nx + (b.y - midY) * ny;
    const insideA = da <= 0;
    const insideB = db <= 0;

    if (insideA && insideB) {
      out.push(b);
    } else if (insideA && !insideB) {
      const t = da / (da - db);
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    } else if (!insideA && insideB) {
      const t = da / (da - db);
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
      out.push(b);
    }
  }
  return out;
}

/**
 * Computes exact watertight Voronoi convex polygon cells covering [0, width] x [0, height].
 */
export function buildVoronoiCells(
  width: number,
  height: number,
  sites: Point2D[],
): { cx: number; cy: number; polygon: Point2D[] }[] {
  const results: { cx: number; cy: number; polygon: Point2D[] }[] = [];

  for (let i = 0; i < sites.length; i += 1) {
    const site = sites[i];
    let poly: Point2D[] = [
      { x: 0, y: 0 },
      { x: width, y: 0 },
      { x: width, y: height },
      { x: 0, y: height },
    ];

    const others: { idx: number; d2: number }[] = [];
    for (let j = 0; j < sites.length; j += 1) {
      if (i === j) continue;
      const dx = sites[j].x - site.x;
      const dy = sites[j].y - site.y;
      others.push({ idx: j, d2: dx * dx + dy * dy });
    }
    others.sort((a, b) => a.d2 - b.d2);

    const limit = Math.min(others.length, 28);
    for (let k = 0; k < limit; k += 1) {
      const other = sites[others[k].idx];
      const midX = (site.x + other.x) * 0.5;
      const midY = (site.y + other.y) * 0.5;
      const nx = other.x - site.x;
      const ny = other.y - site.y;
      poly = clipPolygonHalfPlane(poly, midX, midY, nx, ny);
      if (poly.length < 3) break;
    }

    if (poly.length >= 3) {
      let cx = 0;
      let cy = 0;
      for (const pt of poly) {
        cx += pt.x;
        cy += pt.y;
      }
      cx /= poly.length;
      cy /= poly.length;
      results.push({
        cx,
        cy,
        polygon: poly.map((pt) => ({ x: pt.x - cx, y: pt.y - cy })),
      });
    }
  }
  return results;
}

/**
 * Generates organic, non-uniform natural glass fracture lines:
 * jagged radial stress cracks + bifurcating secondary forks + irregular staggered concentric spiderweb arcs.
 */
export function generateNaturalFracture(
  impactX: number,
  impactY: number,
  width: number,
  height: number,
  force: number,
  branching: number,
  seed = Math.floor(impactX * 37 + impactY * 91 + force * 1000),
): GlassFracture {
  const rand = createRng(seed);
  const maxReach = Math.hypot(width, height) * Math.min(0.92, 0.34 + force * 0.28);
  const rayCount = Math.max(8, Math.min(22, Math.round(8 + force * 4.5 + branching * 3.2)));

  const baseAngles: number[] = [];
  let cursor = rand() * Math.PI * 2;
  for (let i = 0; i < rayCount; i += 1) {
    const jitter = (0.45 + rand() * 1.15) * ((Math.PI * 2) / rayCount);
    cursor += jitter;
    baseAngles.push(cursor);
  }
  baseAngles.sort((a, b) => a - b);

  const cracks: CrackPolyline[] = [];
  const rayPaths: Point2D[][] = [];

  for (let i = 0; i < baseAngles.length; i += 1) {
    let angle = baseAngles[i];
    const targetLen = maxReach * (0.42 + rand() * 0.68);
    const pts: Point2D[] = [{ x: impactX, y: impactY }];
    let cx = impactX;
    let cy = impactY;
    let traveled = 0;

    while (traveled < targetLen) {
      const segLen = 11 + rand() * 22;
      angle += (rand() - 0.5) * (0.24 + (traveled / targetLen) * 0.16);
      cx += Math.cos(angle) * segLen;
      cy += Math.sin(angle) * segLen;
      traveled += segLen;
      pts.push({ x: cx, y: cy });

      if (
        traveled > targetLen * 0.2 &&
        traveled < targetLen * 0.82 &&
        rand() < 0.18 * branching
      ) {
        const forkDir = rand() > 0.5 ? 1 : -1;
        let forkAngle = angle + forkDir * (0.36 + rand() * 0.48);
        const forkPts: Point2D[] = [{ x: cx, y: cy }];
        let fx = cx;
        let fy = cy;
        const forkSteps = 2 + Math.floor(rand() * 4);
        for (let s = 0; s < forkSteps; s += 1) {
          const flen = 9 + rand() * 17;
          forkAngle += (rand() - 0.5) * 0.34;
          fx += Math.cos(forkAngle) * flen;
          fy += Math.sin(forkAngle) * flen;
          forkPts.push({ x: fx, y: fy });
        }
        cracks.push({
          points: forkPts,
          width: 0.72 + rand() * 0.52,
          isPrimary: false,
        });
      }

      if (cx < -10 || cx > width + 10 || cy < -10 || cy > height + 10) break;
    }

    rayPaths.push(pts);
    cracks.push({
      points: pts,
      width: 1.2 + rand() * 0.85,
      isPrimary: true,
    });
  }

  // Concentric irregular spiderweb stress rings bridging neighboring radial rays
  const ringCount = Math.max(2, Math.min(7, Math.round(2 + force * 1.6 + branching * 1.4)));
  for (let ring = 1; ring <= ringCount; ring += 1) {
    const baseDist = (ring / (ringCount + 0.6)) * maxReach * 0.56;
    for (let i = 0; i < rayPaths.length; i += 1) {
      if (rand() < 0.16) continue;
      const rayA = rayPaths[i];
      const rayB = rayPaths[(i + 1) % rayPaths.length];

      const sampleAtDist = (path: Point2D[], dTarget: number): Point2D | null => {
        let acc = 0;
        for (let k = 1; k < path.length; k += 1) {
          const seg = Math.hypot(path[k].x - path[k - 1].x, path[k].y - path[k - 1].y);
          if (acc + seg >= dTarget) {
            const frac = (dTarget - acc) / Math.max(0.001, seg);
            return {
              x: path[k - 1].x + (path[k].x - path[k - 1].x) * frac,
              y: path[k - 1].y + (path[k].y - path[k - 1].y) * frac,
            };
          }
          acc += seg;
        }
        return null;
      };

      const dA = baseDist * (0.82 + rand() * 0.36);
      const dB = baseDist * (0.82 + rand() * 0.36);
      const pA = sampleAtDist(rayA, dA);
      const pB = sampleAtDist(rayB, dB);
      if (pA && pB) {
        const midX = (pA.x + pB.x) * 0.5;
        const midY = (pA.y + pB.y) * 0.5;
        const toMidX = midX - impactX;
        const toMidY = midY - impactY;
        const toMidLen = Math.hypot(toMidX, toMidY) || 1;
        const bow = (rand() - 0.35) * 11;
        cracks.push({
          points: [
            pA,
            { x: midX + (toMidX / toMidLen) * bow, y: midY + (toMidY / toMidLen) * bow },
            pB,
          ],
          width: Math.max(0.58, 1.15 - ring * 0.1),
          isPrimary: false,
        });
      }
    }
  }

  // Pulverized micro impact-point crunch splinters
  const microCount = 8 + Math.round(force * 5);
  for (let m = 0; m < microCount; m += 1) {
    const a = rand() * Math.PI * 2;
    const len = 7 + rand() * 16 * force;
    cracks.push({
      points: [
        { x: impactX + Math.cos(a) * 1.5, y: impactY + Math.sin(a) * 1.5 },
        {
          x: impactX + Math.cos(a + (rand() - 0.5) * 0.32) * len,
          y: impactY + Math.sin(a + (rand() - 0.5) * 0.32) * len,
        },
      ],
      width: 0.9,
      isPrimary: false,
    });
  }

  return {
    impactX,
    impactY,
    radius: maxReach * 0.56,
    progress: 0.58,
    cracks,
  };
}

export function generateGlassSites(
  width: number,
  height: number,
  targetCount: number,
  seed = 1337,
): Point2D[] {
  const rand = createRng(seed);
  const aspect = width / Math.max(1, height);
  const cols = Math.max(4, Math.round(Math.sqrt(targetCount * aspect)));
  const rows = Math.max(3, Math.round(targetCount / cols));
  const cw = width / cols;
  const ch = height / rows;
  const sites: Point2D[] = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      sites.push({
        x: (c + 0.16 + rand() * 0.68) * cw,
        y: (r + 0.16 + rand() * 0.68) * ch,
      });
    }
  }
  return sites;
}

/**
 * Bakes authentic antique hand-blown cathedral glass texture (wavy striations, seeded air bubbles,
 * hammered glass mottling, and sunlit backlighting transmission) directly onto the source glass canvas.
 */
function bakeCathedralGlassRealism(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  const rand = createRng(7717);

  // 1) Rich warm cathedral backlighting (stronger sunlight streaming from upper-center)
  ctx.save();
  ctx.globalCompositeOperation = 'soft-light';
  const sunGrad = ctx.createRadialGradient(w * 0.48, h * 0.34, w * 0.04, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
  sunGrad.addColorStop(0, 'rgba(255, 250, 232, 0.72)');
  sunGrad.addColorStop(0.5, 'rgba(255, 238, 200, 0.24)');
  sunGrad.addColorStop(1, 'rgba(8, 12, 22, 0.52)');
  ctx.fillStyle = sunGrad;
  ctx.fillRect(0, 0, w, h);

  // 2) Hand-blown wavy glass ripples / striations (antique cathedral glass grain)
  ctx.globalCompositeOperation = 'overlay';
  for (let i = 0; i < 42; i += 1) {
    const yBase = (i / 42) * h;
    ctx.beginPath();
    ctx.moveTo(0, yBase);
    for (let x = 0; x <= w; x += 28) {
      const wave = Math.sin(x * 0.018 + i * 0.9) * 7 + Math.cos(x * 0.045 - i * 0.4) * 3;
      ctx.lineTo(x, yBase + wave);
    }
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.11)' : 'rgba(0, 0, 0, 0.14)';
    ctx.lineWidth = 2.5 + (i % 3) * 1.4;
    ctx.stroke();
  }

  // 3) Mottled hammered-glass light pockets
  for (let m = 0; m < 130; m += 1) {
    const mx = rand() * w;
    const my = rand() * h;
    const mr = 10 + rand() * 34;
    const g = ctx.createRadialGradient(mx, my, 1, mx, my, mr);
    if (m % 2 === 0) {
      g.addColorStop(0, 'rgba(255, 255, 245, 0.16)');
      g.addColorStop(1, 'rgba(255, 255, 245, 0)');
    } else {
      g.addColorStop(0, 'rgba(0, 0, 0, 0.15)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4) Tiny seeded-glass trapped air bubbles catching backlight
  ctx.globalCompositeOperation = 'screen';
  for (let b = 0; b < 95; b += 1) {
    const bx = rand() * w;
    const by = rand() * h;
    const br = 0.7 + rand() * 1.6;
    ctx.fillStyle = `rgba(255, 252, 240, ${(0.12 + rand() * 0.2).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function drawBuiltInGlassTemplate(
  canvas: HTMLCanvasElement,
  templateId: 'fox-portrait' | 'cathedral-rose',
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  const cx = w * 0.5;
  const cy = h * 0.52;
  const r = Math.min(w, h) * 0.44;

  if (templateId === 'fox-portrait') {
    const sky = ctx.createRadialGradient(cx, cy * 0.65, r * 0.15, cx, cy, Math.max(w, h) * 0.78);
    sky.addColorStop(0, '#1e4268');
    sky.addColorStop(0.45, '#0f2c48');
    sky.addColorStop(0.8, '#0b1e2e');
    sky.addColorStop(1, '#07131c');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    const moon = ctx.createRadialGradient(cx, cy - r * 0.3, r * 0.08, cx, cy - r * 0.25, r * 0.98);
    moon.addColorStop(0, '#fef9c3');
    moon.addColorStop(0.38, '#f59e0b');
    moon.addColorStop(0.68, 'rgba(20, 184, 166, 0.42)');
    moon.addColorStop(1, 'rgba(15, 41, 66, 0)');
    ctx.fillStyle = moon;
    ctx.fillRect(0, 0, w, h);

    const drawLeaf = (x1: number, y1: number, x2: number, y2: number, x3: number, y3: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineTo(x3, y3);
      ctx.closePath();
      ctx.fill();
    };
    drawLeaf(0, h, w * 0.26, h * 0.48, w * 0.34, h, '#0f766e');
    drawLeaf(0, h, w * 0.16, h * 0.26, w * 0.25, h, '#15803d');
    drawLeaf(w, h, w * 0.74, h * 0.48, w * 0.66, h, '#0f766e');
    drawLeaf(w, h, w * 0.84, h * 0.26, w * 0.75, h, '#15803d');

    ctx.fillStyle = '#c2410c';
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.56, h);
    ctx.lineTo(cx - r * 0.36, cy + r * 0.24);
    ctx.lineTo(cx + r * 0.36, cy + r * 0.24);
    ctx.lineTo(cx + r * 0.56, h);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.24, h);
    ctx.lineTo(cx, cy + r * 0.26);
    ctx.lineTo(cx + r * 0.24, h);
    ctx.closePath();
    ctx.fill();

    const drawEar = (dir: -1 | 1) => {
      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.moveTo(cx + dir * r * 0.14, cy - r * 0.28);
      ctx.lineTo(cx + dir * r * 0.58, cy - r * 0.96);
      ctx.lineTo(cx + dir * r * 0.52, cy - r * 0.08);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#1c1917';
      ctx.beginPath();
      ctx.moveTo(cx + dir * r * 0.41, cy - r * 0.68);
      ctx.lineTo(cx + dir * r * 0.58, cy - r * 0.96);
      ctx.lineTo(cx + dir * r * 0.56, cy - r * 0.58);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#fed7aa';
      ctx.beginPath();
      ctx.moveTo(cx + dir * r * 0.24, cy - r * 0.28);
      ctx.lineTo(cx + dir * r * 0.46, cy - r * 0.66);
      ctx.lineTo(cx + dir * r * 0.44, cy - r * 0.18);
      ctx.closePath();
      ctx.fill();
    };
    drawEar(-1);
    drawEar(1);

    const headGrad = ctx.createLinearGradient(cx, cy - r * 0.5, cx, cy + r * 0.48);
    headGrad.addColorStop(0, '#fb923c');
    headGrad.addColorStop(0.55, '#ea580c');
    headGrad.addColorStop(1, '#c2410c');
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r * 0.46);
    ctx.lineTo(cx + r * 0.62, cy - r * 0.02);
    ctx.lineTo(cx + r * 0.34, cy + r * 0.38);
    ctx.lineTo(cx, cy + r * 0.54);
    ctx.lineTo(cx - r * 0.34, cy + r * 0.38);
    ctx.lineTo(cx - r * 0.62, cy - r * 0.02);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fffbeb';
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.62, cy - r * 0.02);
    ctx.lineTo(cx - r * 0.16, cy + r * 0.18);
    ctx.lineTo(cx, cy + r * 0.52);
    ctx.lineTo(cx - r * 0.34, cy + r * 0.38);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx + r * 0.62, cy - r * 0.02);
    ctx.lineTo(cx + r * 0.16, cy + r * 0.18);
    ctx.lineTo(cx, cy + r * 0.52);
    ctx.lineTo(cx + r * 0.34, cy + r * 0.38);
    ctx.closePath();
    ctx.fill();

    for (const dir of [-1, 1] as const) {
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.ellipse(cx + dir * r * 0.24, cy + r * 0.02, r * 0.11, r * 0.07, dir * -0.25, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.ellipse(cx + dir * r * 0.24, cy + r * 0.02, r * 0.07, r * 0.045, dir * -0.25, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.moveTo(cx, cy + r * 0.38);
    ctx.lineTo(cx + r * 0.11, cy + r * 0.48);
    ctx.lineTo(cx, cy + r * 0.58);
    ctx.lineTo(cx - r * 0.11, cy + r * 0.48);
    ctx.closePath();
    ctx.fill();
    return;
  }

  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, w, h);
  const colors = ['#dc2626', '#f59e0b', '#14b8a6', '#2563eb', '#9333ea', '#e11d48'];
  const petals = 12;
  for (let ring = 4; ring >= 1; ring -= 1) {
    const rad = r * (ring * 0.28);
    for (let p = 0; p < petals; p += 1) {
      const a0 = (p / petals) * Math.PI * 2;
      const a1 = ((p + 1) / petals) * Math.PI * 2;
      ctx.fillStyle = colors[(p + ring) % colors.length];
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, rad, a0, a1);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.16, 0, Math.PI * 2);
  ctx.fill();
}

export function buildStainedGlassState(
  width: number,
  height: number,
  settings: StainedGlassSettings,
  sourceImage: HTMLImageElement | null,
  sourceLabel: string,
): StainedGlassState {
  const sourceCanvas = document.createElement('canvas');
  sourceCanvas.width = width;
  sourceCanvas.height = height;
  const sctx = sourceCanvas.getContext('2d');

  if (sctx) {
    if (sourceImage && sourceImage.complete && sourceImage.naturalWidth > 0) {
      const imgRatio = sourceImage.naturalWidth / Math.max(1, sourceImage.naturalHeight);
      const boxRatio = width / Math.max(1, height);
      let dw = width;
      let dh = height;
      let dx = 0;
      let dy = 0;
      if (imgRatio > boxRatio) {
        dh = height;
        dw = height * imgRatio;
        dx = (width - dw) * 0.5;
      } else {
        dw = width;
        dh = width / imgRatio;
        dy = (height - dh) * 0.5;
      }
      sctx.drawImage(sourceImage, dx, dy, dw, dh);
    } else {
      drawBuiltInGlassTemplate(
        sourceCanvas,
        settings.templateId === 'cathedral-rose' ? 'cathedral-rose' : 'fox-portrait',
      );
    }
    // Bake authentic cathedral hand-blown glass ripples, air bubbles, and sunlit translucency once
    bakeCathedralGlassRealism(sourceCanvas);
  }

  const sites = generateGlassSites(width, height, settings.paneDensity, 4219 + settings.paneDensity);
  const cells = buildVoronoiCells(width, height, sites);
  const imgData = sctx ? sctx.getImageData(0, 0, width, height).data : null;
  const rand = createRng(9923 + settings.paneDensity);

  const shards: GlassShard[] = cells.map((cell, id) => {
    let avgColor = '#e69138';
    if (imgData) {
      const sx = Math.max(0, Math.min(width - 1, Math.round(cell.cx)));
      const sy = Math.max(0, Math.min(height - 1, Math.round(cell.cy)));
      const idx = (sy * width + sx) * 4;
      // Enrich glass saturation slightly for luminous jewel-toned cathedral glass
      const r = Math.min(255, Math.round(imgData[idx] * 1.06));
      const g = Math.min(255, Math.round(imgData[idx + 1] * 1.04));
      const b = Math.min(255, Math.round(imgData[idx + 2] * 1.06));
      avgColor = `rgb(${r}, ${g}, ${b})`;
    }
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const pt of cell.polygon) {
      if (pt.x < minX) minX = pt.x;
      if (pt.y < minY) minY = pt.y;
      if (pt.x > maxX) maxX = pt.x;
      if (pt.y > maxY) maxY = pt.y;
    }
    return {
      id,
      cx: cell.cx,
      cy: cell.cy,
      minX,
      minY,
      maxX,
      maxY,
      polygon: cell.polygon,
      avgColor,
      refractDx: (rand() - 0.5) * 6,
      refractDy: (rand() - 0.5) * 6,
      tintAlpha: 0.16 + rand() * 0.22,
      grainAngle: rand() * Math.PI,
      ox: 0,
      oy: 0,
      vx: 0,
      vy: 0,
      rot: 0,
      vrot: 0,
      detached: false,
      detachDelay: 0,
      cracked: false,
      stressTilt: 0,
    };
  });

  return {
    width,
    height,
    shards,
    fractures: [],
    splinters: [],
    totalCracks: 0,
    detachedCount: 0,
    sourceCanvas,
    sourceLabel,
    builtKey: `${width}x${height}:${settings.paneDensity}:${settings.templateId}:${sourceLabel}`,
  };
}

export function createHeadlessStainedGlassState(
  width: number,
  height: number,
  paneDensity = 48,
): StainedGlassState {
  const sites = generateGlassSites(width, height, paneDensity, 9001);
  const cells = buildVoronoiCells(width, height, sites);
  return {
    width,
    height,
    shards: cells.map((c, id) => ({
      id,
      cx: c.cx,
      cy: c.cy,
      minX: -20,
      minY: -20,
      maxX: 20,
      maxY: 20,
      polygon: c.polygon,
      avgColor: '#f59e0b',
      refractDx: 0,
      refractDy: 0,
      tintAlpha: 0.22,
      grainAngle: 0.4,
      ox: 0,
      oy: 0,
      vx: 0,
      vy: 0,
      rot: 0,
      vrot: 0,
      detached: false,
      detachDelay: 0,
      cracked: false,
      stressTilt: 0,
    })),
    fractures: [],
    splinters: [],
    totalCracks: 0,
    detachedCount: 0,
    sourceCanvas: null,
    sourceLabel: 'HEADLESS',
    builtKey: 'headless',
  };
}

export function strikeStainedGlass(
  state: StainedGlassState,
  x: number,
  y: number,
  settings: StainedGlassSettings,
): GlassFracture {
  const fracture = generateNaturalFracture(
    x,
    y,
    state.width,
    state.height,
    settings.impactForce,
    settings.crackBranching,
  );
  state.fractures.push(fracture);
  if (state.fractures.length > 6) {
    state.fractures.shift();
  }
  state.totalCracks += fracture.cracks.length;

  // Spawn sparkling crystalline micro glass splinters bursting from impact point
  const splinterCount = Math.min(34, Math.round(14 + settings.impactForce * 12));
  for (let i = 0; i < splinterCount; i += 1) {
    const a = Math.random() * Math.PI * 2;
    const spd = (75 + Math.random() * 240) * settings.impactForce;
    state.splinters.push({
      x: x + Math.cos(a) * (2 + Math.random() * 8),
      y: y + Math.sin(a) * (2 + Math.random() * 8),
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd - 65,
      size: 2.2 + Math.random() * 4.5,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 14,
      life: 1,
      maxLife: 1.1 + Math.random() * 0.9,
      color: Math.random() < 0.65 ? 'rgba(240, 250, 255, 0.92)' : 'rgba(186, 230, 253, 0.85)',
    });
  }
  if (state.splinters.length > 120) {
    state.splinters.splice(0, state.splinters.length - 120);
  }

  const impactRadius = fracture.radius * (settings.breakMode === 'impact-crater' ? 0.52 : 0.92);

  for (const shard of state.shards) {
    const dx = shard.cx + shard.ox - x;
    const dy = shard.cy + shard.oy - y;
    const dist = Math.hypot(dx, dy);
    const nx = dist > 0.01 ? dx / dist : 0;
    const ny = dist > 0.01 ? dy / dist : -1;

    if (dist <= fracture.radius) {
      shard.cracked = true;
      shard.stressTilt = ((shard.id % 5) - 2) * 0.015 * (1 - dist / fracture.radius);
    }

    if (settings.breakMode === 'spiderweb') {
      continue;
    }

    if (settings.breakMode === 'impact-crater' && dist <= impactRadius) {
      const proximity = 1 - dist / Math.max(1, impactRadius);
      shard.detached = true;
      shard.detachDelay = (dist / Math.max(1, impactRadius)) * 0.14;
      shard.vx += nx * (55 + proximity * 140) * settings.impactForce;
      shard.vy += (ny * 75 - 40 * proximity) * settings.impactForce;
      shard.vrot += (shard.id % 2 === 0 ? 1 : -1) * (1.2 + proximity * 3.8);
    } else if (settings.breakMode === 'gravity-shatter' && dist <= fracture.radius * 1.15) {
      shard.detached = true;
      shard.detachDelay = (dist / Math.max(1, fracture.radius)) * 0.42;
      shard.vx += nx * (28 + (shard.id % 7) * 6) * settings.impactForce;
      shard.vy += 15 + (shard.id % 5) * 12;
      shard.vrot += (shard.id % 2 === 0 ? 1 : -1) * (0.9 + (shard.id % 4) * 0.55);
    } else if (settings.breakMode === 'radial-burst' && dist <= fracture.radius * 1.35) {
      const proximity = Math.max(0.15, 1 - dist / Math.max(1, fracture.radius * 1.35));
      shard.detached = true;
      shard.detachDelay = (dist / Math.max(1, fracture.radius)) * 0.08;
      shard.vx += nx * (140 + proximity * 260) * settings.impactForce;
      shard.vy += (ny * (130 + proximity * 210) - 90 * proximity) * settings.impactForce;
      shard.vrot += (shard.id % 2 === 0 ? 1 : -1) * (2.2 + proximity * 5.2);
    }
  }

  return fracture;
}

export function stepStainedGlassPhysics(
  state: StainedGlassState,
  dt: number,
  settings: StainedGlassSettings,
): void {
  const step = Math.min(0.04, Math.max(0.005, dt));
  const grav = 680 * settings.gravity;

  for (const frac of state.fractures) {
    if (frac.progress < 1) {
      frac.progress = Math.min(1, frac.progress + step * 9.5);
    }
  }

  let detached = 0;
  for (const shard of state.shards) {
    if (!shard.detached) continue;
    detached += 1;
    if (shard.detachDelay > 0) {
      shard.detachDelay = Math.max(0, shard.detachDelay - step);
      continue;
    }
    shard.vy += grav * step;
    shard.ox += shard.vx * step;
    shard.oy += shard.vy * step;
    shard.rot += shard.vrot * step;
  }
  state.detachedCount = detached;

  for (let i = state.splinters.length - 1; i >= 0; i -= 1) {
    const sp = state.splinters[i];
    sp.life -= step / sp.maxLife;
    if (sp.life <= 0 || sp.y > state.height + 40) {
      state.splinters.splice(i, 1);
      continue;
    }
    sp.vy += grav * 0.9 * step;
    sp.x += sp.vx * step;
    sp.y += sp.vy * step;
    sp.rot += sp.vrot * step;
  }
}

export function healStainedGlass(state: StainedGlassState): void {
  state.fractures = [];
  state.splinters = [];
  state.totalCracks = 0;
  state.detachedCount = 0;
  for (const shard of state.shards) {
    shard.ox = 0;
    shard.oy = 0;
    shard.vx = 0;
    shard.vy = 0;
    shard.rot = 0;
    shard.vrot = 0;
    shard.detached = false;
    shard.detachDelay = 0;
    shard.cracked = false;
    shard.stressTilt = 0;
  }
}

export function renderStainedGlassLab(
  ctx: CanvasRenderingContext2D,
  state: StainedGlassState,
  settings: StainedGlassSettings,
): void {
  const { width, height, sourceCanvas } = state;

  // Deep sunlit gothic cathedral stone recess revealed behind broken/missing panes
  const backGrad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.38,
    24,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.78,
  );
  backGrad.addColorStop(0, '#2a2219');
  backGrad.addColorStop(0.55, '#120e0b');
  backGrad.addColorStop(1, '#060505');
  ctx.fillStyle = backGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle iron saddle-bars (authentic stained-glass reinforcement bars visible behind missing shards)
  ctx.strokeStyle = 'rgba(255, 240, 215, 0.08)';
  ctx.lineWidth = 2;
  for (let y = 78; y < height; y += 84) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  const drawShard = (shard: GlassShard) => {
    if (shard.oy > height + 180 || shard.ox < -width || shard.ox > width * 2) return;

    ctx.save();
    ctx.translate(shard.cx + shard.ox, shard.cy + shard.oy);
    ctx.rotate(shard.rot + shard.stressTilt);

    const poly = shard.polygon;

    // 3D cut-glass thickness rim & drop shadow for detached tumbling shards
    if (shard.detached) {
      ctx.save();
      ctx.translate(4, 6);
      ctx.beginPath();
      ctx.moveTo(poly[0].x, poly[0].y);
      for (let i = 1; i < poly.length; i += 1) ctx.lineTo(poly[i].x, poly[i].y);
      ctx.closePath();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
      ctx.fill();
      ctx.restore();

      // Translucent emerald-ice glass thickness slab
      ctx.save();
      ctx.translate(2.2, 2.5);
      ctx.beginPath();
      ctx.moveTo(poly[0].x, poly[0].y);
      for (let i = 1; i < poly.length; i += 1) ctx.lineTo(poly[i].x, poly[i].y);
      ctx.closePath();
      ctx.fillStyle = 'rgba(186, 232, 224, 0.52)';
      ctx.fill();
      ctx.restore();
    }

    ctx.beginPath();
    ctx.moveTo(poly[0].x, poly[0].y);
    for (let i = 1; i < poly.length; i += 1) {
      ctx.lineTo(poly[i].x, poly[i].y);
    }
    ctx.closePath();

    // Clip to pane shape and render textured backlit antique glass piece
    ctx.save();
    ctx.clip();

    if (sourceCanvas) {
      // Slight per-pane optical refraction offset makes adjacent panes read as separately cut glass sheets!
      const sx = Math.max(0, Math.min(width - 2, Math.floor(shard.cx + shard.minX + shard.refractDx)));
      const sy = Math.max(0, Math.min(height - 2, Math.floor(shard.cy + shard.minY + shard.refractDy)));
      const ex = Math.min(width, Math.max(sx + 1, Math.ceil(shard.cx + shard.maxX + shard.refractDx)));
      const ey = Math.min(height, Math.max(sy + 1, Math.ceil(shard.cy + shard.maxY + shard.refractDy)));
      const sw = Math.max(1, ex - sx);
      const sh = Math.max(1, ey - sy);
      ctx.drawImage(sourceCanvas, sx, sy, sw, sh, shard.minX, shard.minY, shard.maxX - shard.minX, shard.maxY - shard.minY);

      // Rich stained-glass mineral tint & subtle thickness variation per pane
      ctx.fillStyle = shard.avgColor;
      ctx.globalAlpha = shard.tintAlpha;
      ctx.fillRect(shard.minX - 2, shard.minY - 2, shard.maxX - shard.minX + 4, shard.maxY - shard.minY + 4);
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = shard.avgColor;
      ctx.fill();
    }

    // Backlit curved glass bevel & sunlit specular sheen (catches angle dynamically when shards tumble!)
    const glintShift = Math.sin(shard.rot * 2.8 + shard.stressTilt * 16 + shard.grainAngle) * 22;
    const bevel = ctx.createLinearGradient(
      shard.minX + glintShift,
      shard.minY,
      shard.maxX + glintShift,
      shard.maxY,
    );
    bevel.addColorStop(0, 'rgba(255, 254, 245, 0.34)');
    bevel.addColorStop(0.28, 'rgba(255, 255, 255, 0.08)');
    bevel.addColorStop(0.68, 'rgba(0, 0, 0, 0.08)');
    bevel.addColorStop(1, 'rgba(0, 0, 0, 0.42)');
    ctx.fillStyle = bevel;
    ctx.fill();

    // Inner ambient occlusion shadow cast by the raised H-channel lead came onto the glass perimeter
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.52)';
    ctx.lineWidth = settings.leadWidth + 3.4;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Luminous internal glass edge highlight (total internal reflection near cut rim)
    ctx.strokeStyle = shard.cracked
      ? 'rgba(240, 250, 255, 0.56)'
      : 'rgba(255, 252, 240, 0.24)';
    ctx.lineWidth = 1.25;
    ctx.stroke();

    ctx.restore();

    // 3D Soldered H-Channel Lead Came: dark oxidized pewter core
    ctx.strokeStyle = '#141315';
    ctx.lineWidth = settings.leadWidth;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Raised metallic lead specular crown ridge (offset top-left for true 3D solder depth!)
    ctx.save();
    ctx.translate(-0.6, -0.6);
    ctx.strokeStyle = 'rgba(218, 226, 236, 0.34)';
    ctx.lineWidth = Math.max(0.55, settings.leadWidth * 0.26);
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  };

  // 1) Draw intact leaded cathedral panes
  for (const shard of state.shards) {
    if (!shard.detached) drawShard(shard);
  }

  // 2) Draw photorealistic 3-layer glass fractures (refraction shadow + prismatic glint + crystalline edge)
  for (const frac of state.fractures) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const crack of frac.cracks) {
      const pts = crack.points;
      if (pts.length < 2) continue;
      const visibleCount = Math.max(2, Math.ceil(pts.length * frac.progress));

      // Layer A: Deep refraction shadow inside glass thickness
      ctx.beginPath();
      ctx.moveTo(pts[0].x + 1.2, pts[0].y + 1.4);
      for (let i = 1; i < visibleCount; i += 1) {
        ctx.lineTo(pts[i].x + 1.2, pts[i].y + 1.4);
      }
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.8)';
      ctx.lineWidth = crack.width + 0.9;
      ctx.stroke();

      // Layer B: Subtle cyan/ice prismatic dispersion along fracture face
      ctx.beginPath();
      ctx.moveTo(pts[0].x - 0.6, pts[0].y - 0.6);
      for (let i = 1; i < visibleCount; i += 1) {
        ctx.lineTo(pts[i].x - 0.6, pts[i].y - 0.6);
      }
      ctx.strokeStyle = 'rgba(175, 235, 255, 0.44)';
      ctx.lineWidth = crack.width + 0.25;
      ctx.stroke();

      // Layer C: Razor-sharp silver-white total internal reflection crack edge
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < visibleCount; i += 1) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.strokeStyle = crack.isPrimary
        ? 'rgba(255, 255, 255, 0.96)'
        : 'rgba(232, 244, 255, 0.78)';
      ctx.lineWidth = crack.width * 0.92;
      ctx.stroke();
    }

    // Pulverized white conchoidal impact crater halo
    const crunchGrad = ctx.createRadialGradient(
      frac.impactX,
      frac.impactY,
      0,
      frac.impactX,
      frac.impactY,
      19,
    );
    crunchGrad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
    crunchGrad.addColorStop(0.35, 'rgba(224, 244, 255, 0.45)');
    crunchGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = crunchGrad;
    ctx.beginPath();
    ctx.arc(frac.impactX, frac.impactY, 19, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3) Draw detached tumbling 3D-rimmed glass shards in foreground
  for (const shard of state.shards) {
    if (shard.detached) drawShard(shard);
  }

  // 4) Draw sparkling airborne micro glass splinters
  for (const sp of state.splinters) {
    ctx.save();
    ctx.translate(sp.x, sp.y);
    ctx.rotate(sp.rot);
    ctx.globalAlpha = Math.max(0, Math.min(1, sp.life));
    ctx.fillStyle = sp.color;
    ctx.beginPath();
    ctx.moveTo(0, -sp.size);
    ctx.lineTo(sp.size * 0.55, sp.size * 0.65);
    ctx.lineTo(-sp.size * 0.65, sp.size * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}
