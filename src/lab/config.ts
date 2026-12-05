import { CHAPTERS, type ChapterStyleId } from '../data/chapters';

export interface LabPalette {
  id: string;
  name: string;
  bg: string;
  primary: string;
  secondary: string;
  accent: string;
  muted: string;
}

export interface LabParams {
  style: ChapterStyleId;
  paletteId: string;
  intensity: number;
  speed: number;
  density: number;
  paused: boolean;
}

export const LAB_PALETTES: readonly LabPalette[] = [
  {
    id: 'torch-abyss',
    name: 'Torch & Teal',
    bg: '#0c0a08',
    primary: '#e69138',
    secondary: '#19c4b0',
    accent: '#f5f2ed',
    muted: '#5e4b3c',
  },
  {
    id: 'electric-cavern',
    name: 'Abyssal Teal',
    bg: '#070b0b',
    primary: '#19c4b0',
    secondary: '#8a5cf6',
    accent: '#d8fff9',
    muted: '#1d4d49',
  },
  {
    id: 'ultraviolet-rift',
    name: 'Ultraviolet',
    bg: '#0a080f',
    primary: '#8a5cf6',
    secondary: '#e69138',
    accent: '#ece4ff',
    muted: '#3e2d68',
  },
  {
    id: 'obsidian-mono',
    name: 'Obsidian Mono',
    bg: '#0b0a09',
    primary: '#f5f2ed',
    secondary: '#9d968d',
    accent: '#ffffff',
    muted: '#3d3934',
  },
  {
    id: 'thermal-magma',
    name: 'Magma Core',
    bg: '#0d0807',
    primary: '#f97316',
    secondary: '#facc15',
    accent: '#fff7ed',
    muted: '#692a14',
  },
  {
    id: 'spectral-prism',
    name: 'Spectral Prism',
    bg: '#09090c',
    primary: '#22d3ee',
    secondary: '#c084fc',
    accent: '#fbbf24',
    muted: '#334155',
  },
] as const;

export const LAB_BOUNDS = {
  intensity: { min: 0.2, max: 2.0, step: 0.05, default: 1.0 },
  speed: { min: 0.1, max: 2.5, step: 0.05, default: 1.0 },
  density: { min: 0.2, max: 2.0, step: 0.05, default: 1.0 },
} as const;

export function createDefaultLabParams(style: ChapterStyleId = 'spirograph'): LabParams {
  return {
    style,
    paletteId: LAB_PALETTES[0].id,
    intensity: LAB_BOUNDS.intensity.default,
    speed: LAB_BOUNDS.speed.default,
    density: LAB_BOUNDS.density.default,
    paused: false,
  };
}

export function clampParam(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Number(value.toFixed(2))));
}

export function sanitizeLabParams(params: LabParams): LabParams {
  return {
    ...params,
    intensity: clampParam(params.intensity, LAB_BOUNDS.intensity.min, LAB_BOUNDS.intensity.max),
    speed: clampParam(params.speed, LAB_BOUNDS.speed.min, LAB_BOUNDS.speed.max),
    density: clampParam(params.density, LAB_BOUNDS.density.min, LAB_BOUNDS.density.max),
  };
}

export function getPaletteById(id: string): LabPalette {
  return LAB_PALETTES.find((p) => p.id === id) ?? LAB_PALETTES[0];
}

export function getNextStyleId(current: ChapterStyleId, direction: 1 | -1): ChapterStyleId {
  const idx = CHAPTERS.findIndex((c) => c.id === current);
  if (idx === -1) return CHAPTERS[0].id;
  const nextIdx = (idx + direction + CHAPTERS.length) % CHAPTERS.length;
  return CHAPTERS[nextIdx].id;
}
