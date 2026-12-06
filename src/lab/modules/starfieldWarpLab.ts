/* ==========================================================================
   MODULE 19 — RELATIVISTIC STARFIELD WARP & HYPERSPACE BRIDGE
   Real O/B/A/F/G/K/M spectral star classes, relativistic Doppler blue-shift
   as warp climbs, Einstein gravitational lensing around Black Hole anomalies,
   volumetric nebula dust clouds, cursor flight banking, and Hyperjump surge!
   ========================================================================== */

export type SpaceSectorId = 'deep-void' | 'carina-nebula' | 'black-hole' | 'pulsar-cluster';

export interface StarfieldSettings {
  sector: SpaceSectorId;
  warpFactor: number; // 0.3..10.0
  starCount: number; // 240..1200
  streakLength: number; // 0.3..2.2
  dopplerShift: number; // 0..1.0
  nebulaOpacity: number; // 0..1.0
  showHudReticle: boolean;
}

export interface WarpStar {
  x: number; // -1..1 normalized radial field
  y: number;
  z: number; // 0.04..1.0 depth
  prevZ: number;
  baseHue: number; // O/B/A/F/G/K/M blackbody hue
  baseSat: number;
  mag: number; // apparent brightness 0.4..1.5
}

export interface StarfieldSimState {
  stars: WarpStar[];
  headingX: number; // smooth cursor steering -0.5..0.5
  headingY: number;
  rollAngle: number;
  jumpBoost: number; // decays after Hyperjump trigger
  time: number;
}

export const SPACE_SECTORS: readonly { id: SpaceSectorId; label: string; desc: string }[] = [
  { id: 'deep-void', label: 'Deep Void', desc: 'Crisp O-to-M spectral starfield accelerating toward slipstream.' },
  { id: 'carina-nebula', label: 'Carina Nebula', desc: 'Ionized amber & cyan interstellar dust pillars with luminous protostars.' },
  { id: 'black-hole', label: 'Event Horizon', desc: 'Gravitational Einstein lensing ring warping background starlight.' },
  { id: 'pulsar-cluster', label: 'Pulsar Cluster', desc: 'Dense globular cluster pierced by rotating relativistic jet beams.' },
];

export function createDefaultStarfieldSettings(): StarfieldSettings {
  return {
    sector: 'carina-nebula',
    warpFactor: 3.4,
    starCount: 720,
    streakLength: 1.15,
    dopplerShift: 0.72,
    nebulaOpacity: 0.72,
    showHudReticle: true,
  };
}

// Realistic Morgan-Keenan spectral star hues (O-blue, B-cyan, A-white, F-cream, G-yellow, K-amber, M-coral)
const SPECTRAL_CLASSES: readonly [number, number][] = [
  [218, 86], // O
  [202, 74], // B
  [208, 22], // A
  [46, 26],  // F
  [44, 58],  // G
  [30, 82],  // K
  [12, 86],  // M
];

function spawnStar(seed: number, zInit?: number): WarpStar {
  const s1 = Math.sin(seed * 12.9898) * 43758.5453;
  const r1 = s1 - Math.floor(s1);
  const s2 = Math.sin(seed * 78.233) * 24634.6345;
  const r2 = s2 - Math.floor(s2);
  const s3 = Math.sin(seed * 37.719) * 19384.2134;
  const r3 = s3 - Math.floor(s3);

  const ang = r1 * Math.PI * 2;
  const rad = 0.04 + Math.sqrt(r2) * 1.15;
  const z = zInit ?? 0.08 + r3 * 0.92;
  const spec = SPECTRAL_CLASSES[Math.floor(r3 * SPECTRAL_CLASSES.length) % SPECTRAL_CLASSES.length];

  return {
    x: Math.cos(ang) * rad,
    y: Math.sin(ang) * rad,
    z,
    prevZ: Math.min(1, z + 0.03),
    baseHue: spec[0],
    baseSat: spec[1],
    mag: 0.45 + ((seed * 17) % 100) / 100,
  };
}

export function createStarfieldState(starCount = 720): StarfieldSimState {
  const stars: WarpStar[] = [];
  for (let i = 0; i < starCount; i += 1) {
    stars.push(spawnStar(i + 1));
  }
  return {
    stars,
    headingX: 0,
    headingY: 0,
    rollAngle: 0,
    jumpBoost: 0,
    time: 0,
  };
}

export function triggerHyperjump(state: StarfieldSimState): void {
  state.jumpBoost = 2.6;
}

/** Relativistic Doppler hue shift toward electric blue/cyan at high warp (unit-tested). */
export function computeDopplerColor(
  baseHue: number,
  baseSat: number,
  warpFactor: number,
  dopplerAmount: number,
): { hue: number; sat: number; light: number } {
  const beta = Math.min(1, Math.max(0, (warpFactor - 1.5) / 8.5)) * dopplerAmount;
  const targetHue = 198;
  let diff = targetHue - baseHue;
  if (diff > 180) diff -= 360;
  if (diff < -180) diff += 360;
  const hue = (baseHue + diff * beta + 360) % 360;
  const sat = Math.min(96, baseSat + beta * 42);
  const light = Math.min(96, 76 + beta * 18);
  return { hue, sat, light };
}

export function stepStarfieldPhysics(
  state: StarfieldSimState,
  dt: number,
  settings: StarfieldSettings,
  pointer: { nx: number; ny: number; active: boolean },
): { effectiveWarp: number; starCount: number } {
  const stepDt = Math.min(0.045, Math.max(0.005, dt));
  state.time += stepDt;
  state.jumpBoost = Math.max(0, state.jumpBoost - stepDt * 1.45);

  // Sync star population smoothly
  const targetN = Math.max(180, Math.min(1400, Math.round(settings.starCount)));
  while (state.stars.length < targetN) {
    state.stars.push(spawnStar(state.stars.length + 1 + state.time * 100));
  }
  if (state.stars.length > targetN) {
    state.stars.length = targetN;
  }

  const targetHx = pointer.active ? (pointer.nx - 0.5) * 0.55 : Math.sin(state.time * 0.35) * 0.08;
  const targetHy = pointer.active ? (pointer.ny - 0.5) * 0.45 : Math.cos(state.time * 0.27) * 0.06;
  const damp = 1 - Math.exp(-5.5 * stepDt);
  state.headingX += (targetHx - state.headingX) * damp;
  state.headingY += (targetHy - state.headingY) * damp;
  state.rollAngle += (-state.headingX * 0.42 - state.rollAngle) * damp;

  const effectiveWarp = settings.warpFactor + state.jumpBoost * 4.5;
  const dz = stepDt * (0.12 + effectiveWarp * 0.145);

  for (let i = 0; i < state.stars.length; i += 1) {
    const s = state.stars[i];
    s.prevZ = s.z;
    s.z -= dz * (0.65 + s.mag * 0.45);
    if (s.z <= 0.025) {
      const ang = Math.random() * Math.PI * 2;
      const rad = 0.04 + Math.sqrt(Math.random()) * 1.12;
      s.x = Math.cos(ang) * rad;
      s.y = Math.sin(ang) * rad;
      s.z = 0.96 + Math.random() * 0.04;
      s.prevZ = s.z;
    }
  }

  return { effectiveWarp, starCount: state.stars.length };
}

export function renderStarfieldLab(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  state: StarfieldSimState,
  settings: StarfieldSettings,
): void {
  const effectiveWarp = settings.warpFactor + state.jumpBoost * 4.5;
  const cx = w * 0.5 - state.headingX * w * 0.42;
  const cy = h * 0.5 - state.headingY * h * 0.42;
  const fov = Math.min(w, h) * (0.58 + state.jumpBoost * 0.09);

  // Pitch-black cosmic canvas
  ctx.fillStyle = '#030408';
  ctx.fillRect(0, 0, w, h);

  // Sector-specific deep-space backdrop (Nebula clouds / Pulsar jets)
  if (settings.sector === 'carina-nebula' && settings.nebulaOpacity > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const op = settings.nebulaOpacity * 0.34;
    const g1 = ctx.createRadialGradient(cx - w * 0.16, cy - h * 0.1, 10, cx - w * 0.14, cy, w * 0.52);
    g1.addColorStop(0, `rgba(230, 132, 54, ${op})`);
    g1.addColorStop(0.5, `rgba(128, 42, 92, ${op * 0.55})`);
    g1.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    const g2 = ctx.createRadialGradient(cx + w * 0.2, cy + h * 0.12, 10, cx + w * 0.18, cy, w * 0.48);
    g2.addColorStop(0, `rgba(25, 196, 176, ${op * 0.9})`);
    g2.addColorStop(0.55, `rgba(56, 78, 178, ${op * 0.45})`);
    g2.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  } else if (settings.sector === 'pulsar-cluster') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(state.time * 0.65);
    ctx.globalCompositeOperation = 'screen';
    const beamGrad = ctx.createLinearGradient(-w * 0.6, 0, w * 0.6, 0);
    beamGrad.addColorStop(0, 'rgba(25, 196, 176, 0)');
    beamGrad.addColorStop(0.47, 'rgba(120, 224, 255, 0.22)');
    beamGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.45)');
    beamGrad.addColorStop(0.53, 'rgba(120, 224, 255, 0.22)');
    beamGrad.addColorStop(1, 'rgba(25, 196, 176, 0)');
    ctx.fillStyle = beamGrad;
    ctx.fillRect(-w * 0.6, -16, w * 1.2, 32);
    ctx.restore();
  }

  // Render stars with relativistic streak tails & optional Black Hole gravitational lensing
  const cosR = Math.cos(state.rollAngle);
  const sinR = Math.sin(state.rollAngle);
  const bhRadius = Math.min(w, h) * 0.14;
  const stretch = Math.min(0.45, (0.015 + effectiveWarp * 0.016) * settings.streakLength);

  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < state.stars.length; i += 1) {
    const s = state.stars[i];
    const rx = s.x * cosR - s.y * sinR;
    const ry = s.x * sinR + s.y * cosR;

    const invZ = 1 / Math.max(0.025, s.z);
    const tailZ = Math.min(1, s.z + stretch * (0.4 + s.mag * 0.5));
    const invTailZ = 1 / tailZ;

    let sx = cx + rx * fov * invZ;
    let sy = cy + ry * fov * invZ;
    let tx = cx + rx * fov * invTailZ;
    let ty = cy + ry * fov * invTailZ;

    // Gravitational Einstein lensing deflection in Black Hole sector!
    if (settings.sector === 'black-hole') {
      const dx = sx - cx;
      const dy = sy - cy;
      const dist = Math.hypot(dx, dy);
      if (dist < bhRadius * 0.76) continue; // swallowed past event horizon
      if (dist < bhRadius * 3.2 && dist > 1) {
        const push = (bhRadius * bhRadius * 0.82) / dist;
        sx += (dx / dist) * push;
        sy += (dy / dist) * push;
        tx += (dx / dist) * push * 0.85;
        ty += (dy / dist) * push * 0.85;
      }
    }

    if (sx < -40 || sx > w + 40 || sy < -40 || sy > h + 40) continue;

    const depthFade = Math.min(1, (1 - s.z) * 1.45);
    const { hue, sat, light } = computeDopplerColor(
      s.baseHue,
      s.baseSat,
      effectiveWarp,
      settings.dopplerShift,
    );
    const widthPx = Math.max(0.7, (1 - s.z) * 2.5 * s.mag);

    ctx.strokeStyle = `hsla(${Math.round(hue)}, ${Math.round(sat)}%, ${Math.round(light)}%, ${depthFade * 0.92})`;
    ctx.lineWidth = widthPx;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(sx, sy);
    ctx.stroke();

    // Subtle cross diffraction glint on closest bright stars
    if (s.z < 0.24 && s.mag > 1.05 && effectiveWarp < 5.5) {
      const glint = (0.24 - s.z) * 28;
      ctx.strokeStyle = `hsla(${Math.round(hue)}, 80%, 94%, ${depthFade * 0.45})`;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(sx - glint, sy);
      ctx.lineTo(sx + glint, sy);
      ctx.moveTo(sx, sy - glint);
      ctx.lineTo(sx, sy + glint);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Render Black Hole Event Horizon + Relativistic Accretion Photon Ring
  if (settings.sector === 'black-hole') {
    const glow = ctx.createRadialGradient(cx, cy, bhRadius * 0.72, cx, cy, bhRadius * 2.15);
    glow.addColorStop(0, 'rgba(0,0,0,1)');
    glow.addColorStop(0.36, 'rgba(255, 226, 170, 0.95)');
    glow.addColorStop(0.44, 'rgba(230, 145, 56, 0.65)');
    glow.addColorStop(0.68, 'rgba(139, 92, 246, 0.16)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, bhRadius * 2.15, 0, Math.PI * 2);
    ctx.fill();

    // Tilted accretion disk band
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.22 + state.rollAngle * 0.5);
    ctx.strokeStyle = 'rgba(255, 210, 138, 0.82)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, bhRadius * 1.95, bhRadius * 0.36, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(cx, cy, bhRadius * 0.78, 0, Math.PI * 2);
    ctx.fill();
  }

  // Optional minimal bridge navigation reticle
  if (settings.showHudReticle) {
    ctx.strokeStyle = 'rgba(25, 196, 176, 0.28)';
    ctx.lineWidth = 1;
    const r = 34;
    ctx.beginPath();
    ctx.arc(cx, cy, r, -0.5, 0.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI - 0.5, Math.PI + 0.5);
    ctx.stroke();
  }
}
