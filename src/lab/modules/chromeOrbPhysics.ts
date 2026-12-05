export type ChromeEnvId = 'dark-matter' | 'alien-mercury' | 'torch-obsidian' | 'iridescent';

export interface ChromeEnv {
  id: ChromeEnvId;
  name: string;
  baseHex: string;
  emissiveHex: string;
  keyLightHex: string;
  rimLightHex: string;
  chamberBgHex: string;
  iridescence: number;
}

export const CHROME_ENVS: readonly ChromeEnv[] = [
  {
    id: 'dark-matter',
    name: 'Dark Matter',
    baseHex: '#12151c',
    emissiveHex: '#070a10',
    keyLightHex: '#ffd79a',
    rimLightHex: '#38bdf8',
    chamberBgHex: '#07080a',
    iridescence: 0.42,
  },
  {
    id: 'alien-mercury',
    name: 'Liquid Chrome',
    baseHex: '#d5dde6',
    emissiveHex: '#071012',
    keyLightHex: '#ffffff',
    rimLightHex: '#19c4b0',
    chamberBgHex: '#070a0b',
    iridescence: 0.16,
  },
  {
    id: 'torch-obsidian',
    name: 'Torch Obsidian',
    baseHex: '#261b14',
    emissiveHex: '#140903',
    keyLightHex: '#ffbe6b',
    rimLightHex: '#e69138',
    chamberBgHex: '#0a0705',
    iridescence: 0.28,
  },
  {
    id: 'iridescent',
    name: 'Ferrofluid Alloy',
    baseHex: '#1b1629',
    emissiveHex: '#0e061a',
    keyLightHex: '#e0f2fe',
    rimLightHex: '#a78bfa',
    chamberBgHex: '#07060b',
    iridescence: 1.0,
  },
] as const;

export interface ChromeOrbSettings {
  envId: ChromeEnvId;
  solidificationRate: number; // 0.35 (very slow viscous melt recovery) .. 1.6 (faster return)
  viscosity: number; // 0.45 .. 2.0 (thickness of semi-liquid folds & ferrofluid lobes)
  hoverFloat: number; // 0 .. 1.8 (levitation drift)
}

export interface OrbImpulse3D {
  nx: number;
  ny: number;
  nz: number;
  age: number;
  strength: number;
}

export interface ChromeOrbState {
  impulses: OrbImpulse3D[];
  fluidity: number; // 0 = perfectly calm mirror-solid sphere, 1 = agitated semi-liquid dark matter
  time: number;
  touchCooldown: number;
}

export function createDefaultChromeSettings(): ChromeOrbSettings {
  return {
    envId: 'dark-matter',
    solidificationRate: 0.68,
    viscosity: 1.25,
    hoverFloat: 0.65,
  };
}

export function getChromeEnv(id: ChromeEnvId): ChromeEnv {
  return CHROME_ENVS.find((e) => e.id === id) ?? CHROME_ENVS[0];
}

export function createChromeOrbState(): ChromeOrbState {
  return {
    impulses: [],
    fluidity: 0, // Perfectly still solid chrome sphere until explicitly touched!
    time: 0,
    touchCooldown: 0,
  };
}

/**
 * Touches the 3D viscoelastic orb at unit normal (nx, ny, nz):
 * yields the solid surface into a heavy semi-liquid dark-matter state (no electric shock arcs)
 * that then slowly solidifies back into a flawless sphere.
 */
export function touchChromeOrb3D(
  state: ChromeOrbState,
  nx: number,
  ny: number,
  nz: number,
  strength: number,
): void {
  const len = Math.hypot(nx, ny, nz) || 1;
  const ux = nx / len;
  const uy = ny / len;
  const uz = nz / len;

  state.impulses.push({
    nx: ux,
    ny: uy,
    nz: uz,
    age: 0,
    strength: Math.max(0.3, Math.min(2.0, strength)),
  });
  if (state.impulses.length > 8) {
    state.impulses.shift();
  }

  // Smoothly transition into heavy semi-liquid state (recovers VERY slowly back to solid!)
  state.fluidity = Math.min(1.0, state.fluidity + 0.58 * strength);
}

/**
 * Advances the slow viscoelastic non-Newtonian solid-liquid recovery physics.
 */
export function stepChromeOrbPhysics(
  state: ChromeOrbState,
  dt: number,
  settings: ChromeOrbSettings,
): void {
  const step = Math.min(0.045, Math.max(0.005, dt));
  state.time += step;
  state.touchCooldown = Math.max(0, state.touchCooldown - step);

  // Slowly re-solidifies all the way back to 0 (completely calm solid sphere when untouched)
  const decayRate = 0.26 * settings.solidificationRate;
  state.fluidity *= Math.exp(-decayRate * step);
  if (state.fluidity < 0.002 && state.impulses.length === 0) {
    state.fluidity = 0;
  }

  // Age impulses and expire only after full slow solid-liquid recovery (~6-10s)
  for (let i = state.impulses.length - 1; i >= 0; i -= 1) {
    const imp = state.impulses[i];
    imp.age += step;
    const effectiveFade = Math.exp(-imp.age * 0.42 * settings.solidificationRate);
    if (effectiveFade < 0.012) {
      state.impulses.splice(i, 1);
    }
  }
}

/**
 * Smooth 3D pseudo-organic ferrofluid turbulence function tuned for glossy liquid-metal reflections.
 */
function ferrofluidField(x: number, y: number, z: number, t: number): number {
  const a = Math.sin(x * 2.4 + t * 0.95) * Math.cos(y * 2.3 - t * 0.78) * Math.sin(z * 2.5 + t * 0.65);
  const b = Math.sin((x + y) * 3.8 - t * 1.35) * Math.cos((y - z) * 3.6 + t * 1.05) * 0.45;
  const c = Math.cos((x - z) * 5.2 + t * 1.65) * 0.14;
  return a + b + c;
}

/**
 * Computes exact 3D radial displacement for any unit sphere vertex (nx, ny, nz).
 * Strictly zero when untouched; yields smoothly into a semi-liquid indentation + slow creeping
 * meniscus wave and lobes on touch, then gradually solidifies back to a flawless sphere.
 */
export function evaluateOrbVertexDisplacement(
  nx: number,
  ny: number,
  nz: number,
  state: ChromeOrbState,
  settings: ChromeOrbSettings,
): number {
  if (state.fluidity < 0.002 && state.impulses.length === 0) {
    return 0;
  }

  const t = state.time;
  const visc = settings.viscosity;
  const rate = settings.solidificationRate;

  // Fluid surface undulation exists ONLY while agitated (zero when calm solid!)
  const fbm = ferrofluidField(nx, ny, nz, t * (0.7 + state.fluidity * 0.55));
  let disp = fbm * (Math.pow(state.fluidity, 1.45) * 0.135 * visc);

  for (let i = 0; i < state.impulses.length; i += 1) {
    const imp = state.impulses[i];
    const dot = Math.max(-1, Math.min(1, nx * imp.nx + ny * imp.ny + nz * imp.nz));
    const angle = Math.acos(dot);

    const rise = 1 - Math.exp(-imp.age * 15);
    const slowDecay = Math.exp(-imp.age * 0.44 * rate);
    const env = rise * slowDecay * imp.strength;

    // 1) Deep viscous dimple/indentation at exact touch point that slowly levels back out
    const crater = -Math.exp(-(angle * angle) / 0.24) * 0.30 * env;

    // 2) Thick creeping semi-liquid meniscus wave traveling slowly over the 3D sphere
    const waveFront = imp.age * (1.12 / Math.max(0.5, visc * 0.85));
    const distFromWave = angle - waveFront;
    const waveEnvelope = Math.exp(-(distFromWave * distFromWave) / 0.22);
    const liquidCrest = Math.cos(distFromWave * 6.4) * waveEnvelope * 0.105 * visc * env;

    // 3) Smooth Dark-Netflix ferrofluid tendril lobes blooming around the disturbed semi-liquid rim
    const rimZone = Math.exp(-Math.pow(angle - 0.58, 2) / 0.28);
    const lobeNoise = Math.max(0, ferrofluidField(nx * 1.25, ny * 1.25, nz * 1.25, t * 1.2));
    const tendrils = rimZone * lobeNoise * 0.14 * visc * env;

    disp += crater + liquidCrest + tendrils;
  }

  return Math.max(-0.42, Math.min(0.38, disp));
}

export function getOrbMaxDeformation(state: ChromeOrbState, settings: ChromeOrbSettings): number {
  if (state.fluidity < 0.002 && state.impulses.length === 0) return 0;
  let maxAbs = 0;
  const probes: [number, number, number][] = [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
    [0.577, 0.577, 0.577],
    [-0.577, 0.577, 0.577],
    [0.577, -0.577, 0.577],
  ];
  for (const imp of state.impulses) {
    probes.push([imp.nx, imp.ny, imp.nz]);
  }
  for (const [x, y, z] of probes) {
    const v = Math.abs(evaluateOrbVertexDisplacement(x, y, z, state, settings));
    if (v > maxAbs) maxAbs = v;
  }
  return maxAbs;
}

export function getOrbPhaseLabel(state: ChromeOrbState): string {
  if (state.fluidity > 0.62) return 'FERROFLUID SURGE';
  if (state.fluidity > 0.28) return 'SEMI-LIQUID';
  if (state.fluidity > 0.05) return 'SOLIDIFYING';
  return 'SOLID CHROME';
}
