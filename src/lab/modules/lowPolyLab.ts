export type LowPolyWorldId = 'planet' | 'island' | 'relic' | 'peaks';
export type LowPolyBiomeId = 'earth' | 'volcanic' | 'glacial' | 'crystal';
export type LowPolyFinishId = 'papercraft' | 'gem' | 'obsidian' | 'hologram';

export interface LowPolySettings {
  world: LowPolyWorldId;
  biome: LowPolyBiomeId;
  finish: LowPolyFinishId;
  subdivision: number; // 1 .. 4
  relief: number; // 0.1 .. 1.6
  seaLevel: number; // -0.25 .. 0.35
  shatterForce: number; // 0.2 .. 2.0
  wireframeOverlay: boolean;
  autoOrbit: boolean;
}

export interface SeismicShockwave {
  ox: number;
  oy: number;
  oz: number;
  age: number;
  strength: number;
}

export interface LowPolyWorldMeta {
  id: LowPolyWorldId;
  label: string;
  desc: string;
}

export const LOW_POLY_WORLDS: readonly LowPolyWorldMeta[] = [
  { id: 'planet', label: 'Procedural Planet', desc: 'Live sea-level, continents, orbiting moon & faceted clouds' },
  { id: 'island', label: 'Floating Island', desc: 'Tapered sky-island with magma crater, pines & monoliths' },
  { id: 'relic', label: 'Crystal Relic', desc: 'Nested geodesic monolith with glowing core & gyro rings' },
  { id: 'peaks', label: 'Alpine Peaks', desc: 'Papercraft mountain range with valley lake & fracture waves' },
] as const;

export const LOW_POLY_BIOMES: readonly { id: LowPolyBiomeId; label: string; bgHex: string }[] = [
  { id: 'earth', label: 'Biosphere', bgHex: '#0b1420' },
  { id: 'volcanic', label: 'Magma Core', bgHex: '#150b08' },
  { id: 'glacial', label: 'Arctic Ice', bgHex: '#0b1522' },
  { id: 'crystal', label: 'Amethyst', bgHex: '#120b1d' },
] as const;

export const LOW_POLY_FINISHES: readonly { id: LowPolyFinishId; label: string }[] = [
  { id: 'papercraft', label: 'Papercraft Matte' },
  { id: 'gem', label: 'Faceted Crystal' },
  { id: 'obsidian', label: 'Brushed Obsidian' },
  { id: 'hologram', label: 'Hologram Mesh' },
] as const;

export function createDefaultLowPolySettings(): LowPolySettings {
  return {
    world: 'planet',
    biome: 'earth',
    finish: 'papercraft',
    subdivision: 3,
    relief: 0.78,
    seaLevel: 0.02,
    shatterForce: 1.0,
    wireframeOverlay: false,
    autoOrbit: true,
  };
}

/** Deterministic 3D trig-lattice FBM noise (zero dependencies, fast & continuous) */
export function fbm3D(x: number, y: number, z: number): number {
  let sum = 0;
  let amp = 0.55;
  let freq = 1.65;
  for (let oct = 0; oct < 4; oct += 1) {
    const n =
      Math.sin(x * freq + Math.cos(y * freq * 1.13 + z * 0.7)) *
      Math.cos(y * freq * 0.94 + Math.sin(z * freq * 1.21 - x * 0.6)) *
      Math.cos(z * freq * 1.07 - Math.sin(x * freq * 0.88 + y * 0.5));
    sum += n * amp;
    freq *= 2.04;
    amp *= 0.48;
  }
  return sum;
}

/** Returns [r, g, b] in 0..1 for a given elevation above seaLevel & biome */
export function getBiomeFacetColor(
  heightAboveSea: number,
  biome: LowPolyBiomeId,
  faceSeed: number,
): [number, number, number] {
  const jitter = (faceSeed - 0.5) * 0.045;
  const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

  let r = 0.5;
  let g = 0.5;
  let b = 0.5;

  if (biome === 'earth') {
    if (heightAboveSea < -0.02) {
      r = 0.07; g = 0.34; b = 0.56; // Deep ocean
    } else if (heightAboveSea < 0.04) {
      r = 0.84; g = 0.74; b = 0.52; // Coastal sand
    } else if (heightAboveSea < 0.18) {
      r = 0.19; g = 0.56; b = 0.33; // Lush forest
    } else if (heightAboveSea < 0.32) {
      r = 0.44; g = 0.42; b = 0.39; // Alpine basalt rock
    } else {
      r = 0.93; g = 0.95; b = 0.98; // Snow peak
    }
  } else if (biome === 'volcanic') {
    if (heightAboveSea < 0.0) {
      r = 0.96; g = 0.34; b = 0.06; // Molten magma sea
    } else if (heightAboveSea < 0.12) {
      r = 0.18; g = 0.16; b = 0.17; // Obsidian crust
    } else if (heightAboveSea < 0.28) {
      r = 0.32; g = 0.22; b = 0.2; // Scorched basalt
    } else {
      r = 0.98; g = 0.66; b = 0.18; // Glowing crater rim
    }
  } else if (biome === 'glacial') {
    if (heightAboveSea < 0.0) {
      r = 0.08; g = 0.26; b = 0.44; // Arctic fjord
    } else if (heightAboveSea < 0.14) {
      r = 0.52; g = 0.82; b = 0.92; // Glacial blue ice
    } else if (heightAboveSea < 0.28) {
      r = 0.78; g = 0.89; b = 0.96; // Packed snow
    } else {
      r = 0.95; g = 0.98; b = 1.0; // Pure frost crest
    }
  } else {
    // Amethyst / Alien Crystal
    if (heightAboveSea < 0.0) {
      r = 0.1; g = 0.16; b = 0.36;
    } else if (heightAboveSea < 0.14) {
      r = 0.1; g = 0.66; b = 0.64; // Electric teal crystal
    } else if (heightAboveSea < 0.28) {
      r = 0.52; g = 0.24; b = 0.78; // Amethyst facet
    } else {
      r = 0.92; g = 0.44; b = 0.78; // Rose quartz spire
    }
  }

  return [clamp01(r + jitter), clamp01(g + jitter), clamp01(b + jitter)];
}

/**
 * Computes seismic fracture displacement magnitude for a triangle face at (cx,cy,cz)
 * given active shockwaves (0 when calm, peaks smoothly as the wave front passes, then snaps back).
 */
export function evaluateSeismicDisplacement(
  cx: number,
  cy: number,
  cz: number,
  waves: readonly SeismicShockwave[],
): number {
  let total = 0;
  for (let i = 0; i < waves.length; i += 1) {
    const w = waves[i];
    const dist = Math.hypot(cx - w.ox, cy - w.oy, cz - w.oz);
    const waveFront = w.age * 3.4;
    const band = Math.exp(-Math.pow((dist - waveFront) / 0.85, 2));
    const decay = Math.exp(-w.age * 1.15);
    const ringBounce = Math.abs(Math.sin(Math.max(0, w.age * 5.2 - dist * 1.4))) * 0.35 + 0.65;
    total += band * decay * ringBounce * w.strength * 0.78;
  }
  return Math.min(1.65, total);
}

export function stepSeismicWaves(waves: SeismicShockwave[], dt: number): void {
  const safeDt = Math.min(0.05, Math.max(0.008, dt));
  for (let i = waves.length - 1; i >= 0; i -= 1) {
    waves[i].age += safeDt;
    if (waves[i].age > 3.2) {
      waves.splice(i, 1);
    }
  }
}
