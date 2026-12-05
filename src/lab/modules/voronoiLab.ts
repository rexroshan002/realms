/**
 * Module 10: Grasshopper-Style Image-to-Voronoi Moving Parametric Art
 *
 * Inspired by Rhino/Grasshopper 2D Image-Sampler Voronoi art:
 * - Importance-samples Voronoi sites from uploaded or built-in images
 * - Computes exact clipped Voronoi polygons in real time via spatial-grid half-plane clipping
 * - Maps local image luminance to inner polygon aperture scaling & quadratic Bezier corner filleting
 * - Supports live organic motion modes, Lloyd relaxation, dual Delaunay overlay, and photo upload
 */

export type VoronoiPresetId = 'monstera' | 'portrait' | 'nautilus' | 'alpine';
export type VoronoiStyleId = 'fillet' | 'concentric' | 'stained' | 'architectural' | 'delaunay';
export type VoronoiMotionId = 'breathe' | 'magnetic' | 'ripple' | 'swirl' | 'static';
export type VoronoiPaletteId = 'source' | 'cnc' | 'obsidian' | 'blueprint' | 'terracotta';

export interface VoronoiSettings {
  preset: VoronoiPresetId;
  style: VoronoiStyleId;
  motion: VoronoiMotionId;
  palette: VoronoiPaletteId;
  cellCount: number;         // 70..420
  filletRadius: number;      // 0..0.46
  apertureContrast: number;  // 0.15..1.0 (how strongly luminance scales inner cutout)
  gapWidth: number;          // 0.02..0.28
  motionSpeed: number;       // 0..2.0
  motionAmplitude: number;   // 0..1.8
  strokeWidth: number;       // 0.5..3.5
  invertLuminance: boolean;
  showNodes: boolean;
  showSourceUnderlay: boolean;
}

export interface VoronoiPresetMeta {
  id: VoronoiPresetId;
  label: string;
  subtitle: string;
}

export const VORONOI_PRESETS: readonly VoronoiPresetMeta[] = [
  { id: 'monstera', label: 'Monstera', subtitle: 'Botanical silhouette' },
  { id: 'portrait', label: 'Chiaroscuro', subtitle: 'Sculpted bust light' },
  { id: 'nautilus', label: 'Nautilus', subtitle: 'Golden spiral chamber' },
  { id: 'alpine', label: 'Alpine Peak', subtitle: 'High-contrast ridge' },
];

export const VORONOI_STYLES: ReadonlyArray<{ id: VoronoiStyleId; label: string }> = [
  { id: 'fillet', label: 'Filleted Cutouts' },
  { id: 'concentric', label: 'Nested Rings' },
  { id: 'stained', label: 'Photo Mosaic' },
  { id: 'architectural', label: 'Sharp Mesh' },
  { id: 'delaunay', label: 'Dual Lattice' },
];

export const VORONOI_MOTIONS: ReadonlyArray<{ id: VoronoiMotionId; label: string }> = [
  { id: 'breathe', label: 'Breathing Drift' },
  { id: 'magnetic', label: 'Cursor Magnet' },
  { id: 'ripple', label: 'Wave Ripple' },
  { id: 'swirl', label: 'Vortex Flow' },
  { id: 'static', label: 'Frozen Plate' },
];

export const VORONOI_PALETTES: ReadonlyArray<{ id: VoronoiPaletteId; label: string }> = [
  { id: 'source', label: 'Source Photo' },
  { id: 'cnc', label: 'CNC Aluminum' },
  { id: 'obsidian', label: 'Obsidian Gold' },
  { id: 'blueprint', label: 'Vellum Ink' },
  { id: 'terracotta', label: 'Ceramic Ivory' },
];

export interface VoronoiImageField {
  width: number;
  height: number;
  luma: Float32Array;     // 0..1
  edge: Float32Array;     // 0..1
  rgb: Uint8ClampedArray; // width * height * 3
  label: string;
  isCustom: boolean;
}

export interface VoronoiSite {
  baseX: number; // normalized 0..1
  baseY: number; // normalized 0..1
  x: number;     // normalized 0..1
  y: number;     // normalized 0..1
  vx: number;
  vy: number;
  phase: number;
  seedWeight: number;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface VoronoiCellPolygon {
  siteIndex: number;
  cx: number;
  cy: number;
  vertices: Point2D[];
  neighborIndices: number[];
}

export interface VoronoiSimState {
  field: VoronoiImageField;
  sites: VoronoiSite[];
  time: number;
  relaxCount: number;
}

export function createDefaultVoronoiSettings(): VoronoiSettings {
  return {
    preset: 'monstera',
    style: 'fillet',
    motion: 'breathe',
    palette: 'cnc',
    cellCount: 220,
    filletRadius: 0.34,
    apertureContrast: 0.84,
    gapWidth: 0.08,
    motionSpeed: 0.85,
    motionAmplitude: 0.9,
    strokeWidth: 1.25,
    invertLuminance: false,
    showNodes: false,
    showSourceUnderlay: false,
  };
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Computes Sobel edge magnitude from a luminance buffer.
 */
function computeEdgeBuffer(luma: Float32Array, w: number, h: number): Float32Array {
  const edge = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const tl = luma[(y - 1) * w + (x - 1)];
      const tc = luma[(y - 1) * w + x];
      const tr = luma[(y - 1) * w + (x + 1)];
      const ml = luma[y * w + (x - 1)];
      const mr = luma[y * w + (x + 1)];
      const bl = luma[(y + 1) * w + (x - 1)];
      const bc = luma[(y + 1) * w + x];
      const br = luma[(y + 1) * w + (x + 1)];
      const gx = -tl - 2 * ml - bl + tr + 2 * mr + br;
      const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
      edge[y * w + x] = clamp(Math.hypot(gx, gy) * 0.72, 0, 1);
    }
  }
  return edge;
}

/**
 * Generates high-contrast, visually recognizable art subjects procedurally so
 * Module 10 looks gallery-ready immediately even before the user uploads a photo.
 */
export function buildPresetVoronoiField(preset: VoronoiPresetId): VoronoiImageField {
  const w = 144;
  const h = 96;
  const luma = new Float32Array(w * h);
  const rgb = new Uint8ClampedArray(w * h * 3);

  for (let py = 0; py < h; py++) {
    const ny = (py / (h - 1)) * 2 - 1; // -1..1
    for (let px = 0; px < w; px++) {
      const nx = ((px / (w - 1)) * 2 - 1) * (w / h); // aspect-corrected
      const idx = py * w + px;
      let r = 20;
      let g = 24;
      let b = 30;
      let lum = 0.1;

      if (preset === 'monstera') {
        // Botanical Monstera leaf with dramatic split lobes and warm sunlight gradient
        const leafY = ny * 1.08 + 0.04;
        const leafX = nx * 0.96;
        const dist = Math.hypot(leafX * 0.95, leafY * 1.12);
        const angle = Math.atan2(leafY, leafX);
        // Heart-shaped outline
        const heart =
          dist -
          (0.76 +
            0.14 * Math.sin(angle) -
            0.16 * Math.abs(Math.cos(angle)) * Math.max(0, -leafY));
        const inLeaf = heart < 0;
        // Fenestration splits (monstera ribs)
        const ribAngle = Math.sin(angle * 7.5 + (leafX >= 0 ? 0.3 : -0.3));
        const splitCut =
          Math.abs(leafX) > 0.18 &&
          Math.abs(leafY) < 0.62 &&
          ribAngle > 0.62 &&
          dist > 0.32;
        // Center midrib vein
        const midrib = Math.exp(-Math.pow(leafX * 18, 2)) * (leafY > -0.58 && leafY < 0.76 ? 1 : 0);

        if (inLeaf && !splitCut) {
          const sunShade = clamp(0.55 + 0.35 * (0.4 - leafX * 0.5 - leafY * 0.45), 0.18, 0.95);
          const veinBoost = midrib * 0.24;
          lum = clamp(sunShade + veinBoost, 0.12, 0.96);
          r = clamp(Math.round(34 + lum * 95), 0, 255);
          g = clamp(Math.round(96 + lum * 136), 0, 255);
          b = clamp(Math.round(74 + lum * 78), 0, 255);
        } else {
          // Soft dark studio backdrop with subtle diagonal rim light
          const rim = clamp(0.16 - 0.08 * leafX - 0.06 * leafY, 0.04, 0.24);
          lum = rim;
          r = Math.round(18 + rim * 70);
          g = Math.round(24 + rim * 90);
          b = Math.round(32 + rim * 110);
        }
      } else if (preset === 'portrait') {
        // Dramatic Rembrandt chiaroscuro sculpted classical profile silhouette
        const head = Math.hypot((nx + 0.05) * 1.32, (ny + 0.12) * 0.96);
        const shoulder = Math.hypot((nx + 0.08) * 0.68, (ny - 0.92) * 1.15);
        const nose = Math.hypot((nx - 0.36) * 3.8, (ny + 0.02) * 2.5);
        const inBust = head < 0.64 || shoulder < 0.72 || nose < 0.32;

        if (inBust) {
          // Strong directional key light from upper-right
          const key = clamp(0.55 + (nx * 0.85 - ny * 0.55), 0.08, 1.0);
          const cheekbone = Math.exp(-((nx - 0.16) ** 2 + (ny + 0.14) ** 2) * 9) * 0.4;
          const eyeShadow = Math.exp(-((nx - 0.12) ** 2 + (ny + 0.26) ** 2) * 24) * 0.45;
          lum = clamp(key * 0.82 + cheekbone - eyeShadow, 0.08, 0.98);
          r = clamp(Math.round(62 + lum * 188), 0, 255);
          g = clamp(Math.round(48 + lum * 155), 0, 255);
          b = clamp(Math.round(42 + lum * 124), 0, 255);
        } else {
          const halo = Math.exp(-(nx * nx + ny * ny) * 1.1) * 0.26;
          lum = clamp(0.05 + halo, 0.04, 0.32);
          r = Math.round(14 + halo * 95);
          g = Math.round(22 + halo * 120);
          b = Math.round(34 + halo * 155);
        }
      } else if (preset === 'nautilus') {
        // Logarithmic Nautilus golden chamber spiral
        const rDist = Math.max(0.02, Math.hypot(nx * 0.95, ny * 0.95));
        const theta = Math.atan2(ny, nx);
        const logSpiral = Math.log(rDist) * 4.2 - theta;
        const spiralBand = 0.5 + 0.5 * Math.cos(logSpiral * 2.0);
        const septa = 0.5 + 0.5 * Math.cos(theta * 14 + Math.log(rDist) * 6.5);
        const shellMask = clamp(1 - Math.max(0, rDist - 0.92) * 3.5, 0, 1);

        lum = clamp((0.15 + spiralBand * 0.62 + septa * 0.23) * shellMask + 0.05, 0.05, 0.98);
        r = clamp(Math.round(28 + lum * 218), 0, 255);
        g = clamp(Math.round(46 + lum * 168), 0, 255);
        b = clamp(Math.round(62 + (1 - lum * 0.3) * 145), 0, 255);
      } else {
        // Alpine Peak & Sun Disc reflected in glacial water
        const sunDist = Math.hypot(nx - 0.32, ny + 0.42);
        const sunGlow = Math.exp(-sunDist * sunDist * 14) * 0.95;
        const ridge1 = -0.05 + Math.abs(nx + 0.15) * 0.62 - Math.sin(nx * 5.2) * 0.09;
        const ridge2 = 0.14 + Math.abs(nx - 0.42) * 0.48 + Math.cos(nx * 6.5) * 0.06;

        if (ny > 0.42) {
          // Glacial mirror water
          const ripple = 0.5 + 0.5 * Math.sin(ny * 44 + Math.sin(nx * 12));
          lum = clamp(0.18 + ripple * 0.28 + Math.exp(-((nx - 0.32) ** 2) * 10) * 0.48, 0.08, 0.95);
          r = clamp(Math.round(26 + lum * 175), 0, 255);
          g = clamp(Math.round(58 + lum * 155), 0, 255);
          b = clamp(Math.round(98 + lum * 140), 0, 255);
        } else if (ny > ridge1 || ny > ridge2) {
          // Lit snow facet vs shadowed slate slope
          const litSlope = nx > -0.15 ? 0.78 : 0.22;
          const elevation = clamp(1 - (ny + 0.35), 0.15, 1);
          lum = clamp(litSlope * elevation + 0.12, 0.08, 0.96);
          r = clamp(Math.round(35 + lum * 205), 0, 255);
          g = clamp(Math.round(44 + lum * 202), 0, 255);
          b = clamp(Math.round(60 + lum * 195), 0, 255);
        } else {
          // Deep alpine sky + bright sun
          lum = clamp(0.12 + (0.42 - ny) * 0.18 + sunGlow, 0.08, 0.99);
          r = clamp(Math.round(18 + sunGlow * 235 + lum * 45), 0, 255);
          g = clamp(Math.round(26 + sunGlow * 185 + lum * 55), 0, 255);
          b = clamp(Math.round(54 + sunGlow * 105 + lum * 100), 0, 255);
        }
      }

      luma[idx] = lum;
      rgb[idx * 3] = r;
      rgb[idx * 3 + 1] = g;
      rgb[idx * 3 + 2] = b;
    }
  }

  return {
    width: w,
    height: h,
    luma,
    edge: computeEdgeBuffer(luma, w, h),
    rgb,
    label: VORONOI_PRESETS.find((p) => p.id === preset)?.label ?? 'Preset',
    isCustom: false,
  };
}

/**
 * Extracts a normalized luminance + edge + RGB field from any uploaded image's ImageData.
 */
export function buildVoronoiFieldFromImageData(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  label = 'Uploaded Image'
): VoronoiImageField {
  const luma = new Float32Array(width * height);
  const rgb = new Uint8ClampedArray(width * height * 3);

  for (let i = 0; i < width * height; i++) {
    const r = data[i * 4];
    const g = data[i * 4 + 1];
    const b = data[i * 4 + 2];
    const a = data[i * 4 + 3] / 255;
    // Composite transparent pixels over crisp light surface so white-bg / PNG icons stay readable
    const cr = Math.round(r * a + 245 * (1 - a));
    const cg = Math.round(g * a + 245 * (1 - a));
    const cb = Math.round(b * a + 245 * (1 - a));
    rgb[i * 3] = cr;
    rgb[i * 3 + 1] = cg;
    rgb[i * 3 + 2] = cb;
    luma[i] = (0.299 * cr + 0.587 * cg + 0.114 * cb) / 255;
  }

  return {
    width,
    height,
    luma,
    edge: computeEdgeBuffer(luma, width, height),
    rgb,
    label,
    isCustom: true,
  };
}

/**
 * Samples luminance & RGB at normalized coordinates (nx, ny in 0..1).
 */
export function sampleVoronoiField(
  field: VoronoiImageField,
  nx: number,
  ny: number
): { luma: number; edge: number; r: number; g: number; b: number } {
  const fx = clamp(Math.floor(nx * (field.width - 1)), 0, field.width - 1);
  const fy = clamp(Math.floor(ny * (field.height - 1)), 0, field.height - 1);
  const idx = fy * field.width + fx;
  return {
    luma: field.luma[idx],
    edge: field.edge[idx],
    r: field.rgb[idx * 3],
    g: field.rgb[idx * 3 + 1],
    b: field.rgb[idx * 3 + 2],
  };
}

/**
 * Generates importance-sampled Voronoi seed sites weighted by image edges & contrast.
 */
export function generateVoronoiSites(
  field: VoronoiImageField,
  count: number,
  seed = 1337
): VoronoiSite[] {
  const rand = seededRandom(seed);
  const sites: VoronoiSite[] = [];
  const target = clamp(Math.round(count), 40, 480);

  // Start with a slight jittered grid baseline (35% of sites) so borders never have empty voids
  const baseCount = Math.floor(target * 0.35);
  const cols = Math.max(4, Math.round(Math.sqrt(baseCount * 1.45)));
  const rows = Math.max(3, Math.round(baseCount / cols));
  for (let ry = 0; ry < rows && sites.length < baseCount; ry++) {
    for (let rx = 0; rx < cols && sites.length < baseCount; rx++) {
      const bx = clamp((rx + 0.25 + rand() * 0.5) / cols, 0.02, 0.98);
      const by = clamp((ry + 0.25 + rand() * 0.5) / rows, 0.02, 0.98);
      sites.push({
        baseX: bx,
        baseY: by,
        x: bx,
        y: by,
        vx: 0,
        vy: 0,
        phase: rand() * Math.PI * 2,
        seedWeight: 0.4 + rand() * 0.6,
      });
    }
  }

  // Importance-sample remaining 65% of sites along image edges & tonal features
  let attempts = 0;
  const maxAttempts = target * 24;
  while (sites.length < target && attempts < maxAttempts) {
    attempts++;
    const x = 0.025 + rand() * 0.95;
    const y = 0.025 + rand() * 0.95;
    const s = sampleVoronoiField(field, x, y);
    const weight = 0.16 + s.edge * 1.45 + Math.abs(s.luma - 0.5) * 0.65;
    if (rand() < weight) {
      sites.push({
        baseX: x,
        baseY: y,
        x,
        y,
        vx: 0,
        vy: 0,
        phase: rand() * Math.PI * 2,
        seedWeight: clamp(weight, 0.2, 1.0),
      });
    }
  }

  // Fill any remainder uniformly
  while (sites.length < target) {
    const x = 0.03 + rand() * 0.94;
    const y = 0.03 + rand() * 0.94;
    sites.push({
      baseX: x,
      baseY: y,
      x,
      y,
      vx: 0,
      vy: 0,
      phase: rand() * Math.PI * 2,
      seedWeight: 0.5,
    });
  }

  return sites;
}

export function createVoronoiSimState(
  settings: VoronoiSettings,
  customField?: VoronoiImageField
): VoronoiSimState {
  const field = customField ?? buildPresetVoronoiField(settings.preset);
  const sites = generateVoronoiSites(field, settings.cellCount, 4207);
  return {
    field,
    sites,
    time: 0,
    relaxCount: 0,
  };
}

/**
 * Clips a convex polygon against the half-plane (p - m) · n <= 0
 * where m is the midpoint between site A and site B, and n = B - A.
 */
export function clipPolygonByBisector(
  poly: Point2D[],
  ax: number,
  ay: number,
  bx: number,
  by: number
): { clipped: Point2D[]; didClip: boolean } {
  const nx = bx - ax;
  const ny = by - ay;
  const mx = (ax + bx) * 0.5;
  const my = (ay + by) * 0.5;

  const out: Point2D[] = [];
  const len = poly.length;
  if (len === 0) return { clipped: out, didClip: false };

  let didClip = false;
  let prev = poly[len - 1];
  let prevDist = (prev.x - mx) * nx + (prev.y - my) * ny;

  for (let i = 0; i < len; i++) {
    const curr = poly[i];
    const currDist = (curr.x - mx) * nx + (curr.y - my) * ny;
    const prevInside = prevDist <= 1e-6;
    const currInside = currDist <= 1e-6;

    if (prevInside !== currInside) {
      didClip = true;
      const denom = prevDist - currDist;
      const t = Math.abs(denom) > 1e-9 ? prevDist / denom : 0.5;
      out.push({
        x: prev.x + (curr.x - prev.x) * t,
        y: prev.y + (curr.y - prev.y) * t,
      });
    }
    if (currInside) {
      out.push(curr);
    } else {
      didClip = true;
    }

    prev = curr;
    prevDist = currDist;
  }

  return { clipped: out, didClip };
}

/**
 * Computes exact clipped 2D Voronoi cells in pixel coordinates [0..width, 0..height].
 * Uses sorted nearest-neighbor bisector clipping with early exit when neighbor distance
 * exceeds 2× the current polygon's maximum vertex radius.
 */
export function computeVoronoiCells(
  sites: readonly VoronoiSite[],
  width: number,
  height: number
): VoronoiCellPolygon[] {
  const n = sites.length;
  if (n === 0 || width <= 0 || height <= 0) return [];

  const px = new Float64Array(n);
  const py = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    px[i] = sites[i].x * width;
    py[i] = sites[i].y * height;
  }

  // Uniform spatial hash grid for fast candidate lookup
  const avgArea = (width * height) / Math.max(1, n);
  const cellSize = Math.max(24, Math.sqrt(avgArea) * 1.4);
  const gridCols = Math.max(1, Math.ceil(width / cellSize));
  const gridRows = Math.max(1, Math.ceil(height / cellSize));
  const buckets: number[][] = Array.from({ length: gridCols * gridRows }, () => []);

  for (let i = 0; i < n; i++) {
    const gx = clamp(Math.floor(px[i] / cellSize), 0, gridCols - 1);
    const gy = clamp(Math.floor(py[i] / cellSize), 0, gridRows - 1);
    buckets[gy * gridCols + gx].push(i);
  }

  const cells: VoronoiCellPolygon[] = new Array(n);

  for (let i = 0; i < n; i++) {
    const ax = px[i];
    const ay = py[i];
    const gx = clamp(Math.floor(ax / cellSize), 0, gridCols - 1);
    const gy = clamp(Math.floor(ay / cellSize), 0, gridRows - 1);

    // Gather candidates in concentric rings (radius 2 covers nearly all cells; fallback to 3 if sparse)
    const candidates: Array<{ j: number; d2: number }> = [];
    const ringRadius = n < 90 ? 3 : 2;
    const minX = Math.max(0, gx - ringRadius);
    const maxX = Math.min(gridCols - 1, gx + ringRadius);
    const minY = Math.max(0, gy - ringRadius);
    const maxY = Math.min(gridRows - 1, gy + ringRadius);

    for (let cy = minY; cy <= maxY; cy++) {
      for (let cx = minX; cx <= maxX; cx++) {
        const b = buckets[cy * gridCols + cx];
        for (let k = 0; k < b.length; k++) {
          const j = b[k];
          if (j === i) continue;
          const dx = px[j] - ax;
          const dy = py[j] - ay;
          candidates.push({ j, d2: dx * dx + dy * dy });
        }
      }
    }

    // Fallback for ultra-sparse edges
    if (candidates.length < 6) {
      candidates.length = 0;
      for (let j = 0; j < n; j++) {
        if (j === i) continue;
        const dx = px[j] - ax;
        const dy = py[j] - ay;
        candidates.push({ j, d2: dx * dx + dy * dy });
      }
    }

    candidates.sort((u, v) => u.d2 - v.d2);

    // Start with the full viewport bounding box
    let poly: Point2D[] = [
      { x: 0, y: 0 },
      { x: width, y: 0 },
      { x: width, y: height },
      { x: 0, y: height },
    ];
    let maxVertDistSq = width * width + height * height;
    const neighbors: number[] = [];

    for (let c = 0; c < candidates.length; c++) {
      const cand = candidates[c];
      // Early-out mathematical guarantee: if bisector is farther than farthest polygon vertex, stop!
      if (cand.d2 > 4.04 * maxVertDistSq) break;

      const { clipped, didClip } = clipPolygonByBisector(poly, ax, ay, px[cand.j], py[cand.j]);
      if (clipped.length < 3) {
        poly = [];
        break;
      }
      if (didClip) {
        poly = clipped;
        neighbors.push(cand.j);
        let maxD2 = 0;
        for (let v = 0; v < poly.length; v++) {
          const dx = poly[v].x - ax;
          const dy = poly[v].y - ay;
          const d2 = dx * dx + dy * dy;
          if (d2 > maxD2) maxD2 = d2;
        }
        maxVertDistSq = maxD2;
      }
    }

    // Compute true polygon centroid
    let area2 = 0;
    let cx = ax;
    let cy = ay;
    if (poly.length >= 3) {
      let sx = 0;
      let sy = 0;
      for (let v = 0; v < poly.length; v++) {
        const p0 = poly[v];
        const p1 = poly[(v + 1) % poly.length];
        const cross = p0.x * p1.y - p1.x * p0.y;
        area2 += cross;
        sx += (p0.x + p1.x) * cross;
        sy += (p0.y + p1.y) * cross;
      }
      if (Math.abs(area2) > 1e-4) {
        cx = sx / (3 * area2);
        cy = sy / (3 * area2);
      }
    }

    cells[i] = {
      siteIndex: i,
      cx,
      cy,
      vertices: poly,
      neighborIndices: neighbors,
    };
  }

  return cells;
}

/**
 * One step of Lloyd's relaxation: pulls each site's anchor smoothly toward its cell centroid
 * for ultra-clean organic cellular tessellation.
 */
export function relaxVoronoiSites(state: VoronoiSimState, strength = 0.65): void {
  const cells = computeVoronoiCells(state.sites, 1000, 666);
  for (let i = 0; i < cells.length; i++) {
    const cell = cells[i];
    if (cell.vertices.length < 3) continue;
    const site = state.sites[i];
    const targetX = clamp(cell.cx / 1000, 0.015, 0.985);
    const targetY = clamp(cell.cy / 666, 0.015, 0.985);
    site.baseX += (targetX - site.baseX) * strength;
    site.baseY += (targetY - site.baseY) * strength;
    site.x = site.baseX;
    site.y = site.baseY;
  }
  state.relaxCount += 1;
}

/**
 * Advances Voronoi site positions smoothly according to the selected motion choreography.
 */
export function stepVoronoiState(
  state: VoronoiSimState,
  settings: VoronoiSettings,
  dt: number,
  pointer: { x: number; y: number; active: boolean; down: boolean }
): void {
  const safeDt = clamp(dt, 0.001, 0.05);
  state.time += safeDt * settings.motionSpeed;
  const t = state.time;
  const amp = settings.motionAmplitude * 0.022;

  for (let i = 0; i < state.sites.length; i++) {
    const s = state.sites[i];
    let tx = s.baseX;
    let ty = s.baseY;

    if (settings.motion === 'breathe') {
      const r = amp * (0.45 + 0.55 * s.seedWeight);
      tx = s.baseX + Math.cos(t * 1.15 + s.phase + s.baseY * 4.2) * r;
      ty = s.baseY + Math.sin(t * 0.95 + s.phase * 1.3 + s.baseX * 3.8) * r;
    } else if (settings.motion === 'ripple') {
      const dx = s.baseX - 0.5;
      const dy = s.baseY - 0.5;
      const dist = Math.hypot(dx, dy) + 1e-4;
      const wave = Math.sin(dist * 18 - t * 3.4) * amp * 1.15;
      tx = s.baseX + (dx / dist) * wave;
      ty = s.baseY + (dy / dist) * wave;
    } else if (settings.motion === 'swirl') {
      const dx = s.baseX - 0.5;
      const dy = s.baseY - 0.5;
      const dist = Math.hypot(dx, dy);
      const angle = Math.sin(t * 0.8 + dist * 4.5) * amp * 3.2;
      const ca = Math.cos(angle);
      const sa = Math.sin(angle);
      tx = 0.5 + dx * ca - dy * sa;
      ty = 0.5 + dx * sa + dy * ca;
    } else if (settings.motion === 'magnetic') {
      // Gentle idle shimmer + strong magnetic pull/repel around cursor
      tx = s.baseX + Math.cos(t * 0.7 + s.phase) * amp * 0.35;
      ty = s.baseY + Math.sin(t * 0.7 + s.phase) * amp * 0.35;
      if (pointer.active) {
        const dx = pointer.x - s.baseX;
        const dy = pointer.y - s.baseY;
        const dist = Math.hypot(dx, dy);
        if (dist < 0.28 && dist > 0.002) {
          const falloff = Math.pow(1 - dist / 0.28, 2);
          const sign = pointer.down ? -1.45 : 1.0; // Click/drag repels; hover attracts
          const force = falloff * (0.045 + amp * 1.8) * sign;
          tx += (dx / dist) * force;
          ty += (dy / dist) * force;
        }
      }
    }

    // Even in non-magnetic modes, pressing/dragging gently nudges nearby cells for tactile feel
    if (settings.motion !== 'magnetic' && settings.motion !== 'static' && pointer.active && pointer.down) {
      const dx = s.baseX - pointer.x;
      const dy = s.baseY - pointer.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.22 && dist > 0.002) {
        const push = Math.pow(1 - dist / 0.22, 2) * 0.05;
        tx += (dx / dist) * push;
        ty += (dy / dist) * push;
      }
    }

    const lerp = settings.motion === 'static' ? 0.22 : 0.16;
    s.x = clamp(s.x + (tx - s.x) * lerp, 0.01, 0.99);
    s.y = clamp(s.y + (ty - s.y) * lerp, 0.01, 0.99);
  }
}

/**
 * Traces a convex polygon scaled inward around (cx, cy) with optional quadratic Bezier filleted corners.
 */
function traceFilletedPolygon(
  ctx: CanvasRenderingContext2D,
  vertices: readonly Point2D[],
  cx: number,
  cy: number,
  scale: number,
  fillet: number
): void {
  const m = vertices.length;
  if (m < 3 || scale <= 0.03) return;

  const pts: Point2D[] = new Array(m);
  for (let i = 0; i < m; i++) {
    pts[i] = {
      x: cx + (vertices[i].x - cx) * scale,
      y: cy + (vertices[i].y - cy) * scale,
    };
  }

  ctx.beginPath();
  if (fillet <= 0.01) {
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < m; i++) {
      ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.closePath();
    return;
  }

  const f = clamp(fillet, 0.02, 0.46);
  for (let i = 0; i < m; i++) {
    const prev = pts[(i - 1 + m) % m];
    const curr = pts[i];
    const next = pts[(i + 1) % m];

    const startX = curr.x + (prev.x - curr.x) * f;
    const startY = curr.y + (prev.y - curr.y) * f;
    const endX = curr.x + (next.x - curr.x) * f;
    const endY = curr.y + (next.y - curr.y) * f;

    if (i === 0) {
      ctx.moveTo(startX, startY);
    } else {
      ctx.lineTo(startX, startY);
    }
    ctx.quadraticCurveTo(curr.x, curr.y, endX, endY);
  }
  ctx.closePath();
}

interface PaletteColors {
  canvasBg: string;
  plateFill: string;
  plateStroke: string;
  innerColor: (r: number, g: number, b: number, luma: number) => string;
  edgeHighlight: string;
  nodeColor: string;
  dualColor: string;
}

function getPaletteColors(palette: VoronoiPaletteId): PaletteColors {
  switch (palette) {
    case 'source':
      return {
        canvasBg: '#0b0c10',
        plateFill: '#121318',
        plateStroke: 'rgba(255,255,255,0.16)',
        innerColor: (r, g, b) => `rgb(${r},${g},${b})`,
        edgeHighlight: 'rgba(255,255,255,0.22)',
        nodeColor: '#f5f5f5',
        dualColor: 'rgba(255,255,255,0.28)',
      };
    case 'cnc':
      return {
        canvasBg: '#101419',
        plateFill: '#1a2028',
        plateStroke: 'rgba(186,214,232,0.22)',
        innerColor: (_r, _g, _b, l) => {
          // Backlit cool teal-cyan to crisp frosted white CNC cladding
          const rr = Math.round(28 + l * 212);
          const gg = Math.round(92 + l * 156);
          const bb = Math.round(122 + l * 130);
          return `rgb(${rr},${gg},${bb})`;
        },
        edgeHighlight: 'rgba(220,242,255,0.34)',
        nodeColor: '#7dd3fc',
        dualColor: 'rgba(125,211,252,0.32)',
      };
    case 'obsidian':
      return {
        canvasBg: '#090807',
        plateFill: '#141210',
        plateStroke: 'rgba(245,158,11,0.22)',
        innerColor: (_r, _g, _b, l) => {
          const rr = Math.round(88 + l * 167);
          const gg = Math.round(44 + l * 172);
          const bb = Math.round(12 + l * 96);
          return `rgb(${rr},${gg},${bb})`;
        },
        edgeHighlight: 'rgba(253,224,142,0.38)',
        nodeColor: '#fbbf24',
        dualColor: 'rgba(251,191,36,0.3)',
      };
    case 'blueprint':
      return {
        canvasBg: '#f4f1ea',
        plateFill: '#ebe6dc',
        plateStroke: 'rgba(20,34,54,0.24)',
        innerColor: (_r, _g, _b, l) => {
          const v = Math.round(18 + l * 48);
          return `rgb(${v},${v + 16},${v + 42})`;
        },
        edgeHighlight: 'rgba(15,28,48,0.55)',
        nodeColor: '#1d4ed8',
        dualColor: 'rgba(29,78,216,0.32)',
      };
    case 'terracotta':
      return {
        canvasBg: '#e7dfd3',
        plateFill: '#f3ede2',
        plateStroke: 'rgba(92,58,40,0.22)',
        innerColor: (r, g, b, l) => {
          const rr = Math.round(156 + l * 74 + (r - 128) * 0.14);
          const gg = Math.round(78 + l * 82 + (g - 128) * 0.1);
          const bb = Math.round(52 + l * 64 + (b - 128) * 0.1);
          return `rgb(${clamp(rr, 0, 255)},${clamp(gg, 0, 255)},${clamp(bb, 0, 255)})`;
        },
        edgeHighlight: 'rgba(116,66,42,0.42)',
        nodeColor: '#9a3412',
        dualColor: 'rgba(154,52,18,0.3)',
      };
  }
}

/**
 * Renders the Grasshopper-style Parametric Image-to-Voronoi composition onto a 2D Canvas.
 */
export function renderVoronoiLab(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: VoronoiSimState,
  settings: VoronoiSettings,
  pointer: { x: number; y: number; active: boolean }
): { cellCount: number; avgAperture: number } {
  const pal = getPaletteColors(settings.palette);
  ctx.fillStyle = pal.canvasBg;
  ctx.fillRect(0, 0, width, height);

  // Optional soft source-image underlay
  if (settings.showSourceUnderlay) {
    const fw = state.field.width;
    const fh = state.field.height;
    const cellW = width / fw;
    const cellH = height / fh;
    ctx.save();
    ctx.globalAlpha = 0.24;
    for (let y = 0; y < fh; y += 2) {
      for (let x = 0; x < fw; x += 2) {
        const idx = (y * fw + x) * 3;
        ctx.fillStyle = `rgb(${state.field.rgb[idx]},${state.field.rgb[idx + 1]},${state.field.rgb[idx + 2]})`;
        ctx.fillRect(x * cellW, y * cellH, cellW * 2.1, cellH * 2.1);
      }
    }
    ctx.restore();
  }

  const cells = computeVoronoiCells(state.sites, width, height);
  let apertureSum = 0;
  let rendered = 0;

  const baseScale = clamp(1 - settings.gapWidth, 0.5, 0.98);

  for (let i = 0; i < cells.length; i++) {
    const cell = cells[i];
    if (cell.vertices.length < 3) continue;
    rendered++;

    const nx = clamp(cell.cx / width, 0, 1);
    const ny = clamp(cell.cy / height, 0, 1);
    const sample = sampleVoronoiField(state.field, nx, ny);
    const tone = settings.invertLuminance ? 1 - sample.luma : sample.luma;

    // Grasshopper core formula: local image luminance drives the inner cutout scale!
    const minScale = clamp(0.14 + (1 - settings.apertureContrast) * 0.42, 0.1, 0.72);
    const maxScale = clamp(baseScale - 0.04, minScale + 0.08, 0.94);
    const aperture = clamp(minScale + tone * (maxScale - minScale), 0.08, 0.94);
    apertureSum += aperture;

    if (settings.style === 'fillet') {
      // 1) Outer architectural plate cell
      traceFilletedPolygon(ctx, cell.vertices, cell.cx, cell.cy, baseScale, settings.filletRadius * 0.45);
      ctx.fillStyle = pal.plateFill;
      ctx.fill();
      ctx.lineWidth = settings.strokeWidth;
      ctx.strokeStyle = pal.plateStroke;
      ctx.stroke();

      // 2) Luminance-scaled filleted Grasshopper inner cutout!
      traceFilletedPolygon(ctx, cell.vertices, cell.cx, cell.cy, aperture, settings.filletRadius);
      ctx.fillStyle = pal.innerColor(sample.r, sample.g, sample.b, tone);
      ctx.fill();
      ctx.lineWidth = Math.max(0.7, settings.strokeWidth * 0.85);
      ctx.strokeStyle = pal.edgeHighlight;
      ctx.stroke();
    } else if (settings.style === 'concentric') {
      // Outer shell + 3 nested Grasshopper filleted contours
      traceFilletedPolygon(ctx, cell.vertices, cell.cx, cell.cy, baseScale, settings.filletRadius * 0.65);
      ctx.fillStyle = pal.plateFill;
      ctx.fill();
      ctx.lineWidth = settings.strokeWidth;
      ctx.strokeStyle = pal.plateStroke;
      ctx.stroke();

      const rings = 3;
      const strokeCol = pal.innerColor(sample.r, sample.g, sample.b, tone);
      for (let r = 0; r < rings; r++) {
        const ringScale = aperture * (1 - r * 0.28);
        if (ringScale < 0.09) break;
        traceFilletedPolygon(ctx, cell.vertices, cell.cx, cell.cy, ringScale, settings.filletRadius);
        if (r === rings - 1) {
          ctx.fillStyle = strokeCol;
          ctx.globalAlpha = 0.24 + tone * 0.65;
          ctx.fill();
          ctx.globalAlpha = 1;
        }
        ctx.lineWidth = Math.max(0.75, settings.strokeWidth * (1.1 - r * 0.2));
        ctx.strokeStyle = strokeCol;
        ctx.stroke();
      }
    } else if (settings.style === 'stained') {
      // Rich photo-colored mosaic tile with inner glossy bevel
      traceFilletedPolygon(ctx, cell.vertices, cell.cx, cell.cy, baseScale, settings.filletRadius * 0.72);
      ctx.fillStyle = pal.innerColor(sample.r, sample.g, sample.b, tone);
      ctx.fill();
      ctx.lineWidth = settings.strokeWidth * 1.15;
      ctx.strokeStyle = pal.canvasBg;
      ctx.stroke();

      // Subtle inner luminance jewel facet
      traceFilletedPolygon(ctx, cell.vertices, cell.cx, cell.cy, aperture * 0.72, settings.filletRadius);
      ctx.lineWidth = 0.8;
      ctx.strokeStyle = pal.edgeHighlight;
      ctx.stroke();
    } else if (settings.style === 'architectural') {
      // Crisp sharp Voronoi mesh with tonal fill opacity
      traceFilletedPolygon(ctx, cell.vertices, cell.cx, cell.cy, baseScale, 0);
      ctx.fillStyle = pal.innerColor(sample.r, sample.g, sample.b, tone);
      ctx.globalAlpha = 0.14 + tone * 0.78;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.lineWidth = settings.strokeWidth;
      ctx.strokeStyle = pal.edgeHighlight;
      ctx.stroke();
    } else {
      // Dual Lattice: subtle Voronoi cells + Delaunay neighbor graph
      traceFilletedPolygon(ctx, cell.vertices, cell.cx, cell.cy, aperture, settings.filletRadius * 0.55);
      ctx.fillStyle = pal.innerColor(sample.r, sample.g, sample.b, tone);
      ctx.globalAlpha = 0.22 + tone * 0.62;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.lineWidth = Math.max(0.6, settings.strokeWidth * 0.7);
      ctx.strokeStyle = pal.plateStroke;
      ctx.stroke();
    }
  }

  // Dual Delaunay edges pass
  if (settings.style === 'delaunay') {
    ctx.save();
    ctx.strokeStyle = pal.dualColor;
    ctx.lineWidth = Math.max(0.75, settings.strokeWidth * 0.85);
    ctx.beginPath();
    for (let i = 0; i < cells.length; i++) {
      const a = state.sites[i];
      const ax = a.x * width;
      const ay = a.y * height;
      const nbrs = cells[i].neighborIndices;
      for (let k = 0; k < nbrs.length; k++) {
        const j = nbrs[k];
        if (j <= i) continue;
        const b = state.sites[j];
        ctx.moveTo(ax, ay);
        ctx.lineTo(b.x * width, b.y * height);
      }
    }
    ctx.stroke();
    ctx.restore();
  }

  // Optional Voronoi site centroid nodes
  if (settings.showNodes || settings.style === 'delaunay') {
    ctx.fillStyle = pal.nodeColor;
    for (let i = 0; i < state.sites.length; i++) {
      const sx = state.sites[i].x * width;
      const sy = state.sites[i].y * height;
      ctx.beginPath();
      ctx.arc(sx, sy, settings.style === 'delaunay' ? 2.1 : 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Subtle magnetic field cursor ring when active
  if (pointer.active && settings.motion === 'magnetic') {
    ctx.save();
    ctx.strokeStyle = pal.nodeColor;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(pointer.x * width, pointer.y * height, Math.min(width, height) * 0.16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  return {
    cellCount: rendered,
    avgAperture: rendered > 0 ? apertureSum / rendered : 0,
  };
}
