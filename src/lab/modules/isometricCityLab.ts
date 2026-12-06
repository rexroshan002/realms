/* ==========================================================================
   MODULE 15 — 3D ISOMETRIC METROPOLIS BUILDER (PURE CITY LOGIC & GENERATOR)
   Zoning rules, procedural skyline generation, architectural palettes,
   time-of-day lighting curves, and live city metrics.
   ========================================================================== */

export type CityThemeId = 'brutalist' | 'neo-tokyo' | 'terracotta' | 'blueprint';
export type CityBuildTool = 'tower' | 'spire' | 'park' | 'canal' | 'bulldoze';
export type CityCellKind = 'road' | 'tower' | 'spire' | 'park' | 'canal' | 'plaza';

export interface CityCell {
  gx: number;
  gz: number;
  kind: CityCellKind;
  level: number; // 1..5 height tier
  variant: number; // 0..3 rooftop architectural detail
  accentSeed: number;
}

export interface IsometricCitySettings {
  theme: CityThemeId;
  buildTool: CityBuildTool;
  timeOfDay: number; // 0..24 hours (21.5 = luminous dusk/night)
  trafficDensity: number; // 0..1.5
  skylineScale: number; // 0.5..1.7
  cameraQuarter: number; // 0..3 (90 deg isometric views)
  zoom: number; // 0.7..1.6
  autoOrbit: boolean;
  seed: number;
}

export interface CityThemePalette {
  id: CityThemeId;
  label: string;
  bgNight: number;
  bgDay: number;
  slabColor: number;
  roadColor: number;
  buildingColors: readonly number[];
  windowWarm: number;
  windowCool: number;
  accentNeon: number;
  foliage: number;
  water: number;
}

export const CITY_THEMES: readonly CityThemePalette[] = [
  {
    id: 'brutalist',
    label: 'Obsidian Brutalist',
    bgNight: 0x0b0a0c,
    bgDay: 0x262930,
    slabColor: 0x1a191b,
    roadColor: 0x121215,
    buildingColors: [0x2a292d, 0x38363c, 0x212125, 0x454148],
    windowWarm: 0xf59e0b,
    windowCool: 0x19c4b0,
    accentNeon: 0xe69138,
    foliage: 0x2d6a4f,
    water: 0x0e4d64,
  },
  {
    id: 'neo-tokyo',
    label: 'Neo-Tokyo Night',
    bgNight: 0x070a14,
    bgDay: 0x1b2438,
    slabColor: 0x141826,
    roadColor: 0x0d101b,
    buildingColors: [0x1f2538, 0x2b3248, 0x181d2c, 0x353b54],
    windowWarm: 0xff6b9d,
    windowCool: 0x22d3ee,
    accentNeon: 0x38bdf8,
    foliage: 0x10b981,
    water: 0x0b3b5c,
  },
  {
    id: 'terracotta',
    label: 'Sunlit Terracotta',
    bgNight: 0x171110,
    bgDay: 0xd9cbb8,
    slabColor: 0x8f7e6d,
    roadColor: 0x47413c,
    buildingColors: [0xc97b58, 0xd8a47f, 0xb56547, 0xe2c7a8],
    windowWarm: 0xfde68a,
    windowCool: 0x38bdf8,
    accentNeon: 0xf59e0b,
    foliage: 0x4d7c4f,
    water: 0x2b7a8c,
  },
  {
    id: 'blueprint',
    label: 'Nordic Blueprint',
    bgNight: 0x071424,
    bgDay: 0x122b49,
    slabColor: 0x0e223a,
    roadColor: 0x08192e,
    buildingColors: [0x1b3c64, 0x254f80, 0x143052, 0x32659c],
    windowWarm: 0xfef08a,
    windowCool: 0x7dd3fc,
    accentNeon: 0x38bdf8,
    foliage: 0x2dd4bf,
    water: 0x0c4a6e,
  },
];

export const CITY_GRID_SIZE = 9; // 9x9 modular city blocks

export function createDefaultIsometricCitySettings(): IsometricCitySettings {
  return {
    theme: 'brutalist',
    buildTool: 'tower',
    timeOfDay: 20.5,
    trafficDensity: 1.0,
    skylineScale: 1.0,
    cameraQuarter: 0,
    zoom: 1.0,
    autoOrbit: true,
    seed: 108,
  };
}

function makeRng(seed: number): () => number {
  let s = (seed * 2654435761) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function generateCityGrid(seed: number, gridSize = CITY_GRID_SIZE): CityCell[] {
  const rng = makeRng(seed + 19);
  const cells: CityCell[] = [];
  const mid = Math.floor(gridSize / 2);

  for (let gz = 0; gz < gridSize; gz += 1) {
    for (let gx = 0; gx < gridSize; gx += 1) {
      // Cross-boulevard road grid at indices 2 and 6
      const isRoad = gx === 2 || gx === gridSize - 3 || gz === 2 || gz === gridSize - 3;
      if (isRoad) {
        cells.push({ gx, gz, kind: 'road', level: 0, variant: 0, accentSeed: rng() });
        continue;
      }

      const distFromCore = Math.hypot(gx - mid, gz - mid);
      const r = rng();

      if (gx === mid && gz === mid) {
        cells.push({ gx, gz, kind: 'spire', level: 5, variant: 0, accentSeed: rng() });
      } else if (gz === gridSize - 1 && gx > 2 && gx < gridSize - 3) {
        cells.push({ gx, gz, kind: 'canal', level: 0, variant: 0, accentSeed: rng() });
      } else if (r < 0.16) {
        cells.push({ gx, gz, kind: 'park', level: 1, variant: Math.floor(rng() * 3), accentSeed: rng() });
      } else if (r < 0.25 && distFromCore < 2.6) {
        cells.push({
          gx,
          gz,
          kind: 'spire',
          level: Math.min(5, Math.max(3, Math.round(5 - distFromCore * 0.65))),
          variant: Math.floor(rng() * 4),
          accentSeed: rng(),
        });
      } else {
        const baseLvl = Math.max(1, Math.min(5, Math.round(4.6 - distFromCore * 0.72 + (rng() - 0.35) * 1.8)));
        cells.push({
          gx,
          gz,
          kind: 'tower',
          level: baseLvl,
          variant: Math.floor(rng() * 4),
          accentSeed: rng(),
        });
      }
    }
  }
  return cells;
}

/** Pure interaction reducer: clicking any plot applies the selected urban tool. */
export function applyCityBuildTool(
  grid: CityCell[],
  gx: number,
  gz: number,
  tool: CityBuildTool,
): CityCell[] {
  return grid.map((cell) => {
    if (cell.gx !== gx || cell.gz !== gz) return cell;
    if (cell.kind === 'road') return cell; // Preserve main transit boulevards

    if (tool === 'bulldoze') {
      return { ...cell, kind: 'plaza', level: 0 };
    }
    if (tool === 'park' || tool === 'canal') {
      return { ...cell, kind: tool, level: 1 };
    }
    // Tower or Spire: upgrade level 1..5 cyclically if already same kind
    if (cell.kind === tool) {
      const nextLevel = cell.level >= 5 ? 1 : cell.level + 1;
      return { ...cell, level: nextLevel, variant: (cell.variant + 1) % 4 };
    }
    return { ...cell, kind: tool, level: tool === 'spire' ? 4 : 2 };
  });
}

export function computeCityMetrics(grid: CityCell[]): {
  towers: number;
  parks: number;
  population: number;
  nightGlowFactor: number;
} {
  let towers = 0;
  let parks = 0;
  let population = 0;
  for (let i = 0; i < grid.length; i += 1) {
    const c = grid[i];
    if (c.kind === 'tower' || c.kind === 'spire') {
      towers += 1;
      population += c.level * (c.kind === 'spire' ? 680 : 420);
    } else if (c.kind === 'park') {
      parks += 1;
    }
  }
  return { towers, parks, population, nightGlowFactor: 1 };
}

/** Computes daylight blend (0 = midnight, 1 = noon) from 24-hour clock. */
export function computeDaylightFactor(timeOfDay: number): number {
  const h = ((timeOfDay % 24) + 24) % 24;
  // Peaks at 13:00, darkest around 01:00
  const raw = Math.cos(((h - 13) / 12) * Math.PI) * 0.5 + 0.5;
  return Math.max(0, Math.min(1, raw));
}
