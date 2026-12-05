export type AuroraSpeciesId =
  | 'curtains'
  | 'corona'
  | 'steve'
  | 'dunes'
  | 'pulsating'
  | 'proton';

export interface AuroraSettings {
  species: AuroraSpeciesId;
  kpIndex: number; // 1 .. 9 geomagnetic storm index
  solarWind: number; // 300 .. 950 km/s
  oxygenRedMix: number; // 0 .. 1 (630.0 nm upper crimson)
  nitrogenVioletMix: number; // 0 .. 1 (427.8 nm lower fringe)
  starExposure: number; // 0.3 .. 1.6
  showLakeReflection: boolean;
}

export interface AuroraSpeciesMeta {
  id: AuroraSpeciesId;
  label: string;
  altitude: string;
  emission: string;
  desc: string;
}

export const AURORA_SPECIES: readonly AuroraSpeciesMeta[] = [
  {
    id: 'curtains',
    label: 'Rayed Curtains',
    altitude: '95 – 260 km',
    emission: 'O 557.7nm · N2+ 427.8nm',
    desc: 'Classic folded vertical magnetic draperies with bright fluted rays and fast violet lower fringes.',
  },
  {
    id: 'corona',
    label: 'Zenith Corona',
    altitude: '100 – 320 km',
    emission: 'Magnetic Zenith Convergence',
    desc: 'Parallel field-aligned rays converging overhead into a radiant crown directly above the observer.',
  },
  {
    id: 'steve',
    label: 'STEVE & Picket Fence',
    altitude: '110 – 220 km',
    emission: 'Sub-Auroral Plasma + O 557nm',
    desc: 'Rare mauve-lavender hot plasma ribbon accompanied by crisp green vertical picket-fence spikes.',
  },
  {
    id: 'dunes',
    label: 'Aurora Dunes',
    altitude: '98 – 105 km',
    emission: 'Mesospheric Gravity Bore',
    desc: 'Rare horizontal wave-guide sand-dune ripples etched across the upper mesosphere oxygen layer.',
  },
  {
    id: 'pulsating',
    label: 'Pulsating Patches',
    altitude: '85 – 115 km',
    emission: 'Chorus Wave Electron Rain',
    desc: 'Rhythmically blinking luminous emerald-cyan patches sweeping across the sky after a substorm.',
  },
  {
    id: 'proton',
    label: 'G5 Crimson SAR',
    altitude: '240 – 450 km',
    emission: 'Atomic O 630.0nm Red',
    desc: 'Extreme geomagnetic storm high-altitude ruby-red oxygen glow towering above arctic peaks.',
  },
] as const;

export interface AuroraStar {
  nx: number;
  ny: number;
  radius: number;
  alpha: number;
  tint: string;
  phase: number;
}

export interface AuroraState {
  time: number;
  substormEnergy: number; // 0..1 decays smoothly after substorm trigger
  stars: AuroraStar[];
  ridgeProfile: Float32Array;
  skyBuffer: HTMLCanvasElement | null;
}

export function createDefaultAuroraSettings(): AuroraSettings {
  return {
    species: 'curtains',
    kpIndex: 5.5,
    solarWind: 540,
    oxygenRedMix: 0.48,
    nitrogenVioletMix: 0.55,
    starExposure: 1.05,
    showLakeReflection: true,
  };
}

export function createAuroraState(): AuroraState {
  // Deterministic realistic night sky stars with spectral colors
  const stars: AuroraStar[] = [];
  const starColors = ['#f8fafc', '#e0f2fe', '#fef3c7', '#dbeafe', '#fde68a'];
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 320; i += 1) {
    const mag = Math.pow(rand(), 2.8);
    stars.push({
      nx: rand(),
      ny: rand() * 0.74,
      radius: 0.55 + mag * 1.65,
      alpha: 0.25 + mag * 0.75,
      tint: starColors[i % starColors.length],
      phase: rand() * Math.PI * 2,
    });
  }

  // Deterministic arctic fjord mountain silhouette (160 samples)
  const ridgeProfile = new Float32Array(160);
  for (let i = 0; i < 160; i += 1) {
    const u = i / 159;
    const fjordDip = Math.exp(-Math.pow((u - 0.52) / 0.16, 2)) * 0.085;
    const peaks =
      Math.sin(u * Math.PI * 3.2 + 0.4) * 0.045 +
      Math.sin(u * Math.PI * 9.5 + 1.3) * 0.022 +
      Math.cos(u * Math.PI * 19.0) * 0.011 +
      Math.sin(u * Math.PI * 37.0) * 0.004;
    ridgeProfile[i] = 0.72 - Math.max(0.015, 0.068 + peaks - fjordDip);
  }

  return {
    time: 0,
    substormEnergy: 0,
    stars,
    ridgeProfile,
    skyBuffer: null,
  };
}

export function triggerAuroraSubstorm(state: AuroraState): void {
  state.substormEnergy = 1.0;
}

export function stepAuroraState(
  state: AuroraState,
  dt: number,
  settings: AuroraSettings,
): void {
  const safeDt = Math.min(0.05, Math.max(0.008, dt));
  const speedScale = (settings.solarWind / 480) * (1 + state.substormEnergy * 0.9);
  state.time += safeDt * speedScale;
  state.substormEnergy = Math.max(0, state.substormEnergy - safeDt * 0.18);
}

// Smooth deterministic 1D value noise for organic aurora fluted rays
function hash1(n: number): number {
  const s = Math.sin(n * 127.1) * 43758.5453123;
  return s - Math.floor(s);
}

function noise1(x: number): number {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return hash1(i) * (1 - u) + hash1(i + 1) * u;
}

function fbm1(x: number): number {
  return noise1(x) * 0.55 + noise1(x * 2.17 + 13.4) * 0.3 + noise1(x * 4.71 + 29.1) * 0.15;
}

export interface AuroraPointer {
  nx: number;
  ny: number;
  active: boolean;
}

function drawAuroraSpeciesOnSky(
  ctx: CanvasRenderingContext2D,
  w: number,
  skyH: number,
  state: AuroraState,
  settings: AuroraSettings,
  pointer: AuroraPointer,
): void {
  const t = state.time;
  const kpNorm = (settings.kpIndex - 1) / 8; // 0..1
  const energy = Math.min(1.5, 0.45 + kpNorm * 0.78 + state.substormEnergy * 0.52);
  const redMix = settings.oxygenRedMix;
  const vioMix = settings.nitrogenVioletMix;

  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  if (settings.species === 'curtains' || settings.species === 'proton') {
    const isProton = settings.species === 'proton';
    const curtainCount = isProton ? 3 : 4;
    const vanishX = w * (pointer.active ? 0.35 + pointer.nx * 0.3 : 0.52);
    const vanishY = -skyH * 0.85;

    for (let c = 0; c < curtainCount; c += 1) {
      const depth = c / curtainCount;
      const baseY = skyH * (isProton ? 0.36 + depth * 0.24 : 0.46 + depth * 0.26);
      const rayH = skyH * (isProton ? 0.58 : 0.46 + (1 - depth) * 0.18) * (0.75 + energy * 0.35);
      const rays = 115;

      for (let i = 0; i <= rays; i += 1) {
        const u = i / rays;
        // Folded S-curve ribbon footprint across the magnetic oval
        const fold =
          Math.sin(u * 4.8 + t * (0.28 + c * 0.08) + c * 1.9) * 0.085 +
          Math.cos(u * 9.3 - t * 0.19 + c * 3.1) * 0.032;
        const px = u * w + Math.sin(u * 6.5 + t * 0.4 + c) * 28;
        const pPull =
          pointer.active
            ? Math.exp(-Math.pow((u - pointer.nx) / 0.18, 2)) * (pointer.ny - 0.5) * skyH * 0.16
            : 0;
        const py = baseY + fold * skyH + pPull;

        // Vertical fluted ray striations (fine field-aligned electron beams!)
        const striation =
          Math.pow(fbm1(u * 26 + t * (0.85 + c * 0.22) + c * 7.3), 1.45) *
          (0.6 + 0.4 * Math.sin(u * 74 - t * 2.1 + c * 2));
        const envelope = Math.sin(u * Math.PI);
        const alpha = Math.min(0.62, striation * envelope * energy * (0.34 + (1 - depth) * 0.24));
        if (alpha < 0.015) continue;

        // Rays tilt slightly toward the magnetic zenith
        const dx = vanishX - px;
        const dy = vanishY - py;
        const dLen = Math.max(1, Math.hypot(dx, dy));
        const topX = px + (dx / dLen) * rayH;
        const topY = py + (dy / dLen) * rayH;

        const grad = ctx.createLinearGradient(px, py + 12, topX, topY);
        if (isProton) {
          // G5 630.0nm Deep Crimson-Ruby Atomic Oxygen Storm
          grad.addColorStop(0, `rgba(116, 48, 212, ${(alpha * 0.55 * vioMix).toFixed(3)})`);
          grad.addColorStop(0.14, `rgba(218, 38, 86, ${(alpha * 0.95).toFixed(3)})`);
          grad.addColorStop(0.55, `rgba(190, 22, 62, ${(alpha * 0.72).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(120, 12, 38, 0)');
        } else {
          // Authentic Altitude Emission Spectrum:
          // 90km N2+ Violet/Magenta lower edge -> 110km bright O 557.7nm Emerald -> 250km O 630nm Crimson top!
          const vA = alpha * (0.35 + vioMix * 0.75) * (0.7 + state.substormEnergy * 0.6);
          const gA = alpha * 0.95;
          const rA = alpha * (0.2 + redMix * 0.8);
          grad.addColorStop(0, `rgba(196, 62, 228, ${Math.min(0.85, vA).toFixed(3)})`);
          grad.addColorStop(0.1, `rgba(42, 245, 152, ${Math.min(0.95, gA).toFixed(3)})`);
          grad.addColorStop(0.45, `rgba(22, 216, 146, ${(gA * 0.55).toFixed(3)})`);
          grad.addColorStop(0.76, `rgba(195, 42, 108, ${(rA * 0.45).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(124, 24, 90, 0)');
        }

        ctx.strokeStyle = grad;
        ctx.lineWidth = (w / rays) * (2.6 + (1 - depth) * 1.4);
        ctx.beginPath();
        ctx.moveTo(px, py + 8);
        ctx.lineTo(topX, topY);
        ctx.stroke();
      }
    }
  } else if (settings.species === 'corona') {
    // Overhead Magnetic Zenith Corona — dramatic converging fluted rays from zenith point!
    const zx = w * (pointer.active ? 0.25 + pointer.nx * 0.5 : 0.5);
    const zy = skyH * (pointer.active ? 0.18 + pointer.ny * 0.36 : 0.34);
    const rayCount = 140;
    const maxR = Math.max(w, skyH) * 0.85;

    for (let i = 0; i < rayCount; i += 1) {
      const ang = (i / rayCount) * Math.PI * 2 + Math.sin(t * 0.25 + i * 0.13) * 0.04;
      const flutter = Math.pow(fbm1(i * 0.32 + t * 1.1), 1.35);
      const len = maxR * (0.28 + flutter * 0.72) * (0.72 + energy * 0.32);
      const innerR = 12 + flutter * 24;
      const x0 = zx + Math.cos(ang) * innerR;
      const y0 = zy + Math.sin(ang) * innerR;
      const x1 = zx + Math.cos(ang) * len;
      const y1 = zy + Math.sin(ang) * len;

      const alpha = Math.min(0.72, flutter * energy * 0.52);
      if (alpha < 0.02) continue;

      const grad = ctx.createLinearGradient(x0, y0, x1, y1);
      grad.addColorStop(0, 'rgba(20, 245, 165, 0)');
      grad.addColorStop(0.18, `rgba(48, 252, 168, ${alpha.toFixed(3)})`);
      grad.addColorStop(0.55, `rgba(180, 68, 228, ${(alpha * (0.35 + vioMix * 0.5)).toFixed(3)})`);
      grad.addColorStop(0.82, `rgba(220, 38, 92, ${(alpha * (0.25 + redMix * 0.55)).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(130, 20, 68, 0)');

      ctx.strokeStyle = grad;
      ctx.lineWidth = 5 + flutter * 12;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }
  } else if (settings.species === 'steve') {
    // STEVE: Sweeping luminous mauve-purple thermal plasma arch + green Picket Fence vertical spikes!
    const archPeakY = skyH * (pointer.active ? 0.14 + pointer.ny * 0.2 : 0.22);
    for (let layer = 0; layer < 3; layer += 1) {
      ctx.beginPath();
      for (let i = 0; i <= 80; i += 1) {
        const u = i / 80;
        const x = u * w;
        const arch = Math.pow((u - 0.5) * 2, 2);
        const y = archPeakY + arch * skyH * 0.52 + Math.sin(u * 8 + t * 0.5 + layer) * 6;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle =
        layer === 0
          ? `rgba(182, 118, 232, ${(0.22 * energy).toFixed(3)})`
          : layer === 1
            ? `rgba(224, 178, 255, ${(0.34 * energy).toFixed(3)})`
            : `rgba(248, 224, 255, ${(0.26 * energy).toFixed(3)})`;
      ctx.lineWidth = layer === 0 ? 52 : layer === 1 ? 24 : 8;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    // Green Picket Fence vertical spikes marching beneath the mauve arch!
    const pickets = 56;
    for (let i = 0; i < pickets; i += 1) {
      const u = ((i / pickets) + t * 0.04) % 1;
      const x = u * w;
      const arch = Math.pow((u - 0.5) * 2, 2);
      const baseY = archPeakY + arch * skyH * 0.5 + 36;
      const pulse = Math.pow(fbm1(i * 1.4 + t * 1.8), 1.5);
      const h = (28 + pulse * 86) * energy;
      const alpha = Math.min(0.82, pulse * energy * Math.sin(u * Math.PI) * 0.85);
      if (alpha < 0.04) continue;
      const grad = ctx.createLinearGradient(x, baseY + 18, x, baseY - h);
      grad.addColorStop(0, 'rgba(38, 245, 148, 0)');
      grad.addColorStop(0.28, `rgba(52, 252, 152, ${alpha.toFixed(3)})`);
      grad.addColorStop(1, 'rgba(20, 210, 140, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 4.5 + pulse * 4;
      ctx.beginPath();
      ctx.moveTo(x, baseY + 18);
      ctx.lineTo(x - 6, baseY - h);
      ctx.stroke();
    }
  } else if (settings.species === 'dunes') {
    // Mesospheric Aurora Dunes: horizontal parallel wave-guide emerald sand-dune ridges!
    const bands = 11;
    for (let b = 0; b < bands; b += 1) {
      const v = b / (bands - 1);
      const yBase = skyH * (0.14 + v * 0.62);
      const phaseShift = Math.sin(t * 0.4 + b * 0.7) * 35;
      const thickness = 14 + v * 28;
      const alpha = Math.min(0.62, (0.28 + Math.sin(v * Math.PI) * 0.35) * energy);

      const grad = ctx.createLinearGradient(0, yBase - thickness, 0, yBase + thickness);
      grad.addColorStop(0, 'rgba(26, 224, 148, 0)');
      grad.addColorStop(0.45, `rgba(54, 248, 162, ${alpha.toFixed(3)})`);
      grad.addColorStop(0.7, `rgba(28, 198, 134, ${(alpha * 0.55).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(16, 150, 110, 0)');

      ctx.strokeStyle = grad;
      ctx.lineWidth = thickness;
      ctx.beginPath();
      for (let i = 0; i <= 64; i += 1) {
        const u = i / 64;
        const x = u * w;
        const ripple =
          Math.sin(u * 5.2 + b * 0.45 + t * 0.35) * (10 + v * 12) +
          Math.cos(u * 11.4 - t * 0.25 + b) * 4;
        const y = yBase + ripple + phaseShift * 0.14;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  } else {
    // Pulsating Aurora Patches: eerie luminous blobs blinking rhythmically on/off!
    const patches = 18;
    for (let i = 0; i < patches; i += 1) {
      const px = w * (0.08 + hash1(i * 19.3) * 0.84) + Math.sin(t * 0.18 + i) * 28;
      const py = skyH * (0.14 + hash1(i * 37.7) * 0.62);
      const rx = 55 + hash1(i * 53.1) * 115;
      const ry = 22 + hash1(i * 71.9) * 44;
      const blinkFreq = 1.4 + hash1(i * 11.7) * 2.8;
      const pulse = Math.pow(Math.max(0, Math.sin(t * blinkFreq + i * 2.1)), 2.2);
      const alpha = Math.min(0.68, pulse * energy * 0.56);
      if (alpha < 0.02) continue;

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate((hash1(i * 91.3) - 0.5) * 0.65);
      const g = ctx.createRadialGradient(0, 0, 4, 0, 0, rx);
      g.addColorStop(0, `rgba(88, 250, 198, ${alpha.toFixed(3)})`);
      g.addColorStop(0.55, `rgba(28, 198, 178, ${(alpha * 0.45).toFixed(3)})`);
      g.addColorStop(1, 'rgba(18, 92, 130, 0)');
      ctx.fillStyle = g;
      ctx.scale(1, ry / rx);
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  ctx.restore();
}

export function renderAuroraLab(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: AuroraState,
  settings: AuroraSettings,
  pointer: AuroraPointer,
): void {
  const horizonY = Math.floor(height * (settings.showLakeReflection ? 0.72 : 0.86));

  // Ensure offscreen sky buffer exists for authentic lake water reflection
  if (typeof document !== 'undefined') {
    if (!state.skyBuffer) {
      state.skyBuffer = document.createElement('canvas');
    }
    if (state.skyBuffer.width !== width || state.skyBuffer.height !== horizonY) {
      state.skyBuffer.width = Math.max(1, width);
      state.skyBuffer.height = Math.max(1, horizonY);
    }
  }

  const skyCtx = state.skyBuffer ? state.skyBuffer.getContext('2d') : ctx;
  if (!skyCtx) return;

  // 1. Deep Arctic Night Sky Gradient
  const skyGrad = skyCtx.createLinearGradient(0, 0, 0, horizonY);
  skyGrad.addColorStop(0, '#02050d');
  skyGrad.addColorStop(0.55, '#050d1c');
  skyGrad.addColorStop(1, '#091a2c');
  skyCtx.fillStyle = skyGrad;
  skyCtx.fillRect(0, 0, width, horizonY);

  // Subtle Milky Way oblique starlight dust band
  skyCtx.save();
  const mw = skyCtx.createLinearGradient(width * 0.15, 0, width * 0.85, horizonY);
  mw.addColorStop(0, 'rgba(120, 160, 215, 0)');
  mw.addColorStop(0.48, `rgba(135, 172, 224, ${(0.055 * settings.starExposure).toFixed(3)})`);
  mw.addColorStop(1, 'rgba(120, 160, 215, 0)');
  skyCtx.fillStyle = mw;
  skyCtx.fillRect(0, 0, width, horizonY);
  skyCtx.restore();

  // 2. Pinpoint Night Starfield with subtle atmospheric scintillation
  for (let i = 0; i < state.stars.length; i += 1) {
    const s = state.stars[i];
    const sy = s.ny * horizonY;
    if (sy > horizonY - 4) continue;
    const twinkle = 0.78 + Math.sin(state.time * 2.2 + s.phase) * 0.22;
    const a = Math.min(1, s.alpha * twinkle * settings.starExposure);
    skyCtx.fillStyle = s.tint;
    skyCtx.globalAlpha = a;
    skyCtx.beginPath();
    skyCtx.arc(s.nx * width, sy, s.radius, 0, Math.PI * 2);
    skyCtx.fill();
  }
  skyCtx.globalAlpha = 1;

  // 3. Authentic Magnetospheric Aurora Species
  drawAuroraSpeciesOnSky(skyCtx, width, horizonY, state, settings, pointer);

  // Composite sky buffer to main canvas
  if (state.skyBuffer) {
    ctx.drawImage(state.skyBuffer, 0, 0);
  }

  // 4. Reflective Glacial Fjord Lake below horizon
  if (settings.showLakeReflection && state.skyBuffer) {
    const lakeH = height - horizonY;
    ctx.fillStyle = '#030811';
    ctx.fillRect(0, horizonY, width, lakeH);

    // Draw rippled vertical slices mirroring the live sky aurora
    ctx.save();
    ctx.globalAlpha = 0.56;
    const stripH = 3;
    for (let y = 0; y < lakeH; y += stripH) {
      const frac = y / Math.max(1, lakeH);
      const srcY = Math.max(0, Math.floor(horizonY * (1 - frac * 0.88) - stripH));
      const waveShift = Math.sin(y * 0.22 + state.time * 2.1) * (1.8 + frac * 7.5);
      ctx.drawImage(
        state.skyBuffer,
        0,
        srcY,
        width,
        stripH,
        waveShift,
        horizonY + y,
        width,
        stripH + 0.5,
      );
    }
    ctx.restore();

    // Dark water depth vignette over reflection
    const waterShade = ctx.createLinearGradient(0, horizonY, 0, height);
    waterShade.addColorStop(0, 'rgba(3, 9, 18, 0.36)');
    waterShade.addColorStop(1, 'rgba(2, 5, 10, 0.78)');
    ctx.fillStyle = waterShade;
    ctx.fillRect(0, horizonY, width, lakeH);
  }

  // 5. Arctic Fjord Mountain Silhouette with Subtle Aurora Rim-Catchlight
  const ridge = state.ridgeProfile;
  const ridgeScale = settings.showLakeReflection ? 1.0 : 1.18;
  ctx.beginPath();
  ctx.moveTo(0, horizonY + 2);
  for (let i = 0; i < ridge.length; i += 1) {
    const rx = (i / (ridge.length - 1)) * width;
    const ry = Math.min(horizonY + 1, ridge[i] * height * ridgeScale);
    ctx.lineTo(rx, ry);
  }
  ctx.lineTo(width, horizonY + 2);
  ctx.closePath();
  ctx.fillStyle = '#04070d';
  ctx.fill();

  // Faint aurora-tinted snow rim on mountain ridges
  ctx.strokeStyle =
    settings.species === 'proton'
      ? 'rgba(225, 58, 102, 0.28)'
      : settings.species === 'steve'
        ? 'rgba(196, 148, 245, 0.25)'
        : 'rgba(56, 232, 168, 0.24)';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  for (let i = 0; i < ridge.length; i += 1) {
    const rx = (i / (ridge.length - 1)) * width;
    const ry = Math.min(horizonY + 1, ridge[i] * height * ridgeScale);
    if (i === 0) ctx.moveTo(rx, ry);
    else ctx.lineTo(rx, ry);
  }
  ctx.stroke();

  // Shoreline thin specular line
  if (settings.showLakeReflection) {
    ctx.strokeStyle = 'rgba(165, 224, 215, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 0.5);
    ctx.lineTo(width, horizonY + 0.5);
    ctx.stroke();
  }
}
