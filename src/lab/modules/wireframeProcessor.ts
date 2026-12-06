import { withBasePath } from '../../utils/assetPath';

export type WireframeMode = 'heightfield' | 'triangulated' | 'contours';
export type WireframeSpecimenId =
  | 'torus-knot'
  | 'alpine-terrain'
  | 'origami-asset'
  | 'chrome-asset'
  | 'custom';

export type WireframeInkId = 'graphite' | 'obsidian' | 'blueprint';

export interface WireframeInkPalette {
  id: WireframeInkId;
  name: string;
  stroke: string;
  accent: string;
  node: string;
}

export const WIREFRAME_INKS: readonly WireframeInkPalette[] = [
  {
    id: 'obsidian',
    name: 'Pure Black Ink',
    stroke: '#111111',
    accent: '#000000',
    node: '#111111',
  },
  {
    id: 'graphite',
    name: 'Architectural Slate',
    stroke: '#1e293b',
    accent: '#0f172a',
    node: '#334155',
  },
  {
    id: 'blueprint',
    name: 'CAD Cobalt',
    stroke: '#1d4ed8',
    accent: '#1e3a8a',
    node: '#2563eb',
  },
] as const;

export const WIREFRAME_SPECIMENS: readonly {
  id: Exclude<WireframeSpecimenId, 'custom'>;
  name: string;
  assetUrl?: string;
}[] = [
  { id: 'torus-knot', name: '3D Torus Ring' },
  { id: 'alpine-terrain', name: 'Crater Relief' },
  {
    id: 'origami-asset',
    name: 'Origami Study',
    assetUrl: withBasePath('src/assets/images/chapter_09_origami_1796466861095.jpg'),
  },
  {
    id: 'chrome-asset',
    name: 'Chrome Sphere',
    assetUrl: withBasePath('src/assets/images/chapter_03_chrome_1796466859690.jpg'),
  },
] as const;

export interface WireframeSettings {
  mode: WireframeMode;
  specimenId: WireframeSpecimenId;
  inkId: WireframeInkId;
  resolution: number; // 24 .. 64 grid columns
  relief: number; // 0 .. 1.8 3D displacement height
  edgeThreshold: number; // 0.05 .. 0.65 Sobel threshold
  lineWidth: number; // 0.5 .. 2.0
  invertRelief: boolean;
  autoRotate: boolean;
}

export interface WireframeField {
  cols: number;
  rows: number;
  lum: Float32Array; // normalized [0..1] 3D elevation height
  edges: Float32Array; // normalized [0..1] structural edge strength
  mask: Uint8Array; // 1 = active subject vertex, 0 = isolated empty white background
  hasWhiteBg: boolean;
  vertexCount: number;
  sourceLabel: string;
}

export interface WireframeViewState {
  yaw: number;
  pitch: number;
  field: WireframeField | null;
  fieldKey: string;
}

export function createDefaultWireframeSettings(): WireframeSettings {
  return {
    mode: 'heightfield',
    specimenId: 'torus-knot',
    inkId: 'obsidian',
    resolution: 46,
    relief: 1.05,
    edgeThreshold: 0.14,
    lineWidth: 0.9,
    invertRelief: false,
    autoRotate: true,
  };
}

export function createWireframeViewState(): WireframeViewState {
  return {
    yaw: -0.42,
    pitch: 0.56,
    field: null,
    fieldKey: '',
  };
}

export function getWireframeInk(id: WireframeInkId): WireframeInkPalette {
  return WIREFRAME_INKS.find((p) => p.id === id) ?? WIREFRAME_INKS[0];
}

/**
 * Downsamples raw RGBA pixel buffer into a normalized [0..1] luminance grid.
 */
export function extractLuminanceGrid(
  rgba: Uint8ClampedArray,
  imgW: number,
  imgH: number,
  cols: number,
  rows: number,
  invertRelief = false,
): Float32Array {
  const lum = new Float32Array(cols * rows);
  for (let r = 0; r < rows; r += 1) {
    const sy = Math.min(imgH - 1, Math.floor(((r + 0.5) / rows) * imgH));
    for (let c = 0; c < cols; c += 1) {
      const sx = Math.min(imgW - 1, Math.floor(((c + 0.5) / cols) * imgW));
      const idx = (sy * imgW + sx) * 4;
      const red = rgba[idx] ?? 0;
      const green = rgba[idx + 1] ?? 0;
      const blue = rgba[idx + 2] ?? 0;
      const val = (0.299 * red + 0.587 * green + 0.114 * blue) / 255;
      lum[r * cols + c] = invertRelief ? 1 - val : val;
    }
  }
  return lum;
}

/**
 * Computes normalized [0..1] Sobel edge magnitude over a scalar grid.
 */
export function computeSobelEdges(lum: Float32Array, cols: number, rows: number): Float32Array {
  const edges = new Float32Array(cols * rows);
  let maxMag = 0.0001;
  for (let r = 1; r < rows - 1; r += 1) {
    for (let c = 1; c < cols - 1; c += 1) {
      const tl = lum[(r - 1) * cols + (c - 1)];
      const tc = lum[(r - 1) * cols + c];
      const tr = lum[(r - 1) * cols + (c + 1)];
      const ml = lum[r * cols + (c - 1)];
      const mr = lum[r * cols + (c + 1)];
      const bl = lum[(r + 1) * cols + (c - 1)];
      const bc = lum[(r + 1) * cols + c];
      const br = lum[(r + 1) * cols + (c + 1)];

      const gx = -tl + tr - 2 * ml + 2 * mr - bl + br;
      const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
      const mag = Math.hypot(gx, gy);
      edges[r * cols + c] = mag;
      if (mag > maxMag) maxMag = mag;
    }
  }
  for (let i = 0; i < edges.length; i += 1) {
    edges[i] = Math.min(1, edges[i] / maxMag);
  }
  return edges;
}

/**
 * Pure RGBA -> WireframeField extractor with automatic white-background detection,
 * chromatic+tonal subject isolation, and multi-channel RGB Sobel edge detection.
 * Works cleanly on white-background photos, logos, product renders, pastel art, and dark scenes alike.
 */
export function extractWireframeFieldFromRgba(
  rgba: Uint8ClampedArray,
  imgW: number,
  imgH: number,
  cols: number,
  rows: number,
  invertRelief = false,
  sourceLabel = 'UPLOADED IMAGE',
): WireframeField {
  const count = cols * rows;
  const gridR = new Float32Array(count);
  const gridG = new Float32Array(count);
  const gridB = new Float32Array(count);
  const rawLum = new Float32Array(count);

  // Box-averaged cell sampling (prevents aliasing on thin dark lines over white backgrounds!)
  const cellW = imgW / cols;
  const cellH = imgH / rows;
  for (let r = 0; r < rows; r += 1) {
    const y0 = Math.max(0, Math.floor(r * cellH));
    const y1 = Math.min(imgH - 1, Math.max(y0, Math.floor((r + 1) * cellH) - 1));
    for (let c = 0; c < cols; c += 1) {
      const x0 = Math.max(0, Math.floor(c * cellW));
      const x1 = Math.min(imgW - 1, Math.max(x0, Math.floor((c + 1) * cellW) - 1));
      let sr = 0;
      let sg = 0;
      let sb = 0;
      let minPixLum = 1;
      let samples = 0;
      const stepY = Math.max(1, Math.floor((y1 - y0 + 1) / 3));
      const stepX = Math.max(1, Math.floor((x1 - x0 + 1) / 3));
      for (let py = y0; py <= y1; py += stepY) {
        for (let px = x0; px <= x1; px += stepX) {
          const p = (py * imgW + px) * 4;
          const rr = rgba[p] ?? 255;
          const gg = rgba[p + 1] ?? 255;
          const bb = rgba[p + 2] ?? 255;
          const aa = (rgba[p + 3] ?? 255) / 255;
          // Composite transparent pixels over pure white
          const cr = rr * aa + 255 * (1 - aa);
          const cg = gg * aa + 255 * (1 - aa);
          const cb = bb * aa + 255 * (1 - aa);
          sr += cr;
          sg += cg;
          sb += cb;
          const pl = (0.299 * cr + 0.587 * cg + 0.114 * cb) / 255;
          if (pl < minPixLum) minPixLum = pl;
          samples += 1;
        }
      }
      const inv = 1 / Math.max(1, samples);
      const ar = sr * inv;
      const ag = sg * inv;
      const ab = sb * inv;
      const idx = r * cols + c;
      gridR[idx] = ar / 255;
      gridG[idx] = ag / 255;
      gridB[idx] = ab / 255;
      // Blend average luminance with darkest pixel so fine linework on white stays crisp
      const avgLum = (0.299 * ar + 0.587 * ag + 0.114 * ab) / 255;
      rawLum[idx] = avgLum * 0.78 + minPixLum * 0.22;
    }
  }

  // Detect white/light studio background by sampling the image perimeter border
  let borderR = 0;
  let borderG = 0;
  let borderB = 0;
  let borderLumSum = 0;
  let borderCount = 0;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (r === 0 || r === rows - 1 || c === 0 || c === cols - 1) {
        const idx = r * cols + c;
        borderR += gridR[idx];
        borderG += gridG[idx];
        borderB += gridB[idx];
        borderLumSum += rawLum[idx];
        borderCount += 1;
      }
    }
  }
  const bgR = borderR / Math.max(1, borderCount);
  const bgG = borderG / Math.max(1, borderCount);
  const bgB = borderB / Math.max(1, borderCount);
  const bgLum = borderLumSum / Math.max(1, borderCount);
  const hasWhiteBg = bgLum >= 0.80;

  // Multi-channel RGB Sobel edges capture colored features on white backgrounds accurately
  const edgesR = computeSobelEdges(gridR, cols, rows);
  const edgesG = computeSobelEdges(gridG, cols, rows);
  const edgesB = computeSobelEdges(gridB, cols, rows);
  const edgesL = computeSobelEdges(rawLum, cols, rows);
  const edges = new Float32Array(count);
  for (let i = 0; i < count; i += 1) {
    edges[i] = Math.max(edgesL[i], edgesR[i], edgesG[i], edgesB[i]);
  }

  const heightRaw = new Float32Array(count);
  const mask = new Uint8Array(count);

  if (hasWhiteBg) {
    // White-background subject isolation: lift any non-white / chromatic subject cleanly above flat 0 background!
    let maxSubj = 0.001;
    const subj = new Float32Array(count);
    for (let i = 0; i < count; i += 1) {
      const dr = gridR[i] - bgR;
      const dg = gridG[i] - bgG;
      const db = gridB[i] - bgB;
      const colorDist = Math.hypot(dr, dg, db) / 1.732;
      const cMax = Math.max(gridR[i], gridG[i], gridB[i]);
      const cMin = Math.min(gridR[i], gridG[i], gridB[i]);
      const saturation = cMax - cMin;
      const darkness = Math.max(0, bgLum - rawLum[i]);

      // Combines tonal darkness, background color separation, and saturation (handles bright/pastel subjects on white!)
      const fg = Math.min(1, darkness * 0.95 + colorDist * 0.9 + saturation * 0.55);
      subj[i] = fg;
      if (fg > maxSubj) maxSubj = fg;
    }

    const normScale = maxSubj > 0.06 ? 1 / maxSubj : 1;
    const rawMask = new Uint8Array(count);
    let activeSubjectCount = 0;
    for (let i = 0; i < count; i += 1) {
      const normalizedFg = Math.min(1, subj[i] * normScale);
      const isSubject = subj[i] > 0.045 || edges[i] > 0.22;
      if (isSubject) {
        rawMask[i] = 1;
        activeSubjectCount += 1;
        const hVal = 0.12 + normalizedFg * 0.88;
        heightRaw[i] = invertRelief ? 1.08 - hVal : hVal;
      } else {
        rawMask[i] = 0;
        heightRaw[i] = 0;
      }
    }

    // Safety fallback: if image was almost solid white, keep entire grid visible
    if (activeSubjectCount < count * 0.008) {
      mask.fill(1);
    } else {
      // Dilate subject mask by 1 ring so outer silhouette skirts connect cleanly down to the white studio plane
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const idx = r * cols + c;
          if (rawMask[idx]) {
            mask[idx] = 1;
            continue;
          }
          let nearSubject = false;
          for (let dr = -1; dr <= 1 && !nearSubject; dr += 1) {
            const nr = r + dr;
            if (nr < 0 || nr >= rows) continue;
            for (let dc = -1; dc <= 1; dc += 1) {
              const nc = c + dc;
              if (nc < 0 || nc >= cols) continue;
              if (rawMask[nr * cols + nc]) {
                nearSubject = true;
                break;
              }
            }
          }
          mask[idx] = nearSubject ? 1 : 0;
        }
      }
    }
  } else {
    mask.fill(1);
    for (let i = 0; i < count; i += 1) {
      heightRaw[i] = invertRelief ? 1 - rawLum[i] : rawLum[i];
    }
  }

  // Smooth 3x3 sculptural pass ONLY across active vertices (preserves sharp subject silhouettes!)
  const smooth = new Float32Array(count);
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const idx = r * cols + c;
      if (!mask[idx]) {
        smooth[idx] = 0;
        continue;
      }
      let sum = 0;
      let weightSum = 0;
      for (let dr = -1; dr <= 1; dr += 1) {
        const nr = r + dr;
        if (nr < 0 || nr >= rows) continue;
        for (let dc = -1; dc <= 1; dc += 1) {
          const nc = c + dc;
          if (nc < 0 || nc >= cols) continue;
          const nIdx = nr * cols + nc;
          const weight = dr === 0 && dc === 0 ? 5 : 1;
          sum += heightRaw[nIdx] * weight;
          weightSum += weight;
        }
      }
      smooth[idx] = sum / Math.max(1, weightSum);
    }
  }

  let activeVerts = 0;
  for (let i = 0; i < count; i += 1) {
    if (mask[i]) activeVerts += 1;
  }

  return {
    cols,
    rows,
    lum: smooth,
    edges,
    mask,
    hasWhiteBg,
    vertexCount: activeVerts,
    sourceLabel,
  };
}

/**
 * Perspective projects a 3D point rotated by (yaw, pitch) onto 2D viewport coordinates.
 */
export function project3DPoint(
  x: number,
  y: number,
  z: number,
  yaw: number,
  pitch: number,
  width: number,
  height: number,
  scale: number,
): { sx: number; sy: number; depth: number } {
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);

  const rx = x * cosY - y * sinY;
  const ry = x * sinY + y * cosY;

  const ty = ry * cosP - z * sinP;
  const tz = ry * sinP + z * cosP;

  const cameraDist = 3.2;
  const persp = cameraDist / Math.max(0.8, cameraDist - tz * 0.48);
  return {
    sx: width * 0.5 + rx * scale * persp,
    sy: height * 0.52 + ty * scale * persp,
    depth: tz,
  };
}

/**
 * Builds procedural specimen height/luminance fields when no external image is uploaded.
 */
export function buildProceduralWireframeField(
  specimenId: 'torus-knot' | 'alpine-terrain',
  cols: number,
  rows: number,
  invertRelief: boolean,
): WireframeField {
  const lum = new Float32Array(cols * rows);
  const mask = new Uint8Array(cols * rows);
  mask.fill(1);
  for (let r = 0; r < rows; r += 1) {
    const ny = (r / (rows - 1)) * 2 - 1;
    for (let c = 0; c < cols; c += 1) {
      const nx = (c / (cols - 1)) * 2 - 1;
      let val = 0;
      if (specimenId === 'torus-knot') {
        const dist = Math.hypot(nx, ny);
        const angle = Math.atan2(ny, nx);
        const majorR = 0.56 + Math.sin(angle * 3) * 0.08;
        const tubeDist = Math.abs(dist - majorR);
        const tube = Math.max(0, 1 - tubeDist / 0.25);
        const dome = Math.sqrt(Math.max(0, tube * (2 - tube)));
        const innerCore = Math.max(0, 1 - dist / 0.22) * 0.45;
        const ridge = (Math.cos(angle * 6) * 0.5 + 0.5) * 0.14 * dome;
        val = Math.min(1, dome * 0.92 + innerCore + ridge);
      } else {
        const d1 = Math.hypot(nx - 0.18, ny + 0.12);
        const d2 = Math.hypot(nx + 0.34, ny - 0.24);
        const peak = Math.exp(-d1 * d1 * 4.2) * 0.95;
        const craterRim = Math.exp(-Math.pow(d2 - 0.32, 2) * 28) * 0.62;
        const folds = (Math.sin(nx * 5.2 + ny * 3.1) * Math.cos(ny * 4.6) * 0.5 + 0.5) * 0.26;
        val = Math.min(1, peak + craterRim + folds);
      }
      lum[r * cols + c] = invertRelief ? 1 - val : val;
    }
  }
  const edges = computeSobelEdges(lum, cols, rows);
  return {
    cols,
    rows,
    lum,
    edges,
    mask,
    hasWhiteBg: false,
    vertexCount: cols * rows,
    sourceLabel: specimenId === 'torus-knot' ? '3D TORUS RING' : 'CRATER RELIEF',
  };
}

/**
 * Extracts a wireframe field from ANY HTMLImageElement (contain-fitted over pure white so
 * white-background photos, logos, product renders, and transparent PNGs convert cleanly without clipping!).
 */
export function buildWireframeFieldFromImage(
  image: HTMLImageElement,
  cols: number,
  rows: number,
  invertRelief: boolean,
  sourceLabel: string,
): WireframeField {
  const sampleW = Math.max(cols * 3, 180);
  const sampleH = Math.max(rows * 3, 126);
  const offscreen = document.createElement('canvas');
  offscreen.width = sampleW;
  offscreen.height = sampleH;
  const octx = offscreen.getContext('2d');
  if (!octx) {
    return buildProceduralWireframeField('torus-knot', cols, rows, invertRelief);
  }

  // Pure white studio canvas + contain-fit so entire subject is preserved (never cropped!)
  octx.fillStyle = '#ffffff';
  octx.fillRect(0, 0, sampleW, sampleH);

  const natW = Math.max(1, image.naturalWidth);
  const natH = Math.max(1, image.naturalHeight);
  const margin = 0.92;
  const fitScale = Math.min((sampleW * margin) / natW, (sampleH * margin) / natH);
  const drawW = natW * fitScale;
  const drawH = natH * fitScale;
  const dx = (sampleW - drawW) * 0.5;
  const dy = (sampleH - drawH) * 0.5;
  octx.drawImage(image, dx, dy, drawW, drawH);

  const imgData = octx.getImageData(0, 0, sampleW, sampleH);
  return extractWireframeFieldFromRgba(
    imgData.data,
    sampleW,
    sampleH,
    cols,
    rows,
    invertRelief,
    sourceLabel,
  );
}

/**
 * Renders the wireframe mesh strictly onto a PURE WHITE (#ffffff) studio background.
 */
export function renderWireframeLab(
  ctx: CanvasRenderingContext2D,
  view: WireframeViewState,
  width: number,
  height: number,
  dt: number,
  settings: WireframeSettings,
): void {
  // Pure white background as explicitly requested
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  const field = view.field;
  if (!field) return;

  if (settings.autoRotate) {
    view.yaw += dt * 0.24;
  }

  const ink = getWireframeInk(settings.inkId);
  const { cols, rows, lum, edges, mask, hasWhiteBg } = field;

  if (settings.mode === 'heightfield' || settings.mode === 'contours') {
    const scale = Math.min(width, height) * 0.43;
    const aspect = cols / Math.max(1, rows);
    const sxArr = new Float32Array(cols * rows);
    const syArr = new Float32Array(cols * rows);

    for (let r = 0; r < rows; r += 1) {
      const ny = (r / (rows - 1)) * 2 - 1;
      for (let c = 0; c < cols; c += 1) {
        const nx = ((c / (cols - 1)) * 2 - 1) * Math.min(1.28, aspect * 0.88);
        const idx = r * cols + c;
        const z = hasWhiteBg
          ? lum[idx] * 0.78 * settings.relief
          : (lum[idx] - 0.35) * 0.72 * settings.relief;
        const proj = project3DPoint(nx, ny, z, view.yaw, view.pitch, width, height, scale);
        sxArr[idx] = proj.sx;
        syArr[idx] = proj.sy;
      }
    }

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Draw horizontal wireframe latitude curves (breaking cleanly over masked white background!)
    for (let r = 0; r < rows; r += 1) {
      ctx.beginPath();
      let segEdgeMax = 0;
      let inRun = false;
      let hasSegments = false;
      for (let c = 0; c < cols; c += 1) {
        const idx = r * cols + c;
        if (hasWhiteBg && !mask[idx]) {
          inRun = false;
          continue;
        }
        if (edges[idx] > segEdgeMax) segEdgeMax = edges[idx];
        if (!inRun) {
          ctx.moveTo(sxArr[idx], syArr[idx]);
          inRun = true;
        } else {
          ctx.lineTo(sxArr[idx], syArr[idx]);
          hasSegments = true;
        }
      }
      if (!hasSegments) continue;
      const alpha = settings.mode === 'contours' ? 0.82 : 0.28 + segEdgeMax * 0.62;
      ctx.strokeStyle = ink.stroke;
      ctx.globalAlpha = Math.min(0.95, alpha);
      ctx.lineWidth = settings.lineWidth * (settings.mode === 'contours' ? 1.15 : 0.9);
      ctx.stroke();
    }

    // Draw vertical wireframe longitude ribs (breaking cleanly over masked white background!)
    const colStep = settings.mode === 'contours' ? Math.max(3, Math.floor(cols / 10)) : 1;
    for (let c = 0; c < cols; c += colStep) {
      ctx.beginPath();
      let segEdgeMax = 0;
      let inRun = false;
      let hasSegments = false;
      for (let r = 0; r < rows; r += 1) {
        const idx = r * cols + c;
        if (hasWhiteBg && !mask[idx]) {
          inRun = false;
          continue;
        }
        if (edges[idx] > segEdgeMax) segEdgeMax = edges[idx];
        if (!inRun) {
          ctx.moveTo(sxArr[idx], syArr[idx]);
          inRun = true;
        } else {
          ctx.lineTo(sxArr[idx], syArr[idx]);
          hasSegments = true;
        }
      }
      if (!hasSegments) continue;
      ctx.strokeStyle = ink.stroke;
      ctx.globalAlpha = settings.mode === 'contours' ? 0.3 : Math.min(0.92, 0.25 + segEdgeMax * 0.6);
      ctx.lineWidth = settings.lineWidth * 0.85;
      ctx.stroke();
    }

    // Highlight strong Sobel structural feature creases in crisp dark stroke
    ctx.beginPath();
    for (let r = 0; r < rows - 1; r += 1) {
      for (let c = 0; c < cols - 1; c += 1) {
        const idx = r * cols + c;
        if (hasWhiteBg && !mask[idx]) continue;
        if (edges[idx] >= settings.edgeThreshold) {
          const right = idx + 1;
          const down = idx + cols;
          if (!hasWhiteBg || mask[right]) {
            ctx.moveTo(sxArr[idx], syArr[idx]);
            ctx.lineTo(sxArr[right], syArr[right]);
          }
          if (!hasWhiteBg || mask[down]) {
            ctx.moveTo(sxArr[idx], syArr[idx]);
            ctx.lineTo(sxArr[down], syArr[down]);
          }
        }
      }
    }
    ctx.strokeStyle = ink.accent;
    ctx.globalAlpha = 0.92;
    ctx.lineWidth = settings.lineWidth * 1.18;
    ctx.stroke();
    ctx.globalAlpha = 1;
    return;
  }

  // Triangulated 2.5D architectural edge-mesh on pure white background
  const padX = width * 0.08;
  const padY = height * 0.08;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;
  const cellW = innerW / (cols - 1);
  const cellH = innerH / (rows - 1);

  const px = new Float32Array(cols * rows);
  const py = new Float32Array(cols * rows);
  const tiltX = Math.sin(view.yaw) * 14 * settings.relief;
  const tiltY = (view.pitch - 0.56) * 14 * settings.relief;

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const idx = r * cols + c;
      const e = edges[idx];
      const jitterX = Math.sin(r * 12.9898 + c * 78.233) * cellW * 0.14 * (1 - e);
      const jitterY = Math.cos(r * 39.346 + c * 11.135) * cellH * 0.14 * (1 - e);
      const zShift = (hasWhiteBg ? lum[idx] : lum[idx] - 0.5) * settings.relief;
      px[idx] = padX + c * cellW + jitterX + zShift * tiltX;
      py[idx] = padY + r * cellH + jitterY + zShift * tiltY;
    }
  }

  // Pass 1: Subject wireframe lattice (skips isolated empty white background quads cleanly!)
  ctx.beginPath();
  for (let r = 0; r < rows - 1; r += 1) {
    for (let c = 0; c < cols - 1; c += 1) {
      const i00 = r * cols + c;
      const i10 = i00 + 1;
      const i01 = i00 + cols;
      const i11 = i01 + 1;

      if (hasWhiteBg && (!mask[i00] || !mask[i10] || !mask[i01] || !mask[i11])) continue;
      const avgLum = (lum[i00] + lum[i10] + lum[i01] + lum[i11]) * 0.25;
      const maxEdge = Math.max(edges[i00], edges[i10], edges[i01], edges[i11]);
      if (!hasWhiteBg && maxEdge < settings.edgeThreshold * 0.45 && avgLum < 0.08) continue;

      ctx.moveTo(px[i00], py[i00]);
      ctx.lineTo(px[i10], py[i10]);
      ctx.lineTo(px[i11], py[i11]);
      ctx.lineTo(px[i01], py[i01]);
      ctx.closePath();

      if (Math.abs(lum[i00] - lum[i11]) < Math.abs(lum[i10] - lum[i01])) {
        ctx.moveTo(px[i00], py[i00]);
        ctx.lineTo(px[i11], py[i11]);
      } else {
        ctx.moveTo(px[i10], py[i10]);
        ctx.lineTo(px[i01], py[i01]);
      }
    }
  }
  ctx.strokeStyle = ink.stroke;
  ctx.globalAlpha = 0.34;
  ctx.lineWidth = Math.max(0.45, settings.lineWidth * 0.68);
  ctx.stroke();

  // Pass 2: Bold structural feature triangles where Sobel edge > threshold
  ctx.beginPath();
  for (let r = 0; r < rows - 1; r += 1) {
    for (let c = 0; c < cols - 1; c += 1) {
      const i00 = r * cols + c;
      const i10 = i00 + 1;
      const i01 = i00 + cols;
      const i11 = i01 + 1;
      if (hasWhiteBg && (!mask[i00] || !mask[i10] || !mask[i01] || !mask[i11])) continue;
      const maxEdge = Math.max(edges[i00], edges[i10], edges[i01], edges[i11]);
      if (maxEdge >= settings.edgeThreshold) {
        ctx.moveTo(px[i00], py[i00]);
        ctx.lineTo(px[i10], py[i10]);
        ctx.lineTo(px[i11], py[i11]);
        ctx.lineTo(px[i01], py[i01]);
        ctx.closePath();
        ctx.moveTo(px[i00], py[i00]);
        ctx.lineTo(px[i11], py[i11]);
      }
    }
  }
  ctx.strokeStyle = ink.accent;
  ctx.globalAlpha = 0.9;
  ctx.lineWidth = settings.lineWidth * 1.12;
  ctx.stroke();

  // Pass 3: Subtle CAD vertex dots on peak feature intersections
  ctx.fillStyle = ink.node;
  ctx.globalAlpha = 0.72;
  for (let r = 1; r < rows - 1; r += 2) {
    for (let c = 1; c < cols - 1; c += 2) {
      const idx = r * cols + c;
      if (hasWhiteBg && !mask[idx]) continue;
      if (edges[idx] >= Math.min(0.85, settings.edgeThreshold + 0.16)) {
        ctx.fillRect(px[idx] - 1.1, py[idx] - 1.1, 2.2, 2.2);
      }
    }
  }
  ctx.globalAlpha = 1;
}
