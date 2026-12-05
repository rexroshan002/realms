import {
  CHEMICAL_CATALOG,
  CHEMICAL_COUNT,
  getCellIdForChemical,
  getChemicalByCellId,
  getChemicalById,
  hasChemTag,
  ID_ACETYLENE,
  ID_ASH,
  ID_BASALT,
  ID_BIO_MOSS,
  ID_BOROSILICATE,
  ID_BRINE,
  ID_CHARCOAL,
  ID_CHLORINE,
  ID_CO2,
  ID_COPPER_SULFATE,
  ID_CRIMSON_INK,
  ID_EMPTY,
  ID_FIRE,
  ID_GOLD,
  ID_GUNPOWDER,
  ID_HYDROCHLORIC,
  ID_HYDROGEN,
  ID_ICE,
  ID_IRON,
  ID_LAVA,
  ID_LN2,
  ID_MOLTEN_GLASS,
  ID_MOLTEN_GOLD,
  ID_MOLTEN_IRON,
  ID_NAOH,
  ID_NITROGEN_GAS,
  ID_NO2,
  ID_OBSIDIAN,
  ID_OXYGEN,
  ID_PINK_INK,
  ID_QUARTZ_SAND,
  ID_SALT,
  ID_SODIUM,
  ID_STEAM,
  ID_UNIVERSAL_IND,
  ID_WATER,
  type ChemicalDef,
} from './chemicalCatalog';

export {
  CHEMICAL_CATALOG,
  CHEMICAL_COUNT,
  getChemicalById,
  getChemicalByCellId,
  getCellIdForChemical,
  ID_EMPTY,
  ID_WATER,
  ID_STEAM,
  ID_ICE,
  ID_FIRE,
  ID_LAVA,
  ID_QUARTZ_SAND,
  ID_BASALT,
  ID_OBSIDIAN,
  ID_MOLTEN_GLASS,
  ID_BOROSILICATE,
  ID_PINK_INK,
  ID_CRIMSON_INK,
  ID_GUNPOWDER,
  ID_SODIUM,
  ID_HYDROCHLORIC,
  ID_NAOH,
  ID_UNIVERSAL_IND,
  ID_LN2,
  ID_COPPER_SULFATE,
  ID_HYDROGEN,
};

export type ChemicalId = string;
export type InkToolMode = 'pour' | 'pipette' | 'heat' | 'cool' | 'stir' | 'vacuum';
export type OpticalBackdrop = 'backlit' | 'lighttable' | 'obsidian' | 'thermal';
export type InkPresetId =
  | 'ink-in-water'
  | 'alkali-blast'
  | 'thermite-melt'
  | 'ph-rainbow'
  | 'chemical-garden'
  | 'cryo-magma';

export interface InkSettings {
  chemicalId: ChemicalId;
  toolMode: InkToolMode;
  backdrop: OpticalBackdrop;
  gravity: number; // -1.0 .. 2.2G (0 = microgravity!)
  ambientTemp: number; // -180 .. 400 °C
  diffusion: number; // 0.1 .. 1.6 (pigment/solution spreading & Marangoni mixing)
  wind: number; // -1.0 .. 1.0 lateral convection
  brushSize: number; // 1 .. 20 cells radius
  timeScale: number; // 0.25 .. 2.0
  autoPour: boolean;
}

export interface InkCellProbe {
  empty: boolean;
  cellId: number;
  name: string;
  formula: string;
  temp: number;
  pH: number;
  density: number;
  phase: string;
}

export interface ReactionVisualFx {
  kind: 'ring' | 'bubble' | 'spark' | 'mist';
  /** Normalized 0..1 coordinates inside the chamber */
  nx: number;
  ny: number;
  vx: number;
  vy: number;
  radius: number;
  maxRadius: number;
  age: number;
  maxAge: number;
  color: string;
}

export interface ReactionLogItem {
  id: string;
  title: string;
  equation: string;
  accent: string;
  count: number;
}

export interface InkSimState {
  cols: number;
  rows: number;
  cells: Uint16Array;
  temp: Float32Array;
  tintR: Uint8Array;
  tintG: Uint8Array;
  tintB: Uint8Array;
  grain: Uint8Array;
  life: Uint8Array;
  vx: Float32Array;
  vy: Float32Array;
  updated: Uint8Array;
  tick: number;
  particleCount: number;
  reactionCount: number;
  avgTemp: number;
  autoTimer: number;
  reactionFx: ReactionVisualFx[];
  reactionLog: ReactionLogItem[];
  offscreen: HTMLCanvasElement | null;
  imageData: ImageData | null;
  glowCanvas: HTMLCanvasElement | null;
  glowData: ImageData | null;
  smoothOcc: Float32Array;
  smoothR: Float32Array;
  smoothG: Float32Array;
  smoothB: Float32Array;
}

export const INK_PRESETS: readonly { id: InkPresetId; label: string; desc: string }[] = [
  { id: 'ink-in-water', label: 'Ink Plumes', desc: 'Rose, Prussian Blue & Saffron ink diffusing in clear water' },
  { id: 'ph-rainbow', label: 'pH Spectrum', desc: 'Universal Indicator shifting between HCl acid and NaOH lye' },
  { id: 'alkali-blast', label: 'Alkali Water', desc: 'Sodium & Potassium skittering and igniting on water' },
  { id: 'thermite-melt', label: 'Thermite Crucible', desc: '2500°C thermite melting iron and fusing quartz into glass' },
  { id: 'chemical-garden', label: 'Crystal Garden', desc: 'Sodium Silicate growing osmotic copper & cobalt spires' },
  { id: 'cryo-magma', label: 'Cryo vs Magma', desc: 'Liquid Nitrogen (-196°C) meeting molten basaltic magma' },
] as const;

export function createDefaultInkSettings(): InkSettings {
  return {
    chemicalId: 'quinacridone-rose',
    toolMode: 'pour',
    backdrop: 'backlit',
    gravity: 1.0,
    ambientTemp: 22,
    diffusion: 0.9,
    wind: 0.0,
    brushSize: 8,
    timeScale: 1.0,
    autoPour: false, // Touch-only by default — chamber starts completely empty
  };
}

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

function isLiquidLike(def: ChemicalDef | null): boolean {
  return def !== null && (def.phase === 'liquid' || def.phase === 'viscous');
}

function isGasLike(def: ChemicalDef | null): boolean {
  return def !== null && (def.phase === 'gas' || def.phase === 'plasma');
}

function isPowder(def: ChemicalDef | null): boolean {
  return def !== null && def.phase === 'powder';
}

function isSolidWall(def: ChemicalDef | null): boolean {
  return def !== null && def.phase === 'solid';
}

export function setCell(
  state: InkSimState,
  x: number,
  y: number,
  cellId: number,
  overrideTemp?: number,
  overrideLife?: number,
): void {
  if (x < 0 || x >= state.cols || y < 0 || y >= state.rows) return;
  const idx = y * state.cols + x;
  state.cells[idx] = cellId;
  state.vx[idx] = 0;
  state.vy[idx] = 0;

  if (cellId === ID_EMPTY) {
    state.tintR[idx] = 0;
    state.tintG[idx] = 0;
    state.tintB[idx] = 0;
    state.life[idx] = 0;
    state.grain[idx] = 0;
    state.temp[idx] = 22;
    return;
  }

  const def = getChemicalByCellId(cellId);
  if (!def) return;

  const gSeed = Math.floor(Math.random() * 255);
  state.grain[idx] = gSeed;
  const jitter = ((gSeed / 255) - 0.5) * (def.optics === 'crystalline' || def.optics === 'matte' ? 22 : 10);

  state.tintR[idx] = clampByte(def.rgb[0] + jitter);
  state.tintG[idx] = clampByte(def.rgb[1] + jitter);
  state.tintB[idx] = clampByte(def.rgb[2] + jitter);
  state.temp[idx] = overrideTemp !== undefined ? overrideTemp : def.defaultTemp;

  if (overrideLife !== undefined) {
    state.life[idx] = overrideLife;
  } else if (def.phase === 'plasma') {
    state.life[idx] = 26 + Math.floor(Math.random() * 34);
  } else if (def.phase === 'gas') {
    state.life[idx] = 95 + Math.floor(Math.random() * 120);
  } else {
    state.life[idx] = 255;
  }
}

export function createInkSimState(
  cols = 400,
  rows = 240,
  seedScene = false,
): InkSimState {
  const size = cols * rows;
  const temp = new Float32Array(size);
  temp.fill(22);

  const state: InkSimState = {
    cols,
    rows,
    cells: new Uint16Array(size),
    temp,
    tintR: new Uint8Array(size),
    tintG: new Uint8Array(size),
    tintB: new Uint8Array(size),
    grain: new Uint8Array(size),
    life: new Uint8Array(size),
    vx: new Float32Array(size),
    vy: new Float32Array(size),
    updated: new Uint8Array(size),
    tick: 0,
    particleCount: 0,
    reactionCount: 0,
    avgTemp: 22,
    autoTimer: 0.2,
    reactionFx: [],
    reactionLog: [],
    offscreen: null,
    imageData: null,
    glowCanvas: null,
    glowData: null,
    smoothOcc: new Float32Array(size),
    smoothR: new Float32Array(size),
    smoothG: new Float32Array(size),
    smoothB: new Float32Array(size),
  };

  if (seedScene) {
    triggerInkPreset(state, 'ink-in-water');
  }

  return state;
}

export function paintChemicalCircle(
  state: InkSimState,
  cx: number,
  cy: number,
  radius: number,
  chemicalId: ChemicalId,
): void {
  const isErase = chemicalId === 'eraser' || chemicalId === 'vacuum';
  const cellId = isErase ? ID_EMPTY : getCellIdForChemical(chemicalId);
  const def = isErase ? null : getChemicalByCellId(cellId);
  const r2 = radius * radius;
  const minX = Math.max(0, Math.floor(cx - radius));
  const maxX = Math.min(state.cols - 1, Math.ceil(cx + radius));
  const minY = Math.max(0, Math.floor(cy - radius));
  const maxY = Math.min(state.rows - 1, Math.ceil(cy + radius));

  // Cohesive 100% solid-filled droplets for liquids, viscous fluids, gases & solids; light scatter only for dry powders
  const isDryPowder = def !== null && def.phase === 'powder' && radius > 2;

  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy > r2) continue;
      if (isDryPowder && Math.random() > 0.72) continue;
      const idx = y * state.cols + x;
      if (isErase || state.cells[idx] === ID_EMPTY || (def && def.phase === 'solid')) {
        setCell(state, x, y, cellId);
      }
    }
  }
}

export function paintChemicalLine(
  state: InkSimState,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  radius: number,
  chemicalId: ChemicalId,
): void {
  const dist = Math.hypot(x1 - x0, y1 - y0);
  const steps = Math.max(1, Math.ceil(dist / Math.max(1.2, radius * 0.42)));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    paintChemicalCircle(state, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, radius, chemicalId);
  }
}

/**
 * Applies physical apparatus tools (Pour, Pipette, Heat Torch, Cryo Probe, Vortex Stirrer, Vacuum).
 */
export function applyInkTool(
  state: InkSimState,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  settings: InkSettings,
): void {
  const { toolMode, brushSize, chemicalId } = settings;
  if (toolMode === 'pour') {
    paintChemicalLine(state, x0, y0, x1, y1, brushSize, chemicalId);
    return;
  }
  if (toolMode === 'pipette') {
    paintChemicalLine(state, x0, y0, x1, y1, Math.max(1.4, Math.min(3, brushSize * 0.35)), chemicalId);
    return;
  }
  if (toolMode === 'vacuum') {
    paintChemicalLine(state, x0, y0, x1, y1, Math.max(3, brushSize * 1.2), 'vacuum');
    return;
  }

  const rad = Math.max(5, Math.round(brushSize * 1.55));
  const r2 = rad * rad;
  const minX = Math.max(0, Math.floor(x1 - rad));
  const maxX = Math.min(state.cols - 1, Math.ceil(x1 + rad));
  const minY = Math.max(0, Math.floor(y1 - rad));
  const maxY = Math.min(state.rows - 1, Math.ceil(y1 + rad));

  const dvx = Math.max(-4, Math.min(4, (x1 - x0) * 0.45));
  const dvy = Math.max(-4, Math.min(4, (y1 - y0) * 0.45));

  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const dx = x - x1;
      const dy = y - y1;
      const d2 = dx * dx + dy * dy;
      if (d2 > r2) continue;
      const falloff = 1 - Math.sqrt(d2) / rad;
      const idx = y * state.cols + x;

      if (toolMode === 'heat') {
        state.temp[idx] = Math.min(3200, state.temp[idx] + 220 * falloff);
        const def = getChemicalByCellId(state.cells[idx]);
        if (def && def.flammability > 0.35 && state.temp[idx] > 260 && Math.random() < 0.14) {
          setCell(state, x, y, ID_FIRE, 1150);
          state.reactionCount += 1;
        }
      } else if (toolMode === 'cool') {
        state.temp[idx] = Math.max(-265, state.temp[idx] - 110 * falloff);
      } else if (toolMode === 'stir') {
        const cid = state.cells[idx];
        const def = getChemicalByCellId(cid);
        if (def && def.phase !== 'solid') {
          // Swirl tangential + drag velocity for realistic ink marbling!
          const tangX = -dy * 0.14;
          const tangY = dx * 0.14;
          state.vx[idx] = Math.max(-5, Math.min(5, state.vx[idx] + (dvx + tangX) * falloff));
          state.vy[idx] = Math.max(-5, Math.min(5, state.vy[idx] + (dvy + tangY) * falloff));
          // Bioluminescent algae flashes brighter when agitated!
          if (def.id === 'biolum-algae') {
            state.tintR[idx] = Math.min(255, state.tintR[idx] + 28);
            state.tintG[idx] = Math.min(255, state.tintG[idx] + 44);
            state.tintB[idx] = 255;
          }
        }
      }
    }
  }
}

function getBowlTopY(cols: number, rows: number, x: number, yRatio: number): number {
  const norm = Math.min(1, Math.abs(x - cols * 0.5) / (cols * 0.36));
  return Math.floor(rows * yRatio - Math.pow(norm, 2.6) * (rows * 0.22));
}

function buildCrucible(state: InkSimState, wallChemId: string, yRatio = 0.89, topRimRatio = 0.3): void {
  const { cols, rows } = state;
  const wallId = getCellIdForChemical(wallChemId);
  const minX = Math.floor(cols * 0.14);
  const maxX = Math.floor(cols * 0.86);
  const topRimY = Math.floor(rows * topRimRatio);

  // Curved glass/tungsten optical beaker base
  for (let x = minX; x <= maxX; x += 1) {
    const bowlY = getBowlTopY(cols, rows, x, yRatio);
    for (let t = 0; t < 5; t += 1) {
      setCell(state, x, bowlY + t, wallId);
    }
  }

  // Tall vertical laboratory beaker side walls (contain splashes & prevent overflow)
  const leftRimJoinY = getBowlTopY(cols, rows, minX, yRatio) + 4;
  const rightRimJoinY = getBowlTopY(cols, rows, maxX, yRatio) + 4;
  for (let y = topRimY; y <= leftRimJoinY; y += 1) {
    for (let t = 0; t < 5; t += 1) {
      setCell(state, minX + t, y, wallId);
    }
  }
  for (let y = topRimY; y <= rightRimJoinY; y += 1) {
    for (let t = 0; t < 5; t += 1) {
      setCell(state, maxX - t, y, wallId);
    }
  }
}

function fillInsideCrucible(
  state: InkSimState,
  cellId: number,
  topYRatio: number,
  bowlYRatio: number,
  topRimRatio = 0.3,
): void {
  const { cols, rows } = state;
  const minX = Math.floor(cols * 0.14) + 5;
  const maxX = Math.floor(cols * 0.86) - 5;
  const topY = Math.max(Math.floor(rows * topRimRatio) + 6, Math.floor(rows * topYRatio));
  for (let x = minX; x <= maxX; x += 1) {
    const bowlY = getBowlTopY(cols, rows, x, bowlYRatio);
    for (let y = topY; y < bowlY; y += 1) {
      if (state.cells[y * cols + x] === ID_EMPTY) {
        setCell(state, x, y, cellId);
      }
    }
  }
}

export function triggerInkPreset(state: InkSimState, preset: InkPresetId): void {
  state.cells.fill(ID_EMPTY);
  state.temp.fill(22);
  state.tintR.fill(0);
  state.tintG.fill(0);
  state.tintB.fill(0);
  state.vx.fill(0);
  state.vy.fill(0);
  state.life.fill(0);
  state.reactionCount = 0;
  state.reactionFx.length = 0;
  state.reactionLog.length = 0;

  const { cols, rows } = state;

  if (preset === 'ink-in-water') {
    buildCrucible(state, 'borosilicate-glass', 0.9, 0.28);
    fillInsideCrucible(state, ID_WATER, 0.46, 0.9, 0.28);
    // Plunging translucent ink plumes entering water + dense liquid mercury pearls
    paintChemicalCircle(state, cols * 0.3, rows * 0.5, 14, 'quinacridone-rose');
    paintChemicalCircle(state, cols * 0.49, rows * 0.49, 15, 'prussian-blue');
    paintChemicalCircle(state, cols * 0.69, rows * 0.5, 13, 'saffron-ink');
    paintChemicalCircle(state, cols * 0.4, rows * 0.56, 9, 'cobalt-teal');
    paintChemicalCircle(state, cols * 0.59, rows * 0.44, 8, 'mercury');
    // Fresh drops mid-air about to splash into the meniscus
    paintChemicalCircle(state, cols * 0.31, rows * 0.36, 8, 'quinacridone-rose');
    paintChemicalCircle(state, cols * 0.68, rows * 0.35, 8, 'saffron-ink');
  } else if (preset === 'ph-rainbow') {
    buildCrucible(state, 'borosilicate-glass', 0.9, 0.28);
    fillInsideCrucible(state, ID_UNIVERSAL_IND, 0.48, 0.9, 0.28);
    // HCl acid on left -> crimson red shift; NaOH base on right -> deep violet shift
    paintChemicalCircle(state, cols * 0.28, rows * 0.48, 15, 'hydrochloric-acid');
    paintChemicalCircle(state, cols * 0.72, rows * 0.48, 15, 'sodium-hydroxide');
    paintChemicalCircle(state, cols * 0.5, rows * 0.4, 9, 'baking-soda');
  } else if (preset === 'alkali-blast') {
    buildCrucible(state, 'steel', 0.9, 0.26);
    fillInsideCrucible(state, ID_WATER, 0.52, 0.9, 0.26);
    paintChemicalCircle(state, cols * 0.36, rows * 0.42, 8, 'sodium');
    paintChemicalCircle(state, cols * 0.52, rows * 0.38, 7, 'potassium');
    paintChemicalCircle(state, cols * 0.66, rows * 0.43, 7, 'lithium');
  } else if (preset === 'thermite-melt') {
    buildCrucible(state, 'tungsten', 0.9, 0.28);
    fillInsideCrucible(state, ID_QUARTZ_SAND, 0.7, 0.9, 0.28);
    for (let x = Math.floor(cols * 0.3); x <= Math.floor(cols * 0.7); x += 1) {
      for (let t = 0; t < 5; t += 1) {
        setCell(state, x, Math.floor(rows * 0.56) + t, ID_IRON);
      }
    }
    paintChemicalCircle(state, cols * 0.5, rows * 0.48, 18, 'thermite');
    // Direct ignition cap so molten 2550°C iron immediately cascades onto the steel plate
    for (let dx = -10; dx <= 10; dx += 1) {
      for (let dy = -6; dy <= 2; dy += 1) {
        if (dx * dx + dy * dy <= 72) {
          setCell(state, Math.floor(cols * 0.5) + dx, Math.floor(rows * 0.4) + dy, ID_FIRE, 2450, 95);
        }
      }
    }
  } else if (preset === 'chemical-garden') {
    buildCrucible(state, 'borosilicate-glass', 0.9, 0.28);
    const silId = getCellIdForChemical('sodium-silicate');
    fillInsideCrucible(state, silId, 0.44, 0.9, 0.28);
    paintChemicalCircle(state, cols * 0.32, rows * 0.38, 10, 'copper-sulfate');
    paintChemicalCircle(state, cols * 0.5, rows * 0.36, 10, 'cobalt-chloride');
    paintChemicalCircle(state, cols * 0.68, rows * 0.38, 10, 'potassium-permanganate');
  } else if (preset === 'cryo-magma') {
    buildCrucible(state, 'basalt', 0.9, 0.28);
    fillInsideCrucible(state, ID_WATER, 0.6, 0.9, 0.28);
    paintChemicalCircle(state, cols * 0.34, rows * 0.44, 18, 'lava');
    paintChemicalCircle(state, cols * 0.66, rows * 0.44, 20, 'liquid-nitrogen');
  }

  recountParticles(state);
}

/**
 * Pour two chemicals together into a clean borosilicate beaker so users can
 * immediately observe their physical & chemical reaction.
 */
export function triggerReactionPair(
  state: InkSimState,
  chemAId: ChemicalId,
  chemBId: ChemicalId,
): void {
  state.cells.fill(ID_EMPTY);
  state.temp.fill(22);
  state.tintR.fill(0);
  state.tintG.fill(0);
  state.tintB.fill(0);
  state.vx.fill(0);
  state.vy.fill(0);
  state.life.fill(0);
  state.reactionCount = 0;
  state.reactionFx.length = 0;
  state.reactionLog.length = 0;

  const { cols, rows } = state;
  const defA = getChemicalById(chemAId);
  const defB = getChemicalById(chemBId);

  const toughWall =
    hasChemTag(defA, 'alkali') ||
    hasChemTag(defB, 'alkali') ||
    hasChemTag(defA, 'explosive') ||
    hasChemTag(defB, 'explosive') ||
    hasChemTag(defA, 'thermite') ||
    hasChemTag(defB, 'thermite');
  buildCrucible(state, toughWall ? 'tungsten' : 'borosilicate-glass', 0.9, 0.26);

  // Put the liquid/base medium at bottom of beaker and drop the reactive partner directly into it
  const aIsFluid = isLiquidLike(defA);
  const bIsFluid = isLiquidLike(defB);
  const baseChem = aIsFluid && !bIsFluid ? defA : bIsFluid && !aIsFluid ? defB : defA;
  const dropChem = baseChem === defA ? defB : defA;

  if (isLiquidLike(baseChem) || isPowder(baseChem)) {
    fillInsideCrucible(state, baseChem.cellId, 0.5, 0.9, 0.26);
  } else {
    paintChemicalCircle(state, cols * 0.5, rows * 0.72, 24, baseChem.id);
  }

  if (dropChem.id === 'fire') {
    for (let dx = -12; dx <= 12; dx += 1) {
      for (let dy = -6; dy <= 4; dy += 1) {
        if (dx * dx + dy * dy <= 110) {
          setCell(state, Math.floor(cols * 0.5) + dx, Math.floor(rows * 0.46) + dy, ID_FIRE, 2300, 95);
        }
      }
    }
  } else {
    paintChemicalCircle(state, cols * 0.43, rows * 0.46, 15, dropChem.id);
    paintChemicalCircle(state, cols * 0.57, rows * 0.44, 15, dropChem.id);
  }

  recountParticles(state);
}

export function triggerAlchemyExperiment(state: InkSimState): void {
  triggerInkPreset(state, 'ink-in-water');
}

function recountParticles(state: InkSimState): void {
  let active = 0;
  let tempSum = 0;
  for (let i = 0; i < state.cells.length; i += 1) {
    if (state.cells[i] !== ID_EMPTY) {
      active += 1;
      tempSum += state.temp[i];
    }
  }
  state.particleCount = active;
  state.avgTemp = active > 0 ? tempSum / active : 22;
}

export function inspectInkCell(state: InkSimState, gx: number, gy: number): InkCellProbe {
  if (gx < 0 || gx >= state.cols || gy < 0 || gy >= state.rows) {
    return { empty: true, cellId: 0, name: 'Vacuum', formula: '—', temp: 22, pH: 7, density: 0, phase: 'void' };
  }
  const idx = gy * state.cols + gx;
  const cid = state.cells[idx];
  const def = getChemicalByCellId(cid);
  if (!def) {
    return { empty: true, cellId: 0, name: 'Chamber Air', formula: 'N2·O2', temp: state.temp[idx], pH: 7, density: 0.0012, phase: 'gas' };
  }
  return {
    empty: false,
    cellId: cid,
    name: def.name,
    formula: def.formula,
    temp: state.temp[idx],
    pH: def.pH,
    density: def.density,
    phase: def.phase,
  };
}

function swapCells(state: InkSimState, a: number, b: number): void {
  const c = state.cells[a];
  state.cells[a] = state.cells[b];
  state.cells[b] = c;

  const t = state.temp[a];
  state.temp[a] = state.temp[b];
  state.temp[b] = t;

  const r = state.tintR[a];
  state.tintR[a] = state.tintR[b];
  state.tintR[b] = r;

  const g = state.tintG[a];
  state.tintG[a] = state.tintG[b];
  state.tintG[b] = g;

  const bl = state.tintB[a];
  state.tintB[a] = state.tintB[b];
  state.tintB[b] = bl;

  const gr = state.grain[a];
  state.grain[a] = state.grain[b];
  state.grain[b] = gr;

  const lf = state.life[a];
  state.life[a] = state.life[b];
  state.life[b] = lf;

  const vx = state.vx[a];
  state.vx[a] = state.vx[b];
  state.vx[b] = vx;

  const vy = state.vy[a];
  state.vy[a] = state.vy[b];
  state.vy[b] = vy;

  state.updated[a] = 1;
  state.updated[b] = 1;
}

function spawnReactionFx(
  state: InkSimState,
  kind: ReactionVisualFx['kind'],
  gx: number,
  gy: number,
  color: string,
  maxRadius = 0.045,
): void {
  if (state.reactionFx.length >= 160) return;
  const nx = gx / state.cols;
  const ny = gy / state.rows;
  if (kind === 'ring') {
    state.reactionFx.push({
      kind,
      nx,
      ny,
      vx: 0,
      vy: 0,
      radius: 0.006,
      maxRadius,
      age: 0,
      maxAge: 0.55 + Math.random() * 0.35,
      color,
    });
  } else if (kind === 'bubble') {
    state.reactionFx.push({
      kind,
      nx,
      ny,
      vx: (Math.random() - 0.5) * 0.03,
      vy: -0.07 - Math.random() * 0.09,
      radius: 2 + Math.random() * 4.5,
      maxRadius: 5,
      age: 0,
      maxAge: 0.75 + Math.random() * 0.9,
      color,
    });
  } else if (kind === 'spark') {
    const ang = -Math.PI * 0.5 + (Math.random() - 0.5) * 2.4;
    const spd = 0.14 + Math.random() * 0.28;
    state.reactionFx.push({
      kind,
      nx,
      ny,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 0.05,
      radius: 1.5 + Math.random() * 2.5,
      maxRadius: 3,
      age: 0,
      maxAge: 0.32 + Math.random() * 0.42,
      color,
    });
  } else {
    state.reactionFx.push({
      kind: 'mist',
      nx,
      ny,
      vx: (Math.random() - 0.5) * 0.035,
      vy: -0.04 - Math.random() * 0.05,
      radius: 8 + Math.random() * 14,
      maxRadius: 28,
      age: 0,
      maxAge: 0.9 + Math.random() * 0.7,
      color,
    });
  }
}

function recordReaction(
  state: InkSimState,
  id: string,
  title: string,
  equation: string,
  accent: string,
): void {
  const existing = state.reactionLog.find((item) => item.id === id);
  if (existing) {
    existing.count += 1;
    return;
  }
  state.reactionLog.unshift({ id, title, equation, accent, count: 1 });
  if (state.reactionLog.length > 6) {
    state.reactionLog.length = 6;
  }
}

function triggerBlast(
  state: InkSimState,
  cx: number,
  cy: number,
  rad: number,
  peakTemp: number,
  sparkColor?: readonly [number, number, number],
): void {
  const r2 = rad * rad;
  for (let dy = -rad; dy <= rad; dy += 1) {
    const y = cy + dy;
    if (y < 1 || y >= state.rows - 1) continue;
    for (let dx = -rad; dx <= rad; dx += 1) {
      const x = cx + dx;
      if (x < 1 || x >= state.cols - 1) continue;
      const d2 = dx * dx + dy * dy;
      if (d2 > r2) continue;
      const idx = y * state.cols + x;
      const dist = Math.max(1, Math.sqrt(d2));
      const force = (1 - dist / rad) * 4.2;
      state.vx[idx] += (dx / dist) * force;
      state.vy[idx] += (dy / dist) * force;
      state.temp[idx] = Math.min(3400, state.temp[idx] + peakTemp * (1 - dist / rad));

      const cur = getChemicalByCellId(state.cells[idx]);
      if (cur && cur.phase === 'solid' && cur.density > 7 && d2 > r2 * 0.22) continue;

      if (d2 < r2 * 0.42) {
        setCell(state, x, y, ID_FIRE, peakTemp, 24 + Math.floor(Math.random() * 24));
        if (sparkColor) {
          state.tintR[idx] = sparkColor[0];
          state.tintG[idx] = sparkColor[1];
          state.tintB[idx] = sparkColor[2];
        }
      } else if (d2 < r2 * 0.78 && Math.random() < 0.62) {
        setCell(state, x, y, Math.random() < 0.55 ? ID_FIRE : ID_ASH, peakTemp * 0.6);
      }
    }
  }
  const fxColor = sparkColor
    ? `rgb(${sparkColor[0]},${sparkColor[1]},${sparkColor[2]})`
    : '#ffb444';
  spawnReactionFx(state, 'ring', cx, cy, fxColor, 0.085);
  for (let k = 0; k < 7; k += 1) {
    spawnReactionFx(state, 'spark', cx, cy, fxColor);
  }
  state.reactionCount += 1;
}

function applyIndicatorColor(state: InkSimState, idx: number, indId: string, targetPh: number): void {
  let tr = state.tintR[idx];
  let tg = state.tintG[idx];
  let tb = state.tintB[idx];

  if (indId === 'phenolphthalein') {
    if (targetPh > 8.4) {
      tr = 236;
      tg = 42;
      tb = 158;
    } else {
      tr = 216;
      tg = 224;
      tb = 234;
    }
  } else if (indId === 'litmus') {
    if (targetPh < 5.5) {
      tr = 218;
      tg = 44;
      tb = 68;
    } else if (targetPh > 8.5) {
      tr = 42;
      tg = 96;
      tb = 226;
    }
  } else if (indId === 'bromothymol-blue') {
    if (targetPh < 6.0) {
      tr = 236;
      tg = 204;
      tb = 42;
    } else if (targetPh > 7.8) {
      tr = 32;
      tg = 96;
      tb = 224;
    } else {
      tr = 36;
      tg = 176;
      tb = 128;
    }
  } else if (indId === 'methyl-orange') {
    if (targetPh < 4.2) {
      tr = 228;
      tg = 42;
      tb = 38;
    } else {
      tr = 244;
      tg = 186;
      tb = 38;
    }
  } else {
    // Universal Indicator / Anthocyanin full optical rainbow
    if (targetPh < 3.0) {
      tr = 224;
      tg = 34;
      tb = 48;
    } else if (targetPh < 5.5) {
      tr = 238;
      tg = 136;
      tb = 34;
    } else if (targetPh < 8.2) {
      tr = 38;
      tg = 188;
      tb = 112;
    } else if (targetPh < 10.8) {
      tr = 36;
      tg = 118;
      tb = 224;
    } else {
      tr = 136;
      tg = 46;
      tb = 214;
    }
  }

  state.tintR[idx] = clampByte(state.tintR[idx] + (tr - state.tintR[idx]) * 0.28);
  state.tintG[idx] = clampByte(state.tintG[idx] + (tg - state.tintG[idx]) * 0.28);
  state.tintB[idx] = clampByte(state.tintB[idx] + (tb - state.tintB[idx]) * 0.28);
}

/**
 * Steps 218-chemical natural laws:
 * gravity (including 0G / inverted), Archimedes density sorting, oil/water immiscibility,
 * surfactant emulsification, Fourier thermal conduction, melting/boiling/freezing,
 * acid-base neutralization, pH indicators, alkali-water blasts, thermite, glassmaking,
 * Fickian pigment marbling, and Chemical Garden crystallization.
 */
export function stepInkPhysics(
  state: InkSimState,
  dt: number,
  settings: InkSettings,
): void {
  const { cols, rows, cells, temp, updated } = state;

  if (settings.autoPour && settings.toolMode !== 'vacuum') {
    state.autoTimer -= dt * settings.timeScale;
    if (state.autoTimer <= 0) {
      const nozzleX = cols * (0.42 + Math.sin(state.tick * 0.03) * 0.16);
      paintChemicalCircle(
        state,
        nozzleX,
        rows * 0.07,
        Math.max(2, Math.round(settings.brushSize * 0.55)),
        settings.chemicalId,
      );
      state.autoTimer = 0.22;
    }
  }

  const gravDir = settings.gravity > 0.08 ? 1 : settings.gravity < -0.08 ? -1 : 0;
  const gravMag = Math.abs(settings.gravity);
  const subSteps = Math.max(1, Math.min(3, Math.round(Math.max(0.75, gravMag) * settings.timeScale)));
  const windPush = settings.wind;
  const ambient = settings.ambientTemp;

  for (let s = 0; s < subSteps; s += 1) {
    state.tick += 1;
    updated.fill(0);
    const leftFirst = (state.tick & 1) === 0;
    const scanBottomToTop = gravDir >= 0;

    // Pass 1: Condensed matter (solids, powders, liquids, viscous fluids)
    for (let yi = 0; yi < rows; yi += 1) {
      const y = scanBottomToTop ? rows - 1 - yi : yi;
      for (let xi = 0; xi < cols; xi += 1) {
        const x = leftFirst ? xi : cols - 1 - xi;
        const idx = y * cols + x;
        if (updated[idx]) continue;
        const cid = cells[idx];
        if (cid === ID_EMPTY) continue;

        const def = getChemicalByCellId(cid);
        if (!def || isGasLike(def)) continue;

        // Ambient thermal relaxation + radioactive self-heating
        let myTemp = temp[idx];
        if (hasChemTag(def, 'radioactive')) {
          myTemp = Math.min(620, myTemp + 1.8);
        } else if (def.id === 'piranha-solution') {
          myTemp = Math.max(myTemp, 68);
        } else if (hasChemTag(def, 'cryo') && def.id !== 'ice') {
          myTemp += (def.defaultTemp - myTemp) * 0.008;
        } else if (cid === ID_ICE) {
          myTemp += (ambient - myTemp) * 0.0005;
        } else {
          myTemp += (ambient - myTemp) * 0.0022;
        }
        temp[idx] = myTemp;

        const nUp = y > 0 ? idx - cols : -1;
        const nDown = y < rows - 1 ? idx + cols : -1;
        const nLeft = x > 0 ? idx - 1 : -1;
        const nRight = x < cols - 1 ? idx + 1 : -1;
        const neighbors = [nDown, nUp, nLeft, nRight];

        // 1) Thermal conduction with adjacent occupied cells
        const condRate =
          cid === ID_ICE ? 0.014 : hasChemTag(def, 'metal') ? 0.24 : isLiquidLike(def) ? 0.1 : 0.05;
        for (const ni of neighbors) {
          if (ni < 0) continue;
          const ncid = cells[ni];
          if (ncid === ID_EMPTY) continue;
          const delta = (temp[ni] - temp[idx]) * condRate;
          temp[idx] += delta;
          temp[ni] -= delta;
        }
        myTemp = temp[idx];

        // 2) Authentic Phase Transitions (Melting / Freezing / Boiling / Sublimation)
        if (cid === ID_WATER && myTemp < -1.5) {
          setCell(state, x, y, ID_ICE, myTemp);
          state.reactionCount += 1;
          continue;
        }
        if (cid === ID_ICE && myTemp > 2.0) {
          setCell(state, x, y, ID_WATER, myTemp);
          state.reactionCount += 1;
          continue;
        }
        if ((cid === ID_WATER || cid === ID_BRINE) && myTemp > 104 && Math.random() < 0.25) {
          setCell(state, x, y, ID_STEAM, myTemp);
          state.reactionCount += 1;
          continue;
        }
        if (cid === ID_QUARTZ_SAND && myTemp > 1380) {
          setCell(state, x, y, ID_MOLTEN_GLASS, myTemp);
          state.reactionCount += 1;
          continue;
        }
        if (cid === ID_MOLTEN_GLASS && myTemp < 820) {
          setCell(state, x, y, ID_BOROSILICATE, myTemp);
          state.reactionCount += 1;
          continue;
        }
        if (cid === ID_LAVA && myTemp < 680) {
          setCell(state, x, y, ID_OBSIDIAN, myTemp);
          state.reactionCount += 1;
          continue;
        }
        if (cid === ID_MOLTEN_IRON && myTemp < 1180) {
          setCell(state, x, y, ID_IRON, myTemp);
          state.reactionCount += 1;
          continue;
        }
        if (cid === ID_IRON && myTemp > 1520) {
          setCell(state, x, y, ID_MOLTEN_IRON, myTemp);
          state.reactionCount += 1;
          continue;
        }
        if (cid === ID_MOLTEN_GOLD && myTemp < 960) {
          setCell(state, x, y, ID_GOLD, myTemp);
          state.reactionCount += 1;
          continue;
        }
        if (cid === ID_GOLD && myTemp > 1080) {
          setCell(state, x, y, ID_MOLTEN_GOLD, myTemp);
          state.reactionCount += 1;
          continue;
        }
        // Cryogenic liquids boil gently into cold gas mist at room temperature
        if (hasChemTag(def, 'cryo') && def.boilingPoint < -30 && myTemp > def.boilingPoint + 30 && Math.random() < 0.018) {
          setCell(state, x, y, def.id === 'dry-ice' ? ID_CO2 : ID_NITROGEN_GAS, myTemp);
          continue;
        }
        // Low-melting solids / waxes liquefy visually (move like viscous fluid) via thermal flag,
        // and self-igniting flammables catch fire at autoignition temperature!
        if (def.flammability > 0.72 && myTemp > 310 && Math.random() < 0.14) {
          if (hasChemTag(def, 'explosive')) {
            triggerBlast(state, x, y, 13, 1800);
          } else if (hasChemTag(def, 'thermite')) {
            setCell(state, x, y, ID_MOLTEN_IRON, 2450);
            if (nUp >= 0 && cells[nUp] === ID_EMPTY) setCell(state, x, y - 1, ID_FIRE, 2400);
            state.reactionCount += 1;
          } else {
            setCell(state, x, y, ID_FIRE, Math.max(980, myTemp));
            state.reactionCount += 1;
          }
          continue;
        }

        // 3) Pairwise Chemical Reactions across 218 chemicals!
        let cellConsumed = false;
        const isAcid = hasChemTag(def, 'acid');
        const isSuperAcid = hasChemTag(def, 'superacid');
        const isBase = hasChemTag(def, 'base');
        const isAlkali = hasChemTag(def, 'alkali');
        const isInd = hasChemTag(def, 'indicator');
        const isInkOrSolvent = hasChemTag(def, 'ink') || hasChemTag(def, 'water') || hasChemTag(def, 'solvent');
        const isOil = hasChemTag(def, 'oil');

        for (const ni of neighbors) {
          if (ni < 0) continue;
          const ncid = cells[ni];
          if (ncid === ID_EMPTY) continue;
          const ndef = getChemicalByCellId(ncid);
          if (!ndef) continue;
          const nx = ni % cols;
          const ny = Math.floor(ni / cols);

          // 3a) Fickian Ink & Aqueous Pigment Diffusion + Organic Marangoni Plume Curling!
          if (isInkOrSolvent && isLiquidLike(def) && isLiquidLike(ndef)) {
            const nIsOil = hasChemTag(ndef, 'oil');
            const nCanMix = !isOil && !nIsOil;
            if (nCanMix) {
              const rate = Math.min(
                0.38,
                (hasChemTag(def, 'ink') ? 0.24 : 0.1) * settings.diffusion * (1.15 - def.viscosity * 0.55),
              );
              state.tintR[ni] = clampByte(state.tintR[ni] + (state.tintR[idx] - state.tintR[ni]) * rate);
              state.tintG[ni] = clampByte(state.tintG[ni] + (state.tintG[idx] - state.tintG[ni]) * rate);
              state.tintB[ni] = clampByte(state.tintB[ni] + (state.tintB[idx] - state.tintB[ni]) * rate);

              // Marangoni buoyancy curl when ink enters water: creates organic wispy botanical tendrils!
              if (hasChemTag(def, 'ink') && hasChemTag(ndef, 'water') && Math.random() < 0.09) {
                const swirl = Math.sin(y * 0.14 + x * 0.08 + state.tick * 0.04) * 1.15;
                state.vx[idx] = Math.max(-2.4, Math.min(2.4, state.vx[idx] + swirl * 0.45));
                state.vx[ni] = Math.max(-2.4, Math.min(2.4, state.vx[ni] - swirl * 0.35));
              }
            }
          }

          // 3b) pH Indicators shift dynamically based on neighbor pH
          if (isInd && Math.abs(ndef.pH - 7.0) > 0.9) {
            applyIndicatorColor(state, idx, def.id, ndef.pH);
            if (Math.random() < 0.015) {
              const acidic = ndef.pH < 6;
              recordReaction(
                state,
                acidic ? 'ph-acid' : 'ph-base',
                acidic ? 'pH Indicator Acid Shift' : 'pH Indicator Base Shift',
                acidic ? 'Indicator + Acid → Crimson Red' : 'Indicator + Base → Royal Violet',
                acidic ? '#f43f5e' : '#a855f7',
              );
            }
          }

          // 3c) Acid + Base Exothermic Neutralization -> Salt + Heat + CO2/Steam
          if (isAcid && hasChemTag(ndef, 'base') && Math.random() < 0.16) {
            temp[idx] += 48;
            temp[ni] += 48;
            if (def.id === 'hydrochloric-acid' && ndef.id === 'bleach') {
              setCell(state, nx, ny, ID_CHLORINE, temp[ni]);
              recordReaction(state, 'cl2-gas', 'Chlorine Gas Release', 'HCl + NaClO → Cl2↑ + NaCl + H2O', '#84cc16');
              if (Math.random() < 0.25) spawnReactionFx(state, 'mist', nx, ny, '#a3e635');
            } else if (ndef.id === 'baking-soda' || ndef.id === 'limestone' || ndef.id === 'chalk') {
              setCell(state, nx, ny, ID_CO2, temp[ni]);
              recordReaction(state, 'co2-fizz', 'Carbonate CO2 Fizz', 'Acid + NaHCO3 → CO2↑ Foam + H2O', '#38bdf8');
              if (Math.random() < 0.4) spawnReactionFx(state, 'bubble', nx, ny, '#e0f2fe');
            } else {
              setCell(state, nx, ny, Math.random() < 0.55 ? ID_BRINE : ID_SALT, temp[ni]);
              recordReaction(state, 'neutralize', 'Acid-Base Neutralization', 'H⁺ + OH⁻ → Salt + H2O + Heat', '#f59e0b');
              if (Math.random() < 0.25) spawnReactionFx(state, 'bubble', nx, ny, '#fde68a');
            }
            if (Math.random() < 0.45) {
              setCell(state, x, y, Math.random() < 0.35 ? ID_STEAM : ID_WATER, temp[idx]);
              cellConsumed = true;
            }
            state.reactionCount += 1;
            if (cellConsumed) break;
          }

          // 3d) Acid Corrosion of Metals, Minerals & Glass (HF/Superacids)
          if (isAcid && Math.random() < (isSuperAcid ? 0.14 : 0.085)) {
            const targetIsMetal = hasChemTag(ndef, 'metal') && (!hasChemTag(ndef, 'noble') || isSuperAcid);
            const targetIsGlass = hasChemTag(ndef, 'glass') && (def.id === 'hydrofluoric-acid' || def.id === 'fluoroantimonic');
            const targetIsMineral = (hasChemTag(ndef, 'mineral') || hasChemTag(ndef, 'bio')) && !hasChemTag(ndef, 'inert');

            if (targetIsMetal || targetIsGlass || targetIsMineral) {
              // Dye acid solution with authentic dissolved metal ions!
              if (ndef.id === 'copper') {
                state.tintR[idx] = 28;
                state.tintG[idx] = 178;
                state.tintB[idx] = 196;
              } else if (ndef.id === 'iron') {
                state.tintR[idx] = 128;
                state.tintG[idx] = 204;
                state.tintB[idx] = 132;
              }
              temp[idx] += 32;
              const gasOut = def.id === 'nitric-acid' && ndef.id === 'copper' ? ID_NO2 : ID_HYDROGEN;
              setCell(state, nx, ny, gasOut, temp[idx]);
              recordReaction(
                state,
                gasOut === ID_NO2 ? 'nitric-cu' : 'acid-etch',
                gasOut === ID_NO2 ? 'Nitric Copper Etching' : 'Acid Corrosion & H2 Gas',
                gasOut === ID_NO2 ? 'Cu + 4HNO3 → Cu²⁺ + 2NO2↑' : 'Metal + Acid → Salt Ions + H2↑',
                gasOut === ID_NO2 ? '#f97316' : '#14b8a6',
              );
              if (Math.random() < 0.35) {
                spawnReactionFx(state, 'bubble', nx, ny, gasOut === ID_NO2 ? '#fdba74' : '#99f6e4');
              }
              if (Math.random() < 0.48) {
                setCell(state, x, y, ID_EMPTY);
                cellConsumed = true;
              }
              state.reactionCount += 1;
              if (cellConsumed) break;
            }
          }

          // 3e) Alkali Metals + Water / Acids -> Violent Hydrogen Ignition & Explosions!
          if (isAlkali && (hasChemTag(ndef, 'water') || hasChemTag(ndef, 'acid'))) {
            if (def.id === 'calcium-carbide') {
              if (Math.random() < 0.24) {
                setCell(state, nx, ny, ID_ACETYLENE, 80);
                if (Math.random() < 0.3) {
                  setCell(state, x, y, ID_ASH, 80);
                  cellConsumed = true;
                }
                recordReaction(state, 'carbide', 'Acetylene Gas Generation', 'CaC2 + 2H2O → C2H2↑ + Ca(OH)2', '#38bdf8');
                if (Math.random() < 0.35) spawnReactionFx(state, 'bubble', nx, ny, '#bae6fd');
                state.reactionCount += 1;
              }
            } else {
              const violence =
                def.id === 'francium' || def.id === 'cesium' || def.id === 'rubidium' || def.id === 'nak-alloy'
                  ? 14
                  : def.id === 'potassium'
                    ? 10
                    : def.id === 'sodium'
                      ? 8
                      : 0;
              if (violence > 0) {
                const flameTint: readonly [number, number, number] =
                  def.id === 'potassium' ? [212, 134, 255] : [255, 208, 72];
                triggerBlast(state, x, y, violence, 1650, flameTint);
                recordReaction(
                  state,
                  'alkali-blast',
                  'Alkali Water Explosion',
                  `2${def.formula} + 2H2O → H2↑ + Flash`,
                  def.id === 'potassium' ? '#c084fc' : '#f59e0b',
                );
                cellConsumed = true;
                break;
              } else if (Math.random() < 0.28) {
                // Lithium / Calcium fizzing gently with crimson sparks & H2
                temp[idx] += 95;
                setCell(state, nx, ny, Math.random() < 0.65 ? ID_HYDROGEN : ID_FIRE, 640);
                recordReaction(state, 'lithium-fizz', 'Lithium Hydrogen Fizz', '2Li + 2H2O → 2LiOH + H2↑', '#fb7185');
                if (Math.random() < 0.35) spawnReactionFx(state, 'spark', nx, ny, '#fb7185');
                state.reactionCount += 1;
              }
            }
          }

          // 3f) Lava / Molten Metal Quenching in Water -> Obsidian/Solid + Steam
          if (hasChemTag(def, 'molten') && (hasChemTag(ndef, 'water') || hasChemTag(ndef, 'ink'))) {
            setCell(state, nx, ny, ID_STEAM, 240);
            temp[idx] -= 320;
            if (cid === ID_LAVA) {
              setCell(state, x, y, ID_OBSIDIAN, 260);
              cellConsumed = true;
            }
            recordReaction(state, 'magma-quench', 'Volcanic Quench', 'Lava + H2O → Obsidian + Steam↑', '#f97316');
            if (Math.random() < 0.2) spawnReactionFx(state, 'mist', nx, ny, '#e2e8f0');
            state.reactionCount += 1;
            if (cellConsumed) break;
          }

          // 3f-2) Cryogenic direct contact flash-chills adjacent water into glacial ice!
          if (hasChemTag(def, 'cryo') && def.defaultTemp < -40 && ncid === ID_WATER) {
            temp[ni] = Math.min(temp[ni] - 45, -18);
            setCell(state, nx, ny, ID_ICE, -18);
            recordReaction(state, 'cryo-freeze', 'Cryogenic Flash-Freeze', 'LN2 (-196°C) + H2O → Glacial Ice', '#22d3ee');
            if (Math.random() < 0.16) spawnReactionFx(state, 'mist', nx, ny, '#a5f3fc');
            state.reactionCount += 1;
          }

          // 3g) Explosives & Thermite direct contact with Fire/Molten
          if ((hasChemTag(def, 'explosive') || hasChemTag(def, 'thermite')) && (hasChemTag(ndef, 'fire') || hasChemTag(ndef, 'molten'))) {
            if (hasChemTag(def, 'thermite')) {
              setCell(state, x, y, ID_MOLTEN_IRON, 2550);
              temp[ni] = 2550;
              recordReaction(state, 'thermite', 'Thermite Aluminothermy', 'Fe2O3 + 2Al → 2Fe (2550°C)', '#fb923c');
              if (Math.random() < 0.25) spawnReactionFx(state, 'spark', x, y, '#fef08a');
              state.reactionCount += 1;
            } else {
              triggerBlast(state, x, y, def.id === 'c4' || def.id === 'nitroglycerin' ? 16 : 12, 1950);
              recordReaction(state, 'detonation', 'Exothermic Detonation', `${def.name} + Spark → Shockwave`, '#ef4444');
            }
            cellConsumed = true;
            break;
          }

          // 3h) Hydrogen Peroxide + Catalyst -> Explosive Oxygen Foam!
          if (def.id === 'hydrogen-peroxide' && (hasChemTag(ndef, 'catalyst') || ndef.id === 'potassium-permanganate' || ndef.id === 'yeast') && Math.random() < 0.26) {
            temp[idx] += 65;
            setCell(state, x, y, ID_OXYGEN, 95);
            recordReaction(state, 'elephant-foam', 'Elephant Toothpaste O2', '2H2O2 → 2H2O + O2↑ Hot Foam', '#38bdf8');
            if (Math.random() < 0.45) spawnReactionFx(state, 'bubble', x, y, '#f8fafc');
            state.reactionCount += 1;
            cellConsumed = true;
            break;
          }

          // 3i) Chemical Garden: Sodium Silicate + Metal Salts grow upward mineral spires!
          if (def.id === 'sodium-silicate' && hasChemTag(ndef, 'precipitate') && nUp >= 0 && cells[nUp] === ID_EMPTY && Math.random() < 0.08) {
            setCell(state, x, y - 1, ID_BASALT, 24);
            state.tintR[nUp] = clampByte(ndef.rgb[0] * 0.92 + 24);
            state.tintG[nUp] = clampByte(ndef.rgb[1] * 0.92 + 24);
            state.tintB[nUp] = clampByte(ndef.rgb[2] * 0.92 + 24);
            recordReaction(state, 'chem-garden', 'Chemical Garden Spires', 'Na2SiO3 + Metal Salt → Silicate Crystal', '#14b8a6');
            state.reactionCount += 1;
          }

          // 3j) Silver Nitrate + Brine/Salt -> Milky AgCl Precipitate
          if (def.id === 'silver-nitrate' && (ncid === ID_BRINE || ncid === ID_SALT) && Math.random() < 0.18) {
            setCell(state, x, y, ID_SALT, 24);
            state.tintR[idx] = 244;
            state.tintG[idx] = 246;
            state.tintB[idx] = 250;
            recordReaction(state, 'agcl-snow', 'Silver Chloride Precipitate', 'AgNO3 + NaCl → AgCl↓ White Snow', '#e2e8f0');
            state.reactionCount += 1;
            cellConsumed = true;
            break;
          }

          // 3j-2) Household Bleach oxidizes & decolorizes Inks/Dyes with micro-bubbles!
          if (def.id === 'bleach' && hasChemTag(ndef, 'ink') && Math.random() < 0.22) {
            setCell(state, nx, ny, ID_WATER, temp[ni] + 8);
            state.tintR[ni] = 232;
            state.tintG[ni] = 238;
            state.tintB[ni] = 242;
            recordReaction(state, 'bleach-ink', 'Oxidative Ink Bleaching', 'Pigment + NaClO → Decolorized + O2↑', '#f8fafc');
            if (Math.random() < 0.22) spawnReactionFx(state, 'bubble', nx, ny, '#ffffff');
            state.reactionCount += 1;
          }

          // 3k) Water Hydrating Living Bio-Moss & Dissolving KMnO4 / CuSO4 crystals!
          if (cid === ID_WATER) {
            if (ncid === ID_BIO_MOSS && Math.random() < 0.014) {
              setCell(state, x, y, ID_BIO_MOSS, 22);
              recordReaction(state, 'moss-grow', 'Bio-Moss Hydration', 'H2O + Moss → Living Growth', '#22c55e');
              state.reactionCount += 1;
              cellConsumed = true;
              break;
            }
            if ((ndef.id === 'potassium-permanganate' || ndef.id === 'copper-sulfate') && Math.random() < 0.18) {
              state.tintR[idx] = clampByte(state.tintR[idx] * 0.35 + ndef.rgb[0] * 0.65);
              state.tintG[idx] = clampByte(state.tintG[idx] * 0.35 + ndef.rgb[1] * 0.65);
              state.tintB[idx] = clampByte(state.tintB[idx] * 0.35 + ndef.rgb[2] * 0.65);
              if (Math.random() < 0.14) {
                setCell(state, nx, ny, ID_WATER, 22);
                state.tintR[ni] = ndef.rgb[0];
                state.tintG[ni] = ndef.rgb[1];
                state.tintB[ni] = ndef.rgb[2];
                recordReaction(state, 'salt-dissolve', 'Ionic Crystal Dissolution', `${ndef.formula} + H2O → Colored Ions`, ndef.swatch);
                state.reactionCount += 1;
              }
            }
          }

          // 3l) Surfactant (Dish Soap) emulsifies Oil + creates Marangoni burst on Ink!
          if (hasChemTag(def, 'surfactant')) {
            if (hasChemTag(ndef, 'oil') && Math.random() < 0.12) {
              state.tintR[ni] = clampByte((state.tintR[ni] + 195) * 0.5);
              state.tintG[ni] = clampByte((state.tintG[ni] + 215) * 0.5);
              state.tintB[ni] = clampByte((state.tintB[ni] + 210) * 0.5);
              recordReaction(state, 'emulsify', 'Surfactant Emulsification', 'Oil + Soap → Micelle Emulsion', '#fde68a');
            } else if (hasChemTag(ndef, 'ink') && Math.random() < 0.14) {
              const pushX = nx >= x ? 2.2 : -2.2;
              state.vx[ni] = Math.max(-3, Math.min(3, state.vx[ni] + pushX));
              state.vy[ni] = Math.max(-2.5, Math.min(2.5, state.vy[ni] - 0.8));
              recordReaction(state, 'marangoni', 'Marangoni Surface Burst', 'Soap + Ink → Rapid Surface Tension Wave', '#2dd4bf');
              if (Math.random() < 0.12) spawnReactionFx(state, 'ring', nx, ny, '#5eead4', 0.045);
            }
          }
        }

        if (cellConsumed || cells[idx] === ID_EMPTY) continue;

        // Solid walls stay fixed unless melted above melting point
        const meltedSolid = isSolidWall(def) && myTemp > def.meltingPoint + 6 && def.meltingPoint < 400;
        if (isSolidWall(def) && !meltedSolid) continue;

        // 4) Momentum / Vortex Stirring Advection (step 1 cell at a time so liquids never tunnel through walls)
        const curVx = state.vx[idx];
        const curVy = state.vy[idx];
        if (Math.abs(curVx) > 0.35 || Math.abs(curVy) > 0.35) {
          const stepX = Math.abs(curVx) > 0.35 ? Math.sign(curVx) : 0;
          const stepY = Math.abs(curVy) > 0.35 ? Math.sign(curVy) : 0;
          const tx = Math.max(0, Math.min(cols - 1, x + stepX));
          const ty = Math.max(0, Math.min(rows - 1, y + stepY));
          state.vx[idx] *= 0.78;
          state.vy[idx] *= 0.78;
          if (tx !== x || ty !== y) {
            const targetIdx = ty * cols + tx;
            const tDef = getChemicalByCellId(cells[targetIdx]);
            if (cells[targetIdx] === ID_EMPTY || isGasLike(tDef) || (isLiquidLike(def) && isLiquidLike(tDef))) {
              swapCells(state, idx, targetIdx);
              continue;
            } else {
              // Bounce gently off solid crucible walls
              state.vx[idx] *= -0.35;
              state.vy[idx] *= -0.35;
            }
          }
        }

        // 5) Gravity, Zero-G Drift & Archimedes Density Displacement
        const dirA = Math.random() < 0.5 ? -1 : 1;
        const dirB = -dirA;

        if (gravDir === 0) {
          // Microgravity (0G): gentle Brownian & surface-cohesion float!
          const driftX = Math.max(0, Math.min(cols - 1, x + (Math.random() < 0.3 ? dirA : 0)));
          const driftY = Math.max(0, Math.min(rows - 1, y + (Math.random() < 0.3 ? (Math.random() < 0.5 ? -1 : 1) : 0)));
          const tIdx = driftY * cols + driftX;
          if (tIdx !== idx && cells[tIdx] === ID_EMPTY && Math.random() < 0.35) {
            swapCells(state, idx, tIdx);
          }
          continue;
        }

        const nextY = y + gravDir;
        if (nextY >= 0 && nextY < rows) {
          const belowIdx = nextY * cols + x;
          if (cells[belowIdx] === ID_EMPTY) {
            // Realistic gravitational freefall acceleration (steps 1 cell at a time so walls are never tunneled)
            state.vy[idx] = Math.max(-4.2, Math.min(4.2, state.vy[idx] + gravDir * 0.42));
            const fallSteps = Math.max(1, Math.min(3, Math.floor(Math.abs(state.vy[idx]))));
            let curY: number = y;
            let curIdx: number = idx;
            for (let s = 0; s < fallSteps; s += 1) {
              const fallY: number = curY + gravDir;
              if (fallY < 0 || fallY >= rows) break;
              const nIdx = fallY * cols + x;
              if (cells[nIdx] !== ID_EMPTY) break;
              swapCells(state, curIdx, nIdx);
              curY = fallY;
              curIdx = nIdx;
            }
            continue;
          }

          const belowDef = getChemicalByCellId(cells[belowIdx]);
          const canDisplaceBelow =
            isGasLike(belowDef) ||
            (isLiquidLike(belowDef) && def.density > (belowDef?.density ?? 0) && Math.random() < 0.58);

          if (canDisplaceBelow) {
            swapCells(state, idx, belowIdx);
            continue;
          }

          // Diagonal fall (powders pile at angle of repose, liquids slide smoothly)
          let moved = false;
          const preferWind = windPush > 0.2 ? [1, -1] : windPush < -0.2 ? [-1, 1] : [dirA, dirB];
          for (const dx of preferWind) {
            const nx = x + dx;
            if (nx < 0 || nx >= cols) continue;
            const diagIdx = nextY * cols + nx;
            const diagDef = getChemicalByCellId(cells[diagIdx]);
            if (
              cells[diagIdx] === ID_EMPTY ||
              isGasLike(diagDef) ||
              (isLiquidLike(diagDef) && def.density > (diagDef?.density ?? 0) && Math.random() < 0.38)
            ) {
              swapCells(state, idx, diagIdx);
              moved = true;
              break;
            }
          }
          if (moved) continue;
        }

        // 6) Lateral Hydrostatic Pressure Equalization for Liquids & Melted Solids
        if (isLiquidLike(def) || meltedSolid) {
          const baseReach = Math.max(1, Math.round((1.05 - def.viscosity) * 8 * settings.diffusion));
          const dirs = windPush > 0.15 ? [1, -1] : windPush < -0.15 ? [-1, 1] : [dirA, dirB];
          for (const dx of dirs) {
            let targetIdx = -1;
            for (let step = 1; step <= baseReach; step += 1) {
              const nx = x + dx * step;
              if (nx < 0 || nx >= cols) break;
              const sideIdx = y * cols + nx;
              const sDef = getChemicalByCellId(cells[sideIdx]);
              if (cells[sideIdx] === ID_EMPTY || isGasLike(sDef)) {
                targetIdx = sideIdx;
              } else if (isLiquidLike(sDef) && def.density > (sDef?.density ?? 0) && Math.random() < 0.24) {
                targetIdx = sideIdx;
                break;
              } else {
                break;
              }
            }
            if (targetIdx >= 0) {
              swapCells(state, idx, targetIdx);
              break;
            }
          }
        }
      }
    }

    // Pass 2: Buoyant Gases, Vapors & Flames
    for (let y = 0; y < rows; y += 1) {
      for (let xi = 0; xi < cols; xi += 1) {
        const x = leftFirst ? xi : cols - 1 - xi;
        const idx = y * cols + x;
        if (updated[idx]) continue;
        const cid = cells[idx];
        if (cid === ID_EMPTY) continue;
        const def = getChemicalByCellId(cid);
        if (!def || !isGasLike(def)) continue;

        if (state.life[idx] <= 1) {
          if (cid === ID_STEAM && temp[idx] < 85 && Math.random() < 0.45) {
            setCell(state, x, y, ID_WATER, 45);
          } else {
            setCell(state, x, y, ID_EMPTY);
          }
          continue;
        }
        state.life[idx] -= 1;
        temp[idx] += (ambient - temp[idx]) * 0.008;

        // Flame & Plasma heat & ignite neighbors
        if (hasChemTag(def, 'fire')) {
          const dirs = [
            [0, -1],
            [0, 1],
            [-1, 0],
            [1, 0],
          ];
          for (const [dx, dy] of dirs) {
            const nx = x + dx;
            const ny = y + dy;
            if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) continue;
            const ni = ny * cols + nx;
            const ncid = cells[ni];
            if (ncid === ID_EMPTY) continue;
            const ndef = getChemicalByCellId(ncid);
            if (!ndef) continue;
            temp[ni] = Math.min(3400, temp[ni] + (def.defaultTemp > 2000 ? 180 : 65));

            if (ncid === ID_CO2) {
              // CO2 extinguishes fire!
              setCell(state, x, y, ID_EMPTY);
              break;
            }
            if (hasChemTag(ndef, 'explosive')) {
              triggerBlast(state, nx, ny, 13, 1950);
              break;
            }
            if (ndef.flammability > 0.2 && Math.random() < ndef.flammability * 0.22) {
              setCell(state, nx, ny, ID_FIRE, Math.max(960, temp[ni]), 32 + Math.floor(Math.random() * 32));
              state.reactionCount += 1;
            } else if (hasChemTag(ndef, 'water') && Math.random() < 0.3) {
              setCell(state, nx, ny, ID_STEAM, 140);
              setCell(state, x, y, ID_EMPTY);
              state.reactionCount += 1;
              break;
            }
          }
          if (cells[idx] !== cid) continue;
        }

        // Dense gases (CO2, Cl2, NO2, Br2) sink slightly; light gases (H2, He, Steam, Fire) rise!
        const heavyGas = def.density > 0.0018;
        const dyMove = heavyGas ? (Math.random() < 0.38 ? 1 : 0) : -1;
        const windBias = windPush > 0.15 ? 1 : windPush < -0.15 ? -1 : 0;
        const driftX = Math.floor(Math.random() * 3) - 1 + (Math.random() < Math.abs(windPush) ? windBias : 0);
        const nx = Math.max(0, Math.min(cols - 1, x + driftX));
        const ny = Math.max(0, Math.min(rows - 1, y + dyMove));
        if (nx !== x || ny !== y) {
          const targetIdx = ny * cols + nx;
          const tDef = getChemicalByCellId(cells[targetIdx]);
          if (cells[targetIdx] === ID_EMPTY || (!heavyGas && isLiquidLike(tDef) && Math.random() < 0.55)) {
            swapCells(state, idx, targetIdx);
          }
        }
      }
    }
  }

  // Advance active reaction visual FX (bubbles, shockwave rings, incandescent sparks, mist)
  const fxDt = Math.min(0.05, Math.max(0.008, dt * settings.timeScale));
  for (let i = state.reactionFx.length - 1; i >= 0; i -= 1) {
    const fx = state.reactionFx[i];
    fx.age += fxDt;
    if (fx.age >= fx.maxAge) {
      state.reactionFx.splice(i, 1);
      continue;
    }
    fx.nx += fx.vx * fxDt;
    fx.ny += fx.vy * fxDt;
    if (fx.kind === 'spark') {
      fx.vy += 0.45 * fxDt;
      fx.vx *= 0.96;
    } else if (fx.kind === 'bubble') {
      fx.vx += Math.sin(state.tick * 0.12 + i) * 0.004;
      fx.vx *= 0.94;
    } else if (fx.kind === 'ring') {
      const t = fx.age / fx.maxAge;
      fx.radius = fx.maxRadius * (1 - Math.pow(1 - t, 3));
    } else if (fx.kind === 'mist') {
      fx.radius += 14 * fxDt;
    }
  }

  recountParticles(state);
}

/**
 * Maps real temperature (°C) to FLIR infrared thermography palette for Thermal Cam mode.
 */
function temperatureToFlir(tempC: number): [number, number, number] {
  if (tempC <= -80) return [24, 34, 132];
  if (tempC <= 0) {
    const t = (tempC + 80) / 80;
    return [clampByte(24 + t * 28), clampByte(34 + t * 76), clampByte(132 + t * 48)];
  }
  if (tempC <= 50) {
    const t = tempC / 50;
    return [clampByte(38 + t * 42), clampByte(44 + t * 28), clampByte(72 + (1 - t) * 44)];
  }
  if (tempC <= 260) {
    const t = (tempC - 50) / 210;
    return [clampByte(80 + t * 155), clampByte(42 + t * 52), clampByte(58 - t * 38)];
  }
  if (tempC <= 1100) {
    const t = (tempC - 260) / 840;
    return [clampByte(235 + t * 20), clampByte(94 + t * 136), clampByte(20 + t * 32)];
  }
  const t = Math.min(1, (tempC - 1100) / 1400);
  return [255, clampByte(230 + t * 25), clampByte(52 + t * 203)];
}

/**
 * Physical Planck blackbody thermal glow curve above 500°C.
 */
function blackbodyGlow(tempC: number): [number, number, number, number] {
  if (tempC < 500) return [0, 0, 0, 0];
  const t = Math.min(1, (tempC - 500) / 2100);
  const r = clampByte(190 + t * 65);
  const g = clampByte(Math.pow(t, 1.35) * 242);
  const b = clampByte(Math.pow(Math.max(0, t - 0.42) / 0.58, 1.8) * 255);
  return [r, g, b, Math.min(0.92, t * 1.15)];
}

/**
 * High-realism 2D Macro Optical Bench Renderer:
 * Renders real Beer-Lambert optical absorption, 2D surface-normal Fresnel menisci,
 * refracted caustics on underwater beds, metallic mercury reflections, thin-film oil
 * iridescence, faceted crystals, and physical Planck thermal blackbody radiation.
 */
export function renderInkLab(
  ctx: CanvasRenderingContext2D,
  state: InkSimState,
  width: number,
  height: number,
  backdrop: OpticalBackdrop = 'backlit',
): void {
  const { cols, rows, cells, temp, tintR, tintG, tintB, grain, life } = state;

  if (!state.offscreen || state.offscreen.width !== cols || state.offscreen.height !== rows) {
    state.offscreen = document.createElement('canvas');
    state.offscreen.width = cols;
    state.offscreen.height = rows;
    const octx = state.offscreen.getContext('2d');
    state.imageData = octx ? octx.createImageData(cols, rows) : null;

    const gw = Math.max(64, Math.floor(cols * 0.5));
    const gh = Math.max(40, Math.floor(rows * 0.5));
    state.glowCanvas = document.createElement('canvas');
    state.glowCanvas.width = gw;
    state.glowCanvas.height = gh;
    const gctx = state.glowCanvas.getContext('2d');
    state.glowData = gctx ? gctx.createImageData(gw, gh) : null;
  }

  // 1) Optical Bench Backdrop (flat macro laboratory glass light-table / quartz chamber)
  const isLightTable = backdrop === 'lighttable';
  const isThermal = backdrop === 'thermal';

  if (isLightTable) {
    const bg = ctx.createRadialGradient(
      width * 0.5,
      height * 0.44,
      30,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.78,
    );
    bg.addColorStop(0, '#f7f8fa');
    bg.addColorStop(0.68, '#eaedf1');
    bg.addColorStop(1, '#d9dfe6');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);
  } else if (isThermal) {
    ctx.fillStyle = '#0c1020';
    ctx.fillRect(0, 0, width, height);
  } else if (backdrop === 'obsidian') {
    const bg = ctx.createRadialGradient(
      width * 0.5,
      height * 0.46,
      20,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.76,
    );
    bg.addColorStop(0, '#121114');
    bg.addColorStop(0.7, '#09080a');
    bg.addColorStop(1, '#040405');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);
  } else {
    // Backlit Quartz Optical Bench (signature macro photo-realism!)
    const bg = ctx.createRadialGradient(
      width * 0.5,
      height * 0.42,
      24,
      width * 0.5,
      height * 0.52,
      Math.max(width, height) * 0.78,
    );
    bg.addColorStop(0, '#23262b');
    bg.addColorStop(0.55, '#16181c');
    bg.addColorStop(1, '#0b0c0e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);
  }

  // Fine calibrated optical cuvette grid
  ctx.strokeStyle = isLightTable ? 'rgba(15, 23, 42, 0.06)' : 'rgba(255, 255, 255, 0.045)';
  ctx.lineWidth = 1;
  const gridStep = Math.max(64, Math.round(width / 14));
  for (let gx = gridStep; gx < width; gx += gridStep) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, height);
    ctx.stroke();
  }
  for (let gy = gridStep; gy < height; gy += gridStep) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(width, gy);
    ctx.stroke();
  }

  // Empty chamber calm laboratory prompt (starts untouched!)
  if (state.particleCount === 0) {
    ctx.save();
    ctx.strokeStyle = isLightTable ? 'rgba(15, 23, 42, 0.16)' : 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1;
    for (let y = 32; y < height - 24; y += 32) {
      ctx.beginPath();
      ctx.moveTo(14, y);
      ctx.lineTo(y % 96 === 0 ? 30 : 20, y);
      ctx.stroke();
    }
    ctx.textAlign = 'center';
    ctx.font = '500 11px "IBM Plex Mono", monospace';
    ctx.fillStyle = isLightTable ? 'rgba(15, 23, 42, 0.55)' : 'rgba(245, 242, 237, 0.5)';
    ctx.fillText(
      `OPTICAL CUVETTE EMPTY · ${CHEMICAL_COUNT} CHEMICALS READY · TOUCH & DRAG TO POUR`,
      width * 0.5,
      height * 0.5 - 8,
    );
    ctx.font = '400 10px "IBM Plex Mono", monospace';
    ctx.fillStyle = isLightTable ? 'rgba(180, 83, 9, 0.72)' : 'rgba(230, 145, 56, 0.62)';
    ctx.fillText(
      'CHOOSE ANY CHEMICAL BELOW/RIGHT OR LAUNCH A CURATED LAB EXPERIMENT',
      width * 0.5,
      height * 0.5 + 14,
    );
    ctx.restore();
    return;
  }

  const octx = state.offscreen.getContext('2d');
  const gctx = state.glowCanvas?.getContext('2d') ?? null;
  if (!octx || !state.imageData) return;

  const data = state.imageData.data;
  const gData = state.glowData?.data ?? null;
  const gw = state.glowCanvas?.width ?? 1;
  const gh = state.glowCanvas?.height ?? 1;
  if (gData) gData.fill(0);

  const bgLum = isLightTable ? 236 : backdrop === 'obsidian' ? 12 : 28;
  const tickPhase = state.tick * 0.08;
  const { smoothOcc, smoothR, smoothG, smoothB } = state;

  // Pre-pass: Compute smooth 3x3 continuous occupancy & liquid pigment field
  // (eliminates blocky staircase edges and delivers continuous photographic liquid optics!)
  for (let y = 0; y < rows; y += 1) {
    const y0 = y > 0 ? y - 1 : 0;
    const y2 = y < rows - 1 ? y + 1 : rows - 1;
    const r0 = y0 * cols;
    const r1 = y * cols;
    const r2 = y2 * cols;
    for (let x = 0; x < cols; x += 1) {
      const x0 = x > 0 ? x - 1 : 0;
      const x2 = x < cols - 1 ? x + 1 : cols - 1;
      const idx = r1 + x;
      let occSum = 0;
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      let colCount = 0;

      const sIdx0 = r0 + x0;
      const sIdx1 = r0 + x;
      const sIdx2 = r0 + x2;
      const sIdx3 = r1 + x0;
      const sIdx4 = idx;
      const sIdx5 = r1 + x2;
      const sIdx6 = r2 + x0;
      const sIdx7 = r2 + x;
      const sIdx8 = r2 + x2;

      const c4 = cells[sIdx4];
      const d4 = getChemicalByCellId(c4);
      const blendFluid = d4 !== null && (d4.optics === 'translucent' || d4.optics === 'pigment' || d4.optics === 'iridescent' || d4.optics === 'vapor');

      const sample = (si: number, w: number) => {
        if (cells[si] !== ID_EMPTY) {
          occSum += w;
          if (blendFluid) {
            rSum += tintR[si] * w;
            gSum += tintG[si] * w;
            bSum += tintB[si] * w;
            colCount += w;
          }
        }
      };

      sample(sIdx0, 1);
      sample(sIdx1, 2);
      sample(sIdx2, 1);
      sample(sIdx3, 2);
      sample(sIdx4, 4);
      sample(sIdx5, 2);
      sample(sIdx6, 1);
      sample(sIdx7, 2);
      sample(sIdx8, 1);

      smoothOcc[idx] = occSum * (1 / 16);
      if (blendFluid && colCount > 0) {
        smoothR[idx] = rSum / colCount;
        smoothG[idx] = gSum / colCount;
        smoothB[idx] = bSum / colCount;
      } else {
        smoothR[idx] = tintR[idx];
        smoothG[idx] = tintG[idx];
        smoothB[idx] = tintB[idx];
      }
    }
  }

  // Track vertical translucent liquid depth per column for authentic Beer-Lambert absorption & caustics!
  const colFluidDepth = new Uint16Array(cols);

  for (let y = 0; y < rows; y += 1) {
    const rowOff = y * cols;
    const gyHalf = Math.min(gh - 1, y >> 1);
    for (let x = 0; x < cols; x += 1) {
      const idx = rowOff + x;
      const p = idx * 4;
      const cid = cells[idx];

      if (cid === ID_EMPTY) {
        colFluidDepth[x] = colFluidDepth[x] > 1 ? colFluidDepth[x] - 2 : 0;
        if (isThermal) {
          const [fr, fg, fb] = temperatureToFlir(temp[idx]);
          data[p] = fr;
          data[p + 1] = fg;
          data[p + 2] = fb;
          data[p + 3] = 220;
        } else {
          data[p] = 0;
          data[p + 1] = 0;
          data[p + 2] = 0;
          data[p + 3] = 0;
        }
        continue;
      }

      const def = getChemicalByCellId(cid);
      if (!def) continue;

      if (isThermal) {
        const [fr, fg, fb] = temperatureToFlir(temp[idx]);
        data[p] = fr;
        data[p + 1] = fg;
        data[p + 2] = fb;
        data[p + 3] = 255;
        continue;
      }

      let r = smoothR[idx];
      let g = smoothG[idx];
      let b = smoothB[idx];
      let a = Math.round(def.opacity * 255);

      // Continuous 2D surface normal from smoothOcc (silky anti-aliased menisci & glass rims!)
      const oL = x > 0 ? smoothOcc[idx - 1] : 0;
      const oR = x < cols - 1 ? smoothOcc[idx + 1] : 0;
      const oU = y > 0 ? smoothOcc[idx - cols] : 0;
      const oD = y < rows - 1 ? smoothOcc[idx + cols] : 0;

      const occL = x > 0 && cells[idx - 1] !== ID_EMPTY ? 1 : 0;
      const occR = x < cols - 1 && cells[idx + 1] !== ID_EMPTY ? 1 : 0;
      const occU = y > 0 && cells[idx - cols] !== ID_EMPTY ? 1 : 0;
      const occD = y < rows - 1 && cells[idx + cols] !== ID_EMPTY ? 1 : 0;
      const crowd = occL + occR + occU + occD;

      const sameU = y > 0 && cells[idx - cols] === cid;
      const sameD = y < rows - 1 && cells[idx + cols] === cid;
      const sameL = x > 0 && cells[idx - 1] === cid;
      const sameR = x < cols - 1 && cells[idx + 1] === cid;

      // Smooth continuous surface normal pointing outward
      const nx = (oL - oR) * 1.45;
      const ny = (oU - oD) * 1.45;
      // Overhead-left studio optical bench key illumination
      const ndotl = nx * -0.56 + ny * -0.83;

      const gNorm = (grain[idx] / 255) - 0.5;
      const opt = def.optics;
      const edgeSoft = Math.min(1, smoothOcc[idx] * 1.45);

      if (opt === 'translucent' || opt === 'pigment' || opt === 'iridescent') {
        const depth = ++colFluidDepth[x];
        // Beer-Lambert depth optical density: thin films look luminous & translucent, deep pools look rich & deep!
        const beer = Math.exp(-depth * (opt === 'pigment' ? 0.018 : 0.009));
        const depthShade = 0.56 + 0.44 * beer;

        if (isLightTable && opt === 'translucent') {
          const absorb = 1 - Math.exp(-depth * 0.028 - (1 - def.opacity) * 0.32);
          r = clampByte(246 * (1 - absorb * 0.58) + r * absorb * 0.58);
          g = clampByte(248 * (1 - absorb * 0.58) + g * absorb * 0.58);
          b = clampByte(250 * (1 - absorb * 0.58) + b * absorb * 0.58);
        } else {
          r = clampByte(r * depthShade);
          g = clampByte(g * depthShade);
          b = clampByte(b * depthShade);
        }

        // Smooth continuous Fresnel meniscus highlight + sub-meniscus internal refraction trough
        if (ndotl > 0.24) {
          const spec = (isLightTable ? 44 : 84) * Math.min(1, (ndotl - 0.24) * 1.9);
          r = clampByte(r + spec);
          g = clampByte(g + spec + 4);
          b = clampByte(b + spec + 10);
          a = Math.min(255, a + Math.round(spec));
        } else if (y > 1 && smoothOcc[idx - cols] < 0.72) {
          r = clampByte(r * 0.8);
          g = clampByte(g * 0.82);
          b = clampByte(b * 0.86);
        } else if (!sameL || !sameR) {
          const rim = ndotl > 0 ? 28 : -18;
          r = clampByte(r + rim);
          g = clampByte(g + rim);
          b = clampByte(b + rim + 4);
        }

        // Thin-film hydrocarbon iridescence on oils & soap
        if (opt === 'iridescent') {
          const phase = x * 0.14 + y * 0.1 + depth * 0.22 + tickPhase * 0.18;
          const iridStrength = smoothOcc[idx] < 0.88 || !sameL || !sameR ? 30 : 12;
          r = clampByte(r + Math.sin(phase) * iridStrength);
          g = clampByte(g + Math.sin(phase + 2.1) * iridStrength);
          b = clampByte(b + Math.sin(phase + 4.2) * iridStrength);
        }

        // Increase optical opacity smoothly with depth & anti-alias outer perimeter
        a = clampByte((a + Math.min(115, depth * 2.1)) * edgeSoft);
      } else if (opt === 'metallic') {
        // Real metallic liquid & brushed alloy optics using continuous normal
        const refl = ndotl * 0.9 + Math.sin(x * 0.15 + y * 0.06 + gNorm * 2.5) * 0.2;
        if (ndotl > 0.34) {
          const hi = Math.min(1, (ndotl - 0.34) * 2.1);
          r = clampByte(r * (1 - hi * 0.35) + 122 * hi);
          g = clampByte(g * (1 - hi * 0.35) + 126 * hi);
          b = clampByte(b * (1 - hi * 0.35) + 134 * hi);
        } else if (ndotl < -0.28) {
          r = clampByte(r * 0.46);
          g = clampByte(g * 0.48);
          b = clampByte(b * 0.52);
        } else {
          const mult = 0.74 + refl * 0.46;
          r = clampByte(r * mult);
          g = clampByte(g * mult);
          b = clampByte(b * mult + 4);
        }
        colFluidDepth[x] = 0;
        a = clampByte(255 * Math.min(1, smoothOcc[idx] * 1.65));
      } else if (opt === 'crystalline') {
        const caustic = colFluidDepth[x] > 3 ? 28 : 0;
        const facet = gNorm > 0.34 ? 42 : gNorm < -0.34 ? -24 : gNorm * 22;
        const rim = ndotl * 32;
        r = clampByte(r + facet + rim + caustic);
        g = clampByte(g + facet + rim + caustic);
        b = clampByte(b + facet + rim + caustic + 6);
        colFluidDepth[x] = Math.max(0, colFluidDepth[x] - 4);
        a = clampByte(a * Math.min(1, smoothOcc[idx] * 1.6));
      } else if (opt === 'matte') {
        const caustic = colFluidDepth[x] > 3 && !sameU ? 24 : 0;
        const ao = crowd === 4 && sameU && sameD ? -14 : ndotl * 28;
        const tex = gNorm * 20;
        r = clampByte(r + tex + ao + caustic);
        g = clampByte(g + tex + ao + caustic);
        b = clampByte(b + tex + ao + caustic);
        colFluidDepth[x] = 0;
        a = clampByte(a * Math.min(1, smoothOcc[idx] * 1.65));
      } else if (opt === 'vapor') {
        const lf = Math.min(1, life[idx] / 120);
        a = clampByte(def.opacity * 225 * lf * smoothOcc[idx]);
        if (isLightTable) {
          r = clampByte(r * 0.78);
          g = clampByte(g * 0.8);
          b = clampByte(b * 0.84);
        }
      } else if (opt === 'emissive') {
        if (def.phase === 'plasma') {
          const lf = Math.min(1, life[idx] / 36);
          a = clampByte((75 + lf * 180) * edgeSoft);
        }
      }

      // Physical Planck blackbody glow overlay for ANY substance heated > 500°C!
      const cellTemp = temp[idx];
      let glowBoost = 0;
      if (cellTemp > 500) {
        const [br, bgC, bb, ba] = blackbodyGlow(cellTemp);
        r = clampByte(r * (1 - ba) + br * ba);
        g = clampByte(g * (1 - ba) + bgC * ba);
        b = clampByte(b * (1 - ba) + bb * ba);
        glowBoost = ba * 0.62;
      } else if (opt === 'emissive') {
        glowBoost = 0.34;
      }

      // Subtle contact shadow on light-table backdrop along bottom edges of dense matter
      if (isLightTable && !occD && def.phase !== 'gas' && def.phase !== 'plasma') {
        r = clampByte(r * 0.82);
        g = clampByte(g * 0.82);
        b = clampByte(b * 0.84);
      }

      data[p] = r;
      data[p + 1] = g;
      data[p + 2] = b;
      data[p + 3] = a;

      // Feed restrained physical optical halation ONLY for genuinely luminous/hot cells
      if (gData && glowBoost > 0.05 && !isLightTable) {
        const gxHalf = Math.min(gw - 1, x >> 1);
        const gp = (gyHalf * gw + gxHalf) * 4;
        gData[gp] = Math.min(255, gData[gp] + Math.round(r * glowBoost));
        gData[gp + 1] = Math.min(255, gData[gp + 1] + Math.round(g * glowBoost));
        gData[gp + 2] = Math.min(255, gData[gp + 2] + Math.round(b * glowBoost));
        gData[gp + 3] = Math.min(255, gData[gp + 3] + Math.round(180 * glowBoost));
      }
    }
  }

  octx.putImageData(state.imageData, 0, 0);

  ctx.save();
  // Smooth high-resolution optical compositing (eliminates blocky pixels!)
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(state.offscreen, 0, 0, width, height);

  // Subtle physical thermal/bioluminescent halation pass (never muddy, skipped on white light table)
  if (gctx && state.glowCanvas && state.glowData && !isLightTable && !isThermal) {
    gctx.putImageData(state.glowData, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.42;
    ctx.filter = 'blur(9px)';
    ctx.drawImage(state.glowCanvas, 0, 0, width, height);
    ctx.filter = 'none';
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  }

  // Render live physical reaction FX (shockwave flash rings, translucent bubbles, hot sparks, mist)
  if (state.reactionFx.length > 0 && !isThermal) {
    for (let i = 0; i < state.reactionFx.length; i += 1) {
      const fx = state.reactionFx[i];
      const lifeRatio = Math.max(0, 1 - fx.age / fx.maxAge);
      const px = fx.nx * width;
      const py = fx.ny * height;

      if (fx.kind === 'ring') {
        const radPx = fx.radius * Math.min(width, height);
        ctx.save();
        ctx.strokeStyle = fx.color;
        ctx.globalAlpha = lifeRatio * 0.82;
        ctx.lineWidth = Math.max(1.2, 3.2 * lifeRatio);
        ctx.beginPath();
        ctx.arc(px, py, radPx, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (fx.kind === 'bubble') {
        ctx.save();
        ctx.globalAlpha = lifeRatio * (isLightTable ? 0.85 : 0.72);
        ctx.strokeStyle = isLightTable ? 'rgba(15, 23, 42, 0.55)' : fx.color;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(px, py, fx.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = isLightTable ? 'rgba(255, 255, 255, 0.72)' : 'rgba(255, 255, 255, 0.22)';
        ctx.fill();
        // Crisp optical specular catchlight on top-left of each gas bubble
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(px - fx.radius * 0.34, py - fx.radius * 0.34, Math.max(0.8, fx.radius * 0.25), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (fx.kind === 'spark') {
        ctx.save();
        ctx.globalAlpha = lifeRatio;
        ctx.strokeStyle = fx.color;
        ctx.lineWidth = fx.radius;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px - fx.vx * width * 0.035, py - fx.vy * height * 0.035);
        ctx.stroke();
        ctx.restore();
      } else if (fx.kind === 'mist') {
        ctx.save();
        ctx.globalAlpha = lifeRatio * (isLightTable ? 0.22 : 0.26);
        const grad = ctx.createRadialGradient(px, py, 1, px, py, fx.radius);
        grad.addColorStop(0, fx.color);
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, fx.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  // Subtle cuvette optical glass edge reflection & millimeter calibration ticks
  const glassEdge = ctx.createLinearGradient(0, 0, width, 0);
  const edgeAlpha = isLightTable ? 0.08 : 0.06;
  glassEdge.addColorStop(0, `rgba(255,255,255,${edgeAlpha})`);
  glassEdge.addColorStop(0.03, 'rgba(255,255,255,0)');
  glassEdge.addColorStop(0.97, 'rgba(255,255,255,0)');
  glassEdge.addColorStop(1, `rgba(255,255,255,${edgeAlpha})`);
  ctx.fillStyle = glassEdge;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = isLightTable ? 'rgba(15, 23, 42, 0.16)' : 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1;
  for (let y = 32; y < height - 20; y += 32) {
    ctx.beginPath();
    ctx.moveTo(12, y);
    ctx.lineTo(y % 96 === 0 ? 28 : 18, y);
    ctx.stroke();
  }

  // Suppress unused variable warning for bgLum cleanly
  if (bgLum < 0) ctx.globalAlpha = 1;

  ctx.restore();
}
